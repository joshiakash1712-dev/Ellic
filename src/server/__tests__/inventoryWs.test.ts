import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import http from 'http';
import { WebSocket } from 'ws';
import { createInventoryWebSocketManager } from '../inventoryWs';
import type { Product, WholesalerProduct, RestockOrder, CustomerOrder, POSInvoice } from '../../types';

interface TestClient {
  ws: WebSocket;
  messages: any[];
  waitFor: (predicate: (msg: any) => boolean, timeoutMs?: number) => Promise<any>;
  send: (payload: Record<string, any>) => void;
  close: () => Promise<void>;
}

function makeProduct(overrides: Partial<Product> = {}): Product {
  return {
    id: 'prod-1',
    storeId: 'store-1',
    name: 'India Gate Basmati Rice 5kg',
    barcode: '8901234567890',
    qrCode: 'QR-8901234567890',
    category: 'Grains',
    brand: 'India Gate',
    purchasePrice: 420,
    sellingPrice: 540,
    mrp: 599,
    stock: 10,
    minThreshold: 5,
    taxRate: 5,
    unit: 'bag',
    sharedWithWholesalers: true,
    ...overrides
  };
}

function makeWholesalerProduct(overrides: Partial<WholesalerProduct> = {}): WholesalerProduct {
  return {
    id: 'prod-1',
    wholesalerId: 'ws-101',
    name: 'India Gate Basmati Rice 5kg',
    category: 'Grains',
    brand: 'India Gate',
    moq: 10,
    wholesalePrice: 410,
    mrp: 599,
    tierPrices: [{ minQty: 10, price: 410 }],
    stockAvailable: 100,
    unit: 'bag',
    ...overrides
  };
}

async function connectTestClient(url: string): Promise<TestClient> {
  const ws = new WebSocket(url);
  const messages: any[] = [];
  const waiters: Array<{
    predicate: (msg: any) => boolean;
    resolve: (msg: any) => void;
    reject: (err: Error) => void;
    timer: ReturnType<typeof setTimeout>;
  }> = [];

  ws.on('message', raw => {
    const msg = JSON.parse(raw.toString());
    messages.push(msg);
    for (let i = waiters.length - 1; i >= 0; i--) {
      const waiter = waiters[i];
      if (waiter.predicate(msg)) {
        clearTimeout(waiter.timer);
        waiters.splice(i, 1);
        waiter.resolve(msg);
      }
    }
  });

  await new Promise<void>((resolve, reject) => {
    ws.once('open', () => resolve());
    ws.once('error', err => reject(err));
  });

  const waitFor = (predicate: (msg: any) => boolean, timeoutMs = 3000) => {
    const existing = messages.find(predicate);
    if (existing) {
      return Promise.resolve(existing);
    }
    return new Promise<any>((resolve, reject) => {
      const timer = setTimeout(() => {
        const idx = waiters.findIndex(w => w.timer === timer);
        if (idx >= 0) waiters.splice(idx, 1);
        reject(new Error(`Timed out waiting for WebSocket message (${timeoutMs}ms)`));
      }, timeoutMs);
      waiters.push({ predicate, resolve, reject, timer });
    });
  };

  const send = (payload: Record<string, any>) => {
    ws.send(JSON.stringify(payload));
  };

  const close = async () => {
    if (ws.readyState === WebSocket.CLOSED) return;
    await new Promise<void>(resolve => {
      ws.once('close', () => resolve());
      ws.close();
    });
  };

  return { ws, messages, waitFor, send, close };
}

describe('Real-Time WebSocket Inventory Synchronization', () => {
  let server: http.Server;
  let wsManager: ReturnType<typeof createInventoryWebSocketManager>;
  let wsUrl: string;
  const openClients: TestClient[] = [];

  beforeEach(async () => {
    server = http.createServer();
    wsManager = createInventoryWebSocketManager({
      server,
      adminDb: null,
      adminAuth: null,
      path: '/ws/inventory',
      heartbeatIntervalMs: 60000,
      allowUnauthenticatedLiveForTests: true
    });
    await new Promise<void>(resolve => {
      server.listen(0, '127.0.0.1', () => resolve());
    });
    const addr = server.address();
    if (!addr || typeof addr === 'string') {
      throw new Error('Failed to bind test HTTP server');
    }
    wsUrl = `ws://127.0.0.1:${addr.port}/ws/inventory`;
  });

  afterEach(async () => {
    for (const c of openClients) {
      await c.close();
    }
    openClients.length = 0;
    await wsManager.close();
    await new Promise<void>(resolve => server.close(() => resolve()));
  });

  const joinParty = async (
    party: 'retailer' | 'wholesaler' | 'customer',
    initialProducts: Product[] = [makeProduct()],
    extra: Record<string, any> = {}
  ) => {
    const client = await connectTestClient(wsUrl);
    openClients.push(client);
    client.send({
      type: 'join',
      mode: 'demo',
      storeId: 'store-1',
      party,
      initialState: {
        products: initialProducts,
        wholesalerProducts: [makeWholesalerProduct()],
        restockOrders: [],
        customerOrders: []
      },
      ...extra
    });
    const snapshot = await client.waitFor(m => m.type === 'inventory:snapshot');
    return { client, snapshot };
  };

  it('propagates POS sales immediately to Retailer, Wholesaler, and Customer while stripping customer purchasePrice', async () => {
    const { client: retailer, snapshot: retailerSnap } = await joinParty('retailer', [
      makeProduct({ id: 'prod-shared', stock: 10, sharedWithWholesalers: true, purchasePrice: 400 }),
      makeProduct({ id: 'prod-private', name: 'Private Tea', stock: 8, sharedWithWholesalers: false, purchasePrice: 250 })
    ]);
    const { client: wholesaler, snapshot: wholesalerSnap } = await joinParty('wholesaler');
    const { client: customer, snapshot: customerSnap } = await joinParty('customer');

    expect(retailerSnap.products).toHaveLength(2);
    // Wholesaler sees only shared products
    expect(wholesalerSnap.products.map((p: Product) => p.id)).toEqual(['prod-shared']);
    // Customer never receives purchasePrice
    expect(customerSnap.products.find((p: Product) => p.id === 'prod-shared')?.purchasePrice).toBe(0);

    const invoice: POSInvoice = {
      id: 'inv-1',
      invoiceNumber: 'INV-001',
      storeId: 'store-1',
      storeName: 'Ellic Mart',
      storeGSTIN: '27AAACE1234F1Z5',
      storeAddress: 'Worli, Mumbai',
      customerName: 'Walk-in',
      customerPhone: '+91 99999 00000',
      date: '2026-11-13 10:00',
      isGSTInvoice: true,
      items: [
        {
          productId: 'prod-shared',
          productName: 'India Gate Basmati Rice 5kg',
          quantity: 4,
          unitPrice: 540,
          discount: 0,
          taxRate: 5,
          taxAmount: 108,
          total: 2268
        }
      ],
      subtotal: 2160,
      discountTotal: 0,
      cgst: 54,
      sgst: 54,
      igst: 0,
      grandTotal: 2268,
      paymentMethod: 'upi',
      loyaltyPointsEarned: 0,
      loyaltyPointsRedeemed: 0
    };

    retailer.send({
      type: 'pos:sale',
      requestId: 'req-sale-1',
      invoice
    });

    const [ack, retailerDelta, wholesalerDelta, customerDelta] = await Promise.all([
      retailer.waitFor(m => m.type === 'mutation:ack' && m.requestId === 'req-sale-1'),
      retailer.waitFor(m => m.type === 'inventory:delta' && m.source === 'pos:sale'),
      wholesaler.waitFor(m => m.type === 'inventory:delta' && m.source === 'pos:sale'),
      customer.waitFor(m => m.type === 'inventory:delta' && m.source === 'pos:sale')
    ]);

    expect(ack.ok).toBe(true);
    expect(retailerDelta.updatedProducts[0].stock).toBe(6);
    expect(wholesalerDelta.updatedProducts[0].stock).toBe(6);
    expect(customerDelta.updatedProducts[0].stock).toBe(6);
    expect(customerDelta.updatedProducts[0].purchasePrice).toBe(0);

    // Toggling sharedWithWholesalers=false immediately removes product from wholesaler view
    retailer.send({
      type: 'product:upsert',
      requestId: 'req-unshare',
      product: makeProduct({ id: 'prod-shared', stock: 6, sharedWithWholesalers: false })
    });
    const unshareDelta = await wholesaler.waitFor(
      m => m.type === 'inventory:delta' && m.source === 'product:upsert'
    );
    expect(unshareDelta.updatedProducts).toEqual([]);
    expect(unshareDelta.removedProductIds).toEqual(['prod-shared']);
  });

  it('prevents overselling under concurrent POS sale and Customer order race conditions', async () => {
    const { client: retailer } = await joinParty('retailer', [makeProduct({ id: 'prod-race', stock: 3 })]);
    const { client: customer } = await joinParty('customer');

    const invoice: POSInvoice = {
      id: 'inv-race',
      invoiceNumber: 'INV-RACE',
      storeId: 'store-1',
      storeName: 'Ellic Mart',
      storeGSTIN: '27AAACE1234F1Z5',
      storeAddress: 'Worli, Mumbai',
      customerName: 'Walk-in',
      customerPhone: '+91 99999 00000',
      date: '2026-11-13 10:05',
      isGSTInvoice: true,
      items: [
        {
          productId: 'prod-race',
          productName: 'India Gate Basmati Rice 5kg',
          quantity: 2,
          unitPrice: 540,
          discount: 0,
          taxRate: 5,
          taxAmount: 54,
          total: 1134
        }
      ],
      subtotal: 1080,
      discountTotal: 0,
      cgst: 27,
      sgst: 27,
      igst: 0,
      grandTotal: 1134,
      paymentMethod: 'cash',
      loyaltyPointsEarned: 0,
      loyaltyPointsRedeemed: 0
    };

    const customerOrder: CustomerOrder = {
      id: 'co-race',
      orderNumber: 'ORD-RACE',
      customerId: 'cust-1',
      customerName: 'Rahul',
      customerPhone: '+91 98211 22334',
      storeId: 'store-1',
      storeName: 'Ellic Mart',
      orderType: 'pickup',
      items: [
        {
          productId: 'prod-race',
          productName: 'India Gate Basmati Rice 5kg',
          quantity: 2,
          unitPrice: 540
        }
      ],
      totalAmount: 1080,
      paymentStatus: 'paid_online',
      paymentMethod: 'UPI',
      orderStatus: 'placed',
      createdAt: '2026-11-13 10:05',
      pickupQrCode: 'QR-RACE',
      stockReserved: true
    };

    // Dispatch both 2-unit orders simultaneously when total stock is 3
    retailer.send({ type: 'pos:sale', requestId: 'race-pos', invoice });
    customer.send({ type: 'customer:order_create', requestId: 'race-cust', order: customerOrder });

    const [posResult, custResult] = await Promise.all([
      retailer.waitFor(m => m.requestId === 'race-pos' && (m.type === 'mutation:ack' || m.type === 'inventory:rejected')),
      customer.waitFor(m => m.requestId === 'race-cust' && (m.type === 'mutation:ack' || m.type === 'inventory:rejected'))
    ]);

    const outcomes = [posResult, custResult];
    const successes = outcomes.filter(o => o.type === 'mutation:ack');
    const rejections = outcomes.filter(o => o.type === 'inventory:rejected');

    expect(successes).toHaveLength(1);
    expect(rejections).toHaveLength(1);
    expect(rejections[0].code).toBe('INSUFFICIENT_STOCK');
    expect(rejections[0].availableStock).toBe(1);

    // Authoritative stock must be exactly 1 (never negative)
    const room = wsManager.rooms.get('demo:store-1');
    expect(room?.products.get('prod-race')?.stock).toBe(1);
  });

  it('synchronizes wholesaler delivery restock once (idempotently) and updates wholesaler bulk catalog stock', async () => {
    const { client: retailer } = await joinParty('retailer', [makeProduct({ id: 'prod-1', stock: 4 })]);
    const { client: wholesaler } = await joinParty('wholesaler');
    const { client: customer } = await joinParty('customer');

    const order: RestockOrder = {
      id: 'ro-1',
      retailerStoreId: 'store-1',
      retailerName: 'Ellic Mart',
      wholesalerId: 'ws-101',
      wholesalerName: 'Metro Mega Distribution',
      productId: 'prod-1',
      productName: 'India Gate Basmati Rice 5kg',
      suggestedQty: 15,
      quotedQty: 15,
      quotedUnitPrice: 410,
      totalQuotedAmount: 6150,
      status: 'dispatched',
      createdAt: '2026-11-13 10:00'
    };

    retailer.send({ type: 'restock:order_upsert', requestId: 'req-ro-up', order });
    await wholesaler.waitFor(m => m.type === 'restock:updated' && m.order.id === 'ro-1');

    wholesaler.send({
      type: 'restock:order_status',
      requestId: 'req-ro-delivered-1',
      orderId: 'ro-1',
      status: 'delivered'
    });

    const [ack, retailerDelta, customerDelta, wsCatalogDelta] = await Promise.all([
      wholesaler.waitFor(m => m.type === 'mutation:ack' && m.requestId === 'req-ro-delivered-1'),
      retailer.waitFor(m => m.type === 'inventory:delta' && m.source === 'restock:delivered'),
      customer.waitFor(m => m.type === 'inventory:delta' && m.source === 'restock:delivered'),
      retailer.waitFor(m => m.type === 'wholesaler_catalog:delta')
    ]);

    expect(ack.ok).toBe(true);
    expect(retailerDelta.updatedProducts[0].stock).toBe(19);
    expect(customerDelta.updatedProducts[0].stock).toBe(19);
    expect(wsCatalogDelta.updatedWholesalerProducts[0].stockAvailable).toBe(85);

    // Duplicate delivered status with different requestId must NOT double-credit stock
    wholesaler.send({
      type: 'restock:order_status',
      requestId: 'req-ro-delivered-2',
      orderId: 'ro-1',
      status: 'delivered'
    });
    const ack2 = await wholesaler.waitFor(m => m.type === 'mutation:ack' && m.requestId === 'req-ro-delivered-2');
    expect(ack2.data.updatedProducts).toHaveLength(0);
    expect(wsManager.rooms.get('demo:store-1')?.products.get('prod-1')?.stock).toBe(19);
  });

  it('restores stock on customer order cancellation once and propagates across all connected parties', async () => {
    const { client: retailer } = await joinParty('retailer', [makeProduct({ id: 'prod-1', stock: 10 })]);
    const { client: wholesaler } = await joinParty('wholesaler');
    const { client: customer } = await joinParty('customer');

    const custOrder: CustomerOrder = {
      id: 'co-cancel-1',
      orderNumber: 'ORD-C1',
      customerId: 'cust-1',
      customerName: 'Rahul',
      customerPhone: '+91 98211 22334',
      storeId: 'store-1',
      storeName: 'Ellic Mart',
      orderType: 'pickup',
      items: [{ productId: 'prod-1', productName: 'India Gate Basmati Rice 5kg', quantity: 3, unitPrice: 540 }],
      totalAmount: 1620,
      paymentStatus: 'paid_online',
      paymentMethod: 'UPI',
      orderStatus: 'placed',
      createdAt: '2026-11-13 10:10',
      pickupQrCode: 'QR-C1',
      stockReserved: true
    };

    customer.send({ type: 'customer:order_create', requestId: 'req-co-1', order: custOrder });
    await Promise.all([
      retailer.waitFor(m => m.type === 'inventory:delta' && m.source === 'customer:order_create'),
      wholesaler.waitFor(m => m.type === 'inventory:delta' && m.source === 'customer:order_create')
    ]);
    expect(wsManager.rooms.get('demo:store-1')?.products.get('prod-1')?.stock).toBe(7);

    customer.send({
      type: 'customer:order_status',
      requestId: 'req-co-cancel-1',
      orderId: 'co-cancel-1',
      status: 'cancelled'
    });

    const [retailerRestore, wholesalerRestore, customerRestore] = await Promise.all([
      retailer.waitFor(m => m.type === 'inventory:delta' && m.source === 'customer:order_cancelled'),
      wholesaler.waitFor(m => m.type === 'inventory:delta' && m.source === 'customer:order_cancelled'),
      customer.waitFor(m => m.type === 'inventory:delta' && m.source === 'customer:order_cancelled')
    ]);

    expect(retailerRestore.updatedProducts[0].stock).toBe(10);
    expect(wholesalerRestore.updatedProducts[0].stock).toBe(10);
    expect(customerRestore.updatedProducts[0].stock).toBe(10);

    // Duplicate cancel should not restore twice
    customer.send({
      type: 'customer:order_status',
      requestId: 'req-co-cancel-2',
      orderId: 'co-cancel-1',
      status: 'cancelled'
    });
    const ackDupCancel = await customer.waitFor(m => m.type === 'mutation:ack' && m.requestId === 'req-co-cancel-2');
    expect(ackDupCancel.data.updatedProducts).toHaveLength(0);
    expect(wsManager.rooms.get('demo:store-1')?.products.get('prod-1')?.stock).toBe(10);
  });

  it('does not let a customer cancel a completed order or restore stock', async () => {
    const { client: retailer } = await joinParty('retailer', [makeProduct({ id: 'prod-done', stock: 10 })]);
    const { client: customer } = await joinParty('customer');

    const custOrder: CustomerOrder = {
      id: 'co-done-1',
      orderNumber: 'ORD-DONE-1',
      customerId: 'cust-1',
      customerName: 'Rahul',
      customerPhone: '+91 98211 22334',
      storeId: 'store-1',
      storeName: 'Ellic Mart',
      orderType: 'pickup',
      items: [{ productId: 'prod-done', productName: 'India Gate Basmati Rice 5kg', quantity: 2, unitPrice: 540 }],
      totalAmount: 1080,
      paymentStatus: 'paid_online',
      paymentMethod: 'UPI',
      orderStatus: 'placed',
      createdAt: '2026-11-13 10:20',
      pickupQrCode: 'QR-DONE-1',
      stockReserved: true
    };

    customer.send({ type: 'customer:order_create', requestId: 'req-done-create', order: custOrder });
    await retailer.waitFor(m => m.type === 'inventory:delta' && m.source === 'customer:order_create');
    expect(wsManager.rooms.get('demo:store-1')?.products.get('prod-done')?.stock).toBe(8);

    retailer.send({
      type: 'customer:order_status',
      requestId: 'req-done-complete',
      orderId: 'co-done-1',
      status: 'completed'
    });
    const completeAck = await retailer.waitFor(
      m => m.type === 'mutation:ack' && m.requestId === 'req-done-complete'
    );
    expect(completeAck.ok).toBe(true);
    expect(wsManager.rooms.get('demo:store-1')?.products.get('prod-done')?.stock).toBe(8);

    customer.send({
      type: 'customer:order_status',
      requestId: 'req-done-cancel',
      orderId: 'co-done-1',
      status: 'cancelled'
    });
    const cancelErr = await customer.waitFor(
      m => m.type === 'mutation:error' && m.requestId === 'req-done-cancel'
    );
    expect(cancelErr.code).toBe('FORBIDDEN');
    expect(wsManager.rooms.get('demo:store-1')?.products.get('prod-done')?.stock).toBe(8);
  });

  it('replays idempotent requestId acknowledgements cleanly and syncs state on client reconnect', async () => {
    const { client: retailer } = await joinParty('retailer', [makeProduct({ id: 'prod-1', stock: 12 })]);

    retailer.send({
      type: 'product:restock',
      requestId: 'req-restock-idemp',
      productId: 'prod-1',
      quantityAdded: 5
    });
    const ack1 = await retailer.waitFor(m => m.type === 'mutation:ack' && m.requestId === 'req-restock-idemp');
    expect(ack1.data.product.stock).toBe(17);

    // Retry same requestId (simulating reconnect flush)
    retailer.send({
      type: 'product:restock',
      requestId: 'req-restock-idemp',
      productId: 'prod-1',
      quantityAdded: 5
    });
    const ack2 = await retailer.waitFor(
      m => m.type === 'mutation:ack' && m.requestId === 'req-restock-idemp' && m.idempotentReplay === true
    );
    expect(ack2.data.product.stock).toBe(17);

    // Late-joining customer receives full updated snapshot immediately
    const { snapshot: lateCustomerSnap } = await joinParty('customer');
    expect(lateCustomerSnap.products.find((p: Product) => p.id === 'prod-1')?.stock).toBe(17);
  });

  it('requires authentication token for live rooms when test bypass is disabled', async () => {
    const strictServer = http.createServer();
    const strictWs = createInventoryWebSocketManager({
      server: strictServer,
      adminDb: null,
      adminAuth: null,
      path: '/ws/inventory',
      allowUnauthenticatedLiveForTests: false
    });
    await new Promise<void>(resolve => strictServer.listen(0, '127.0.0.1', () => resolve()));
    const addr = strictServer.address() as { port: number };

    try {
      const client = await connectTestClient(`ws://127.0.0.1:${addr.port}/ws/inventory`);
      client.send({
        type: 'join',
        mode: 'live',
        storeId: 'store-1',
        party: 'retailer'
      });
      const errMsg = await client.waitFor(m => m.type === 'error');
      expect(errMsg.code).toBe('UNAUTHORIZED');
      await client.close();
    } finally {
      await strictWs.close();
      await new Promise<void>(resolve => strictServer.close(() => resolve()));
    }
  });

  describe('Phase 4A Live WebSocket Multi-Tenant Store Authorization', () => {
    function makeMockFirestoreAndAuth(options: {
      tokens: Record<string, Record<string, any>>;
      users: Record<string, Record<string, any>>;
      stores: Record<string, Record<string, any>>;
    }) {
      const mockAdminAuth = {
        verifyIdToken: async (token: string) => {
          const decoded = options.tokens[token];
          if (!decoded) throw new Error('Invalid Firebase ID token');
          return decoded;
        }
      } as any;

      const mockAdminDb = {
        collection: (name: string) => ({
          doc: (docId: string) => ({
            get: async () => {
              const source =
                name === 'users'
                  ? options.users
                  : name === 'stores'
                  ? options.stores
                  : {};
              const record = source[docId];
              return {
                exists: Boolean(record),
                id: docId,
                data: () => (record ? { ...record } : undefined)
              };
            },
            collection: () => ({
              get: async () => ({ docs: [], empty: true, forEach: () => {} })
            })
          })
        })
      } as any;

      return { mockAdminAuth, mockAdminDb };
    }

    const TENANT_A_TOKEN = 'headerpart1.payloadtenantA1.signature1111';
    const TENANT_B_TOKEN = 'headerpart2.payloadtenantB1.signature2222';
    const CREW_UNASSIGNED_TOKEN = 'headerpart3.payloadcrewun1.signature3333';
    const CREW_ASSIGNED_TOKEN = 'headerpart4.payloadcrewok1.signature4444';
    const CLIENT_NO_ID_TOKEN = 'headerpart5.payloadnoid111.signature5555';

    it('rejects synthetic admin-token, missing storeId, cross-tenant clientId, and unassigned crew over live WS and verifyLiveJoinCaller', async () => {
      const { mockAdminAuth, mockAdminDb } = makeMockFirestoreAndAuth({
        tokens: {
          [TENANT_A_TOKEN]: { uid: 'uid-a', email: 'ownerA@store.com' },
          [TENANT_B_TOKEN]: { uid: 'uid-b', email: 'ownerB@store.com' },
          [CREW_UNASSIGNED_TOKEN]: { uid: 'uid-crew-empty', email: 'crew-empty@store.com' },
          [CREW_ASSIGNED_TOKEN]: { uid: 'uid-crew-ok', email: 'crew-ok@store.com' },
          [CLIENT_NO_ID_TOKEN]: { uid: 'uid-no-client', email: 'noclient@store.com' }
        },
        users: {
          'uid-a': { role: 'client', clientId: 'client-001', status: 'active' },
          'uid-b': { role: 'client', clientId: 'client-B', status: 'active' },
          'uid-crew-empty': { role: 'crew', clientId: 'client-001', assignedStoreIds: [], status: 'active' },
          'uid-crew-ok': { role: 'crew', clientId: 'client-A', assignedStoreIds: ['store-A'], status: 'active' },
          'uid-no-client': { role: 'client', status: 'active' }
        },
        stores: {
          'store-A': { id: 'store-A', name: 'Tenant A Flagship', clientId: 'client-A', ownerUid: 'uid-owner-A' },
          'store-B': { id: 'store-B', name: 'Tenant B Outlet', clientId: 'client-B', ownerUid: 'uid-b' }
        }
      });

      const tenantServer = http.createServer();
      const tenantWs = createInventoryWebSocketManager({
        server: tenantServer,
        adminDb: mockAdminDb,
        adminAuth: mockAdminAuth,
        path: '/ws/inventory',
        allowUnauthenticatedLiveForTests: false
      });

      await new Promise<void>(resolve => tenantServer.listen(0, '127.0.0.1', () => resolve()));
      const addr = tenantServer.address() as { port: number };
      const url = `ws://127.0.0.1:${addr.port}/ws/inventory`;

      try {
        // 1. Reject synthetic admin-token
        const synResult = await tenantWs.verifyLiveJoinCaller({
          idToken: 'admin-token',
          requestedParty: 'admin',
          storeId: 'store-A'
        });
        expect(synResult.ok).toBe(false);
        expect('code' in synResult && synResult.code).toBe('UNAUTHORIZED');

        // 2. Reject missing storeId in live join
        const wsNoStore = await connectTestClient(url);
        wsNoStore.send({
          type: 'join',
          mode: 'live',
          party: 'retailer',
          idToken: TENANT_B_TOKEN
        });
        const noStoreErr = await wsNoStore.waitFor(m => m.type === 'error');
        expect(noStoreErr.code).toBe('BAD_REQUEST');
        await wsNoStore.close();

        // 3. Reject Tenant A (even with client-001!) accessing Tenant B's store
        const crossTenantA = await tenantWs.verifyLiveJoinCaller({
          idToken: TENANT_A_TOKEN,
          requestedParty: 'retailer',
          storeId: 'store-B'
        });
        expect(crossTenantA.ok).toBe(false);
        expect('code' in crossTenantA && crossTenantA.code).toBe('FORBIDDEN');

        // 4. Reject Tenant B accessing Tenant A's store over WebSocket
        const wsCrossTenantB = await connectTestClient(url);
        wsCrossTenantB.send({
          type: 'join',
          mode: 'live',
          storeId: 'store-A',
          party: 'retailer',
          idToken: TENANT_B_TOKEN
        });
        const crossErr = await wsCrossTenantB.waitFor(m => m.type === 'error');
        expect(crossErr.code).toBe('FORBIDDEN');
        await wsCrossTenantB.close();

        // 5. Reject client with missing clientId or nonexistent store
        const missingClientId = await tenantWs.verifyLiveJoinCaller({
          idToken: CLIENT_NO_ID_TOKEN,
          requestedParty: 'retailer',
          storeId: 'store-A'
        });
        expect(missingClientId.ok).toBe(false);
        expect('code' in missingClientId && missingClientId.code).toBe('FORBIDDEN');

        const missingStore = await tenantWs.verifyLiveJoinCaller({
          idToken: TENANT_B_TOKEN,
          requestedParty: 'retailer',
          storeId: 'nonexistent-store'
        });
        expect(missingStore.ok).toBe(false);
        expect('code' in missingStore && missingStore.code).toBe('FORBIDDEN');

        // 6. Reject crew with empty assignedStoreIds (empty-array bypass must be blocked)
        const unassignedCrew = await tenantWs.verifyLiveJoinCaller({
          idToken: CREW_UNASSIGNED_TOKEN,
          requestedParty: 'retailer',
          storeId: 'store-A'
        });
        expect(unassignedCrew.ok).toBe(false);
        expect('code' in unassignedCrew && unassignedCrew.code).toBe('FORBIDDEN');

        // 7. Allow Tenant B owner to join their own authorized store-B
        const wsOwnerOk = await connectTestClient(url);
        wsOwnerOk.send({
          type: 'join',
          mode: 'live',
          storeId: 'store-B',
          party: 'retailer',
          idToken: TENANT_B_TOKEN
        });
        const ownerSnap = await wsOwnerOk.waitFor(m => m.type === 'inventory:snapshot');
        expect(ownerSnap.storeId).toBe('store-B');
        await wsOwnerOk.close();

        // 8. Allow assigned crew to join their assigned store-A
                const crewOk = await tenantWs.verifyLiveJoinCaller({
                  idToken: CREW_ASSIGNED_TOKEN,
                  requestedParty: 'retailer',
                  storeId: 'store-A'
                });
                expect(crewOk.ok).toBe(true);
                if (crewOk.ok && 'role' in crewOk) {
                  expect(crewOk.role).toBe('crew');
                  expect(crewOk.party).toBe('retailer');
                }
              } finally {
                await tenantWs.close();
                await new Promise<void>(resolve => tenantServer.close(() => resolve()));
              }
            });

            it('scopes customers and wholesalers to their own tenant or store assignment', async () => {
              const CUSTOMER_A_TOKEN = 'headerpart6.payloadcustA1.signature6666';
              const CUSTOMER_B_TOKEN = 'headerpart7.payloadcustB1.signature7777';
              const WHOLESALER_A_TOKEN = 'headerpart8.payloadwsA1.signature8888';

              const { mockAdminAuth, mockAdminDb } = makeMockFirestoreAndAuth({
                tokens: {
                  [CUSTOMER_A_TOKEN]: { uid: 'uid-customer-a', email: 'customer-a@example.com' },
                  [CUSTOMER_B_TOKEN]: { uid: 'uid-customer-b', email: 'customer-b@example.com' },
                  [WHOLESALER_A_TOKEN]: { uid: 'uid-wholesaler-a', email: 'wholesaler-a@example.com' }
                },
                users: {
                  'uid-customer-a': { role: 'customer', clientId: 'client-A', status: 'active' },
                  'uid-customer-b': { role: 'customer', clientId: 'client-B', status: 'active' },
                  'uid-wholesaler-a': {
                              role: 'wholesaler_admin',
                              assignedStoreIds: ['store-A'],
                              status: 'active'
                            }
                },
                stores: {
                  'store-A': { id: 'store-A', clientId: 'client-A' },
                  'store-B': { id: 'store-B', clientId: 'client-B' }
                }
              });

              const tenantServer = http.createServer();
              const tenantWs = createInventoryWebSocketManager({
                server: tenantServer,
                adminDb: mockAdminDb,
                adminAuth: mockAdminAuth,
                path: '/ws/inventory',
                allowUnauthenticatedLiveForTests: false
              });

              await new Promise<void>(resolve => tenantServer.listen(0, '127.0.0.1', () => resolve()));

              try {
                // A customer from tenant B cannot join tenant A's store.
                const badCustomer = await tenantWs.verifyLiveJoinCaller({
                  idToken: CUSTOMER_B_TOKEN,
                  requestedParty: 'customer',
                  storeId: 'store-A'
                });
                expect(badCustomer.ok).toBe(false);
                expect('code' in badCustomer && badCustomer.code).toBe('FORBIDDEN');

                // The matching customer is allowed.
                const goodCustomer = await tenantWs.verifyLiveJoinCaller({
                  idToken: CUSTOMER_A_TOKEN,
                  requestedParty: 'customer',
                  storeId: 'store-A'
                });
                expect(goodCustomer.ok).toBe(true);
                if (goodCustomer.ok && 'role' in goodCustomer) {
                  expect(goodCustomer.role).toBe('customer');
                  expect(goodCustomer.party).toBe('customer');
                }

                // A wholesaler assigned only to store A cannot join store B.
                const badWholesaler = await tenantWs.verifyLiveJoinCaller({
                  idToken: WHOLESALER_A_TOKEN,
                  requestedParty: 'wholesaler',
                  storeId: 'store-B'
                });
                expect(badWholesaler.ok).toBe(false);
                expect('code' in badWholesaler && badWholesaler.code).toBe('FORBIDDEN');

                // The assigned wholesaler is allowed.
                const goodWholesaler = await tenantWs.verifyLiveJoinCaller({
                  idToken: WHOLESALER_A_TOKEN,
                  requestedParty: 'wholesaler',
                  storeId: 'store-A'
                });
                expect(goodWholesaler.ok).toBe(true);
                if (goodWholesaler.ok && 'role' in goodWholesaler) {
                  expect(goodWholesaler.role).toBe('wholesaler_admin');
                  expect(goodWholesaler.party).toBe('wholesaler');
                }
              } finally {
                      await tenantWs.close();
                      await new Promise<void>(resolve => tenantServer.close(() => resolve()));
                    }
                  });

                  it('binds live customer orders to the authenticated customer and prices them from the catalog', async () => {
              const OWNER_LIVE_TOKEN = 'headerpart12.payloadownerLive1.signature121212';
              const CUSTOMER_LIVE_TOKEN = 'headerpart13.payloadcustLive1.signature131313';

              const { mockAdminAuth, mockAdminDb } = makeMockFirestoreAndAuth({
                tokens: {
                  [OWNER_LIVE_TOKEN]: { uid: 'uid-owner-live', email: 'owner-live@example.com' },
                  [CUSTOMER_LIVE_TOKEN]: { uid: 'uid-customer-live', email: 'customer-live@example.com' }
                },
                users: {
                  'uid-owner-live': { role: 'client', clientId: 'client-A', status: 'active' },
                  'uid-customer-live': { role: 'customer', clientId: 'client-A', status: 'active' }
                },
                stores: {
                  'store-A': { id: 'store-A', clientId: 'client-A' }
                }
              });

              const tenantServer = http.createServer();
              const tenantWs = createInventoryWebSocketManager({
                server: tenantServer,
                adminDb: mockAdminDb,
                adminAuth: mockAdminAuth,
                path: '/ws/inventory',
                allowUnauthenticatedLiveForTests: false
              });

              await new Promise<void>(resolve => tenantServer.listen(0, '127.0.0.1', () => resolve()));
              const url = `ws://127.0.0.1:${(tenantServer.address() as { port: number }).port}/ws/inventory`;

              try {
                const owner = await connectTestClient(url);
                owner.send({
                  type: 'join',
                  mode: 'live',
                  storeId: 'store-A',
                  party: 'retailer',
                  idToken: OWNER_LIVE_TOKEN
                });
                await owner.waitFor(m => m.type === 'inventory:snapshot');

                owner.send({
                  type: 'product:upsert',
                  requestId: 'seed-live-product',
                  product: makeProduct({ id: 'prod-live', stock: 5, sellingPrice: 500, purchasePrice: 400 })
                });
                const seedAck = await owner.waitFor(
                  m => m.type === 'mutation:ack' && m.requestId === 'seed-live-product'
                );
                expect(seedAck.ok).toBe(true);

                const customer = await connectTestClient(url);
                customer.send({
                  type: 'join',
                  mode: 'live',
                  storeId: 'store-A',
                  party: 'customer',
                  idToken: CUSTOMER_LIVE_TOKEN
                });
                await customer.waitFor(m => m.type === 'inventory:snapshot');

                const forgedOrder: CustomerOrder = {
                  id: 'co-live-forged',
                  orderNumber: 'ORD-LIVE-FORGED',
                  customerId: 'someone-else',
                  customerName: 'Other Customer',
                  customerPhone: '+91 90000 00000',
                  storeId: 'store-A',
                  storeName: 'Store A',
                  orderType: 'pickup',
                  items: [{ productId: 'prod-live', productName: 'Rice', quantity: 1, unitPrice: 1 }],
                  totalAmount: 1,
                  paymentStatus: 'pay_at_store',
                  orderStatus: 'placed',
                  createdAt: '2026-12-19 10:00',
                  pickupQrCode: 'QR-FORGED',
                  stockReserved: true
                };

                customer.send({
                  type: 'customer:order_create',
                  requestId: 'live-forged-customer',
                  order: forgedOrder
                });
                const forgedErr = await customer.waitFor(
                  m => m.type === 'mutation:error' && m.requestId === 'live-forged-customer'
                );
                expect(forgedErr.code).toBe('FORBIDDEN');

                const ownOrder: CustomerOrder = {
                  id: 'co-live-own',
                  orderNumber: 'ORD-LIVE-OWN',
                  customerId: 'uid-customer-live',
                  customerName: 'Live Customer',
                  customerPhone: '+91 91111 22222',
                  storeId: 'store-A',
                  storeName: 'Store A',
                  orderType: 'pickup',
                  items: [{ productId: 'prod-live', productName: 'Wrong Name', quantity: 2, unitPrice: 1 }],
                  totalAmount: 2,
                  paymentStatus: 'pay_at_store',
                  orderStatus: 'placed',
                  createdAt: '2026-12-19 10:05',
                  pickupQrCode: 'QR-OWN',
                  stockReserved: true
                };

                customer.send({
                  type: 'customer:order_create',
                  requestId: 'live-priced-order',
                  order: ownOrder
                });
                const orderAck = await customer.waitFor(
                  m => m.type === 'mutation:ack' && m.requestId === 'live-priced-order'
                );
                expect(orderAck.ok).toBe(true);
                expect(orderAck.data.order.customerId).toBe('uid-customer-live');
                expect(orderAck.data.order.items[0].unitPrice).toBe(500);
                expect(orderAck.data.order.items[0].productName).toBe('India Gate Basmati Rice 5kg');
                expect(orderAck.data.order.totalAmount).toBe(1000);
                expect(tenantWs.rooms.get('live:store-A')?.products.get('prod-live')?.stock).toBe(3);
              } finally {
                await tenantWs.close();
                await new Promise<void>(resolve => tenantServer.close(() => resolve()));
              }
            });

            it('prevents live crew from changing product prices or applying POS discounts', async () => {
                    const OWNER_TOKEN = 'headerpart9.payloadownerA1.signature9999';
                    const CREW_PRICE_TOKEN = 'headerpart10.payloadcrewPrice1.signature101010';

                    const { mockAdminAuth, mockAdminDb } = makeMockFirestoreAndAuth({
                      tokens: {
                        [OWNER_TOKEN]: { uid: 'uid-owner-a', email: 'owner-a@example.com' },
                        [CREW_PRICE_TOKEN]: { uid: 'uid-crew-price', email: 'crew-price@example.com' }
                      },
                      users: {
                        'uid-owner-a': { role: 'client', clientId: 'client-A', status: 'active' },
                        'uid-crew-price': {
                          role: 'crew',
                          clientId: 'client-A',
                          assignedStoreIds: ['store-A'],
                          status: 'active'
                        }
                      },
                      stores: {
                        'store-A': { id: 'store-A', clientId: 'client-A' },
                        'store-B': { id: 'store-B', clientId: 'client-B' }
                      }
                    });

                    const tenantServer = http.createServer();
                    const tenantWs = createInventoryWebSocketManager({
                      server: tenantServer,
                      adminDb: mockAdminDb,
                      adminAuth: mockAdminAuth,
                      path: '/ws/inventory',
                      allowUnauthenticatedLiveForTests: false
                    });

                    await new Promise<void>(resolve => tenantServer.listen(0, '127.0.0.1', () => resolve()));
                    const url = `ws://127.0.0.1:${(tenantServer.address() as { port: number }).port}/ws/inventory`;

                    try {
                      const owner = await connectTestClient(url);
                      owner.send({
                        type: 'join',
                        mode: 'live',
                        storeId: 'store-A',
                        party: 'retailer',
                        idToken: OWNER_TOKEN
                      });
                      await owner.waitFor(m => m.type === 'inventory:snapshot');

                      owner.send({
                        type: 'product:upsert',
                        requestId: 'seed-price-product',
                        product: makeProduct({ id: 'prod-1', stock: 10, sellingPrice: 540, purchasePrice: 420 })
                      });
                      const seedAck = await owner.waitFor(
                        m => m.type === 'mutation:ack' && m.requestId === 'seed-price-product'
                      );
                      expect(seedAck.data.product.sellingPrice).toBe(540);
                      await owner.close();

                      const crew = await connectTestClient(url);
                      crew.send({
                        type: 'join',
                        mode: 'live',
                        storeId: 'store-A',
                        party: 'retailer',
                        idToken: CREW_PRICE_TOKEN
                      });
                      await crew.waitFor(m => m.type === 'inventory:snapshot');

                      crew.send({
                        type: 'product:upsert',
                        requestId: 'crew-price-change',
                        product: makeProduct({ id: 'prod-1', stock: 10, sellingPrice: 1, purchasePrice: 1 })
                      });
                      const priceErr = await crew.waitFor(
                        m => m.type === 'mutation:error' && m.requestId === 'crew-price-change'
                      );
                      expect(priceErr.code).toBe('FORBIDDEN');

                                            crew.send({
                                              type: 'pos:sale',
                                              requestId: 'crew-underbill-invoice',
                                              invoice: {
                                                id: 'inv-crew-underbill',
                                                items: [
                                                  {
                                                    productId: 'prod-1',
                                                    productName: 'India Gate Basmati Rice 5kg',
                                                    quantity: 1,
                                                    unitPrice: 1,
                                                    discount: 0,
                                                    taxRate: 0,
                                                    taxAmount: 0,
                                                    total: 1
                                                  }
                                                ],
                                                subtotal: 1,
                                                discountTotal: 0,
                                                cgst: 0,
                                                sgst: 0,
                                                igst: 0,
                                                grandTotal: 1,
                                                paymentMethod: 'cash'
                                              }
                                            });
                                            const underbillErr = await crew.waitFor(
                                              m => m.type === 'mutation:error' && m.requestId === 'crew-underbill-invoice'
                                            );
                                            expect(underbillErr.code).toBe('INVALID_INVOICE');

                                            crew.send({
                                              type: 'pos:sale',
                                              requestId: 'crew-forged-cashier-invoice',
                                              invoice: {
                                                id: 'inv-crew-forged-cashier',
                                                cashierId: 'someone-else',
                                                items: [
                                                  {
                                                    productId: 'prod-1',
                                                    productName: 'India Gate Basmati Rice 5kg',
                                                    quantity: 1,
                                                    unitPrice: 540,
                                                    discount: 0,
                                                    taxRate: 0,
                                                    taxAmount: 0,
                                                    total: 540
                                                  }
                                                ],
                                                subtotal: 540,
                                                discountTotal: 0,
                                                cgst: 0,
                                                sgst: 0,
                                                igst: 0,
                                                grandTotal: 540,
                                                paymentMethod: 'cash'
                                              }
                                            });
                                            const forgedCashierErr = await crew.waitFor(
                                              m => m.type === 'mutation:error' && m.requestId === 'crew-forged-cashier-invoice'
                                            );
                                            expect(forgedCashierErr.code).toBe('FORBIDDEN');

                                            crew.send({
                                              type: 'pos:sale',
                                              requestId: 'crew-discount-invoice',
                        invoice: {
                          id: 'inv-crew-discount',
                          items: [
                            {
                              productId: 'prod-1',
                              productName: 'India Gate Basmati Rice 5kg',
                              quantity: 1,
                              unitPrice: 540,
                              total: 540
                            }
                          ],
                          subtotal: 540,
                          cgst: 0,
                          sgst: 0,
                          igst: 0,
                          grandTotal: 540,
                          discountTotal: 100
                        },
                        customer: { id: 'cust-1', name: 'Test Customer', phone: '+919000000000' },
                        auditLog: { id: 'audit-crew-discount' }
                      });
                      const discountErr = await crew.waitFor(
                        m => m.type === 'mutation:error' && m.requestId === 'crew-discount-invoice'
                      );
                      expect(['FORBIDDEN', 'INVALID_INVOICE']).toContain(discountErr.code);

                      await crew.close();
                                          } finally {
                                            await tenantWs.close();
                                            await new Promise<void>(resolve => tenantServer.close(() => resolve()));
                                          }
                                        });

                                        it('ignores initialState when joining a live room', async () => {
                                          const OWNER_TOKEN = 'headerpart11.payloadownerSeed1.signature111111';

                                          const { mockAdminAuth, mockAdminDb } = makeMockFirestoreAndAuth({
                                            tokens: {
                                              [OWNER_TOKEN]: { uid: 'uid-owner-seed', email: 'owner-seed@example.com' }
                                            },
                                            users: {
                                              'uid-owner-seed': { role: 'client', clientId: 'client-A', status: 'active' }
                                            },
                                            stores: {
                                              'store-A': { id: 'store-A', clientId: 'client-A' },
                                              'store-B': { id: 'store-B', clientId: 'client-B' }
                                            }
                                          });

                                          const tenantServer = http.createServer();
                                          const tenantWs = createInventoryWebSocketManager({
                                            server: tenantServer,
                                            adminDb: mockAdminDb,
                                            adminAuth: mockAdminAuth,
                                            path: '/ws/inventory',
                                            allowUnauthenticatedLiveForTests: false
                                          });

                                          await new Promise<void>(resolve => tenantServer.listen(0, '127.0.0.1', () => resolve()));
                                          const url = `ws://127.0.0.1:${(tenantServer.address() as { port: number }).port}/ws/inventory`;

                                          try {
                                            const client = await connectTestClient(url);
                                            client.send({
                                              type: 'join',
                                              mode: 'live',
                                              storeId: 'store-A',
                                              party: 'retailer',
                                              idToken: OWNER_TOKEN,
                                              initialState: {
                                                products: [
                                                  {
                                                    id: 'injected-product',
                                                    name: 'Injected Product',
                                                    stock: 999,
                                                    sellingPrice: 1,
                                                    purchasePrice: 1
                                                  }
                                                ]
                                              }
                                            });
                                            const snapshot = await client.waitFor(m => m.type === 'inventory:snapshot');
                                            expect(snapshot.products.some((p: { id: string }) => p.id === 'injected-product')).toBe(false);
                                            expect(snapshot.products.length).toBe(0);
                                            await client.close();
                                          } finally {
                                            await tenantWs.close();
                                            await new Promise<void>(resolve => tenantServer.close(() => resolve()));
                                          }
                                        });
                                      });
              });
