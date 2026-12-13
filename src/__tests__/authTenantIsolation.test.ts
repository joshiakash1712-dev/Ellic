import { describe, it, expect, beforeEach, vi } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

vi.hoisted(() => {
  if (typeof (globalThis as any).window === 'undefined') {
    (globalThis as any).window = {
      location: { pathname: '/', hash: '', href: 'http://localhost:3000/' },
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => true,
      setTimeout,
      clearTimeout
    };
  }
  if (typeof (globalThis as any).localStorage === 'undefined') {
    const store = new Map<string, string>();
    (globalThis as any).localStorage = {
      get length() { return store.size; },
      clear: () => store.clear(),
      getItem: (k: string) => (store.has(k) ? store.get(k)! : null),
      key: (i: number) => Array.from(store.keys())[i] ?? null,
      removeItem: (k: string) => { store.delete(k); },
      setItem: (k: string, v: string) => { store.set(k, String(v)); }
    };
  }
  if (typeof (globalThis as any).sessionStorage === 'undefined') {
    const store = new Map<string, string>();
    (globalThis as any).sessionStorage = {
      get length() { return store.size; },
      clear: () => store.clear(),
      getItem: (k: string) => (store.has(k) ? store.get(k)! : null),
      key: (i: number) => Array.from(store.keys())[i] ?? null,
      removeItem: (k: string) => { store.delete(k); },
      setItem: (k: string, v: string) => { store.set(k, String(v)); }
    };
  }
});

import {
  resolveAuthoritativeRole
} from '../context/AuthContext';
import {
  STORE_CACHE_PREFIXES,
  getScopedStoreCacheKey,
  getScopedUserCacheKey,
  clearUserScopedBusinessCache,
  canTenantProfileAccessStore,
  resolveAuthorizedStoresForUser
} from '../context/StoreContext';
import type { Store } from '../types';

function makeStore(overrides: Partial<Store> = {}): Store {
  return {
    id: 'store-a1',
    name: 'Tenant A Store',
    ownerName: 'Owner A',
    ownerUid: 'uid-a',
    clientId: 'client-001',
    phone: '+91 90000 00001',
    email: 'a@example.com',
    address: 'Mumbai',
    city: 'Mumbai',
    gstin: '27AAAAA0000A1Z5',
    rating: 4.8,
    reviewCount: 10,
    timings: '9 AM - 9 PM',
    image: '',
    isOnline: true,
    latitude: 19.076,
    longitude: 72.8777,
    ...overrides
  };
}

function createMemoryStorage(): Storage {
  const data = new Map<string, string>();
  return {
    get length() {
      return data.size;
    },
    clear() {
      data.clear();
    },
    getItem(key: string) {
      return data.has(key) ? data.get(key)! : null;
    },
    key(index: number) {
      return Array.from(data.keys())[index] ?? null;
    },
    removeItem(key: string) {
      data.delete(key);
    },
    setItem(key: string, value: string) {
      data.set(key, String(value));
    }
  };
}

describe('Phase 4A — Authentication & Multi-Tenant Isolation Security Tests', () => {
  describe('1 & 2. Synthetic Admin Removal & Fail-Closed Auth Verification', () => {
    it('completely removes synthetic admin credentials, fallback token, and persisted session bypasses from AuthContext & UI shells', () => {
      const authSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/context/AuthContext.tsx'), 'utf8');
      const navbarSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/components/common/Navbar.tsx'), 'utf8');
      const sidebarSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/components/common/Sidebar.tsx'), 'utf8');
      const appSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/App.tsx'), 'utf8');

      for (const forbidden of [
        'createSyntheticAdminUser',
        'admin-token',
        'Admin@1209',
        'ellix_persisted_admin_session',
        'ellic.admin11@gmail.com'
      ]) {
        expect(authSrc).not.toContain(forbidden);
      }

      for (const src of [navbarSrc, sidebarSrc, appSrc]) {
        expect(src).not.toContain("authUser?.email?.toLowerCase() === 'ellixorrr@gmail.com'");
      }
    });

    it('derives authoritative role strictly from Firestore/token claims and fails closed to unauthorized on missing, inactive, or forged claims', () => {
      // Missing both Firestore role and token claims => unauthorized
      expect(resolveAuthoritativeRole(undefined, undefined)).toBe('unauthorized');
      expect(resolveAuthoritativeRole({}, {})).toBe('unauthorized');

      // Inactive / disabled user => always unauthorized even if claims/role say super_admin
      expect(
        resolveAuthoritativeRole(
          { role: 'super_admin', status: 'suspended' },
          { role: 'super_admin', super_admin: true }
        )
      ).toBe('unauthorized');
      expect(
        resolveAuthoritativeRole({ role: 'ellix_admin', disabled: true }, { admin: true })
      ).toBe('unauthorized');

      // Valid authoritative Firestore role works
      expect(resolveAuthoritativeRole({ role: 'ellix_admin', status: 'active' }, {})).toBe('ellix_admin');
      expect(resolveAuthoritativeRole({ role: 'super_admin', status: 'active' }, {})).toBe('super_admin');
      expect(resolveAuthoritativeRole({ role: 'client', status: 'active' }, {})).toBe('client');
      expect(resolveAuthoritativeRole({ role: 'crew', status: 'active' }, {})).toBe('crew');

      // Valid custom claims without explicit Firestore doc work when verified
      expect(resolveAuthoritativeRole(null, { role: 'ellix_admin' })).toBe('ellix_admin');
      expect(resolveAuthoritativeRole(null, { super_admin: true })).toBe('super_admin');

      // Unverified email claim alone NEVER grants admin privileges
      expect(resolveAuthoritativeRole(null, { email: 'ellixorrr@gmail.com' })).toBe('unauthorized');
    });

    it('rejects Firestore user profile without fallback client-001/store-1 grants in AuthContext', () => {
      const authSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/context/AuthContext.tsx'), 'utf8');
      expect(authSrc).not.toContain("clientId || 'client-001'");
      expect(authSrc).not.toContain("['store-1']");
      // Fail closed catch blocks set unauthorized
      expect(authSrc).toContain("role: 'unauthorized'");
    });
  });

  describe('3 & 4. Cross-Tenant Isolation & Empty-Store Fail-Closed Behavior', () => {
    const storeA = makeStore({ id: 'store-a1', clientId: 'client-001', ownerUid: 'uid-a' });
    const storeB = makeStore({ id: 'store-b1', clientId: 'client-002', ownerUid: 'uid-b' });
    const storeUnowned = makeStore({ id: 'store-c1', clientId: 'client-003', ownerUid: 'uid-c' });
    const fleet = [storeA, storeB, storeUnowned];

    it('prevents client-001 from accessing Tenant B or other tenants stores (cross-tenant bypass removed)', () => {
      const tenantA = { uid: 'uid-a', role: 'client', clientId: 'client-001', status: 'active' };

      expect(canTenantProfileAccessStore(storeA, tenantA, 'uid-a')).toBe(true);
      expect(canTenantProfileAccessStore(storeB, tenantA, 'uid-a')).toBe(false);
      expect(canTenantProfileAccessStore(storeUnowned, tenantA, 'uid-a')).toBe(false);

      const resolved = resolveAuthorizedStoresForUser(fleet, tenantA, 'uid-a', false);
      expect(resolved.map(s => s.id)).toEqual(['store-a1']);
    });

    it('prevents Tenant B from accessing Tenant A stores and prevents unassigned crew from accessing store-1 or stores[0]', () => {
      const tenantB = { uid: 'uid-b', role: 'client', clientId: 'client-002', status: 'active' };
      expect(resolveAuthorizedStoresForUser(fleet, tenantB, 'uid-b', false).map(s => s.id)).toEqual(['store-b1']);

      const unassignedCrew = { uid: 'uid-crew-0', role: 'crew', clientId: 'client-001', assignedStoreIds: [], status: 'active' };
      expect(resolveAuthorizedStoresForUser(fleet, unassignedCrew, 'uid-crew-0', false)).toEqual([]);

      const assignedCrew = { uid: 'uid-crew-1', role: 'crew', clientId: 'client-002', assignedStoreIds: ['store-b1'], status: 'active' };
      expect(resolveAuthorizedStoresForUser(fleet, assignedCrew, 'uid-crew-1', false).map(s => s.id)).toEqual(['store-b1']);
    });

    it('keeps authorized stores empty (never falls back to stores[0] or mockStores[0]) when user has no authorized store', () => {
      const ownerWithoutStores = { uid: 'uid-new-client', role: 'client', clientId: 'client-999', status: 'active' };
      expect(resolveAuthorizedStoresForUser(fleet, ownerWithoutStores, 'uid-new-client', false)).toEqual([]);

      const unauthorizedProfile = { uid: 'uid-x', role: 'unauthorized', clientId: 'client-001', status: 'suspended' };
      expect(resolveAuthorizedStoresForUser(fleet, unauthorizedProfile, 'uid-x', false)).toEqual([]);

      // Demo mode still allows mock/demo stores for interactive walkthrough
      expect(resolveAuthorizedStoresForUser(fleet, null, null, true).length).toBe(fleet.length);

      // Verify StoreContext live mode never falls back to stores[0]/mockStores[0] or client-001 bypass
      const storeSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/context/StoreContext.tsx'), 'utf8');
      expect(storeSrc).not.toContain('stores[0] || mockStores[0]');
      expect(storeSrc).not.toContain("return sClientId === 'client-001'");
      expect(storeSrc).toContain('if (!authUser || accessibleStores.length === 0) {\n      if (activeStore !== null) {\n        setActiveStore(null);\n      }');
    });
  });

  describe('5. Scoped Browser Cache Namespacing & Account-Switch Isolation', () => {
    beforeEach(() => {
      const memStorage = createMemoryStorage();
      vi.stubGlobal('localStorage', memStorage);
    });

    it('namespaces store and user caches by both authenticated userId and storeId', () => {
      const keyUserAStore1 = getScopedStoreCacheKey('ellix_products', 'user-A', 'store-1');
      const keyUserBStore1 = getScopedStoreCacheKey('ellix_products', 'user-B', 'store-1');
      expect(keyUserAStore1).toBe('ellix_products_u_user-A_s_store-1');
      expect(keyUserBStore1).toBe('ellix_products_u_user-B_s_store-1');
      expect(keyUserAStore1).not.toBe(keyUserBStore1);

      expect(getScopedUserCacheKey('ellix_stores', 'user-A')).toBe('ellix_stores_u_user-A');
    });

    it('clears previous user scoped caches and legacy unscoped keys on account switch/sign-out while preserving another user cache and UI preferences', () => {
      for (const prefix of STORE_CACHE_PREFIXES) {
        localStorage.setItem(getScopedStoreCacheKey(prefix, 'user-A', 'store-A'), JSON.stringify([{ secret: 'A' }]));
        localStorage.setItem(getScopedStoreCacheKey(prefix, 'user-B', 'store-B'), JSON.stringify([{ secret: 'B' }]));
        localStorage.setItem(`${prefix}_store-legacy`, JSON.stringify([{ legacy: true }]));
      }
      localStorage.setItem(getScopedUserCacheKey('ellix_stores', 'user-A'), JSON.stringify([{ id: 'store-A' }]));
      localStorage.setItem(getScopedUserCacheKey('ellix_stores', 'user-B'), JSON.stringify([{ id: 'store-B' }]));
      localStorage.setItem('ellix_stores', JSON.stringify([{ id: 'legacy-store' }]));
      localStorage.setItem('ellix_theme', 'dark');

      clearUserScopedBusinessCache('user-A');

      for (const prefix of STORE_CACHE_PREFIXES) {
        expect(localStorage.getItem(getScopedStoreCacheKey(prefix, 'user-A', 'store-A'))).toBeNull();
        expect(localStorage.getItem(`${prefix}_store-legacy`)).toBeNull();
        expect(localStorage.getItem(getScopedStoreCacheKey(prefix, 'user-B', 'store-B'))).not.toBeNull();
      }
      expect(localStorage.getItem(getScopedUserCacheKey('ellix_stores', 'user-A'))).toBeNull();
      expect(localStorage.getItem('ellix_stores')).toBeNull();
      expect(localStorage.getItem(getScopedUserCacheKey('ellix_stores', 'user-B'))).not.toBeNull();
      expect(localStorage.getItem('ellix_theme')).toBe('dark');
    });
  });
});
