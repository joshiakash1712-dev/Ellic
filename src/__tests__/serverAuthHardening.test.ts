import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import { createApp, getAuthenticatedCaller } from '../../server';

// Well-formed 3-part JWT shape required by server.ts isWellFormedJwt()
const VALID_JWT = 'eyJhbGciOiJSUzI1NiJ9.eyJ1aWQiOiJ0ZXN0LXVzZXIifQ.c2lnbmF0dXJlMTIzNDU2';

interface MockTokenClaims {
  uid: string;
  email?: string;
  email_verified?: boolean;
  role?: string;
  super_admin?: boolean;
  admin?: boolean;
}

class InMemoryFirestoreMock {
  public docs = new Map<string, Record<string, any>>();
  public throwUsersGet = false;
  public writesCount = 0;

  seed(docPath: string, data: Record<string, any>) {
    this.docs.set(docPath, structuredClone(data));
  }

  getDocData(docPath: string) {
    return this.docs.get(docPath);
  }

  private makeDocRef(docPath: string): any {
    return {
      id: docPath.split('/').pop()!,
      path: docPath,
      get: async () => {
        if (this.throwUsersGet && docPath.startsWith('users/')) {
          throw new Error('Firestore connection timeout (simulated lookup failure)');
        }
        const data = this.docs.get(docPath);
        return {
          id: docPath.split('/').pop()!,
          exists: data !== undefined,
          data: () => (data ? structuredClone(data) : undefined)
        };
      },
      set: async (payload: Record<string, any>, options?: { merge?: boolean }) => {
        this.writesCount += 1;
        const existing = options?.merge ? (this.docs.get(docPath) || {}) : {};
        this.docs.set(docPath, { ...existing, ...structuredClone(payload) });
      },
      delete: async () => {
        this.writesCount += 1;
        this.docs.delete(docPath);
      },
      collection: (subName: string) => this.collection(`${docPath}/${subName}`)
    };
  }

  collection(colPath: string): any {
    const queryRows = (
      filters: Array<{ field: string; op: string; value: any }>,
      limitCount?: number
    ) => {
      const prefix = `${colPath}/`;
      const matched: Array<{ id: string; ref: any; data: () => Record<string, any> }> = [];
      for (const [docPath, value] of this.docs.entries()) {
        if (!docPath.startsWith(prefix)) continue;
        const remainder = docPath.slice(prefix.length);
        if (remainder.includes('/')) continue; // direct children only
        let pass = true;
        for (const f of filters) {
          const fieldVal = value[f.field];
          if (f.op === '==' && fieldVal !== f.value) pass = false;
          if (f.op === 'in' && (!Array.isArray(f.value) || !f.value.includes(fieldVal))) pass = false;
        }
        if (pass) {
          const ref = this.makeDocRef(docPath);
          matched.push({
            id: remainder,
            ref,
            data: () => structuredClone(value)
          });
        }
      }
      const sliced = typeof limitCount === 'number' ? matched.slice(0, limitCount) : matched;
      return {
        empty: sliced.length === 0,
        size: sliced.length,
        docs: sliced
      };
    };

    const makeQuery = (filters: Array<{ field: string; op: string; value: any }> = [], limitCount?: number): any => ({
      where: (field: string, op: string, value: any) =>
        makeQuery([...filters, { field, op, value }], limitCount),
      limit: (n: number) => makeQuery(filters, n),
      get: async () => queryRows(filters, limitCount)
    });

    return {
      doc: (id: string) => this.makeDocRef(`${colPath}/${id}`),
      where: (field: string, op: string, value: any) => makeQuery([{ field, op, value }]),
      limit: (n: number) => makeQuery([], n),
      get: async () => queryRows([])
    };
  }

  batch() {
    const ops: Array<() => void> = [];
    return {
      delete: (ref: any) => {
        ops.push(() => {
          this.writesCount += 1;
          this.docs.delete(ref.path);
        });
      },
      commit: async () => {
        for (const fn of ops) fn();
      }
    };
  }
}

class MockFirebaseAuth {
  public tokenMap = new Map<string, MockTokenClaims>();
  public usersByEmail = new Map<string, { uid: string; email: string }>();
  public createdUsers: Array<{ uid: string; email: string; displayName?: string }> = [];

  registerToken(token: string, claims: MockTokenClaims) {
    this.tokenMap.set(token, claims);
    if (claims.email) {
      this.usersByEmail.set(claims.email, { uid: claims.uid, email: claims.email });
    }
  }

  async verifyIdToken(token: string) {
    const found = this.tokenMap.get(token);
    if (!found) {
      throw new Error('Firebase ID token verification failed');
    }
    return found;
  }

  async getUserByEmail(email: string) {
    const u = this.usersByEmail.get(email);
    if (!u) {
      throw new Error('User not found');
    }
    return u;
  }

  async createUser(params: { email: string; displayName?: string }) {
    const uid = `created-${this.createdUsers.length + 1}`;
    this.createdUsers.push({ uid, email: params.email, displayName: params.displayName });
    this.usersByEmail.set(params.email, { uid, email: params.email });
    return { uid };
  }
}

function makeJwtToken(tag: string): string {
  const b64Tag = Buffer.from(tag).toString('base64url').padEnd(12, 'a');
  return `header_${b64Tag}.${b64Tag}_payload.${b64Tag}_sig`;
}

async function startTestServer(db: InMemoryFirestoreMock | null, auth: MockFirebaseAuth | null) {
  const app = createApp({ adminDb: db as any, adminAuth: auth as any });
  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', () => resolve()));
  const port = (server.address() as AddressInfo).port;
  const baseUrl = `http://127.0.0.1:${port}`;
  return { server, baseUrl };
}

describe('Phase 4A-2 — Real Server HTTP Authorization Hardening Integration Tests', () => {
  let db: InMemoryFirestoreMock;
  let auth: MockFirebaseAuth;
  let server: http.Server | null = null;
  let baseUrl = '';

  beforeEach(async () => {
    db = new InMemoryFirestoreMock();
    auth = new MockFirebaseAuth();
    const started = await startTestServer(db, auth);
    server = started.server;
    baseUrl = started.baseUrl;
  });

  afterEach(async () => {
    if (server) {
      await new Promise<void>((resolve) => server!.close(() => resolve()));
      server = null;
    }
  });

  describe('1. Email-Based Privilege Escalation Removal', () => {
    it('rejects ellixorrr@gmail.com and ellic.admin11@gmail.com when Firestore users/{uid} lacks an admin role', async () => {
      const tokenSuperEmailCustomer = makeJwtToken('super-email-cust');
      const tokenEllixEmailMissingDoc = makeJwtToken('ellix-email-none');

      auth.registerToken(tokenSuperEmailCustomer, {
        uid: 'uid-bootstrap-1',
        email: 'ellixorrr@gmail.com',
        email_verified: true,
        role: 'super_admin' // Stale or forged token claim
      });
      // Authoritative Firestore record is only customer
      db.seed('users/uid-bootstrap-1', {
        uid: 'uid-bootstrap-1',
        email: 'ellixorrr@gmail.com',
        role: 'customer',
        status: 'active'
      });

      auth.registerToken(tokenEllixEmailMissingDoc, {
        uid: 'uid-bootstrap-2',
        email: 'ellic.admin11@gmail.com',
        email_verified: true
      });
      // Intentionally NO users/uid-bootstrap-2 document in Firestore

      for (const token of [tokenSuperEmailCustomer, tokenEllixEmailMissingDoc]) {
        const resTeam = await fetch(`${baseUrl}/api/admin/team`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        expect(resTeam.status).toBe(403);

        const resCreateTeam = await fetch(`${baseUrl}/api/admin/team/create`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ name: 'Rogue', email: 'rogue@example.com' })
        });
        expect(resCreateTeam.status).toBe(403);

        const resRevoke = await fetch(`${baseUrl}/api/admin/team/revoke`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ uid: 'some-admin' })
        });
        expect(resRevoke.status).toBe(403);

        const resRole = await fetch(`${baseUrl}/api/admin/users/role`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ uid: 'target-1', newRole: 'super_admin' })
        });
        expect(resRole.status).toBe(403);

        const resStoreStatus = await fetch(`${baseUrl}/api/admin/stores/status`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ storeId: 'store-1', isPaused: true })
        });
        expect(resStoreStatus.status).toBe(403);

        const resSubStatus = await fetch(`${baseUrl}/api/admin/subscription/status`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ clientId: 'client-1', status: 'active' })
        });
        expect(resSubStatus.status).toBe(403);
      }

      expect(db.writesCount).toBe(0);
    });
  });

  describe('2. Fail-Closed Authorization Lookup on Firestore Errors & Stale Claims', () => {
    it('fails closed with 503 AUTHORIZATION_LOOKUP_FAILED when Firestore users/{uid}.get() throws even if JWT claims assert super_admin', async () => {
      const token = makeJwtToken('stale-super-claim');
      auth.registerToken(token, {
        uid: 'uid-admin-1',
        email: 'admin@example.com',
        email_verified: true,
        role: 'super_admin',
        super_admin: true
      });
      db.throwUsersGet = true;

      const endpoints: Array<{ method: string; path: string; body?: any }> = [
        { method: 'GET', path: '/api/admin/team' },
        { method: 'POST', path: '/api/admin/team/create', body: { name: 'X', email: 'x@example.com' } },
        { method: 'POST', path: '/api/admin/team/revoke', body: { uid: 'u2' } },
        { method: 'POST', path: '/api/admin/users/role', body: { uid: 'u2', newRole: 'client' } },
        { method: 'POST', path: '/api/admin/stores/status', body: { storeId: 'store-1', isPaused: true } },
        { method: 'POST', path: '/api/admin/subscription/status', body: { clientId: 'c1', status: 'active' } },
        { method: 'POST', path: '/api/subscription/create-checkout', body: { clientId: 'c1' } },
        { method: 'POST', path: '/api/admin/tenant/purge', body: { clientId: 'c1' } }
      ];

      for (const ep of endpoints) {
        const res = await fetch(`${baseUrl}${ep.path}`, {
          method: ep.method,
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: ep.body ? JSON.stringify(ep.body) : undefined
        });
        expect(res.status).toBe(503);
        const json = await res.json();
        expect(json.code).toBe('AUTHORIZATION_LOOKUP_FAILED');
      }

      expect(db.writesCount).toBe(0);
    });

    it('fails closed with 503 when adminDb is null on protected routes and sets caller.lookupFailed in getAuthenticatedCaller', async () => {
      await new Promise<void>((resolve) => server!.close(() => resolve()));
      const started = await startTestServer(null, auth);
      server = started.server;
      baseUrl = started.baseUrl;

      const token = makeJwtToken('null-db-token');
      auth.registerToken(token, {
        uid: 'uid-1',
        email: 'ellixorrr@gmail.com',
        email_verified: true,
        role: 'super_admin'
      });

      const res = await fetch(`${baseUrl}/api/admin/stores/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ storeId: 'store-1', isPaused: true })
      });
      expect(res.status).toBe(503);

      const caller = await getAuthenticatedCaller(
        { headers: { authorization: `Bearer ${token}` } } as any,
        { adminAuth: auth as any, adminDb: null }
      );
      expect(caller).not.toBeNull();
      expect(caller!.role).toBe('unauthorized');
      expect(caller!.lookupFailed).toBe(true);
    });

    it('rejects unauthenticated or malformed tokens with 401 before any role check', async () => {
      const resNoAuth = await fetch(`${baseUrl}/api/admin/stores/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ storeId: 'store-1', isPaused: true })
      });
      expect(resNoAuth.status).toBe(401);

      const resBadToken = await fetch(`${baseUrl}/api/admin/team`, {
        headers: { Authorization: `Bearer ${VALID_JWT}` }
      });
      expect(resBadToken.status).toBe(401);
    });
  });

  describe('3. Inactive, Disabled, Suspended & Revoked Account Enforcement', () => {
    it('blocks inactive/disabled/revoked admin accounts across ALL admin endpoints including /api/admin/stores/status', async () => {
      const inactiveVariants = [
        { role: 'super_admin', active: false, status: 'active' },
        { role: 'super_admin', isActive: false, status: 'active' },
        { role: 'ellix_admin', disabled: true, status: 'active' },
        { role: 'ellix_admin', status: 'suspended' },
        { role: 'ellix_admin', status: 'revoked' },
        { role: 'client', clientId: 'client-1', status: 'inactive' }
      ];

      for (let i = 0; i < inactiveVariants.length; i++) {
        const uid = `uid-inactive-${i}`;
        const token = makeJwtToken(`inactive-${i}`);
        auth.registerToken(token, { uid, email: `inactive${i}@example.com`, email_verified: true });
        db.seed(`users/${uid}`, { uid, ...inactiveVariants[i] });

        const resStores = await fetch(`${baseUrl}/api/admin/stores/status`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ storeId: 'store-1', isPaused: true })
        });
        expect(resStores.status).toBe(403);

        const resRole = await fetch(`${baseUrl}/api/admin/users/role`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ uid: 'target', newRole: 'client' })
        });
        expect(resRole.status).toBe(403);

        const resTeam = await fetch(`${baseUrl}/api/admin/team`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        expect(resTeam.status).toBe(403);

        const resCheckout = await fetch(`${baseUrl}/api/subscription/create-checkout`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ clientId: 'client-1' })
        });
        expect(resCheckout.status).toBe(403);
      }

      expect(db.writesCount).toBe(0);
    });
  });

  describe('4. Role Hierarchy, Self-Protection & Tenant Isolation Enforcement', () => {
    it('enforces super_admin vs ellix_admin hierarchy on team & user role endpoints', async () => {
      const superToken = makeJwtToken('real-super-admin');
      const ellixToken = makeJwtToken('real-ellix-admin');

      auth.registerToken(superToken, { uid: 'uid-super', email: 'root@company.com', email_verified: true });
      db.seed('users/uid-super', { uid: 'uid-super', email: 'root@company.com', role: 'super_admin', status: 'active' });

      auth.registerToken(ellixToken, { uid: 'uid-ellix', email: 'ops@company.com', email_verified: true });
      db.seed('users/uid-ellix', { uid: 'uid-ellix', email: 'ops@company.com', role: 'ellix_admin', status: 'active' });

      db.seed('users/uid-merchant', { uid: 'uid-merchant', email: 'shop@example.com', role: 'customer', status: 'active' });

      // ellix_admin CANNOT list/create/revoke admin team
      expect((await fetch(`${baseUrl}/api/admin/team`, { headers: { Authorization: `Bearer ${ellixToken}` } })).status).toBe(403);
      expect((await fetch(`${baseUrl}/api/admin/team/create`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${ellixToken}` },
        body: JSON.stringify({ name: 'New Admin', email: 'newadmin@company.com' })
      })).status).toBe(403);

      // ellix_admin CANNOT elevate self or others to super_admin or ellix_admin
      expect((await fetch(`${baseUrl}/api/admin/users/role`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${ellixToken}` },
        body: JSON.stringify({ uid: 'uid-ellix', newRole: 'super_admin' })
      })).status).toBe(403);

      // ellix_admin CANNOT modify existing super_admin
      expect((await fetch(`${baseUrl}/api/admin/users/role`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${ellixToken}` },
        body: JSON.stringify({ uid: 'uid-super', newRole: 'customer' })
      })).status).toBe(403);

      // ellix_admin CAN assign client role and pause a store
      const promoteClient = await fetch(`${baseUrl}/api/admin/users/role`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${ellixToken}` },
        body: JSON.stringify({ uid: 'uid-merchant', newRole: 'client' })
      });
      expect(promoteClient.status).toBe(200);
      expect(db.getDocData('users/uid-merchant')?.role).toBe('client');

      const pauseStore = await fetch(`${baseUrl}/api/admin/stores/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${ellixToken}` },
        body: JSON.stringify({ storeId: 'store-99', isPaused: true, reason: 'Overdue invoice' })
      });
      expect(pauseStore.status).toBe(200);
      expect(db.getDocData('stores/store-99')?.status).toBe('paused');

      // super_admin CAN invite an ellix_admin, list team, and revoke ellix_admin (but not self or another super_admin)
      const inviteRes = await fetch(`${baseUrl}/api/admin/team/create`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${superToken}` },
        body: JSON.stringify({ name: 'Ops Two', email: 'ops2@company.com', department: 'Support' })
      });
      expect(inviteRes.status).toBe(200);
      const invitedUid = (await inviteRes.json()).admin.uid;
      expect(db.getDocData(`users/${invitedUid}`)?.active).toBe(true);

      const listRes = await fetch(`${baseUrl}/api/admin/team`, {
        headers: { Authorization: `Bearer ${superToken}` }
      });
      expect(listRes.status).toBe(200);
      const teamJson = await listRes.json();
      expect(teamJson.team.some((m: any) => m.uid === invitedUid)).toBe(true);

      // Revoking super_admin (self) fails cleanly with 400
      const selfRevoke = await fetch(`${baseUrl}/api/admin/team/revoke`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${superToken}` },
        body: JSON.stringify({ uid: 'uid-super' })
      });
      expect(selfRevoke.status).toBe(400);

      // Revoking invited ellix_admin succeeds and sets active/isActive false + disabled true + status revoked
      const revokeRes = await fetch(`${baseUrl}/api/admin/team/revoke`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${superToken}` },
        body: JSON.stringify({ uid: invitedUid })
      });
      expect(revokeRes.status).toBe(200);
      expect(db.getDocData(`users/${invitedUid}`)?.status).toBe('revoked');
      expect(db.getDocData(`users/${invitedUid}`)?.active).toBe(false);
      expect(db.getDocData(`users/${invitedUid}`)?.disabled).toBe(true);
    });

    it('enforces client tenant isolation on subscription checkout & tenant purge', async () => {
      const clientToken = makeJwtToken('client-a-tok');
      const clientNoTenantToken = makeJwtToken('client-no-tenant');
      const crewToken = makeJwtToken('crew-a-tok');

      auth.registerToken(clientToken, { uid: 'uid-ca', email: 'owner@storea.com', email_verified: true });
      db.seed('users/uid-ca', { uid: 'uid-ca', role: 'client', clientId: 'client-a', status: 'active' });
      db.seed('stores/store-a1', { id: 'store-a1', clientId: 'client-a', name: 'Store A1' });
      db.seed('stores/store-a1/products/p1', { id: 'p1', name: 'Milk' });

      auth.registerToken(clientNoTenantToken, { uid: 'uid-c0', email: 'unlinked@example.com', email_verified: true });
      db.seed('users/uid-c0', { uid: 'uid-c0', role: 'client', status: 'active' });

      auth.registerToken(crewToken, { uid: 'uid-crew', email: 'cashier@storea.com', email_verified: true });
      db.seed('users/uid-crew', { uid: 'uid-crew', role: 'crew', clientId: 'client-a', storeId: 'store-a1', status: 'active' });

      // Cross-tenant checkout and purge are blocked
      const crossCheckout = await fetch(`${baseUrl}/api/subscription/create-checkout`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${clientToken}` },
        body: JSON.stringify({ clientId: 'client-b' })
      });
      expect(crossCheckout.status).toBe(403);
      expect((await crossCheckout.json()).code).toBe('TENANT_ISOLATION_VIOLATION');

      const crossPurge = await fetch(`${baseUrl}/api/admin/tenant/purge`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${clientToken}` },
        body: JSON.stringify({ clientId: 'client-b' })
      });
      expect(crossPurge.status).toBe(403);

      // Client without clientId fails closed
      const missingTenantCheckout = await fetch(`${baseUrl}/api/subscription/create-checkout`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${clientNoTenantToken}` },
        body: JSON.stringify({ clientId: 'client-a' })
      });
      expect(missingTenantCheckout.status).toBe(403);
      expect((await missingTenantCheckout.json()).code).toBe('MISSING_TRUSTED_TENANT_ID');

      // Crew cannot checkout or purge
      expect((await fetch(`${baseUrl}/api/subscription/create-checkout`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${crewToken}` },
        body: JSON.stringify({ clientId: 'client-a' })
      })).status).toBe(403);
      expect((await fetch(`${baseUrl}/api/admin/tenant/purge`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${crewToken}` },
        body: JSON.stringify({ clientId: 'client-a' })
      })).status).toBe(403);

      // Client CAN checkout and purge own tenant
      const ownCheckout = await fetch(`${baseUrl}/api/subscription/create-checkout`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${clientToken}` },
        body: JSON.stringify({ clientId: 'client-a' })
      });
      expect(ownCheckout.status).toBe(200);
      expect((await ownCheckout.json()).clientId).toBe('client-a');

      const ownPurge = await fetch(`${baseUrl}/api/subscription/cancel-and-purge`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${clientToken}` },
        body: JSON.stringify({ clientId: 'client-a' })
      });
      expect(ownPurge.status).toBe(200);
      expect(db.getDocData('stores/store-a1')).toBeUndefined();
      expect(db.getDocData('stores/store-a1/products/p1')).toBeUndefined();
      expect(db.getDocData('clients/client-a/subscription/current')?.status).toBe('cancelled');
    });
  });
});
