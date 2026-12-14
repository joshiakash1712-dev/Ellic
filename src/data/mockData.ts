import {
  Store,
  Product,
  Supplier,
  RestockLog,
  BusinessApplication,
  Wholesaler,
  WholesalerProduct,
  RetailerWholesalerConnection,
  CustomerProfile,
  POSInvoice,
  RestockOrder,
  CustomerOrder,
  Employee,
  AppNotification,
  AuditLog,
  SubscriptionPlan,
  InvoiceTemplate,
  PaymentMethod
} from '../types';
import { calculateLineItemAndBillTotals } from '../utils/analyticsMetrics';

const pad2 = (n: number) => String(n).padStart(2, '0');

const relDateStamp = (daysAgo: number, hour = 12, minute = 0): string => {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  d.setHours(hour, minute, 0, 0);
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
};

const relIsoDate = (daysAgo: number): string => {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
};

const relMonthDate = (monthsAgo: number, day = 14, hour = 14, minute = 30): string => {
  const d = new Date();
  d.setMonth(d.getMonth() - monthsAgo);
  d.setDate(Math.min(day, 26));
  d.setHours(hour, minute, 0, 0);
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
};

const relMonthOnlyDate = (monthsAgo: number, day = 14): string => {
  const d = new Date();
  d.setMonth(d.getMonth() - monthsAgo);
  d.setDate(Math.min(day, 26));
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
};

const relCompactDate = (daysAgo: number): string => relIsoDate(daysAgo).replace(/-/g, '');

export const mockStores: Store[] = [
  {
    id: 'store-1',
    clientId: 'client-001',
    ownerUid: 'usr-client-01',
    name: 'Ellic Mart - Downtown Flagship (Store A)',
    ownerName: 'Vikram Malhotra',
    phone: '+91 98765 43210',
    email: 'downtown@ellicmart.com',
    address: '42 MG Road, Commercial Hub',
    city: 'Mumbai',
    gstin: '27AAAAA0000A1Z5',
    rating: 4.8,
    reviewCount: 342,
    timings: '08:00 AM - 10:00 PM',
    image: 'https://images.unsplash.com/photo-1578916171728-46686eac8d58?auto=format&fit=crop&q=80&w=800',
    latitude: 19.076,
    longitude: 72.8777,
    isOnline: true,
    status: 'active',
    subscriptionStatus: 'paid',
    subscriptionPlan: 'Enterprise Pro'
  },
  {
    id: 'store-2',
    clientId: 'client-001',
    ownerUid: 'usr-client-01',
    name: 'Ellic Express - Westside (Store B)',
    ownerName: 'Vikram Malhotra',
    phone: '+91 98123 45678',
    email: 'westside@ellicmart.com',
    address: '108 Hill Road, Bandra West',
    city: 'Mumbai',
    gstin: '27BBBBB1111B2Z6',
    rating: 4.6,
    reviewCount: 189,
    timings: '09:00 AM - 11:00 PM',
    image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=800',
    latitude: 19.06,
    longitude: 72.83,
    isOnline: true,
    status: 'active',
    subscriptionStatus: 'paid',
    subscriptionPlan: 'Growth Pro'
  },
  {
    id: 'store-3',
    clientId: 'client-001',
    ownerUid: 'usr-client-01',
    name: 'Ellic Hyper - Phoenix Mall (Store C)',
    ownerName: 'Vikram Malhotra',
    phone: '+91 98333 77889',
    email: 'phoenix@ellicmart.com',
    address: 'L2 Phoenix Palladium, Lower Parel',
    city: 'Mumbai',
    gstin: '27CCCCC2222C3Z7',
    rating: 4.9,
    reviewCount: 512,
    timings: '10:00 AM - 11:00 PM',
    image: 'https://images.unsplash.com/photo-1580913428706-c311e67898b3?auto=format&fit=crop&q=80&w=800',
    latitude: 18.995,
    longitude: 72.825,
    isOnline: false,
    status: 'paused',
    subscriptionStatus: 'unpaid',
    subscriptionPlan: 'Enterprise Pro',
    pausedReason: 'Monthly platform license subscription unpaid'
  }
];

export const mockProducts: Product[] = [
  // Store 1 (Downtown Flagship)
  {
    id: 'prod-101',
    name: 'Organic Whole Milk 1L',
    category: 'Dairy & Eggs',
    brand: 'Amul Pure',
    unit: 'ltr',
    purchasePrice: 52,
    sellingPrice: 66,
    mrp: 68,
    stock: 45,
    minThreshold: 15,
    barcode: '8901234567890',
    qrCode: 'ELLIC-P101-MILK',
    expiryDate: relMonthOnlyDate(-2, 18),
    batchNumber: 'BT-2026-08A',
    warehouseLocation: 'Shelf A-01 (Cold Storage)',
    sharedWithWholesalers: true,
    image: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?auto=format&fit=crop&q=80&w=300',
    description: 'Pasteurized, homogenized whole cow milk rich in calcium and vitamin D.',
    taxRate: 5,
    storeId: 'store-1',
    supplierId: 'sup-1',
    supplierName: 'Maharashtra Agro & Dairy Ltd'
  },
  {
    id: 'prod-102',
    name: 'Premium Basmati Rice 5kg',
    category: 'Grains & Pulses',
    brand: 'India Gate',
    unit: 'pack',
    purchasePrice: 420,
    sellingPrice: 540,
    mrp: 590,
    stock: 8, // Low stock!
    minThreshold: 12,
    barcode: '8902345678901',
    qrCode: 'ELLIC-P102-RICE',
    expiryDate: relMonthOnlyDate(-10, 20),
    batchNumber: 'BT-GR-9921',
    warehouseLocation: 'Bay B - Grain Rack 4',
    sharedWithWholesalers: true,
    image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&q=80&w=300',
    description: 'Long grain aromatic basmati rice aged for 12 months.',
    taxRate: 5,
    storeId: 'store-1',
    supplierId: 'sup-1',
    supplierName: 'Maharashtra Agro & Dairy Ltd'
  },
  {
    id: 'prod-103',
    name: 'Extra Virgin Olive Oil 1L',
    category: 'Oils & Spices',
    brand: 'Borges',
    unit: 'pcs',
    purchasePrice: 850,
    sellingPrice: 1150,
    mrp: 1299,
    stock: 24,
    minThreshold: 5,
    barcode: '8903456789012',
    qrCode: 'ELLIC-P103-OIL',
    expiryDate: relMonthOnlyDate(-14, 15),
    batchNumber: 'BT-OL-3011',
    warehouseLocation: 'Shelf C-03',
    sharedWithWholesalers: true,
    image: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&q=80&w=300',
    description: 'First cold pressed olive oil ideal for dressing and cooking.',
    taxRate: 12,
    storeId: 'store-1',
    supplierId: 'sup-2',
    supplierName: 'Hindustan Fast Consumer Goods'
  },
  {
    id: 'prod-104',
    name: 'Dark Roast Coffee Beans 500g',
    category: 'Beverages',
    brand: 'Blue Tokai',
    unit: 'pack',
    purchasePrice: 380,
    sellingPrice: 520,
    mrp: 550,
    stock: 4, // Low stock!
    minThreshold: 10,
    barcode: '8904567890123',
    qrCode: 'ELLIC-P104-COFFEE',
    expiryDate: relMonthOnlyDate(-5, 10),
    batchNumber: 'BT-CF-8812',
    warehouseLocation: 'Shelf D-02',
    sharedWithWholesalers: true,
    image: 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&q=80&w=300',
    description: 'Artisanal 100% Arabica roasted whole coffee beans with chocolate notes.',
    taxRate: 12,
    storeId: 'store-1',
    supplierId: 'sup-2',
    supplierName: 'Hindustan Fast Consumer Goods'
  },
  {
    id: 'prod-105',
    name: 'Wireless Ergonomic Mouse',
    category: 'Electronics',
    brand: 'Logitech',
    unit: 'pcs',
    purchasePrice: 1250,
    sellingPrice: 1799,
    mrp: 1999,
    stock: 18,
    minThreshold: 4,
    barcode: '8905678901234',
    qrCode: 'ELLIC-P105-MOUSE',
    warehouseLocation: 'Tech Section - Counter 2',
    sharedWithWholesalers: false,
    image: 'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?auto=format&fit=crop&q=80&w=300',
    description: 'Multi-device Bluetooth wireless mouse with high precision tracking.',
    taxRate: 18,
    storeId: 'store-1'
  },
  {
    id: 'prod-106',
    name: 'Natural Almonds 500g',
    category: 'Snacks & Nuts',
    brand: 'Happilo',
    unit: 'pack',
    purchasePrice: 310,
    sellingPrice: 420,
    mrp: 450,
    stock: 35,
    minThreshold: 8,
    barcode: '8906789012345',
    qrCode: 'ELLIC-P106-ALMOND',
    expiryDate: relMonthOnlyDate(-8, 22),
    batchNumber: 'BT-NT-1002',
    warehouseLocation: 'Shelf A-04',
    sharedWithWholesalers: true,
    image: 'https://images.unsplash.com/photo-1508061253366-f7da158b6d46?auto=format&fit=crop&q=80&w=300',
    description: 'Raw California almonds packed with protein and dietary fiber.',
    taxRate: 5,
    storeId: 'store-1',
    supplierId: 'sup-2',
    supplierName: 'Hindustan Fast Consumer Goods'
  },
  {
    id: 'prod-107',
    name: 'Cold Pressed Mustard Oil 1L',
    category: 'Oils & Spices',
    brand: 'Fortune',
    unit: 'ltr',
    purchasePrice: 158,
    sellingPrice: 205,
    mrp: 225,
    stock: 28,
    minThreshold: 10,
    barcode: '8907890123456',
    qrCode: 'ELLIC-P107-MUSTARD',
    expiryDate: relMonthOnlyDate(-9, 12),
    batchNumber: 'BT-OL-4410',
    warehouseLocation: 'Shelf C-01',
    sharedWithWholesalers: true,
    image: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&q=80&w=300',
    description: 'Kachi Ghani pure cold pressed mustard oil.',
    taxRate: 5,
    storeId: 'store-1',
    supplierId: 'sup-1',
    supplierName: 'Maharashtra Agro & Dairy Ltd'
  },
  {
    id: 'prod-108',
    name: 'Herbal Green Tea 25 Bags',
    category: 'Beverages',
    brand: 'Organic India',
    unit: 'box',
    purchasePrice: 145,
    sellingPrice: 210,
    mrp: 230,
    stock: 30,
    minThreshold: 8,
    barcode: '8908901234567',
    qrCode: 'ELLIC-P108-TEA',
    expiryDate: relMonthOnlyDate(-11, 5),
    batchNumber: 'BT-BV-2091',
    warehouseLocation: 'Shelf D-04',
    sharedWithWholesalers: true,
    image: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&q=80&w=300',
    description: 'Tulsi green tea infusion bags for daily wellness.',
    taxRate: 12,
    storeId: 'store-1',
    supplierId: 'sup-2',
    supplierName: 'Hindustan Fast Consumer Goods'
  },

  // Store 2 (Westside Express)
  {
    id: 'prod-201',
    name: 'A2 Gir Cow Ghee 500ml',
    category: 'Dairy & Eggs',
    brand: 'Kapiva',
    unit: 'pcs',
    purchasePrice: 680,
    sellingPrice: 920,
    mrp: 999,
    stock: 19,
    minThreshold: 6,
    barcode: '8909111222331',
    qrCode: 'ELLIC-P201-GHEE',
    expiryDate: relMonthOnlyDate(-8, 10),
    batchNumber: 'BT-WS-101',
    warehouseLocation: 'Bandra Shelf A-2',
    sharedWithWholesalers: true,
    image: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?auto=format&fit=crop&q=80&w=300',
    description: 'Cultured bilona A2 cow ghee in glass jar.',
    taxRate: 12,
    storeId: 'store-2',
    supplierId: 'sup-3',
    supplierName: 'Bandra Organic Farms Co.'
  },
  {
    id: 'prod-202',
    name: 'Sourdough Multigrain Loaf',
    category: 'Bakery & Fresh',
    brand: 'Artisan Bakehouse',
    unit: 'pack',
    purchasePrice: 95,
    sellingPrice: 145,
    mrp: 160,
    stock: 22,
    minThreshold: 8,
    barcode: '8909111222332',
    qrCode: 'ELLIC-P202-BREAD',
    expiryDate: relIsoDate(-4),
    batchNumber: 'BT-WS-102',
    warehouseLocation: 'Bakery Rack 1',
    sharedWithWholesalers: false,
    image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&q=80&w=300',
    description: 'Naturally fermented slow-rise multigrain sourdough.',
    taxRate: 5,
    storeId: 'store-2',
    supplierId: 'sup-3',
    supplierName: 'Bandra Organic Farms Co.'
  },
  {
    id: 'prod-203',
    name: 'Cold Brew Concentrate 250ml',
    category: 'Beverages',
    brand: 'Sleepy Owl',
    unit: 'pcs',
    purchasePrice: 195,
    sellingPrice: 280,
    mrp: 300,
    stock: 5, // Low stock on Store 2!
    minThreshold: 12,
    barcode: '8909111222333',
    qrCode: 'ELLIC-P203-BREW',
    expiryDate: relMonthOnlyDate(-4, 15),
    batchNumber: 'BT-WS-103',
    warehouseLocation: 'Chiller 2',
    sharedWithWholesalers: true,
    image: 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&q=80&w=300',
    description: 'Ready-to-pour smooth Arabica cold brew bottle.',
    taxRate: 12,
    storeId: 'store-2',
    supplierId: 'sup-4',
    supplierName: 'West Coast Gourmet Supply'
  },
  {
    id: 'prod-204',
    name: 'Roasted Pistachios 250g',
    category: 'Snacks & Nuts',
    brand: 'Nutraj',
    unit: 'pack',
    purchasePrice: 270,
    sellingPrice: 375,
    mrp: 410,
    stock: 30,
    minThreshold: 8,
    barcode: '8909111222334',
    qrCode: 'ELLIC-P204-PISTA',
    expiryDate: relMonthOnlyDate(-9, 1),
    batchNumber: 'BT-WS-104',
    warehouseLocation: 'Shelf B-03',
    sharedWithWholesalers: true,
    image: 'https://images.unsplash.com/photo-1508061253366-f7da158b6d46?auto=format&fit=crop&q=80&w=300',
    description: 'Lightly salted California pistachios.',
    taxRate: 5,
    storeId: 'store-2',
    supplierId: 'sup-4',
    supplierName: 'West Coast Gourmet Supply'
  },
  {
    id: 'prod-205',
    name: 'Organic Quinoa 1kg',
    category: 'Grains & Pulses',
    brand: '24 Mantra',
    unit: 'pack',
    purchasePrice: 230,
    sellingPrice: 325,
    mrp: 350,
    stock: 16,
    minThreshold: 6,
    barcode: '8909111222335',
    qrCode: 'ELLIC-P205-QUINOA',
    expiryDate: relMonthOnlyDate(-10, 5),
    batchNumber: 'BT-WS-105',
    warehouseLocation: 'Shelf C-02',
    sharedWithWholesalers: true,
    image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&q=80&w=300',
    description: 'Pre-washed white organic quinoa grains.',
    taxRate: 5,
    storeId: 'store-2',
    supplierId: 'sup-3',
    supplierName: 'Bandra Organic Farms Co.'
  },

  // Store 3 (Phoenix Hyper)
  {
    id: 'prod-301',
    name: 'USB-C 65W GaN Fast Charger',
    category: 'Electronics',
    brand: 'Anker',
    unit: 'pcs',
    purchasePrice: 1650,
    sellingPrice: 2499,
    mrp: 2999,
    stock: 14,
    minThreshold: 5,
    barcode: '8909222333441',
    qrCode: 'ELLIC-P301-GAN',
    warehouseLocation: 'Hyper Tech Isle 1',
    sharedWithWholesalers: false,
    image: 'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?auto=format&fit=crop&q=80&w=300',
    description: 'Dual-port compact 65W PD laptop & smartphone charger.',
    taxRate: 18,
    storeId: 'store-3',
    supplierId: 'sup-5',
    supplierName: 'Lower Parel Bulk Distributors'
  },
  {
    id: 'prod-302',
    name: 'Himalayan Wildflower Honey 1kg',
    category: 'Oils & Spices',
    brand: 'Zandu Pure',
    unit: 'pcs',
    purchasePrice: 340,
    sellingPrice: 485,
    mrp: 540,
    stock: 22,
    minThreshold: 6,
    barcode: '8909222333442',
    qrCode: 'ELLIC-P302-HONEY',
    expiryDate: relMonthOnlyDate(-12, 1),
    batchNumber: 'BT-PH-201',
    warehouseLocation: 'Gourmet Rack A',
    sharedWithWholesalers: true,
    image: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&q=80&w=300',
    description: 'Unprocessed raw multiflora Himalayan honey.',
    taxRate: 5,
    storeId: 'store-3',
    supplierId: 'sup-5',
    supplierName: 'Lower Parel Bulk Distributors'
  },
  {
    id: 'prod-303',
    name: 'Espresso Machine Descaler 500ml',
    category: 'Beverages',
    brand: 'DeLonghi',
    unit: 'pcs',
    purchasePrice: 540,
    sellingPrice: 790,
    mrp: 850,
    stock: 4, // Low stock on Store 3
    minThreshold: 8,
    barcode: '8909222333443',
    qrCode: 'ELLIC-P303-DESCALE',
    warehouseLocation: 'Beverage Hardware Shelf 3',
    sharedWithWholesalers: true,
    image: 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&q=80&w=300',
    description: 'Plant-derived descaling solution for espresso brewers.',
    taxRate: 18,
    storeId: 'store-3',
    supplierId: 'sup-5',
    supplierName: 'Lower Parel Bulk Distributors'
  },
  {
    id: 'prod-304',
    name: 'Bulk Basmati Reserve 10kg',
    category: 'Grains & Pulses',
    brand: 'Daawat Heritage',
    unit: 'pack',
    purchasePrice: 820,
    sellingPrice: 1120,
    mrp: 1250,
    stock: 15,
    minThreshold: 6,
    barcode: '8909222333444',
    qrCode: 'ELLIC-P304-RICE10',
    expiryDate: relMonthOnlyDate(-11, 25),
    batchNumber: 'BT-PH-204',
    warehouseLocation: 'Bulk Pallet Zone B',
    sharedWithWholesalers: true,
    image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&q=80&w=300',
    description: 'Aged extra-long basmati rice family bulk sack.',
    taxRate: 5,
    storeId: 'store-3',
    supplierId: 'sup-5',
    supplierName: 'Lower Parel Bulk Distributors'
  }
];

export const mockWholesalers: Wholesaler[] = [
  {
    id: 'ws-101',
    name: 'Metro Mega Distribution Pvt Ltd',
    contactPerson: 'Rajesh Agarwal',
    phone: '+91 98200 99887',
    email: 'orders@metromega.com',
    gstin: '27MMMMM9999M1Z3',
    address: 'Plot 45, Logistics Park, Bhiwandi Industrial Hub',
    rating: 4.9,
    categories: ['Dairy & Eggs', 'Grains & Pulses', 'Oils & Spices', 'Beverages', 'Snacks & Nuts'],
    minimumOrderValue: 5000,
    deliveryDays: 2,
    isVerified: true,
    performance: {
      avgLeadTimeDays: 1.4,
      fulfillmentSuccessRate: 98.6,
      onTimeDispatchRate: 97.5,
      accuracyRate: 99.4,
      totalOrdersFulfilled: 142,
      qualityRating: 4.9,
      tierStatus: 'Platinum',
      leadTimeCategoryBreakdown: [
        { category: 'Dairy & Eggs', avgLeadTimeDays: 0.8, fulfillmentRate: 99.2 },
        { category: 'Grains & Pulses', avgLeadTimeDays: 1.5, fulfillmentRate: 98.5 },
        { category: 'Oils & Spices', avgLeadTimeDays: 1.2, fulfillmentRate: 98.8 },
        { category: 'Beverages', avgLeadTimeDays: 1.8, fulfillmentRate: 97.9 }
      ]
    }
  },
  {
    id: 'ws-102',
    name: 'Apex FMCG Supply Chain',
    contactPerson: 'Sunil Mehta',
    phone: '+91 98333 11223',
    email: 'supply@apexfmcg.com',
    gstin: '27APEXX8888A1Z2',
    address: 'Warehouse Complex 12, Kurla West',
    rating: 4.7,
    categories: ['Beverages', 'Electronics', 'Personal Care'],
    minimumOrderValue: 3000,
    deliveryDays: 3,
    isVerified: true,
    performance: {
      avgLeadTimeDays: 2.1,
      fulfillmentSuccessRate: 95.8,
      onTimeDispatchRate: 94.2,
      accuracyRate: 98.1,
      totalOrdersFulfilled: 88,
      qualityRating: 4.7,
      tierStatus: 'Gold',
      leadTimeCategoryBreakdown: [
        { category: 'Beverages', avgLeadTimeDays: 1.9, fulfillmentRate: 96.5 },
        { category: 'Electronics', avgLeadTimeDays: 2.5, fulfillmentRate: 94.0 },
        { category: 'Personal Care', avgLeadTimeDays: 2.0, fulfillmentRate: 97.0 }
      ]
    }
  }
];

export const mockWholesalerProducts: WholesalerProduct[] = [
  {
    id: 'wsp-1',
    wholesalerId: 'ws-101',
    name: 'Premium Basmati Rice 5kg (Carton of 10)',
    category: 'Grains & Pulses',
    brand: 'India Gate',
    unit: 'box',
    wholesalePrice: 3900,
    mrp: 5900,
    stockAvailable: 450,
    moq: 2,
    tierPrices: [
      { minQty: 2, price: 3900 },
      { minQty: 10, price: 3750 }
    ],
    image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&q=80&w=300'
  },
  {
    id: 'wsp-2',
    wholesalerId: 'ws-101',
    name: 'Dark Roast Coffee Beans 500g (Case of 12)',
    category: 'Beverages',
    brand: 'Blue Tokai',
    unit: 'box',
    wholesalePrice: 4200,
    mrp: 6600,
    stockAvailable: 200,
    moq: 1,
    tierPrices: [
      { minQty: 1, price: 4200 },
      { minQty: 5, price: 4000 }
    ],
    image: 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&q=80&w=300'
  },
  {
    id: 'wsp-3',
    wholesalerId: 'ws-101',
    name: 'Organic Whole Milk 1L (Crate of 20)',
    category: 'Dairy & Eggs',
    brand: 'Amul Pure',
    unit: 'box',
    wholesalePrice: 980,
    mrp: 1360,
    stockAvailable: 600,
    moq: 5,
    image: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?auto=format&fit=crop&q=80&w=300'
  }
];

export const mockConnections: RetailerWholesalerConnection[] = [
  {
    id: 'conn-1',
    retailerStoreId: 'store-1',
    retailerName: 'Ellic Mart - Downtown Flagship',
    wholesalerId: 'ws-101',
    wholesalerName: 'Metro Mega Distribution Pvt Ltd',
    status: 'connected',
    sharedProductIds: ['prod-101', 'prod-102', 'prod-103', 'prod-104', 'prod-106'],
    connectedSince: relMonthOnlyDate(6, 15)
  },
  {
    id: 'conn-2',
    retailerStoreId: 'store-1',
    retailerName: 'Ellic Mart - Downtown Flagship',
    wholesalerId: 'ws-102',
    wholesalerName: 'Apex FMCG Supply Chain',
    status: 'pending',
    sharedProductIds: ['prod-104', 'prod-105'],
    connectedSince: relMonthOnlyDate(1, 5)
  },
  {
    id: 'conn-3',
    retailerStoreId: 'store-2',
    retailerName: 'Ellic Express - Westside (Store B)',
    wholesalerId: 'ws-101',
    wholesalerName: 'Metro Mega Distribution Pvt Ltd',
    status: 'connected',
    sharedProductIds: ['prod-201', 'prod-203', 'prod-204', 'prod-205'],
    connectedSince: relMonthOnlyDate(4, 10)
  },
  {
    id: 'conn-4',
    retailerStoreId: 'store-3',
    retailerName: 'Ellic Hyper - Phoenix Mall (Store C)',
    wholesalerId: 'ws-102',
    wholesalerName: 'Apex FMCG Supply Chain',
    status: 'connected',
    sharedProductIds: ['prod-301', 'prod-302', 'prod-303', 'prod-304'],
    connectedSince: relMonthOnlyDate(3, 12)
  }
];

// Keep Store 1's 4 active credit accounts strictly summing to ₹22,400 (verified by demoIsolation.test.ts)
export const mockCustomers: CustomerProfile[] = [
  {
    id: 'cust-1',
    storeId: 'store-1',
    name: 'Rahul Deshmukh',
    phone: '+91 98211 22334',
    email: 'rahul.d@gmail.com',
    address: '14 Sea View Towers, Worli',
    creditBalance: 1250,
    loyaltyPoints: 340,
    phoneVerified: true,
    totalPurchases: 28400,
    savedAddresses: ['14 Sea View Towers, Worli', 'Office: BKC Financial Center Floor 8'],
    segment: 'VIP / Corporate',
    assignedTemplateId: 'tpl-luxury-gold-a4'
  },
  {
    id: 'cust-2',
    storeId: 'store-1',
    name: 'Pooja Iyer',
    phone: '+91 98999 77665',
    email: 'pooja.iyer@yahoo.com',
    address: '88 Blue Crest Road, Juhu',
    creditBalance: 0,
    loyaltyPoints: 520,
    phoneVerified: true,
    totalPurchases: 41200,
    savedAddresses: ['88 Blue Crest Road, Juhu'],
    segment: 'VIP / Corporate',
    assignedTemplateId: 'tpl-luxury-gold-a4'
  },
  {
    id: 'cust-3',
    storeId: 'store-1',
    name: 'Amit Patel',
    phone: '+91 97654 32109',
    email: 'apatel@gmail.com',
    address: '302 Silver Apartments, Dadar',
    creditBalance: 450,
    loyaltyPoints: 110,
    phoneVerified: false,
    totalPurchases: 9500,
    segment: 'Regular Retail',
    assignedTemplateId: 'tpl-thermal-3inch'
  },
  {
    id: 'cust-4',
    storeId: 'store-1',
    name: 'Reliance Fresh Procurement',
    phone: '+91 98111 88776',
    email: 'b2b@reliancefresh.com',
    address: 'Corporate Park, Powai',
    creditBalance: 12500,
    loyaltyPoints: 1200,
    phoneVerified: true,
    totalPurchases: 185000,
    segment: 'B2B Clients',
    assignedTemplateId: 'tpl-a5-balaji-hardware'
  },
  {
    id: 'cust-5',
    storeId: 'store-1',
    name: 'Vikram Enterprise Wholesalers',
    phone: '+91 98333 44556',
    email: 'orders@vikramwholesale.in',
    address: 'APMC Market Yard, Vashi',
    creditBalance: 8200,
    loyaltyPoints: 850,
    phoneVerified: true,
    totalPurchases: 94000,
    segment: 'Wholesale Buyers',
    assignedTemplateId: 'tpl-a5-raju-supply'
  },
  {
    id: 'cust-6',
    storeId: 'store-1',
    name: 'Sneha Kulkarni',
    phone: '+91 98700 11223',
    email: 'sneha.k@hotmail.com',
    address: '401 Hill Road, Bandra West',
    creditBalance: 0,
    loyaltyPoints: 210,
    phoneVerified: true,
    totalPurchases: 14800,
    segment: 'Regular Retail',
    assignedTemplateId: 'tpl-thermal-3inch'
  },
  // Store 2 customers
  {
    id: 'cust-201',
    storeId: 'store-2',
    name: 'Karan Johar Studio Pantry',
    phone: '+91 98201 55661',
    email: 'pantry@kjstudios.in',
    address: 'Pali Hill, Bandra West',
    creditBalance: 0,
    loyaltyPoints: 410,
    phoneVerified: true,
    totalPurchases: 32500,
    segment: 'VIP / Corporate',
    assignedTemplateId: 'tpl-luxury-gold-a4'
  },
  {
    id: 'cust-202',
    storeId: 'store-2',
    name: 'Neha Kapoor',
    phone: '+91 98202 66772',
    email: 'neha.k@gmail.com',
    address: 'Carter Road, Bandra West',
    creditBalance: 0,
    loyaltyPoints: 180,
    phoneVerified: true,
    totalPurchases: 11400,
    segment: 'Regular Retail',
    assignedTemplateId: 'tpl-thermal-3inch'
  },
  {
    id: 'cust-203',
    storeId: 'store-2',
    name: 'Bandra Cafe Collective',
    phone: '+91 98203 77883',
    email: 'supply@bandracafe.in',
    address: 'Chapel Road, Bandra West',
    creditBalance: 0,
    loyaltyPoints: 620,
    phoneVerified: true,
    totalPurchases: 54200,
    segment: 'B2B Clients',
    assignedTemplateId: 'tpl-a5-raju-supply'
  },
  // Store 3 customers
  {
    id: 'cust-301',
    storeId: 'store-3',
    name: 'Sonia Merchant',
    phone: '+91 98204 88994',
    email: 'sonia.m@gmail.com',
    address: 'Imperial Towers, Tardeo',
    creditBalance: 0,
    loyaltyPoints: 290,
    phoneVerified: true,
    totalPurchases: 24800,
    segment: 'VIP / Corporate',
    assignedTemplateId: 'tpl-luxury-gold-a4'
  },
  {
    id: 'cust-302',
    storeId: 'store-3',
    name: 'TechPark Admin Desk',
    phone: '+91 98205 99005',
    email: 'procurement@techparkmumbai.com',
    address: 'Lower Parel Peninsula Park',
    creditBalance: 0,
    loyaltyPoints: 740,
    phoneVerified: true,
    totalPurchases: 68900,
    segment: 'B2B Clients',
    assignedTemplateId: 'tpl-a5-balaji-hardware'
  }
];

const productLookup = new Map(mockProducts.map(p => [p.id, p]));
const storeLookup = new Map(mockStores.map(s => [s.id, s]));

interface SeedInvoiceSpec {
  id: string;
  invoiceNumber: string;
  storeId: string;
  customerId?: string;
  customerName: string;
  customerPhone: string;
  cashierId: string;
  cashierName: string;
  date: string;
  paymentMethod: PaymentMethod;
  upiTxnRef?: string;
  billDiscountPercent?: number;
  lines: { productId: string; quantity: number; discountFlat?: number }[];
}

const buildReconciledMockInvoice = (spec: SeedInvoiceSpec): POSInvoice => {
  const store = storeLookup.get(spec.storeId) || mockStores[0];
  const cartItems = spec.lines.map(l => {
    const product = productLookup.get(l.productId)!;
    return {
      product,
      quantity: l.quantity,
      discountPercentage: 0,
      discountFlat: l.discountFlat || 0
    };
  });

  const totals = calculateLineItemAndBillTotals({
    items: cartItems,
    billDiscountPercent: spec.billDiscountPercent || 0,
    isGSTInvoice: true,
    isCrew: false
  });

  return {
    id: spec.id,
    invoiceNumber: spec.invoiceNumber,
    storeId: store.id,
    clientId: store.clientId,
    storeName: store.name,
    storeGSTIN: store.gstin,
    storeAddress: `${store.address}, ${store.city}`,
    customerId: spec.customerId,
    customerName: spec.customerName,
    customerPhone: spec.customerPhone,
    createdBy: spec.cashierName,
    createdById: spec.cashierId,
    cashierName: spec.cashierName,
    cashierId: spec.cashierId,
    date: spec.date,
    isGSTInvoice: true,
    status: 'paid',
    items: totals.computedItems,
    subtotal: totals.subtotal,
    discountTotal: totals.discountTotal,
    cgst: totals.cgst,
    sgst: totals.sgst,
    igst: totals.igst,
    grandTotal: totals.grandTotal,
    totalTax: totals.totalTax,
    paymentMethod: spec.paymentMethod,
    paymentStatus: spec.paymentMethod === 'credit' ? 'pending' : 'paid',
    upiTxnRef: spec.upiTxnRef,
    loyaltyPointsEarned: totals.loyaltyPointsEarned,
    loyaltyPointsRedeemed: 0
  };
};

const TODAY_COMPACT = relCompactDate(0);
const YESTERDAY_COMPACT = relCompactDate(1);

export const mockInvoices: POSInvoice[] = [
  // ================= STORE 1 — TODAY =================
  buildReconciledMockInvoice({
    id: 'inv-1001',
    invoiceNumber: `INV-${TODAY_COMPACT}-01`,
    storeId: 'store-1',
    customerId: 'cust-1',
    customerName: 'Rahul Deshmukh',
    customerPhone: '+91 98211 22334',
    cashierId: 'emp-3',
    cashierName: 'Rahul Sharma',
    date: relDateStamp(0, 9, 42),
    paymentMethod: 'upi',
    upiTxnRef: 'UPI/981273912/OKAXIS',
    lines: [
      { productId: 'prod-101', quantity: 4 },
      { productId: 'prod-106', quantity: 2, discountFlat: 40 }
    ]
  }),
  buildReconciledMockInvoice({
    id: 'inv-1002',
    invoiceNumber: `INV-${TODAY_COMPACT}-02`,
    storeId: 'store-1',
    customerId: 'cust-2',
    customerName: 'Pooja Iyer',
    customerPhone: '+91 98999 77665',
    cashierId: 'emp-1',
    cashierName: 'Vikram Malhotra',
    date: relDateStamp(0, 11, 25),
    paymentMethod: 'card',
    lines: [
      { productId: 'prod-103', quantity: 2, discountFlat: 100 },
      { productId: 'prod-104', quantity: 2 }
    ]
  }),
  buildReconciledMockInvoice({
    id: 'inv-1003',
    invoiceNumber: `INV-${TODAY_COMPACT}-03`,
    storeId: 'store-1',
    customerId: 'cust-4',
    customerName: 'Reliance Fresh Procurement',
    customerPhone: '+91 98111 88776',
    cashierId: 'emp-2',
    cashierName: 'Siddharth Rao',
    date: relDateStamp(0, 13, 48),
    paymentMethod: 'bank_transfer',
    lines: [
      { productId: 'prod-102', quantity: 6 },
      { productId: 'prod-105', quantity: 1 },
      { productId: 'prod-107', quantity: 5 }
    ]
  }),
  // ================= STORE 1 — YESTERDAY =================
  buildReconciledMockInvoice({
    id: 'inv-1004',
    invoiceNumber: `INV-${YESTERDAY_COMPACT}-01`,
    storeId: 'store-1',
    customerId: 'cust-6',
    customerName: 'Sneha Kulkarni',
    customerPhone: '+91 98700 11223',
    cashierId: 'emp-3',
    cashierName: 'Rahul Sharma',
    date: relDateStamp(1, 10, 15),
    paymentMethod: 'cash',
    lines: [
      { productId: 'prod-101', quantity: 3 },
      { productId: 'prod-108', quantity: 2 }
    ]
  }),
  buildReconciledMockInvoice({
    id: 'inv-1005',
    invoiceNumber: `INV-${YESTERDAY_COMPACT}-02`,
    storeId: 'store-1',
    customerId: 'cust-5',
    customerName: 'Vikram Enterprise Wholesalers',
    customerPhone: '+91 98333 44556',
    cashierId: 'emp-1',
    cashierName: 'Vikram Malhotra',
    date: relDateStamp(1, 16, 30),
    paymentMethod: 'credit',
    lines: [
      { productId: 'prod-102', quantity: 5 },
      { productId: 'prod-103', quantity: 3 }
    ]
  }),
  // ================= STORE 1 — LAST 7 DAYS & THIS MONTH =================
  buildReconciledMockInvoice({
    id: 'inv-1006',
    invoiceNumber: `INV-${relCompactDate(3)}-01`,
    storeId: 'store-1',
    customerId: 'cust-3',
    customerName: 'Amit Patel',
    customerPhone: '+91 97654 32109',
    cashierId: 'emp-3',
    cashierName: 'Rahul Sharma',
    date: relDateStamp(3, 15, 10),
    paymentMethod: 'upi',
    upiTxnRef: 'UPI/994827110/ICICI',
    lines: [
      { productId: 'prod-104', quantity: 3 },
      { productId: 'prod-106', quantity: 2 }
    ]
  }),
  buildReconciledMockInvoice({
    id: 'inv-1007',
    invoiceNumber: `INV-${relCompactDate(5)}-01`,
    storeId: 'store-1',
    customerId: 'cust-1',
    customerName: 'Rahul Deshmukh',
    customerPhone: '+91 98211 22334',
    cashierId: 'emp-1',
    cashierName: 'Vikram Malhotra',
    date: relDateStamp(5, 18, 20),
    paymentMethod: 'card',
    lines: [
      { productId: 'prod-105', quantity: 2 },
      { productId: 'prod-108', quantity: 3 }
    ]
  }),
  buildReconciledMockInvoice({
    id: 'inv-1008',
    invoiceNumber: `INV-${relCompactDate(12)}-01`,
    storeId: 'store-1',
    customerId: 'cust-4',
    customerName: 'Reliance Fresh Procurement',
    customerPhone: '+91 98111 88776',
    cashierId: 'emp-2',
    cashierName: 'Siddharth Rao',
    date: relDateStamp(12, 12, 45),
    paymentMethod: 'bank_transfer',
    lines: [
      { productId: 'prod-102', quantity: 8 },
      { productId: 'prod-103', quantity: 4 },
      { productId: 'prod-107', quantity: 6 }
    ]
  }),
  // ================= STORE 1 — TRAILING 5 MONTHS =================
  buildReconciledMockInvoice({
    id: 'inv-1009',
    invoiceNumber: 'INV-HIST-M1-01',
    storeId: 'store-1',
    customerId: 'cust-2',
    customerName: 'Pooja Iyer',
    customerPhone: '+91 98999 77665',
    cashierId: 'emp-1',
    cashierName: 'Vikram Malhotra',
    date: relMonthDate(1, 18, 14, 15),
    paymentMethod: 'card',
    lines: [
      { productId: 'prod-103', quantity: 4 },
      { productId: 'prod-106', quantity: 5 },
      { productId: 'prod-105', quantity: 1 }
    ]
  }),
  buildReconciledMockInvoice({
    id: 'inv-1010',
    invoiceNumber: 'INV-HIST-M2-01',
    storeId: 'store-1',
    customerId: 'cust-4',
    customerName: 'Reliance Fresh Procurement',
    customerPhone: '+91 98111 88776',
    cashierId: 'emp-2',
    cashierName: 'Siddharth Rao',
    date: relMonthDate(2, 16, 11, 40),
    paymentMethod: 'bank_transfer',
    lines: [
      { productId: 'prod-102', quantity: 10 },
      { productId: 'prod-107', quantity: 8 }
    ]
  }),
  buildReconciledMockInvoice({
    id: 'inv-1011',
    invoiceNumber: 'INV-HIST-M3-01',
    storeId: 'store-1',
    customerId: 'cust-5',
    customerName: 'Vikram Enterprise Wholesalers',
    customerPhone: '+91 98333 44556',
    cashierId: 'emp-1',
    cashierName: 'Vikram Malhotra',
    date: relMonthDate(3, 12, 17, 5),
    paymentMethod: 'split',
    lines: [
      { productId: 'prod-104', quantity: 6 },
      { productId: 'prod-106', quantity: 6 }
    ]
  }),
  buildReconciledMockInvoice({
    id: 'inv-1012',
    invoiceNumber: 'INV-HIST-M4-01',
    storeId: 'store-1',
    customerId: 'cust-1',
    customerName: 'Rahul Deshmukh',
    customerPhone: '+91 98211 22334',
    cashierId: 'emp-3',
    cashierName: 'Rahul Sharma',
    date: relMonthDate(4, 20, 13, 30),
    paymentMethod: 'upi',
    lines: [
      { productId: 'prod-101', quantity: 10 },
      { productId: 'prod-103', quantity: 2 },
      { productId: 'prod-108', quantity: 4 }
    ]
  }),
  buildReconciledMockInvoice({
    id: 'inv-1013',
    invoiceNumber: 'INV-HIST-M5-01',
    storeId: 'store-1',
    customerId: 'cust-6',
    customerName: 'Sneha Kulkarni',
    customerPhone: '+91 98700 11223',
    cashierId: 'emp-1',
    cashierName: 'Vikram Malhotra',
    date: relMonthDate(5, 11, 15, 45),
    paymentMethod: 'cash',
    lines: [
      { productId: 'prod-102', quantity: 4 },
      { productId: 'prod-106', quantity: 3 }
    ]
  }),

  // ================= STORE 2 (WESTSIDE EXPRESS) =================
  buildReconciledMockInvoice({
    id: 'inv-2001',
    invoiceNumber: `INV-${TODAY_COMPACT}-21`,
    storeId: 'store-2',
    customerId: 'cust-201',
    customerName: 'Karan Johar Studio Pantry',
    customerPhone: '+91 98201 55661',
    cashierId: 'emp-4',
    cashierName: 'Ramesh Patel',
    date: relDateStamp(0, 10, 35),
    paymentMethod: 'upi',
    upiTxnRef: 'UPI/882910311/HDFC',
    lines: [
      { productId: 'prod-201', quantity: 2 },
      { productId: 'prod-203', quantity: 4 }
    ]
  }),
  buildReconciledMockInvoice({
    id: 'inv-2002',
    invoiceNumber: `INV-${TODAY_COMPACT}-22`,
    storeId: 'store-2',
    customerId: 'cust-202',
    customerName: 'Neha Kapoor',
    customerPhone: '+91 98202 66772',
    cashierId: 'emp-4',
    cashierName: 'Ramesh Patel',
    date: relDateStamp(0, 13, 12),
    paymentMethod: 'card',
    lines: [
      { productId: 'prod-202', quantity: 3 },
      { productId: 'prod-204', quantity: 2 }
    ]
  }),
  buildReconciledMockInvoice({
    id: 'inv-2003',
    invoiceNumber: `INV-${YESTERDAY_COMPACT}-21`,
    storeId: 'store-2',
    customerId: 'cust-203',
    customerName: 'Bandra Cafe Collective',
    customerPhone: '+91 98203 77883',
    cashierId: 'emp-1',
    cashierName: 'Vikram Malhotra',
    date: relDateStamp(1, 15, 20),
    paymentMethod: 'bank_transfer',
    lines: [
      { productId: 'prod-203', quantity: 6 },
      { productId: 'prod-205', quantity: 4 }
    ]
  }),
  buildReconciledMockInvoice({
    id: 'inv-2004',
    invoiceNumber: 'INV-WS-HIST-M1',
    storeId: 'store-2',
    customerId: 'cust-201',
    customerName: 'Karan Johar Studio Pantry',
    customerPhone: '+91 98201 55661',
    cashierId: 'emp-4',
    cashierName: 'Ramesh Patel',
    date: relMonthDate(1, 15, 16, 10),
    paymentMethod: 'card',
    lines: [
      { productId: 'prod-201', quantity: 4 },
      { productId: 'prod-204', quantity: 5 }
    ]
  }),
  buildReconciledMockInvoice({
    id: 'inv-2005',
    invoiceNumber: 'INV-WS-HIST-M2',
    storeId: 'store-2',
    customerId: 'cust-203',
    customerName: 'Bandra Cafe Collective',
    customerPhone: '+91 98203 77883',
    cashierId: 'emp-2',
    cashierName: 'Siddharth Rao',
    date: relMonthDate(2, 12, 11, 5),
    paymentMethod: 'upi',
    lines: [
      { productId: 'prod-202', quantity: 10 },
      { productId: 'prod-205', quantity: 6 }
    ]
  }),

  // ================= STORE 3 (PHOENIX HYPER) =================
  buildReconciledMockInvoice({
    id: 'inv-3001',
    invoiceNumber: `INV-${TODAY_COMPACT}-31`,
    storeId: 'store-3',
    customerId: 'cust-301',
    customerName: 'Sonia Merchant',
    customerPhone: '+91 98204 88994',
    cashierId: 'emp-5',
    cashierName: 'Anjali Verma',
    date: relDateStamp(0, 11, 50),
    paymentMethod: 'card',
    lines: [
      { productId: 'prod-301', quantity: 1 },
      { productId: 'prod-302', quantity: 2 }
    ]
  }),
  buildReconciledMockInvoice({
    id: 'inv-3002',
    invoiceNumber: `INV-${YESTERDAY_COMPACT}-31`,
    storeId: 'store-3',
    customerId: 'cust-302',
    customerName: 'TechPark Admin Desk',
    customerPhone: '+91 98205 99005',
    cashierId: 'emp-5',
    cashierName: 'Anjali Verma',
    date: relDateStamp(1, 17, 15),
    paymentMethod: 'bank_transfer',
    lines: [
      { productId: 'prod-303', quantity: 3 },
      { productId: 'prod-304', quantity: 4 }
    ]
  }),
  buildReconciledMockInvoice({
    id: 'inv-3003',
    invoiceNumber: 'INV-PH-HIST-M1',
    storeId: 'store-3',
    customerId: 'cust-302',
    customerName: 'TechPark Admin Desk',
    customerPhone: '+91 98205 99005',
    cashierId: 'emp-1',
    cashierName: 'Vikram Malhotra',
    date: relMonthDate(1, 21, 14, 0),
    paymentMethod: 'bank_transfer',
    lines: [
      { productId: 'prod-301', quantity: 3 },
      { productId: 'prod-304', quantity: 5 }
    ]
  })
];

export const mockRestockOrders: RestockOrder[] = [
  {
    id: 'ro-501',
    retailerStoreId: 'store-1',
    retailerName: 'Ellic Mart - Downtown Flagship',
    wholesalerId: 'ws-101',
    wholesalerName: 'Metro Mega Distribution Pvt Ltd',
    productId: 'prod-102',
    productName: 'Premium Basmati Rice 5kg',
    suggestedQty: 20,
    quotedQty: 20,
    quotedUnitPrice: 390,
    totalQuotedAmount: 7800,
    status: 'quotation_sent',
    createdAt: relDateStamp(0, 9, 15),
    notes: 'Auto-triggered low stock alert (Stock: 8 / Threshold: 12).'
  },
  {
    id: 'ro-502',
    retailerStoreId: 'store-1',
    retailerName: 'Ellic Mart - Downtown Flagship',
    wholesalerId: 'ws-101',
    wholesalerName: 'Metro Mega Distribution Pvt Ltd',
    productId: 'prod-104',
    productName: 'Dark Roast Coffee Beans 500g',
    suggestedQty: 15,
    quotedQty: 15,
    quotedUnitPrice: 350,
    totalQuotedAmount: 5250,
    status: 'dispatched',
    createdAt: relDateStamp(1, 16, 30),
    deliveryDate: relIsoDate(-1),
    trackingNumber: 'LOGX-998812',
    notes: 'Order confirmed and in transit via express dispatch.'
  },
  {
    id: 'ro-503',
    retailerStoreId: 'store-1',
    retailerName: 'Ellic Mart - Downtown Flagship',
    wholesalerId: 'ws-101',
    wholesalerName: 'Metro Mega Distribution Pvt Ltd',
    productId: 'prod-101',
    productName: 'Organic Whole Milk 1L',
    suggestedQty: 40,
    quotedQty: 40,
    quotedUnitPrice: 49,
    totalQuotedAmount: 1960,
    status: 'delivered',
    createdAt: relDateStamp(8, 9, 0),
    deliveryDate: relIsoDate(7),
    trackingNumber: 'LOGX-994102',
    stockAppliedOnDelivery: true,
    notes: 'Delivered ahead of 24h cold-chain SLA.'
  },
  {
    id: 'ro-504',
    retailerStoreId: 'store-1',
    retailerName: 'Ellic Mart - Downtown Flagship',
    wholesalerId: 'ws-101',
    wholesalerName: 'Metro Mega Distribution Pvt Ltd',
    productId: 'prod-103',
    productName: 'Extra Virgin Olive Oil 1L',
    suggestedQty: 18,
    quotedQty: 18,
    quotedUnitPrice: 825,
    totalQuotedAmount: 14850,
    status: 'delivered',
    createdAt: relMonthDate(1, 10, 10, 0),
    deliveryDate: relMonthOnlyDate(1, 12),
    trackingNumber: 'LOGX-887210',
    stockAppliedOnDelivery: true,
    notes: 'Delivered intact with batch seal verification.'
  },
  {
    id: 'ro-505',
    retailerStoreId: 'store-1',
    retailerName: 'Ellic Mart - Downtown Flagship',
    wholesalerId: 'ws-102',
    wholesalerName: 'Apex FMCG Supply Chain',
    productId: 'prod-108',
    productName: 'Herbal Green Tea 25 Bags',
    suggestedQty: 25,
    quotedQty: 25,
    quotedUnitPrice: 140,
    totalQuotedAmount: 3500,
    status: 'delivered',
    createdAt: relMonthDate(2, 14, 11, 20),
    deliveryDate: relMonthOnlyDate(2, 16),
    trackingNumber: 'APEX-771034',
    stockAppliedOnDelivery: true,
    notes: 'Delivered in full.'
  },
  // Store 2 restock orders
  {
    id: 'ro-506',
    retailerStoreId: 'store-2',
    retailerName: 'Ellic Express - Westside (Store B)',
    wholesalerId: 'ws-101',
    wholesalerName: 'Metro Mega Distribution Pvt Ltd',
    productId: 'prod-203',
    productName: 'Cold Brew Concentrate 250ml',
    suggestedQty: 24,
    quotedQty: 24,
    quotedUnitPrice: 190,
    totalQuotedAmount: 4560,
    status: 'quotation_sent',
    createdAt: relDateStamp(0, 10, 0),
    notes: 'Bandra West chiller threshold alert.'
  },
  {
    id: 'ro-507',
    retailerStoreId: 'store-2',
    retailerName: 'Ellic Express - Westside (Store B)',
    wholesalerId: 'ws-101',
    wholesalerName: 'Metro Mega Distribution Pvt Ltd',
    productId: 'prod-201',
    productName: 'A2 Gir Cow Ghee 500ml',
    suggestedQty: 15,
    quotedQty: 15,
    quotedUnitPrice: 660,
    totalQuotedAmount: 9900,
    status: 'delivered',
    createdAt: relDateStamp(15, 11, 0),
    deliveryDate: relIsoDate(13),
    trackingNumber: 'LOGX-995500',
    stockAppliedOnDelivery: true,
    notes: 'Delivered to Bandra West dock.'
  },
  // Store 3 restock orders
  {
    id: 'ro-508',
    retailerStoreId: 'store-3',
    retailerName: 'Ellic Hyper - Phoenix Mall (Store C)',
    wholesalerId: 'ws-102',
    wholesalerName: 'Apex FMCG Supply Chain',
    productId: 'prod-303',
    productName: 'Espresso Machine Descaler 500ml',
    suggestedQty: 20,
    quotedQty: 20,
    quotedUnitPrice: 520,
    totalQuotedAmount: 10400,
    status: 'po_created',
    createdAt: relDateStamp(1, 14, 0),
    notes: 'Awaiting dispatch confirmation for Lower Parel bay.'
  }
];

export const mockCustomerOrders: CustomerOrder[] = [
  {
    id: 'co-901',
    orderNumber: 'ORD-ELLIC-7711',
    customerId: 'cust-1',
    customerName: 'Rahul Deshmukh',
    customerPhone: '+91 98211 22334',
    storeId: 'store-1',
    storeName: 'Ellic Mart - Downtown Flagship',
    orderType: 'pickup',
    items: [
      {
        productId: 'prod-104',
        productName: 'Dark Roast Coffee Beans 500g',
        quantity: 1,
        unitPrice: 520,
        image: 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&q=80&w=300'
      },
      {
        productId: 'prod-106',
        productName: 'Natural Almonds 500g',
        quantity: 2,
        unitPrice: 420,
        image: 'https://images.unsplash.com/photo-1508061253366-f7da158b6d46?auto=format&fit=crop&q=80&w=300'
      }
    ],
    totalAmount: 1360,
    paymentStatus: 'paid_online',
    paymentMethod: 'UPI',
    orderStatus: 'ready_for_pickup',
    createdAt: relDateStamp(0, 12, 45),
    pickupQrCode: 'QR-PICKUP-ORD-7711'
  },
  {
    id: 'co-902',
    orderNumber: 'ORD-ELLIC-7724',
    customerId: 'cust-202',
    customerName: 'Neha Kapoor',
    customerPhone: '+91 98202 66772',
    storeId: 'store-2',
    storeName: 'Ellic Express - Westside (Store B)',
    orderType: 'delivery',
    deliveryAddress: 'Carter Road, Bandra West',
    items: [
      {
        productId: 'prod-202',
        productName: 'Sourdough Multigrain Loaf',
        quantity: 2,
        unitPrice: 145,
        image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&q=80&w=300'
      }
    ],
    totalAmount: 290,
    paymentStatus: 'paid_online',
    paymentMethod: 'UPI',
    orderStatus: 'confirmed',
    createdAt: relDateStamp(0, 13, 20),
    pickupQrCode: 'QR-PICKUP-ORD-7724'
  }
];

export const mockSuppliers: Supplier[] = [
  {
    id: 'sup-1',
    storeId: 'store-1',
    name: 'Maharashtra Agro & Dairy Ltd',
    contactPerson: 'Sunil Patil',
    phone: '+91 98200 11223',
    email: 'agro.orders@mahaagro.in',
    address: 'APMC Market Yard, Vashi, Navi Mumbai',
    gstin: '27AABCM8821K1Z4',
    categories: ['Dairy & Eggs', 'Grains & Pulses'],
    rating: 4.8,
    createdAt: relMonthOnlyDate(6, 10)
  },
  {
    id: 'sup-2',
    storeId: 'store-1',
    name: 'Hindustan Fast Consumer Goods',
    contactPerson: 'Rajesh Agarwal',
    phone: '+91 98300 44556',
    email: 'b2b@hfcg-distributors.com',
    address: 'Warehouse Complex #4, Bhiwandi',
    gstin: '27AABCH1092Q1Z9',
    categories: ['Snacks & Nuts', 'Beverages', 'Oils & Spices'],
    rating: 4.6,
    createdAt: relMonthOnlyDate(5, 15)
  },
  {
    id: 'sup-3',
    storeId: 'store-2',
    name: 'Bandra Organic Farms Co.',
    contactPerson: 'Priya Hegde',
    phone: '+91 98400 77889',
    email: 'priya@bandraorganic.com',
    address: 'Linking Road, Bandra West, Mumbai',
    gstin: '27AAECB4491J1ZT',
    categories: ['Dairy & Eggs', 'Bakery & Fresh', 'Grains & Pulses'],
    rating: 4.9,
    createdAt: relMonthOnlyDate(4, 1)
  },
  {
    id: 'sup-4',
    storeId: 'store-2',
    name: 'West Coast Gourmet Supply',
    contactPerson: 'Arjun Shetty',
    phone: '+91 98450 33112',
    email: 'dispatch@westcoastgourmet.in',
    address: 'Andheri West Industrial Estate, Mumbai',
    gstin: '27AAECW9912R1Z1',
    categories: ['Beverages', 'Snacks & Nuts'],
    rating: 4.7,
    createdAt: relMonthOnlyDate(3, 18)
  },
  {
    id: 'sup-5',
    storeId: 'store-3',
    name: 'Lower Parel Bulk Distributors',
    contactPerson: 'Kishore Desai',
    phone: '+91 98550 88221',
    email: 'orders@lpbulk.in',
    address: 'Senapati Bapat Marg, Lower Parel',
    gstin: '27AAECL2201M1Z5',
    categories: ['Electronics', 'Oils & Spices', 'Grains & Pulses'],
    rating: 4.8,
    createdAt: relMonthOnlyDate(4, 12)
  }
];

export const mockRestockLogs: RestockLog[] = [
  {
    id: 'rst-log-01',
    storeId: 'store-1',
    productId: 'prod-101',
    productName: 'Organic Whole Milk 1L',
    quantityAdded: 50,
    previousStock: 10,
    newStock: 60,
    date: relDateStamp(1, 10, 30),
    addedBy: 'Rahul Sharma',
    addedById: 'emp-3',
    supplierId: 'sup-1',
    supplierName: 'Maharashtra Agro & Dairy Ltd',
    notes: 'Morning fresh milk delivery verified and stocked'
  },
  {
    id: 'rst-log-02',
    storeId: 'store-1',
    productId: 'prod-102',
    productName: 'Premium Basmati Rice 5kg',
    quantityAdded: 25,
    previousStock: 8,
    newStock: 33,
    date: relDateStamp(3, 14, 15),
    addedBy: 'Rahul Sharma',
    addedById: 'emp-3',
    supplierId: 'sup-1',
    supplierName: 'Maharashtra Agro & Dairy Ltd',
    notes: 'Bulk sack restock received'
  },
  {
    id: 'rst-log-03',
    storeId: 'store-2',
    productId: 'prod-201',
    productName: 'A2 Gir Cow Ghee 500ml',
    quantityAdded: 15,
    previousStock: 4,
    newStock: 19,
    date: relDateStamp(2, 11, 45),
    addedBy: 'Ramesh Patel',
    addedById: 'emp-4',
    supplierId: 'sup-3',
    supplierName: 'Bandra Organic Farms Co.',
    notes: 'Glass jar batch inspection passed'
  },
  {
    id: 'rst-log-04',
    storeId: 'store-3',
    productId: 'prod-304',
    productName: 'Bulk Basmati Reserve 10kg',
    quantityAdded: 12,
    previousStock: 3,
    newStock: 15,
    date: relDateStamp(4, 15, 20),
    addedBy: 'Anjali Verma',
    addedById: 'emp-5',
    supplierId: 'sup-5',
    supplierName: 'Lower Parel Bulk Distributors',
    notes: 'Pallet unloaded at Phoenix loading bay'
  }
];

export const mockBusinessApplications: BusinessApplication[] = [
  {
    id: 'app-001',
    businessName: 'Apex Electronics & Hardware',
    ownerName: 'Manish Chawla',
    email: 'manish@apexelectronics.in',
    phone: '+91 98760 12345',
    city: 'Pune',
    gstin: '27AABCA9912K1Z8',
    appliedAt: relDateStamp(0, 9, 20),
    status: 'pending_review',
    assignedAdminId: 'admin-01',
    assignedAdminName: 'Siddharth Admin',
    selectedPlanId: 'plan-enterprise',
    notes: 'Storefront with 2 branches in Shivaji Nagar, Pune.'
  },
  {
    id: 'app-002',
    businessName: 'Royal Sweets & Bakery',
    ownerName: 'Deepak Purohit',
    email: 'deepak@royalsweets.com',
    phone: '+91 98111 55667',
    city: 'Ahmedabad',
    gstin: '24AAACD4421M1ZX',
    appliedAt: relDateStamp(0, 11, 45),
    status: 'pending_review',
    assignedAdminId: 'admin-01',
    assignedAdminName: 'Siddharth Admin',
    selectedPlanId: 'plan-growth',
    notes: 'Requires dual billing counter for festive season peak.'
  },
  {
    id: 'app-003',
    businessName: 'Heritage Textiles & Apparels',
    ownerName: 'Sunita Mehra',
    email: 'sunita@heritagetextiles.in',
    phone: '+91 98222 88990',
    city: 'Jaipur',
    gstin: '08AABCH7712N1ZY',
    appliedAt: relDateStamp(1, 16, 10),
    status: 'approved',
    assignedAdminId: 'admin-01',
    assignedAdminName: 'Siddharth Admin',
    reviewedAt: relDateStamp(0, 8, 30),
    reviewedBy: 'Siddharth Admin',
    selectedPlanId: 'plan-growth',
    notes: 'Approved after verification of GSTIN and trade license.'
  }
];

export const mockEmployees: Employee[] = [
  {
    id: 'usr-sa-root',
    storeId: 'platform',
    clientId: 'platform',
    assignedStoreIds: ['store-1', 'store-2', 'store-3'],
    name: 'Ellic Executive',
    role: 'super_admin',
    email: 'ellixorrr@gmail.com',
    phone: '+91 98000 00001',
    permissions: {
      canApplyDiscount: true,
      inventoryEdit: true,
      reports: true,
      employeeManagement: true,
      restockOrders: true
    },
    status: 'active'
  },
  {
    id: 'usr-ea-ops',
    storeId: 'platform',
    clientId: 'platform',
    assignedStoreIds: ['store-1', 'store-2', 'store-3'],
    name: 'Ellic Operations Admin',
    role: 'ellix_admin',
    email: 'ellic.admin11@gmail.com',
    phone: '+91 98000 00002',
    permissions: {
      canApplyDiscount: true,
      inventoryEdit: true,
      reports: true,
      employeeManagement: true,
      restockOrders: true
    },
    status: 'active'
  },
  {
    id: 'usr-cust-01',
    storeId: 'store-1',
    clientId: 'customer',
    assignedStoreIds: [],
    name: 'Priya Sharma',
    role: 'customer',
    email: 'priya.sharma@gmail.com',
    phone: '+91 98444 11223',
    permissions: {
      canApplyDiscount: false,
      inventoryEdit: false,
      reports: false,
      employeeManagement: false,
      restockOrders: false
    },
    status: 'active'
  },
  {
    id: 'usr-cust-02',
    storeId: 'store-2',
    clientId: 'customer',
    assignedStoreIds: [],
    name: 'Ananya Deshmukh',
    role: 'customer',
    email: 'ananya.deshmukh@gmail.com',
    phone: '+91 98555 22334',
    permissions: {
      canApplyDiscount: false,
      inventoryEdit: false,
      reports: false,
      employeeManagement: false,
      restockOrders: false
    },
    status: 'active'
  },
  {
    id: 'emp-1',
    storeId: 'store-1',
    clientId: 'client-001',
    assignedStoreIds: ['store-1', 'store-2', 'store-3'],
    name: 'Vikram Malhotra',
    role: 'client',
    email: 'client@ellic.com',
    phone: '+91 98765 43210',
    permissions: {
      canApplyDiscount: true,
      inventoryEdit: true,
      reports: true,
      employeeManagement: true,
      restockOrders: true
    },
    status: 'active'
  },
  {
    id: 'emp-2',
    storeId: 'store-1',
    clientId: 'client-001',
    assignedStoreIds: ['store-1', 'store-2'],
    name: 'Siddharth Rao',
    role: 'manager',
    email: 'siddharth@ellicmart.com',
    phone: '+91 98111 22233',
    permissions: {
      canApplyDiscount: true,
      inventoryEdit: true,
      reports: true,
      employeeManagement: false,
      restockOrders: true
    },
    status: 'active'
  },
  {
    id: 'emp-3',
    storeId: 'store-1',
    clientId: 'client-001',
    assignedStoreIds: ['store-1', 'store-2'],
    name: 'Rahul Sharma',
    role: 'crew',
    email: 'crew@ellic.com',
    phone: '+91 98222 33344',
    permissions: {
      canApplyDiscount: false,
      inventoryEdit: true,
      reports: false,
      employeeManagement: false,
      restockOrders: true
    },
    status: 'active'
  },
  {
    id: 'emp-4',
    storeId: 'store-2',
    clientId: 'client-001',
    assignedStoreIds: ['store-2'],
    name: 'Ramesh Patel',
    role: 'crew',
    email: 'ramesh@ellicmart.com',
    phone: '+91 98333 44455',
    permissions: {
      canApplyDiscount: false,
      inventoryEdit: true,
      reports: false,
      employeeManagement: false,
      restockOrders: true
    },
    status: 'active'
  },
  {
    id: 'emp-5',
    storeId: 'store-3',
    clientId: 'client-001',
    assignedStoreIds: ['store-3'],
    name: 'Anjali Verma',
    role: 'crew',
    email: 'anjali@ellicmart.com',
    phone: '+91 98444 55566',
    permissions: {
      canApplyDiscount: false,
      inventoryEdit: true,
      reports: false,
      employeeManagement: false,
      restockOrders: true
    },
    status: 'active'
  }
];

export const mockNotifications: AppNotification[] = [
  {
    id: 'notif-1',
    title: 'Low Stock Alert: Basmati Rice',
    message: 'Stock dropped to 8 units (Threshold: 12). Restock needed.',
    category: 'low_stock',
    timestamp: '10 mins ago',
    read: false,
    linkModule: 'retailer'
  },
  {
    id: 'notif-2',
    title: 'New Quotation Received',
    message: 'Metro Mega Distribution prepared quotation for 20x Basmati Rice @ ₹390/unit.',
    category: 'restock',
    timestamp: '25 mins ago',
    read: false,
    linkModule: 'retailer'
  },
  {
    id: 'notif-3',
    title: 'Customer Pickup Order Ready',
    message: 'Order #ORD-ELLIC-7711 by Rahul Deshmukh is ready for store pickup.',
    category: 'customer_order',
    timestamp: '1 hour ago',
    read: true,
    linkModule: 'retailer'
  },
  {
    id: 'notif-4',
    title: 'UPI Payment Confirmed',
    message: 'Invoice #' + `INV-${TODAY_COMPACT}-01` + ' paid via UPI.',
    category: 'payment',
    timestamp: '2 hours ago',
    read: true,
    linkModule: 'retailer'
  }
];

export const mockAuditLogs: AuditLog[] = [
  {
    id: 'log-1',
    user: 'Rahul Sharma',
    role: 'crew',
    action: 'POS Sale Executed',
    details: `Generated GST Invoice #INV-${TODAY_COMPACT}-01 for Rahul Deshmukh`,
    timestamp: `${relDateStamp(0, 9, 42)}:10`,
    ipAddress: '103.22.141.5',
    status: 'success'
  },
  {
    id: 'log-2',
    user: 'Metro Mega Distribution Pvt Ltd',
    role: 'wholesaler_admin',
    action: 'Quotation Generated',
    details: 'Submitted Restock Quote for PO #ro-501 (20 units Basmati Rice)',
    timestamp: `${relDateStamp(0, 9, 15)}:22`,
    ipAddress: '115.98.201.12',
    status: 'success'
  },
  {
    id: 'log-3',
    user: 'Rahul Deshmukh',
    role: 'customer',
    action: 'Pickup Order Placed',
    details: 'Placed Pickup Order #ORD-ELLIC-7711 online for ₹1,360',
    timestamp: `${relDateStamp(0, 12, 45)}:00`,
    ipAddress: '49.207.50.88',
    status: 'success'
  }
];

export const mockSubscriptions: SubscriptionPlan[] = [
  {
    id: 'plan-enterprise',
    name: 'Ellic Suite - Multi-Store Growth',
    tier: 'enterprise',
    priceMonthly: 2999,
    priceYearly: 29990,
    monthlyCharge: 2999,
    modulesIncluded: ['Multi-Store Isolation', 'Billing POS', 'Inventory Management', 'Supplier Management', 'Sales Reports', 'Crew Access Control'],
    activeStoresCount: 3,
    maxStores: 5,
    maxProducts: 10000,
    status: 'active',
    renewalDate: relMonthOnlyDate(-2, 1),
    gracePeriodDays: 7
  }
];

export const mockInvoiceTemplates: InvoiceTemplate[] = [
  {
    id: 'tpl-luxury-gold-a4',
    name: 'A4 Elegant Gold GST Tax Invoice (Classic Ornament)',
    targetSegment: 'VIP / Corporate',
    paperSize: 'a4',
    templateStyle: 'a4_luxury_gold',
    isDefault: true,
    branding: {
      storeDisplayName: 'SK Trading Company',
      headerTagline: 'Annapurna Catering & Premium Wholesale',
      logoUrl: 'https://images.unsplash.com/photo-1578916171728-46686eac8d58?auto=format&fit=crop&q=80&w=200',
      primaryColor: '#c59b27',
      accentColor: '#92400e',
      footerNote: 'Thank you for your business! Visit our online store at shreeramart.in',
      termsAndConditions: '1. Payment is due at the time of purchase; no credit offered.\n2. Goods cannot be returned or exchanged unless defective.\n3. All products are subject to availability, and prices may change without prior notice.\n4. The customer is responsible for checking product quality before purchase.\n5. Taxes applicable as per government regulations will be added to the final bill.'
    },
    variableFields: {
      showGSTIN: true,
      showCustomerPhone: true,
      showLoyaltyPoints: true,
      showUPIRef: true,
      showBarcodeQR: true,
      showItemTaxBreakdown: true,
      showItemDiscount: true,
      showPaymentSplitDetails: true,
      customHeaderFieldLabel: 'Sub Company',
      customHeaderFieldValue: 'Annapurna Catering'
    },
    columnSettings: {
      showSNo: true,
      showItemName: true,
      showItemDesc: true,
      showHSN: true,
      showBatchNo: false,
      showExpDate: false,
      showMfgDate: false,
      showQuantity: true,
      showMRP: true,
      showUnitPrice: true,
      showDiscount: false,
      showTax: true,
      showAmount: true
    },
    additionalInfo: {
      panNo: 'AAGCV9438G',
      bankName: 'State Bank of India, NARAINA',
      accountHolder: 'rohit',
      accountNo: '3425322435376423',
      ifscCode: 'sbin0001703',
      upiId: '3425322435376423@ybl',
      showUPIQR: true,
      showBankDetails: true,
      showTerms: true,
      showSignatureBlock: true,
      showAmountInWords: true,
      showDecorativeBorder: true,
      documentType: 'TAX INVOICE',
      dueDate: '2026-03-26',
      previousBalance: 73978,
      receivedAmount: 0
    },
    createdAt: '2026-08-01'
  },
  {
    id: 'tpl-custom-blueprint-a4',
    name: 'A4 Customizable Blueprint (Multi-Column Detailed)',
    targetSegment: 'Regular Retail',
    paperSize: 'a4',
    templateStyle: 'a4_modern_custom',
    isDefault: false,
    branding: {
      storeDisplayName: 'Business Name',
      headerTagline: 'Business karne ka naya tareeka',
      logoUrl: '',
      primaryColor: '#0284c7',
      accentColor: '#38bdf8',
      footerNote: 'Official GST Compliant Bill generated with custom layout columns.',
      termsAndConditions: '1. Verified GST Invoice eligible for ITC under CGST/SGST Acts.\n2. Goods once sold can only be replaced within 3 days with original packaging.'
    },
    variableFields: {
      showGSTIN: true,
      showCustomerPhone: true,
      showLoyaltyPoints: false,
      showUPIRef: true,
      showBarcodeQR: true,
      showItemTaxBreakdown: true,
      showItemDiscount: true,
      showPaymentSplitDetails: true,
      customHeaderFieldLabel: 'State',
      customHeaderFieldValue: 'Delhi'
    },
    columnSettings: {
      showSNo: true,
      showItemName: true,
      showItemDesc: true,
      showHSN: true,
      showBatchNo: true,
      showExpDate: true,
      showMfgDate: true,
      showQuantity: true,
      showMRP: false,
      showUnitPrice: true,
      showDiscount: true,
      showTax: true,
      showAmount: true
    },
    additionalInfo: {
      showUPIQR: true,
      showBankDetails: true,
      showTerms: true,
      showSignatureBlock: false,
      showAmountInWords: false,
      showDecorativeBorder: false,
      documentType: 'TAX INVOICE',
      receivedAmount: 14050,
      previousBalance: 0
    },
    createdAt: '2026-08-01'
  },
  {
    id: 'tpl-a5-raju-supply',
    name: 'A5 Landscape Compact Box Grid (Bill of Supply)',
    targetSegment: 'Wholesale Buyers',
    paperSize: 'a5_landscape',
    templateStyle: 'a5_compact_box',
    isDefault: false,
    branding: {
      storeDisplayName: 'Shree Raju Agencies',
      headerTagline: 'Trusted for quality • Prasad Salai, Block 9, Chennai - 600006',
      logoUrl: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=200',
      primaryColor: '#0f172a',
      accentColor: '#dc2626',
      footerNote: 'Thank you for your business!',
      termsAndConditions: '1. Goods once sold will not be taken back or exchanged.\n2. All disputes are subject to Chennai jurisdiction only.'
    },
    variableFields: {
      showGSTIN: false,
      showCustomerPhone: true,
      showLoyaltyPoints: false,
      showUPIRef: true,
      showBarcodeQR: true,
      showItemTaxBreakdown: false,
      showItemDiscount: false,
      showPaymentSplitDetails: false
    },
    columnSettings: {
      showSNo: true,
      showItemName: true,
      showItemDesc: false,
      showHSN: false,
      showQuantity: true,
      showUnitPrice: false,
      showDiscount: false,
      showTax: false,
      showAmount: true
    },
    additionalInfo: {
      panNo: 'GGSDU9603R',
      bankName: 'State Bank of India, CHENNAI MAIN',
      accountHolder: 'Raju shree',
      accountNo: '377244297135925',
      ifscCode: 'SBIN0000800',
      upiId: '7777333333@ybl',
      showUPIQR: true,
      showBankDetails: true,
      showTerms: true,
      showSignatureBlock: false,
      showAmountInWords: false,
      showDecorativeBorder: false,
      documentType: 'BILL OF SUPPLY',
      recipientType: 'ORIGINAL FOR RECIPIENT',
      dueDate: '2026-12-07',
      receivedAmount: 5000,
      previousBalance: 27797
    },
    createdAt: '2026-08-02'
  },
  {
    id: 'tpl-a5-balaji-hardware',
    name: 'A5 Landscape Hardware & Transport Grid (Tax Invoice)',
    targetSegment: 'B2B Clients',
    paperSize: 'a5_landscape',
    templateStyle: 'a5_hardware_transport',
    isDefault: false,
    branding: {
      storeDisplayName: 'Shree Balaji Hardware Store',
      headerTagline: 'Most affordable Hardware store in town • Gol Chauraha, Indore',
      logoUrl: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&q=80&w=200',
      primaryColor: '#0284c7',
      accentColor: '#0369a1',
      footerNote: 'Authorized Industrial & Hardware Distributors.',
      termsAndConditions: '1. Goods once sold will not be taken back or exchanged.\n2. All disputes are subject to Indore jurisdiction only.'
    },
    variableFields: {
      showGSTIN: true,
      showCustomerPhone: true,
      showLoyaltyPoints: false,
      showUPIRef: true,
      showBarcodeQR: true,
      showItemTaxBreakdown: true,
      showItemDiscount: false,
      showPaymentSplitDetails: false
    },
    columnSettings: {
      showSNo: true,
      showItemName: true,
      showItemDesc: false,
      showHSN: true,
      showQuantity: true,
      showUnitPrice: false,
      showDiscount: false,
      showTax: true,
      showAmount: true
    },
    additionalInfo: {
      panNo: 'YTERW9603R',
      challanNo: '10147',
      poNo: 'PN-122',
      ewayBillNo: '223',
      vehicleNo: 'MP-09-HG-4821',
      bankName: 'HDFC Bank, INDORE MAIN - MADHYA PRADESH',
      accountHolder: 'Rohit Prasad',
      accountNo: '6345464664664',
      ifscCode: 'HDFC0000036',
      upiId: '5345535555@ybl',
      showUPIQR: true,
      showBankDetails: true,
      showTerms: true,
      showSignatureBlock: false,
      showAmountInWords: false,
      showDecorativeBorder: false,
      documentType: 'TAX INVOICE',
      recipientType: 'ORIGINAL FOR RECIPIENT',
      dueDate: '2026-01-28',
      receivedAmount: 0,
      previousBalance: 0
    },
    createdAt: '2026-08-02'
  },
  {
    id: 'tpl-thermal-3inch',
    name: '3-Inch Thermal POS Roll (80mm Detailed)',
    targetSegment: 'Regular Retail',
    paperSize: 'thermal_3inch',
    templateStyle: 'thermal_3inch',
    isDefault: false,
    branding: {
      storeDisplayName: 'SuperMart Express',
      headerTagline: 'Doorstep delivery for large orders',
      logoUrl: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=200',
      primaryColor: '#0f172a',
      accentColor: '#16a34a',
      footerNote: 'We offer doorstep delivery for large orders. Enquire at cash counter or call us for details.',
      termsAndConditions: '1. Goods once sold will not be taken back or exchanged.\n2. All disputes are subject to local jurisdiction only.'
    },
    variableFields: {
      showGSTIN: true,
      showCustomerPhone: true,
      showLoyaltyPoints: true,
      showUPIRef: true,
      showBarcodeQR: true,
      showItemTaxBreakdown: true,
      showItemDiscount: true,
      showPaymentSplitDetails: true
    },
    columnSettings: {
      showSNo: true,
      showItemName: true,
      showItemDesc: true,
      showHSN: true,
      showBatchNo: true,
      showExpDate: true,
      showMfgDate: true,
      showQuantity: true,
      showMRP: false,
      showUnitPrice: true,
      showDiscount: true,
      showTax: true,
      showAmount: true
    },
    additionalInfo: {
      showSavingsHighlight: true,
      showUPIQR: true,
      showBankDetails: false,
      showTerms: true,
      documentType: 'TAX INVOICE',
      receivedAmount: 1420,
      previousBalance: 0
    },
    createdAt: '2026-08-03'
  },
  {
    id: 'tpl-thermal-2inch',
    name: '2-Inch Thermal Mini POS Roll (58mm Compact)',
    targetSegment: 'Regular Retail',
    paperSize: 'thermal_2inch',
    templateStyle: 'thermal_2inch',
    isDefault: false,
    branding: {
      storeDisplayName: 'Quick Mart Mini',
      headerTagline: 'Fast Counter Express',
      primaryColor: '#0f172a',
      accentColor: '#1D4ED8',
      footerNote: '*** THANK YOU - VISIT AGAIN ***',
      termsAndConditions: 'No exchange without physical receipt.'
    },
    variableFields: {
      showGSTIN: true,
      showCustomerPhone: true,
      showLoyaltyPoints: false,
      showUPIRef: true,
      showBarcodeQR: true,
      showItemTaxBreakdown: false,
      showItemDiscount: true,
      showPaymentSplitDetails: false
    },
    columnSettings: {
      showSNo: true,
      showItemName: true,
      showItemDesc: false,
      showHSN: false,
      showQuantity: true,
      showUnitPrice: true,
      showDiscount: false,
      showTax: false,
      showAmount: true
    },
    additionalInfo: {
      showSavingsHighlight: true,
      documentType: 'TAX INVOICE'
    },
    createdAt: '2026-08-03'
  },
  {
    id: 'tpl-wholesale-intl',
    name: 'Global Multi-Currency Wholesale Export (USD / EUR Proforma)',
    targetSegment: 'Wholesale Buyers',
    paperSize: 'a4',
    templateStyle: 'standard',
    isDefault: false,
    branding: {
      storeDisplayName: 'Ellic Global Trade & Wholesale Supply',
      headerTagline: 'Cross-Border Supply Chain & International Distribution',
      primaryColor: '#092340',
      accentColor: '#2563eb',
      footerNote: 'International Trade Certified Bill. Payment via Telegraphic Transfer (T/T) or SWIFT Wire.',
      termsAndConditions: '1. Standard Incoterms 2020 apply.\n2. Foreign exchange conversion benchmarked against Interbank Spot FX.\n3. Goods insured under Marine Cargo Policy up to port of discharge.'
    },
    variableFields: {
      showGSTIN: true,
      showCustomerPhone: true,
      showLoyaltyPoints: false,
      showUPIRef: false,
      showBarcodeQR: true,
      showItemTaxBreakdown: true,
      showItemDiscount: true,
      showPaymentSplitDetails: false,
      showInternationalTradeDetails: true,
      showDualCurrencySummary: true,
      customHeaderFieldLabel: 'Bill of Lading / Export Ref',
      customHeaderFieldValue: 'EXP-GLB-2026-884'
    },
    internationalSettings: {
      primaryCurrency: 'USD',
      enableDualCurrency: true,
      secondaryCurrency: 'EUR',
      fxSpreadPercentage: 0.75,
      showExchangeRateOnBill: true,
      showSwiftIban: true,
      swiftCode: 'ELLXUS33NYC',
      ibanNumber: 'US89 3000 1234 5678 9012 34',
      bankName: 'Global International Trade Bank NA',
      beneficiaryName: 'Ellic Global Supply Corp.',
      incoterms: 'CIF',
      portOfLoadingOrDischarge: 'Port of Nhava Sheva / Port of Rotterdam',
      countryOfOrigin: 'India',
      customsTariffHSN: 'HSN 0402.10.00 / 1509.10.00',
      vatTaxRegistrationNumber: 'EU-VAT-992384102'
    },
    createdAt: '2026-08-03'
  },
  {
    id: 'tpl-gulf-proforma',
    name: 'Middle East & Gulf Proforma Invoice (AED / SAR)',
    targetSegment: 'Wholesale Buyers',
    paperSize: 'a4',
    templateStyle: 'standard',
    isDefault: false,
    branding: {
      storeDisplayName: 'Ellic Middle East Trading FZ-LLC',
      headerTagline: 'GCC Wholesaler & Institutional Distributor',
      primaryColor: '#064e3b',
      accentColor: '#d97706',
      footerNote: 'Federal Tax Authority (FTA) Compliant Tax Invoice & Customs Clearance.',
      termsAndConditions: '1. Payment in AED / USD within 30 days.\n2. Subject to Dubai International Financial Centre (DIFC) arbitration laws.'
    },
    variableFields: {
      showGSTIN: false,
      showCustomerPhone: true,
      showLoyaltyPoints: false,
      showUPIRef: false,
      showBarcodeQR: true,
      showItemTaxBreakdown: true,
      showItemDiscount: true,
      showPaymentSplitDetails: false,
      showInternationalTradeDetails: true,
      showDualCurrencySummary: true,
      customHeaderFieldLabel: 'GCC Customs Clearance ID',
      customHeaderFieldValue: 'GCC-DXB-991204'
    },
    internationalSettings: {
      primaryCurrency: 'AED',
      enableDualCurrency: true,
      secondaryCurrency: 'SAR',
      fxSpreadPercentage: 0.25,
      showExchangeRateOnBill: true,
      showSwiftIban: true,
      swiftCode: 'EBILAEADXXX',
      ibanNumber: 'AE07 0331 2345 6789 0123 45',
      bankName: 'Emirates Global Islamic Bank PJSC',
      beneficiaryName: 'Ellic Middle East Trading LLC',
      incoterms: 'DAP',
      portOfLoadingOrDischarge: 'Jebel Ali Port / Port of Dammam',
      countryOfOrigin: 'United Arab Emirates',
      customsTariffHSN: 'GCC-HSN 2106.90',
      vatTaxRegistrationNumber: 'TRN 100234567800003'
    },
    createdAt: '2026-08-05'
  }
];
