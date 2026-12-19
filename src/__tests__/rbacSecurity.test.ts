import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { normalizeCanonicalRole, isUserStatusInactive } from '../types';
import {
  normalizeCanonicalRole as serverNormalizeCanonicalRole,
  isUserRecordInactive
} from '../../server';

describe('Ellix Connect — Canonical RBAC & Security Verification Suite', () => {
  describe('1. Canonical Role Normalization & Fail-Closed Policy', () => {
    it('maps Level 1 super_admin identically on frontend and server', () => {
      expect(normalizeCanonicalRole('super_admin')).toBe('super_admin');
      expect(serverNormalizeCanonicalRole('super_admin')).toBe('super_admin');
      expect(normalizeCanonicalRole('  SUPER_ADMIN ')).toBe('super_admin');
    });

    it('maps Level 2 ellix_admin and legacy aliases (admin, platform_admin) identically', () => {
      for (const alias of ['ellix_admin', 'admin', 'platform_admin']) {
        expect(normalizeCanonicalRole(alias)).toBe('ellix_admin');
        expect(serverNormalizeCanonicalRole(alias)).toBe('ellix_admin');
      }
    });

    it('maps Level 3 client and legacy aliases (owner, retailer) identically', () => {
      for (const alias of ['client', 'owner', 'retailer']) {
        expect(normalizeCanonicalRole(alias)).toBe('client');
        expect(serverNormalizeCanonicalRole(alias)).toBe('client');
      }
    });

    it('maps Level 4 crew and legacy aliases (employee, cashier, staff) identically', () => {
      for (const alias of ['crew', 'employee', 'cashier', 'staff']) {
        expect(normalizeCanonicalRole(alias)).toBe('crew');
        expect(serverNormalizeCanonicalRole(alias)).toBe('crew');
      }
    });

    it('maps B2B wholesaler_admin and wholesaler identically', () => {
      for (const alias of ['wholesaler_admin', 'wholesaler']) {
        expect(normalizeCanonicalRole(alias)).toBe('wholesaler_admin');
        expect(serverNormalizeCanonicalRole(alias)).toBe('wholesaler_admin');
      }
    });

    it('fails closed to unauthorized for unknown, empty, or arbitrary roles (never defaults to client)', () => {
      const invalidRoles: unknown[] = [
        '',
        'unknown_role',
        'root',
        'guest',
        'hacker',
        'moderator',
        null,
        undefined,
        123,
        {},
        []
      ];
      for (const invalid of invalidRoles) {
        expect(normalizeCanonicalRole(invalid)).toBe('unauthorized');
        expect(serverNormalizeCanonicalRole(invalid)).toBe('unauthorized');
      }
    });
  });

  describe('2. Account Deactivation / Revocation Status Enforcement', () => {
    it('marks active and pending_approval accounts as active', () => {
      expect(isUserStatusInactive({ status: 'active' })).toBe(false);
      expect(isUserRecordInactive({ status: 'active' })).toBe(false);
      expect(isUserStatusInactive({})).toBe(false);
    });

    it('detects deactivated, suspended, revoked, disabled, and deleted accounts', () => {
      for (const st of ['inactive', 'suspended', 'revoked', 'disabled', 'deactivated', 'deleted']) {
        expect(isUserStatusInactive({ status: st })).toBe(true);
        expect(isUserRecordInactive({ status: st })).toBe(true);
      }
      expect(isUserStatusInactive({ disabled: true })).toBe(true);
      expect(isUserRecordInactive({ disabled: true })).toBe(true);
      expect(isUserStatusInactive({ active: false })).toBe(true);
      expect(isUserRecordInactive({ isActive: false })).toBe(true);
    });
  });

  describe('3. Firestore Security Rules Hardening Verification', () => {
    const rulesPath = path.resolve(process.cwd(), 'firestore.rules');
    const rulesContent = fs.readFileSync(rulesPath, 'utf8');

    it('removes all hardcoded admin email bypasses from firestore.rules and derives privileges strictly from active Firestore user records', () => {
      for (const email of [
        'ellixorrr@gmail.com',
        'ellic.admin11@gmail.com',
        'joshiakash1712@gmail.com',
        'superadmin@ellic.com',
        'admin@ellic.com'
      ]) {
        expect(rulesContent).not.toContain(email);
      }
      expect(rulesContent).not.toContain('request.auth.token.email');
      expect(rulesContent).toContain('function isSuperAdmin()');
            expect(rulesContent).toContain("getUserDoc().role == 'super_admin'");
            expect(rulesContent).toContain("getUserDoc().role in ['ellix_admin', 'platform_admin', 'admin']");
    });

    it('enforces that store subcollection access is restricted to store owners and crew, blocking ellix_admin from store private data while allowing ellix_admin store pause governance', () => {
      expect(rulesContent).toContain('function isClientOwnerOfStore(storeId)');
      expect(rulesContent).toContain('function isStoreAuthorizedUser(storeId)');
      expect(rulesContent).not.toContain('function isClientOwnerOfStore(storeId) {\n      return isSignedIn() && (\n        isEllixAdmin()');
      expect(rulesContent).toContain('allow update: if isSignedIn() && isValidId(storeId) && isValidStore(incoming())');
      expect(rulesContent).toContain('isEllixAdmin() ||');
      expect(rulesContent).not.toContain("'rating',\n              'reviewCount',\n              'timings'");
    });

    it('enforces isActiveUser() with status, disabled, active, and isActive across all role helpers', () => {
      expect(rulesContent).toContain('function isActiveUser()');
      expect(rulesContent).toContain("(!('status' in getUserDoc()) || getUserDoc().status == 'active')");
      expect(rulesContent).toContain("(!('disabled' in getUserDoc()) || getUserDoc().disabled == false)");
      expect(rulesContent).toContain("(!('active' in getUserDoc()) || getUserDoc().active == true)");
      expect(rulesContent).toContain("(!('isActive' in getUserDoc()) || getUserDoc().isActive == true)");
    });

    it('prevents user profile self-tampering of role, clientId, wholesalerId, assignedStoreIds, subscription, and status', () => {
          expect(rulesContent).toContain('match /users/{userId}');
          expect(rulesContent).toContain("!('wholesalerId' in incoming())");
          expect(rulesContent).toContain("!('subscriptionStatus' in incoming())");
          expect(rulesContent).toContain('incoming().role == existing().role');
          expect(rulesContent).toContain('incoming().diff(existing()).affectedKeys().hasOnly([');
        });

        it('prevents Ellix Admin from changing auth email or tenant-bound role assignments', () => {
          const commentIndex = rulesContent.indexOf('Ellix Admin can manage lower tiers');
          expect(commentIndex).toBeGreaterThan(-1);
          const roleIndex = rulesContent.indexOf("('role' in incoming())", commentIndex);
          expect(roleIndex).toBeGreaterThan(commentIndex);
          const diffIndex = rulesContent.indexOf(
            'incoming().diff(existing()).affectedKeys().hasOnly([',
            roleIndex
          );
          expect(diffIndex).toBeGreaterThan(roleIndex);
          const ellixUpdateBlock = rulesContent.slice(roleIndex, diffIndex + 'incoming().diff(existing()).affectedKeys().hasOnly(['.length);

          expect(ellixUpdateBlock).not.toContain("'email'");
                    expect(ellixUpdateBlock).not.toContain("'emailVerified'");
                    expect(ellixUpdateBlock).toContain("'clientId' in existing()");
                    expect(ellixUpdateBlock).toContain("'wholesalerId' in existing()");
                  });

                  it('allows Ellix Admin profile-only updates without role/email/tenant anchors', () => {
                            expect(rulesContent).toContain("!('role' in incoming())");
                            expect(rulesContent).toContain("!('email' in incoming())");
                            expect(rulesContent).toContain("!('emailVerified' in incoming())");
                          });

                          it('locks the /test collection to signed-in users', () => {
                            expect(rulesContent).toContain('allow get: if isSignedIn() && isValidId(testId);');
                          });

    it('enforces tenant binding on store creation and immutability of clientId/ownerUid/subscription on store update', () => {
      expect(rulesContent).toContain('incoming().ownerUid == request.auth.uid');
      expect(rulesContent).toContain("!('subscriptionStatus' in incoming())");
      expect(rulesContent).toContain("(!('ownerUid' in existing()) || incoming().ownerUid == existing().ownerUid)");
      expect(rulesContent).toContain("(!('clientId' in existing()) || incoming().clientId == existing().clientId)");
    });

    it('enforces strict AND cashier identity, full-item discount prohibition, arithmetic subtotal/grandTotal verification, and loyalty redemption prohibition for Crew on invoices', () => {
      expect(rulesContent).toContain('incoming().cashierId == request.auth.uid');
      expect(rulesContent).toContain("(!('createdById' in incoming()) || incoming().createdById == request.auth.uid)");
      expect(rulesContent).toContain("(!('discountAmount' in incoming()) || incoming().discountAmount == 0)");
      expect(rulesContent).toContain("(!('discountTotal' in incoming()) || incoming().discountTotal == 0)");
      expect(rulesContent).toContain("(!('discountPercent' in incoming()) || incoming().discountPercent == 0)");
      expect(rulesContent).toContain("(!('loyaltyPointsRedeemed' in incoming()) || incoming().loyaltyPointsRedeemed == 0)");
      expect(rulesContent).toContain('areAllCrewItemsValid(incoming().items)');
      expect(rulesContent).toContain('incoming().subtotal + 0.25 >= sumCrewItemsGross(incoming().items)');
      expect(rulesContent).toContain('incoming().grandTotal + 0.25 >= sumCrewItemsTotal(incoming().items)');
    });

    it('prevents Crew from listing CRM customers or decreasing customer loyaltyPoints/creditBalance', () => {
          expect(rulesContent).toContain('allow list: if isClientOwnerOfStore(storeId);');
          expect(rulesContent).toContain("affectedKeys().hasOnly([");
          expect(rulesContent).toContain("'totalPurchases'");
          expect(rulesContent).toContain("incoming().loyaltyPoints >= existing().loyaltyPoints");
          expect(rulesContent).toContain("incoming().creditBalance >= existing().creditBalance");
          expect(rulesContent).toContain("incoming().totalPurchases >= existing().totalPurchases");
        });

    it('enforces strict AND crew identity on restockLogs', () => {
      expect(rulesContent).toContain("(!('crewId' in incoming()) || incoming().crewId == request.auth.uid)");
      expect(rulesContent).toContain("(!('addedById' in incoming()) || incoming().addedById == request.auth.uid)");
    });

    it('restricts wholesaler updates on restockOrders to matched wholesalerId and quotation/shipment fields only', () => {
      expect(rulesContent).toContain("incoming().status in ['quotation_sent', 'dispatched', 'delivered', 'rejected', 'quoted', 'accepted', 'shipped']");
      expect(rulesContent).toContain('hasMatchingWholesalerId(existing())');
      expect(rulesContent).toContain('incoming().productId == existing().productId');
    });

    it('locks client subscription and payment documents to admin/server writes only', () => {
      expect(rulesContent).toContain('match /subscription/{docId}');
      expect(rulesContent).toContain('match /subscriptionPayments/{paymentId}');
      expect(rulesContent).toContain('allow create, update: if isSignedIn() && isEllixAdmin();');
    });
  });

  describe('4. Backend API & AuthContext / StoreContext / Sync Hardening Verification', () => {
    const serverPath = path.resolve(process.cwd(), 'server.ts');
    const serverContent = fs.readFileSync(serverPath, 'utf8');
    const authContextPath = path.resolve(process.cwd(), 'src/context/AuthContext.tsx');
    const authContextContent = fs.readFileSync(authContextPath, 'utf8');
    const storeContextPath = path.resolve(process.cwd(), 'src/context/StoreContext.tsx');
    const storeContextContent = fs.readFileSync(storeContextPath, 'utf8');
    const syncPath = path.resolve(process.cwd(), 'src/lib/firestoreSync.ts');
    const syncContent = fs.readFileSync(syncPath, 'utf8');

    it('removes hardcoded admin emails, fails closed on lookup errors, and enforces active status checks on all protected server endpoints', () => {
      expect(serverContent).not.toContain('ellixorrr@gmail.com');
      expect(serverContent).not.toContain('ellic.admin11@gmail.com');
      expect(serverContent).toContain('const inactive = isUserRecordInactive(data);');
      expect(serverContent).toContain('AUTHORIZATION_LOOKUP_FAILED');
      expect(serverContent).toContain('decodedToken.email_verified === true');
      expect(serverContent).toContain("targetApp.post('/api/subscription/cancel-and-purge'");
      expect(serverContent).toContain("targetApp.post('/api/admin/subscription/status'");
      expect(serverContent).toContain("targetApp.post('/api/admin/stores/status'");
    });

    it('prevents AuthContext from writing authorization fields on existing user sync', () => {
      expect(authContextContent).toContain('const safeFirestoreUpdates: Record<string, any> = {');
      expect(authContextContent).toContain('await updateDoc(userDocRef, safeFirestoreUpdates);');
      expect(authContextContent).toContain('normalizeCanonicalRole(existingData.role)');
    });

    it('enforces role-scoped Firestore listeners and minimal customer transaction updates in firestoreSync', () => {
      expect(syncContent).toContain('const canManageStoreRole =');
      expect(syncContent).toContain('if (customerExistsInCloud) {');
      expect(syncContent).toContain("const isWholesalerRole = canonicalRole === 'wholesaler_admin';");
    });

    it('enforces defense-in-depth RBAC and store-isolation guards in StoreContext', () => {
      expect(storeContextContent).toContain("const isAuthorizedOwnerOrAdmin = isPlatformAdminRole || canonicalRole === 'client';");
      expect(storeContextContent).toContain('const canUserAccessStore = React.useCallback((storeObj: Store | undefined): boolean =>');
      expect(storeContextContent).toContain("const isCrewRole = canonicalRole === 'crew';");
    });
  });
});
