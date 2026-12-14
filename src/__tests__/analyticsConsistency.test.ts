import { describe, it, expect } from 'vitest';
import {
  calculateLineItemAndBillTotals,
  computeGrowthAnalytics,
  computeStoreFinancialMetrics,
  computeSupplierPerformance,
  filterInvoicesByPeriod,
  getValidInvoices,
  isOperationalCrewEmployee,
  round2
} from '../utils/analyticsMetrics';
import {
  mockCustomers,
  mockEmployees,
  mockInvoices,
  mockProducts,
  mockRestockOrders,
  mockStores,
  mockWholesalers
} from '../data/mockData';
import type { CartItem, POSInvoice, Product } from '../types';

const makeProduct = (overrides: Partial<Product> = {}): Product => ({
  id: 'p-test-1',
  name: 'Test Item',
  category: 'Grains & Pulses',
  brand: 'Ellic',
  unit: 'pack',
  purchasePrice: 80,
  sellingPrice: 100,
  mrp: 120,
  stock: 50,
  minThreshold: 10,
  barcode: '8900000000001',
  qrCode: 'QR-TEST-1',
  sharedWithWholesalers: false,
  image: '',
  description: 'Test product',
  taxRate: 18,
  storeId: 'store-test',
  ...overrides
});

describe('Analytics Consistency & Financial Math Integrity', () => {
  it('1. Reconciles GST, item discounts, bill-level discounts, loyalty redemption, GST-off toggle, and crew discount lockout in calculateLineItemAndBillTotals', () => {
    const prodA = makeProduct({ id: 'p-a', sellingPrice: 250, purchasePrice: 180, taxRate: 12 });
    const prodB = makeProduct({ id: 'p-b', sellingPrice: 500, purchasePrice: 360, taxRate: 18 });

    const cart: CartItem[] = [
      { product: prodA, quantity: 2, discountPercentage: 10, discountFlat: 0 }, // 500 - 50 = 450
      { product: prodB, quantity: 1, discountPercentage: 0, discountFlat: 50 }   // 500 - 50 = 450
    ];

    // GST ON with bill discount % + flat discount + loyalty redemption
    const fullGst = calculateLineItemAndBillTotals({
      items: cart,
      billDiscountPercent: 10,
      flatDiscountAmount: 40,
      loyaltyPointsToRedeem: 50,
      isGSTInvoice: true,
      isCrew: false
    });

    expect(fullGst.subtotal).toBe(1000);
    expect(fullGst.itemDiscountSum).toBe(100);
    // 10% of 900 = 90 + 40 flat = 130
    expect(fullGst.billDiscountAmount).toBe(130);
    expect(fullGst.loyaltyCreditDiscount).toBe(50);
    expect(fullGst.discountTotal).toBe(280);
    expect(fullGst.totalTax).toBe(round2(fullGst.cgst + fullGst.sgst));
    expect(fullGst.cgst).toBeGreaterThan(0);
    expect(fullGst.sgst).toBeGreaterThan(0);
    expect(fullGst.grandTotal).toBe(
      round2((fullGst.subtotal - fullGst.discountTotal) + fullGst.totalTax)
    );
    const itemsSum = round2(fullGst.computedItems.reduce((sum, li) => sum + li.total, 0));
    expect(Math.abs(itemsSum - fullGst.grandTotal)).toBeLessThanOrEqual(0.02);

    // GST OFF toggle zeroes CGST/SGST/totalTax cleanly
    const noGst = calculateLineItemAndBillTotals({
      items: cart,
      billDiscountPercent: 10,
      flatDiscountAmount: 40,
      loyaltyPointsToRedeem: 50,
      isGSTInvoice: false,
      isCrew: false
    });
    expect(noGst.cgst).toBe(0);
    expect(noGst.sgst).toBe(0);
    expect(noGst.totalTax).toBe(0);
    expect(noGst.grandTotal).toBe(round2(noGst.subtotal - noGst.discountTotal));
    expect(noGst.computedItems.every(li => li.taxRate === 0 && li.taxAmount === 0)).toBe(true);

    // Crew discount lockout ignores billDiscountPercent and flatDiscountAmount
    const crewCalc = calculateLineItemAndBillTotals({
      items: cart,
      billDiscountPercent: 25,
      flatDiscountAmount: 200,
      loyaltyPointsToRedeem: 20,
      isGSTInvoice: true,
      isCrew: true
    });
    expect(crewCalc.billDiscountAmount).toBe(0);
    expect(crewCalc.itemDiscountSum).toBe(100);
    expect(crewCalc.loyaltyCreditDiscount).toBe(20);
    expect(crewCalc.discountTotal).toBe(120);
    expect(crewCalc.grandTotal).toBe(
      round2((crewCalc.subtotal - crewCalc.discountTotal) + crewCalc.totalTax)
    );
  });

  it('2. Reconciles multi-store demo data across store-1, store-2, and store-3 plus store-1 Khata balance (22400 across 4 accounts)', () => {
    for (const storeId of ['store-1', 'store-2', 'store-3']) {
      const storeInvoices = getValidInvoices(mockInvoices, storeId);
      expect(storeInvoices.length).toBeGreaterThanOrEqual(3);

      for (const inv of storeInvoices) {
        const netTaxable = round2((inv.subtotal || 0) - (inv.discountTotal || 0));
        const tax = round2((inv.cgst || 0) + (inv.sgst || 0) + (inv.igst || 0));
        expect(netTaxable).toBeGreaterThanOrEqual(0);
        expect(inv.grandTotal).toBe(round2(netTaxable + tax));
        expect(inv.totalTax).toBe(tax);
      }
    }

    const store1Metrics = computeStoreFinancialMetrics({
      invoices: mockInvoices,
      products: mockProducts,
      customers: mockCustomers,
      employees: mockEmployees,
      restockOrders: mockRestockOrders,
      storeId: 'store-1'
    });

    expect(store1Metrics.khataReceivables).toBe(22400);
    expect(store1Metrics.khataAccountsCount).toBe(4);
    expect(store1Metrics.todaySales).toBeGreaterThan(0);
    expect(store1Metrics.yesterdaySales).toBeGreaterThan(0);
    expect(store1Metrics.lowStockProducts.length).toBeGreaterThan(0);
  });

  it('3. Guarantees 100% cross-page numeric parity between Dashboard, Reports & GST, and GrowthGraphs for identical periods', () => {
    const fixedNow = new Date();
    const pairs: Array<{ reportPeriod: '7days' | '30d' | '6m' | '1y'; growthPeriod: '7d' | '30d' | '6m' | '1y' }> = [
      { reportPeriod: '7days', growthPeriod: '7d' },
      { reportPeriod: '30d', growthPeriod: '30d' },
      { reportPeriod: '6m', growthPeriod: '6m' },
      { reportPeriod: '1y', growthPeriod: '1y' }
    ];

    for (const storeId of ['store-1', 'store-2', 'store-3']) {
      const storeValid = getValidInvoices(mockInvoices, storeId);

      // Dashboard 'all' metrics vs Reports 'all' metrics
      const dashboardMetrics = computeStoreFinancialMetrics({
        invoices: mockInvoices,
        products: mockProducts,
        customers: mockCustomers,
        employees: mockEmployees,
        restockOrders: mockRestockOrders,
        storeId,
        now: fixedNow
      });
      const reportsAllMetrics = computeStoreFinancialMetrics({
        invoices: filterInvoicesByPeriod(storeValid, 'all', undefined, undefined, fixedNow),
        products: mockProducts,
        customers: mockCustomers,
        employees: mockEmployees,
        restockOrders: mockRestockOrders,
        storeId,
        now: fixedNow
      });

      expect(reportsAllMetrics.totalRevenue).toBe(dashboardMetrics.totalRevenue);
      expect(reportsAllMetrics.actualCOGS).toBe(dashboardMetrics.actualCOGS);
      expect(reportsAllMetrics.grossProfit).toBe(dashboardMetrics.grossProfit);
      expect(reportsAllMetrics.grossMarginPct).toBe(dashboardMetrics.grossMarginPct);
      expect(reportsAllMetrics.avgBillValue).toBe(dashboardMetrics.avgBillValue);
      expect(reportsAllMetrics.validInvoices.length).toBe(dashboardMetrics.validInvoices.length);

      // Reports period metrics vs GrowthGraphs period metrics
      for (const { reportPeriod, growthPeriod } of pairs) {
        const periodInvoices = filterInvoicesByPeriod(storeValid, reportPeriod, undefined, undefined, fixedNow);
        const reportsPeriod = computeStoreFinancialMetrics({
          invoices: periodInvoices,
          products: mockProducts,
          customers: mockCustomers,
          employees: mockEmployees,
          restockOrders: mockRestockOrders,
          storeId,
          now: fixedNow
        });
        const growthPeriodResult = computeGrowthAnalytics({
          invoices: mockInvoices,
          products: mockProducts,
          customers: mockCustomers,
          stores: mockStores,
          activeStoreId: storeId,
          period: growthPeriod,
          now: fixedNow
        });

        expect(growthPeriodResult.totalRevenue).toBe(reportsPeriod.totalRevenue);
        expect(growthPeriodResult.totalProfit).toBe(reportsPeriod.grossProfit);
        expect(growthPeriodResult.grossMarginPct).toBe(reportsPeriod.grossMarginPct);
        expect(growthPeriodResult.avgOrderValue).toBe(reportsPeriod.avgBillValue);

        const seriesBillCount = growthPeriodResult.series.reduce((sum, pt) => sum + pt.bills, 0);
        const seriesRevenueSum = round2(growthPeriodResult.series.reduce((sum, pt) => sum + pt.revenue, 0));
        expect(seriesBillCount).toBe(reportsPeriod.validInvoices.length);
        expect(seriesRevenueSum).toBe(reportsPeriod.totalRevenue);
      }
    }
  });

  it('4. Excludes voided invoices across getValidInvoices, filterInvoicesByPeriod, computeStoreFinancialMetrics, and computeGrowthAnalytics', () => {
    const fixedNow = new Date();
    const baseStore1 = getValidInvoices(mockInvoices, 'store-1');
    const voidedClone: POSInvoice = {
      ...baseStore1[0],
      id: 'inv-voided-test',
      invoiceNumber: 'INV-VOID-999',
      grandTotal: 99999,
      subtotal: 99999,
      status: 'voided'
    };

    const withVoided = [...mockInvoices, voidedClone];
    expect(getValidInvoices(withVoided, 'store-1').some(inv => inv.id === 'inv-voided-test')).toBe(false);
    expect(
      filterInvoicesByPeriod(withVoided, '30d', undefined, undefined, fixedNow).some(
        inv => inv.id === 'inv-voided-test'
      )
    ).toBe(false);

    const cleanMetrics = computeStoreFinancialMetrics({
      invoices: mockInvoices,
      products: mockProducts,
      customers: mockCustomers,
      employees: mockEmployees,
      restockOrders: mockRestockOrders,
      storeId: 'store-1',
      now: fixedNow
    });
    const dirtyMetrics = computeStoreFinancialMetrics({
      invoices: withVoided,
      products: mockProducts,
      customers: mockCustomers,
      employees: mockEmployees,
      restockOrders: mockRestockOrders,
      storeId: 'store-1',
      now: fixedNow
    });
    expect(dirtyMetrics.totalRevenue).toBe(cleanMetrics.totalRevenue);
    expect(dirtyMetrics.validInvoices.length).toBe(cleanMetrics.validInvoices.length);

    const cleanGrowth = computeGrowthAnalytics({
      invoices: mockInvoices,
      products: mockProducts,
      customers: mockCustomers,
      stores: mockStores,
      activeStoreId: 'store-1',
      period: '30d',
      now: fixedNow
    });
    const dirtyGrowth = computeGrowthAnalytics({
      invoices: withVoided,
      products: mockProducts,
      customers: mockCustomers,
      stores: mockStores,
      activeStoreId: 'store-1',
      period: '30d',
      now: fixedNow
    });
    expect(dirtyGrowth.totalRevenue).toBe(cleanGrowth.totalRevenue);
    expect(dirtyGrowth.totalProfit).toBe(cleanGrowth.totalProfit);
  });

  it('5. Enforces operational crew filtering in isOperationalCrewEmployee (excludes customer, super_admin, ellix_admin, wholesaler_admin, inactive, and out-of-store)', () => {
    const store1Crew = mockEmployees.filter(emp => isOperationalCrewEmployee(emp, 'store-1'));
    expect(store1Crew.some(e => e.role === 'super_admin')).toBe(false);
    expect(store1Crew.some(e => e.role === 'ellix_admin')).toBe(false);
    expect(store1Crew.some(e => e.role === 'customer')).toBe(false);
    expect(store1Crew.some(e => e.id === 'emp-4')).toBe(false); // assigned only to store-2
    expect(store1Crew.some(e => e.id === 'emp-5')).toBe(false); // assigned only to store-3
    expect(store1Crew.map(e => e.id).sort()).toEqual(['emp-1', 'emp-2', 'emp-3']);

    expect(
      isOperationalCrewEmployee(
        {
          id: 'emp-ws',
          storeId: 'store-1',
          name: 'Wholesaler User',
          role: 'wholesaler_admin',
          email: 'ws@test.com',
          phone: '9999999999',
          permissions: {
            canApplyDiscount: false,
            inventoryEdit: false,
            reports: false,
            employeeManagement: false,
            restockOrders: false
          },
          status: 'active'
        },
        'store-1'
      )
    ).toBe(false);

    expect(
      isOperationalCrewEmployee(
        {
          ...mockEmployees.find(e => e.id === 'emp-3')!,
          status: 'inactive'
        },
        'store-1'
      )
    ).toBe(false);
  });

  it('6. Returns strict zero invariants for empty stores across Dashboard, Growth, and Supplier performance', () => {
    const emptyMetrics = computeStoreFinancialMetrics({
      invoices: [],
      products: [],
      customers: [],
      employees: [],
      restockOrders: [],
      storeId: 'store-empty'
    });

    expect(emptyMetrics.todaySales).toBe(0);
    expect(emptyMetrics.totalRevenue).toBe(0);
    expect(emptyMetrics.grossProfit).toBe(0);
    expect(emptyMetrics.actualCOGS).toBe(0);
    expect(emptyMetrics.activeCrewCount).toBe(0);
    expect(emptyMetrics.hasHourlySalesData).toBe(false);
    expect(emptyMetrics.topSellingItems.length).toBe(0);
    expect(emptyMetrics.khataReceivables).toBe(0);
    expect(emptyMetrics.gstSlabReport.length).toBe(0);

    const emptyGrowth = computeGrowthAnalytics({
      invoices: [],
      products: [],
      customers: [],
      stores: [],
      activeStoreId: 'store-empty',
      period: '30d'
    });
    expect(emptyGrowth.hasSalesData).toBe(false);
    expect(emptyGrowth.totalRevenue).toBe(0);
    expect(emptyGrowth.totalProfit).toBe(0);
    expect(emptyGrowth.revenueGrowthPct).toBeNull();

    const ws101Perf = computeSupplierPerformance({
      wholesaler: mockWholesalers[0],
      restockOrders: [],
      products: mockProducts
    });
    expect(ws101Perf.hasOrderData).toBe(false);
    expect(ws101Perf.totalPOs).toBe(0);
    expect(ws101Perf.monthlySlaTrend.every(m => m.orders === 0 && m.fulfillmentRate === 0)).toBe(true);
  });
});
