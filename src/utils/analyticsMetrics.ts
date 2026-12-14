import type {
  CartItem,
  CustomerProfile,
  Employee,
  POSInvoice,
  Product,
  RestockOrder,
  Store,
  SupplierPerformanceMetrics,
  Wholesaler
} from '../types';
import { normalizeCanonicalRole } from '../types';

export type AnalyticsPeriod =
  | 'today'
  | 'yesterday'
  | '7days'
  | 'this_week'
  | 'this_month'
  | 'last_month'
  | '30d'
  | '6m'
  | '1y'
  | 'yoy'
  | 'all'
  | 'custom';

export const round2 = (value: number): number =>
  Math.round((Number(value) || 0) * 100) / 100;

export const normalizePhone = (phone?: string | null): string => {
  if (!phone) return '';
  const digits = phone.replace(/\D/g, '');
  if (!digits) return '';
  return digits.length > 10 ? digits.slice(-10) : digits;
};

export const parseRecordDate = (dateStr?: string | null): Date | null => {
  if (!dateStr) return null;
  const trimmed = String(dateStr).trim();
  if (!trimmed) return null;

  // Handle "YYYY-MM-DD HH:mm:ss" or ISO string reliably in local timezone when date-only / space-separated
  const spaceDateMatch = /^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2})(?::(\d{2}))?)?$/.exec(trimmed);
  if (spaceDateMatch && !trimmed.endsWith('Z') && !/[+-]\d{2}:?\d{2}$/.test(trimmed)) {
    const [, y, m, d, hh = '0', mm = '0', ss = '0'] = spaceDateMatch;
    const local = new Date(
      Number(y),
      Number(m) - 1,
      Number(d),
      Number(hh),
      Number(mm),
      Number(ss)
    );
    return Number.isNaN(local.getTime()) ? null : local;
  }

  const parsed = new Date(trimmed);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};

export const getLocalDateKey = (date: Date): string => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

export const isSameLocalDay = (a: Date, b: Date): boolean =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

export interface PeriodBounds {
  start: Date | null;
  end: Date | null;
}

export const getPeriodBounds = (
  period: AnalyticsPeriod,
  customStart?: string,
  customEnd?: string,
  now: Date = new Date()
): PeriodBounds => {
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
  const endOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);

  switch (period) {
    case 'today':
      return { start: startOfToday, end: endOfToday };
    case 'yesterday': {
      const start = new Date(startOfToday);
      start.setDate(start.getDate() - 1);
      const end = new Date(start.getFullYear(), start.getMonth(), start.getDate(), 23, 59, 59, 999);
      return { start, end };
    }
    case '7days': {
      const start = new Date(startOfToday);
      start.setDate(start.getDate() - 6);
      return { start, end: endOfToday };
    }
    case 'this_week': {
      const dayOfWeek = startOfToday.getDay();
      const diffToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
      const start = new Date(startOfToday);
      start.setDate(start.getDate() - diffToMonday);
      return { start, end: endOfToday };
    }
    case 'this_month': {
      const start = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
      return { start, end: endOfToday };
    }
    case 'last_month': {
      const start = new Date(now.getFullYear(), now.getMonth() - 1, 1, 0, 0, 0, 0);
      const end = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999);
      return { start, end };
    }
    case '30d': {
      const start = new Date(startOfToday);
      start.setDate(start.getDate() - 29);
      return { start, end: endOfToday };
    }
    case '6m': {
      const start = new Date(now.getFullYear(), now.getMonth() - 5, 1, 0, 0, 0, 0);
      return { start, end: endOfToday };
    }
    case '1y':
    case 'yoy': {
      const start = new Date(now.getFullYear(), now.getMonth() - 11, 1, 0, 0, 0, 0);
      return { start, end: endOfToday };
    }
    case 'custom': {
      const start = customStart ? parseRecordDate(`${customStart} 00:00:00`) : null;
      const end = customEnd ? parseRecordDate(`${customEnd} 23:59:59`) : null;
      return { start, end };
    }
    case 'all':
    default:
      return { start: null, end: null };
  }
};

export const isDateWithinBounds = (dateStr: string | undefined | null, bounds: PeriodBounds): boolean => {
  if (!bounds.start && !bounds.end) return true;
  const parsed = parseRecordDate(dateStr);
  if (!parsed) return false;
  if (bounds.start && parsed < bounds.start) return false;
  if (bounds.end && parsed > bounds.end) return false;
  return true;
};

export const isValidInvoice = (inv: POSInvoice | null | undefined): inv is POSInvoice =>
  Boolean(inv && inv.status !== 'voided');

export const getValidInvoices = (invoices: POSInvoice[], storeId?: string): POSInvoice[] =>
  invoices.filter(inv => isValidInvoice(inv) && (!storeId || !inv.storeId || inv.storeId === storeId));

export const filterInvoicesByPeriod = (
  invoices: POSInvoice[],
  period: AnalyticsPeriod,
  customStart?: string,
  customEnd?: string,
  now: Date = new Date()
): POSInvoice[] => {
  const valid = getValidInvoices(invoices);
  if (period === 'all') return valid;
  const bounds = getPeriodBounds(period, customStart, customEnd, now);
  return valid.filter(inv => isDateWithinBounds(inv.date, bounds));
};

export const getInvoiceGrandTotal = (inv: POSInvoice): number =>
  round2(Number(inv.grandTotal ?? inv.total ?? 0));

export const getInvoiceSubtotal = (inv: POSInvoice): number =>
  round2(Number(inv.subtotal ?? 0));

export const getInvoiceDiscount = (inv: POSInvoice): number =>
  round2(Number(inv.discountTotal ?? inv.discountAmount ?? 0));

export const getInvoiceTax = (inv: POSInvoice): number =>
  round2(Number(inv.cgst ?? 0) + Number(inv.sgst ?? 0) + Number(inv.igst ?? 0));

export const isOperationalCrewEmployee = (emp: Employee, storeId?: string): boolean => {
  if (!emp) return false;
  if (storeId && emp.storeId !== storeId && !(Array.isArray(emp.assignedStoreIds) && emp.assignedStoreIds.includes(storeId))) {
    return false;
  }
  const canonical = normalizeCanonicalRole(emp.role);
  if (
    canonical === 'customer' ||
    canonical === 'super_admin' ||
    canonical === 'ellix_admin' ||
    canonical === 'wholesaler_admin' ||
    canonical === 'unauthorized'
  ) {
    // Allow store owner/manager/inventory_staff/cashier/crew operational roles only
    const raw = String(emp.role || '').trim().toLowerCase();
    if (!['manager', 'inventory_staff'].includes(raw)) {
      return false;
    }
  }
  if (emp.status && emp.status !== 'active') return false;
  if (emp.active === false) return false;
  return true;
};

export interface BillingCalculationInput {
  items: CartItem[];
  billDiscountPercent?: number;
  flatDiscountAmount?: number;
  loyaltyPointsToRedeem?: number;
  isGSTInvoice: boolean;
  isCrew?: boolean;
}

export interface CalculatedLineItem {
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  discount: number;
  taxRate: number;
  taxAmount: number;
  total: number;
}

export interface BillingCalculationResult {
  subtotal: number;
  itemDiscountSum: number;
  billDiscountAmount: number;
  loyaltyCreditDiscount: number;
  discountTotal: number;
  cgst: number;
  sgst: number;
  igst: number;
  totalTax: number;
  grandTotal: number;
  loyaltyPointsEarned: number;
  computedItems: CalculatedLineItem[];
}

export const calculateLineItemAndBillTotals = ({
  items,
  billDiscountPercent = 0,
  flatDiscountAmount = 0,
  loyaltyPointsToRedeem = 0,
  isGSTInvoice,
  isCrew = false
}: BillingCalculationInput): BillingCalculationResult => {
  const effectiveBillPct = isCrew ? 0 : Math.max(0, Math.min(100, Number(billDiscountPercent) || 0));
  const effectiveFlatDisc = isCrew ? 0 : Math.max(0, Number(flatDiscountAmount) || 0);
  const safeLoyaltyRedeem = Math.max(0, Math.floor(Number(loyaltyPointsToRedeem) || 0));

  let subtotal = 0;
  let itemDiscountSum = 0;

  const baseLines = items.map(item => {
    const lineGross = round2(item.product.sellingPrice * item.quantity);
    const pctDisc = item.discountPercentage > 0 ? round2((lineGross * item.discountPercentage) / 100) : 0;
    const flatDisc = item.discountFlat > 0 ? round2(item.discountFlat) : 0;
    const itemDisc = Math.min(lineGross, round2(pctDisc + flatDisc));
    const afterItemNet = Math.max(0, round2(lineGross - itemDisc));

    subtotal += lineGross;
    itemDiscountSum += itemDisc;
    return { item, lineGross, itemDisc, afterItemNet };
  });

  subtotal = round2(subtotal);
  itemDiscountSum = round2(itemDiscountSum);

  const netBeforeBillDisc = Math.max(0, round2(subtotal - itemDiscountSum));
  const rawPctBillDisc = round2((netBeforeBillDisc * effectiveBillPct) / 100);
  const billDiscountAmount = Math.min(netBeforeBillDisc, round2(rawPctBillDisc + effectiveFlatDisc));
  const netAfterBillDisc = Math.max(0, round2(netBeforeBillDisc - billDiscountAmount));
  const loyaltyCreditDiscount = Math.min(netAfterBillDisc, safeLoyaltyRedeem);
  const totalBillLevelReduction = round2(billDiscountAmount + loyaltyCreditDiscount);

  let cgst = 0;
  let sgst = 0;
  let allocatedBillReduction = 0;

  const computedItems: CalculatedLineItem[] = baseLines.map(({ item, itemDisc, afterItemNet }, idx) => {
    let shareOfBillReduction = 0;
    if (totalBillLevelReduction > 0 && netBeforeBillDisc > 0) {
      if (idx === baseLines.length - 1) {
        shareOfBillReduction = Math.min(
          afterItemNet,
          Math.max(0, round2(totalBillLevelReduction - allocatedBillReduction))
        );
      } else {
        shareOfBillReduction = Math.min(
          afterItemNet,
          round2((afterItemNet / netBeforeBillDisc) * totalBillLevelReduction)
        );
        allocatedBillReduction = round2(allocatedBillReduction + shareOfBillReduction);
      }
    }

    const lineTaxable = Math.max(0, round2(afterItemNet - shareOfBillReduction));
    const effectiveRate = isGSTInvoice ? Number(item.product.taxRate || 0) : 0;
    const rawLineTax = isGSTInvoice ? round2((lineTaxable * effectiveRate) / 100) : 0;
    const lineCgst = isGSTInvoice ? round2(rawLineTax / 2) : 0;
    const lineSgst = isGSTInvoice ? round2(rawLineTax - lineCgst) : 0;

    cgst = round2(cgst + lineCgst);
    sgst = round2(sgst + lineSgst);

    const lineTax = round2(lineCgst + lineSgst);
    return {
      productId: item.product.id,
      productName: item.product.name,
      quantity: item.quantity,
      unitPrice: item.product.sellingPrice,
      discount: round2(itemDisc + shareOfBillReduction),
      taxRate: effectiveRate,
      taxAmount: lineTax,
      total: round2(lineTaxable + lineTax)
    };
  });

  const totalTax = round2(cgst + sgst);
  const discountTotal = round2(itemDiscountSum + billDiscountAmount + loyaltyCreditDiscount);
  const netTaxable = Math.max(0, round2(subtotal - discountTotal));
  const grandTotal = round2(netTaxable + totalTax);
  const loyaltyPointsEarned = Math.floor(grandTotal / 100);

  return {
    subtotal,
    itemDiscountSum,
    billDiscountAmount,
    loyaltyCreditDiscount,
    discountTotal,
    cgst,
    sgst,
    igst: 0,
    totalTax,
    grandTotal,
    loyaltyPointsEarned,
    computedItems
  };
};

export interface HourlySalesBucket {
  slot: string;
  revenue: number;
  count: number;
}

export interface TopSellingItemMetric {
  productId: string;
  name: string;
  unitsSold: number;
  revenue: number;
  cogs: number;
  marginPct: number;
}

export interface CategoryValuationMetric {
  category: string;
  costValuation: number;
  retailValuation: number;
  units: number;
  skuCount: number;
  sharePct: number;
}

export interface GstSlabMetric {
  slab: string;
  taxableValue: number;
  cgst: number;
  sgst: number;
  totalTax: number;
}

export interface PaymentChannelMetric {
  method: string;
  label: string;
  amount: number;
  count: number;
  sharePct: number;
}

export interface StoreFinancialMetrics {
  validInvoices: POSInvoice[];
  todayInvoices: POSInvoice[];
  yesterdayInvoices: POSInvoice[];
  todaySales: number;
  yesterdaySales: number;
  salesDeltaPct: number | null;
  totalRevenue: number;
  totalSubtotal: number;
  totalDiscounts: number;
  netTaxableSales: number;
  totalTaxCollected: number;
  cgstTotal: number;
  sgstTotal: number;
  igstTotal: number;
  totalUnitsSold: number;
  avgBillValue: number;
  actualCOGS: number;
  grossProfit: number;
  grossMarginPct: number;
  todayCOGS: number;
  todayProfit: number;
  todayMarginPct: number;
  inventoryCostValuation: number;
  inventoryRetailValuation: number;
  totalStockUnits: number;
  lowStockProducts: Product[];
  outOfStockProducts: Product[];
  healthyProducts: Product[];
  categoryDistribution: CategoryValuationMetric[];
  khataReceivables: number;
  khataAccountsCount: number;
  activeCrewCount: number;
  activeRestockOrders: RestockOrder[];
  pendingQuotesCount: number;
  restockPipelineValue: number;
  hourlySalesBuckets: HourlySalesBucket[];
  hasHourlySalesData: boolean;
  topSellingItems: TopSellingItemMetric[];
  gstSlabReport: GstSlabMetric[];
  paymentChannelData: PaymentChannelMetric[];
}

const computeInvoicesCOGSAndProfit = (
  targetInvoices: POSInvoice[],
  productMap: Map<string, Product>,
  catalogFallbackCostRatio: number
) => {
  let cogs = 0;
  let netTaxable = 0;

  for (const inv of targetInvoices) {
    const subtotal = getInvoiceSubtotal(inv);
    const disc = getInvoiceDiscount(inv);
    const invNetTaxable = Math.max(0, round2(subtotal - disc));
    netTaxable += invNetTaxable;

    if (Array.isArray(inv.items) && inv.items.length > 0) {
      let invCogs = 0;
      for (const item of inv.items) {
        const qty = Number(item.quantity || 0);
        const prod = productMap.get(item.productId);
        if (prod && prod.purchasePrice > 0) {
          invCogs += prod.purchasePrice * qty;
        } else {
          const lineNet = Math.max(0, (item.unitPrice || 0) * qty - (item.discount || 0));
          invCogs += lineNet * catalogFallbackCostRatio;
        }
      }
      cogs += Math.min(invNetTaxable, invCogs);
    } else {
      cogs += invNetTaxable * catalogFallbackCostRatio;
    }
  }

  cogs = round2(cogs);
  netTaxable = round2(netTaxable);
  const grossProfit = round2(netTaxable - cogs);
  const grossMarginPct = netTaxable > 0 ? round2((grossProfit / netTaxable) * 100) : 0;

  return { netTaxable, cogs, grossProfit, grossMarginPct };
};

export interface ComputeStoreMetricsInput {
  invoices: POSInvoice[];
  products: Product[];
  customers: CustomerProfile[];
  employees: Employee[];
  restockOrders: RestockOrder[];
  storeId?: string;
  now?: Date;
}

export const computeStoreFinancialMetrics = ({
  invoices,
  products,
  customers,
  employees,
  restockOrders,
  storeId,
  now = new Date()
}: ComputeStoreMetricsInput): StoreFinancialMetrics => {
  const storeProducts = storeId
    ? products.filter(p => !p.storeId || p.storeId === storeId)
    : products;
  const productMap = new Map<string, Product>(storeProducts.map(p => [p.id, p]));

  const storeCustomers = storeId
    ? customers.filter(c => !c.storeId || c.storeId === storeId)
    : customers;

  const storeRestocks = storeId
    ? restockOrders.filter(ro => !ro.retailerStoreId || ro.retailerStoreId === storeId)
    : restockOrders;

  const validInvoices = getValidInvoices(invoices, storeId);

  const yesterdayDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
  const todayInvoices = validInvoices.filter(inv => {
    const d = parseRecordDate(inv.date);
    return d ? isSameLocalDay(d, now) : false;
  });
  const yesterdayInvoices = validInvoices.filter(inv => {
    const d = parseRecordDate(inv.date);
    return d ? isSameLocalDay(d, yesterdayDate) : false;
  });

  const todaySales = round2(todayInvoices.reduce((sum, inv) => sum + getInvoiceGrandTotal(inv), 0));
  const yesterdaySales = round2(yesterdayInvoices.reduce((sum, inv) => sum + getInvoiceGrandTotal(inv), 0));
  const salesDeltaPct =
    yesterdaySales > 0
      ? round2(((todaySales - yesterdaySales) / yesterdaySales) * 100)
      : null;

  const totalRevenue = round2(validInvoices.reduce((sum, inv) => sum + getInvoiceGrandTotal(inv), 0));
  const totalSubtotal = round2(validInvoices.reduce((sum, inv) => sum + getInvoiceSubtotal(inv), 0));
  const totalDiscounts = round2(validInvoices.reduce((sum, inv) => sum + getInvoiceDiscount(inv), 0));
  const cgstTotal = round2(validInvoices.reduce((sum, inv) => sum + Number(inv.cgst || 0), 0));
  const sgstTotal = round2(validInvoices.reduce((sum, inv) => sum + Number(inv.sgst || 0), 0));
  const igstTotal = round2(validInvoices.reduce((sum, inv) => sum + Number(inv.igst || 0), 0));
  const totalTaxCollected = round2(cgstTotal + sgstTotal + igstTotal);

  const totalUnitsSold = validInvoices.reduce(
    (sum, inv) => sum + (inv.items || []).reduce((s, it) => s + Number(it.quantity || 0), 0),
    0
  );
  const avgBillValue = validInvoices.length > 0 ? round2(totalRevenue / validInvoices.length) : 0;

  // Compute catalog fallback cost ratio strictly from actual store products
  let catalogCostSum = 0;
  let catalogSellSum = 0;
  for (const p of storeProducts) {
    const weight = Math.max(1, p.stock || 1);
    catalogCostSum += Number(p.purchasePrice || 0) * weight;
    catalogSellSum += Number(p.sellingPrice || 0) * weight;
  }
  const catalogFallbackCostRatio =
    catalogSellSum > 0 ? Math.min(1, Math.max(0.4, catalogCostSum / catalogSellSum)) : 0.72;

  const overallCogsProfit = computeInvoicesCOGSAndProfit(validInvoices, productMap, catalogFallbackCostRatio);
  const todayCogsProfit = computeInvoicesCOGSAndProfit(todayInvoices, productMap, catalogFallbackCostRatio);

  // Inventory Valuation
  let inventoryCostValuation = 0;
  let inventoryRetailValuation = 0;
  let totalStockUnits = 0;
  const lowStockProducts: Product[] = [];
  const outOfStockProducts: Product[] = [];
  const healthyProducts: Product[] = [];
  const catMap = new Map<string, { cost: number; retail: number; units: number; skuCount: number }>();

  for (const p of storeProducts) {
    const stock = Math.max(0, Number(p.stock || 0));
    const cost = round2(stock * Number(p.purchasePrice || 0));
    const retail = round2(stock * Number(p.sellingPrice || 0));
    inventoryCostValuation += cost;
    inventoryRetailValuation += retail;
    totalStockUnits += stock;

    if (stock <= 0) {
      outOfStockProducts.push(p);
      lowStockProducts.push(p);
    } else if (stock <= Number(p.minThreshold || 0)) {
      lowStockProducts.push(p);
    } else {
      healthyProducts.push(p);
    }

    const catName = p.category || 'Uncategorized';
    const existing = catMap.get(catName) || { cost: 0, retail: 0, units: 0, skuCount: 0 };
    existing.cost += cost;
    existing.retail += retail;
    existing.units += stock;
    existing.skuCount += 1;
    catMap.set(catName, existing);
  }

  inventoryCostValuation = round2(inventoryCostValuation);
  inventoryRetailValuation = round2(inventoryRetailValuation);

  const categoryDistribution: CategoryValuationMetric[] = Array.from(catMap.entries())
    .map(([category, vals]) => ({
      category,
      costValuation: round2(vals.cost),
      retailValuation: round2(vals.retail),
      units: vals.units,
      skuCount: vals.skuCount,
      sharePct:
        inventoryCostValuation > 0
          ? round2((vals.cost / inventoryCostValuation) * 100)
          : 0
    }))
    .sort((a, b) => b.costValuation - a.costValuation);

  // Khata & Operational Crew & Restocks
  const khataReceivables = round2(
    storeCustomers.reduce((sum, c) => sum + Math.max(0, Number(c.creditBalance || 0)), 0)
  );
  const khataAccountsCount = storeCustomers.filter(c => Number(c.creditBalance || 0) > 0).length;

  const activeCrewCount = employees.filter(emp => isOperationalCrewEmployee(emp, storeId)).length;

  const activeRestockOrders = storeRestocks.filter(
    ro => ro.status !== 'delivered' && ro.status !== 'rejected'
  );
  const pendingQuotesCount = storeRestocks.filter(ro => ro.status === 'quotation_sent').length;
  const restockPipelineValue = round2(
    activeRestockOrders.reduce((sum, ro) => {
      if (ro.totalQuotedAmount && ro.totalQuotedAmount > 0) return sum + ro.totalQuotedAmount;
      const prod = productMap.get(ro.productId);
      const unitCost = prod?.purchasePrice || ro.quotedUnitPrice || 0;
      return sum + (ro.quotedQty || ro.suggestedQty || 0) * unitCost;
    }, 0)
  );

  // Hourly Sales Buckets (uses Today's invoices if today has sales, otherwise overall valid invoices' hour pattern, or 0s if 0 invoices)
  const slotLabels = ['9AM', '11AM', '1PM', '3PM', '5PM', '7PM', '9PM'];
  const hourlyMap = new Map<string, { revenue: number; count: number }>(
    slotLabels.map(slot => [slot, { revenue: 0, count: 0 }])
  );
  const hourlySourceInvoices = todayInvoices.length > 0 ? todayInvoices : validInvoices;
  for (const inv of hourlySourceInvoices) {
    const dt = parseRecordDate(inv.date);
    const hr = dt ? dt.getHours() : 13;
    let slot = '1PM';
    if (hr < 10) slot = '9AM';
    else if (hr < 12) slot = '11AM';
    else if (hr < 14) slot = '1PM';
    else if (hr < 16) slot = '3PM';
    else if (hr < 18) slot = '5PM';
    else if (hr < 20) slot = '7PM';
    else slot = '9PM';
    const cur = hourlyMap.get(slot)!;
    cur.revenue = round2(cur.revenue + getInvoiceGrandTotal(inv));
    cur.count += 1;
  }
  const hourlySalesBuckets: HourlySalesBucket[] = slotLabels.map(slot => ({
    slot,
    revenue: hourlyMap.get(slot)!.revenue,
    count: hourlyMap.get(slot)!.count
  }));
  const hasHourlySalesData = hourlySalesBuckets.some(b => b.revenue > 0);

  // Top Selling Items (strictly real POSInvoice item fields productName / total)
  const itemSalesMap = new Map<
    string,
    { productId: string; name: string; unitsSold: number; revenue: number; cogs: number }
  >();
  for (const inv of validInvoices) {
    for (const item of inv.items || []) {
      const id = item.productId || item.productName;
      const name = item.productName || (item as any).name || productMap.get(item.productId)?.name || 'Unknown Item';
      const qty = Number(item.quantity || 0);
      const rev = round2(Number(item.total ?? (item as any).totalPrice ?? item.unitPrice * qty));
      const prod = productMap.get(item.productId);
      const lineCogs = round2((prod?.purchasePrice ?? item.unitPrice * catalogFallbackCostRatio) * qty);
      const cur = itemSalesMap.get(id) || { productId: id, name, unitsSold: 0, revenue: 0, cogs: 0 };
      cur.unitsSold += qty;
      cur.revenue = round2(cur.revenue + rev);
      cur.cogs = round2(cur.cogs + lineCogs);
      itemSalesMap.set(id, cur);
    }
  }
  const topSellingItems: TopSellingItemMetric[] = Array.from(itemSalesMap.values())
    .map(entry => ({
      ...entry,
      marginPct: entry.revenue > 0 ? round2(((entry.revenue - entry.cogs) / entry.revenue) * 100) : 0
    }))
    .sort((a, b) => b.revenue - a.revenue);

  // GST Slab Breakdown (real line-level computation)
  const slabMap = new Map<number, { taxable: number; cgst: number; sgst: number; totalTax: number }>();
  for (const inv of validInvoices) {
    for (const item of inv.items || []) {
      const rate = Number(item.taxRate ?? 0);
      const tax = Number(item.taxAmount || 0);
      const lineTotal = Number(item.total ?? item.unitPrice * item.quantity);
      const taxable = Math.max(0, round2(lineTotal - tax));
      const cur = slabMap.get(rate) || { taxable: 0, cgst: 0, sgst: 0, totalTax: 0 };
      cur.taxable = round2(cur.taxable + taxable);
      const halfTax = round2(tax / 2);
      cur.cgst = round2(cur.cgst + halfTax);
      cur.sgst = round2(cur.sgst + (tax - halfTax));
      cur.totalTax = round2(cur.totalTax + tax);
      slabMap.set(rate, cur);
    }
  }
  const gstSlabReport: GstSlabMetric[] = Array.from(slabMap.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([rate, vals]) => ({
      slab: `${rate}%`,
      taxableValue: vals.taxable,
      cgst: vals.cgst,
      sgst: vals.sgst,
      totalTax: vals.totalTax
    }));

  // Payment Channels
  const channelDefs = [
    { key: 'cash', label: 'CASH' },
    { key: 'card', label: 'CARD' },
    { key: 'upi', label: 'UPI' },
    { key: 'bank_transfer', label: 'BANK TRANSFER' },
    { key: 'credit', label: 'CREDIT' },
    { key: 'split', label: 'SPLIT' }
  ];
  const channelTotals = new Map<string, { amount: number; count: number }>(
    channelDefs.map(c => [c.key, { amount: 0, count: 0 }])
  );
  for (const inv of validInvoices) {
    const key = (inv.paymentMethod || 'cash').toLowerCase();
    const entry = channelTotals.get(key) || { amount: 0, count: 0 };
    entry.amount = round2(entry.amount + getInvoiceGrandTotal(inv));
    entry.count += 1;
    channelTotals.set(key, entry);
  }
  const paymentChannelData: PaymentChannelMetric[] = channelDefs.map(def => {
    const vals = channelTotals.get(def.key) || { amount: 0, count: 0 };
    return {
      method: def.key,
      label: def.label,
      amount: vals.amount,
      count: vals.count,
      sharePct: totalRevenue > 0 ? round2((vals.amount / totalRevenue) * 100) : 0
    };
  });

  return {
    validInvoices,
    todayInvoices,
    yesterdayInvoices,
    todaySales,
    yesterdaySales,
    salesDeltaPct,
    totalRevenue,
    totalSubtotal,
    totalDiscounts,
    netTaxableSales: overallCogsProfit.netTaxable,
    totalTaxCollected,
    cgstTotal,
    sgstTotal,
    igstTotal,
    totalUnitsSold,
    avgBillValue,
    actualCOGS: overallCogsProfit.cogs,
    grossProfit: overallCogsProfit.grossProfit,
    grossMarginPct: overallCogsProfit.grossMarginPct,
    todayCOGS: todayCogsProfit.cogs,
    todayProfit: todayCogsProfit.grossProfit,
    todayMarginPct: todayCogsProfit.grossMarginPct,
    inventoryCostValuation,
    inventoryRetailValuation,
    totalStockUnits,
    lowStockProducts,
    outOfStockProducts,
    healthyProducts,
    categoryDistribution,
    khataReceivables,
    khataAccountsCount,
    activeCrewCount,
    activeRestockOrders,
    pendingQuotesCount,
    restockPipelineValue,
    hourlySalesBuckets,
    hasHourlySalesData,
    topSellingItems,
    gstSlabReport,
    paymentChannelData
  };
};

export interface GrowthBucketPoint {
  label: string;
  revenue: number;
  profit: number;
  marginPct: number;
  bills: number;
  avgBillValue: number;
  itemsPerBill: number;
  customers: number;
}

export interface CategoryGrowthVelocity {
  category: string;
  revenue: number;
  unitsSold: number;
  marginPct: number;
  sharePct: number;
}

export interface StoreGrowthComparisonRow {
  storeId: string;
  storeName: string;
  city: string;
  revenue: number;
  profit: number;
  bills: number;
  sharePct: number;
  isCurrent: boolean;
}

export interface GrowthAnalyticsResult {
  hasSalesData: boolean;
  totalRevenue: number;
  totalProfit: number;
  grossMarginPct: number;
  avgOrderValue: number;
  avgItemsPerBill: number;
  activeCustomersCount: number;
  repeatCustomersCount: number;
  repeatCustomerRate: number;
  revenueGrowthPct: number | null;
  series: GrowthBucketPoint[];
  categoryVelocity: CategoryGrowthVelocity[];
  storeComparison: StoreGrowthComparisonRow[];
}

export const computeGrowthAnalytics = ({
  invoices,
  products,
  customers,
  stores,
  activeStoreId,
  period,
  now = new Date()
}: {
  invoices: POSInvoice[];
  products: Product[];
  customers: CustomerProfile[];
  stores: Store[];
  activeStoreId?: string;
  period: '7d' | '30d' | '6m' | '1y' | 'yoy';
  now?: Date;
}): GrowthAnalyticsResult => {
  const mappedPeriod: AnalyticsPeriod =
    period === '7d' ? '7days' : period;
  const scopedInvoices = getValidInvoices(invoices, activeStoreId);
  const periodInvoices = filterInvoicesByPeriod(scopedInvoices, mappedPeriod, undefined, undefined, now);

  const metrics = computeStoreFinancialMetrics({
    invoices: periodInvoices,
    products,
    customers,
    employees: [],
    restockOrders: [],
    storeId: activeStoreId,
    now
  });

  const storeProducts = activeStoreId
    ? products.filter(p => !p.storeId || p.storeId === activeStoreId)
    : products;
  const productMap = new Map<string, Product>(storeProducts.map(p => [p.id, p]));
  let catalogCostSum = 0;
  let catalogSellSum = 0;
  for (const p of storeProducts) {
    const w = Math.max(1, p.stock || 1);
    catalogCostSum += Number(p.purchasePrice || 0) * w;
    catalogSellSum += Number(p.sellingPrice || 0) * w;
  }
  const fallbackRatio =
    catalogSellSum > 0 ? Math.min(1, Math.max(0.4, catalogCostSum / catalogSellSum)) : 0.72;

  // Build time series buckets from real invoices
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const buckets: { key: string; label: string; invoices: POSInvoice[] }[] = [];

  if (period === '7d' || period === '30d') {
    const dayCount = period === '7d' ? 7 : 30;
    const bucketMap = new Map<string, POSInvoice[]>();
    for (let i = dayCount - 1; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      const key = getLocalDateKey(d);
      const label = `${d.getDate()} ${monthNames[d.getMonth()]}`;
      bucketMap.set(key, []);
      buckets.push({ key, label, invoices: bucketMap.get(key)! });
    }
    for (const inv of periodInvoices) {
      const d = parseRecordDate(inv.date);
      if (!d) continue;
      const arr = bucketMap.get(getLocalDateKey(d));
      if (arr) arr.push(inv);
    }
  } else {
    const monthCount = period === '6m' ? 6 : 12;
    const bucketMap = new Map<string, POSInvoice[]>();
    for (let i = monthCount - 1; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = `${monthNames[d.getMonth()]} ${d.getFullYear()}`;
      bucketMap.set(key, []);
      buckets.push({ key, label, invoices: bucketMap.get(key)! });
    }
    for (const inv of periodInvoices) {
      const d = parseRecordDate(inv.date);
      if (!d) continue;
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const arr = bucketMap.get(key);
      if (arr) arr.push(inv);
    }
  }

  const cumulativePhones = new Set<string>();
  const series: GrowthBucketPoint[] = buckets.map(b => {
    const bInvoices = b.invoices;
    const revenue = round2(bInvoices.reduce((s, inv) => s + getInvoiceGrandTotal(inv), 0));
    const { grossProfit, grossMarginPct } = computeInvoicesCOGSAndProfit(
      bInvoices,
      productMap,
      fallbackRatio
    );
    const bills = bInvoices.length;
    const itemsSold = bInvoices.reduce(
      (s, inv) => s + (inv.items || []).reduce((acc, it) => acc + Number(it.quantity || 0), 0),
      0
    );
    for (const inv of bInvoices) {
      const phone = normalizePhone(inv.customerPhone) || inv.customerId || inv.customerName;
      if (phone) cumulativePhones.add(phone);
    }
    return {
      label: b.label,
      revenue,
      profit: grossProfit,
      marginPct: grossMarginPct,
      bills,
      avgBillValue: bills > 0 ? round2(revenue / bills) : 0,
      itemsPerBill: bills > 0 ? round2(itemsSold / bills) : 0,
      customers: cumulativePhones.size
    };
  });

  // Period-over-period growth (compare latest non-empty half vs prior half of series)
  let revenueGrowthPct: number | null = null;
  if (series.length >= 2) {
    const mid = Math.floor(series.length / 2);
    const prevSum = series.slice(0, mid).reduce((s, pt) => s + pt.revenue, 0);
    const currSum = series.slice(mid).reduce((s, pt) => s + pt.revenue, 0);
    if (prevSum > 0) {
      revenueGrowthPct = round2(((currSum - prevSum) / prevSum) * 100);
    }
  }

  // Repeat customers
  const customerVisitCounts = new Map<string, number>();
  for (const inv of periodInvoices) {
    const key = normalizePhone(inv.customerPhone) || inv.customerId;
    if (!key) continue;
    customerVisitCounts.set(key, (customerVisitCounts.get(key) || 0) + 1);
  }
  const activeCustomerSet = new Set<string>([
    ...Array.from(customerVisitCounts.keys()),
    ...customers
      .filter(c => !activeStoreId || !c.storeId || c.storeId === activeStoreId)
      .map(c => normalizePhone(c.phone) || c.id)
      .filter(Boolean)
  ]);
  const activeCustomersCount = activeCustomerSet.size;
  const repeatCustomersCount = Array.from(customerVisitCounts.values()).filter(v => v >= 2).length;
  const repeatCustomerRate =
    customerVisitCounts.size > 0
      ? round2((repeatCustomersCount / customerVisitCounts.size) * 100)
      : 0;

  // Category Velocity from invoiced sales
  const catVelocityMap = new Map<string, { revenue: number; cogs: number; units: number }>();
  for (const inv of periodInvoices) {
    for (const item of inv.items || []) {
      const prod = productMap.get(item.productId);
      const cat = prod?.category || 'General';
      const qty = Number(item.quantity || 0);
      const rev = round2(Number(item.total ?? item.unitPrice * qty));
      const cogs = round2((prod?.purchasePrice ?? item.unitPrice * fallbackRatio) * qty);
      const cur = catVelocityMap.get(cat) || { revenue: 0, cogs: 0, units: 0 };
      cur.revenue = round2(cur.revenue + rev);
      cur.cogs = round2(cur.cogs + cogs);
      cur.units += qty;
      catVelocityMap.set(cat, cur);
    }
  }
  const categoryVelocity: CategoryGrowthVelocity[] = Array.from(catVelocityMap.entries())
    .map(([category, v]) => ({
      category,
      revenue: v.revenue,
      unitsSold: v.units,
      marginPct: v.revenue > 0 ? round2(((v.revenue - v.cogs) / v.revenue) * 100) : 0,
      sharePct: metrics.totalRevenue > 0 ? round2((v.revenue / metrics.totalRevenue) * 100) : 0
    }))
    .sort((a, b) => b.revenue - a.revenue);

  // Store comparison across authorized stores (real invoices only)
  const storeComparisonRaw = stores.map(st => {
    const stInvoices = filterInvoicesByPeriod(
      getValidInvoices(invoices, st.id),
      mappedPeriod,
      undefined,
      undefined,
      now
    );
    const rev = round2(stInvoices.reduce((s, inv) => s + getInvoiceGrandTotal(inv), 0));
    const { grossProfit } = computeInvoicesCOGSAndProfit(stInvoices, productMap, fallbackRatio);
    return {
      storeId: st.id,
      storeName: st.name,
      city: st.city || '',
      revenue: rev,
      profit: grossProfit,
      bills: stInvoices.length,
      isCurrent: st.id === activeStoreId
    };
  });
  const fleetTotalRevenue = storeComparisonRaw.reduce((s, row) => s + row.revenue, 0);
  const storeComparison: StoreGrowthComparisonRow[] = storeComparisonRaw.map(row => ({
    ...row,
    sharePct: fleetTotalRevenue > 0 ? round2((row.revenue / fleetTotalRevenue) * 100) : 0
  }));

  return {
    hasSalesData: periodInvoices.length > 0,
    totalRevenue: metrics.totalRevenue,
    totalProfit: metrics.grossProfit,
    grossMarginPct: metrics.grossMarginPct,
    avgOrderValue: metrics.avgBillValue,
    avgItemsPerBill:
      periodInvoices.length > 0 ? round2(metrics.totalUnitsSold / periodInvoices.length) : 0,
    activeCustomersCount,
    repeatCustomersCount,
    repeatCustomerRate,
    revenueGrowthPct,
    series,
    categoryVelocity,
    storeComparison
  };
};

export interface SupplierPerformanceComputed {
  metrics: SupplierPerformanceMetrics;
  hasOrderData: boolean;
  totalPOs: number;
  deliveredCount: number;
  dispatchedCount: number;
  rejectedCount: number;
  pendingCount: number;
  monthlySlaTrend: { month: string; onTimeRate: number; fulfillmentRate: number; orders: number }[];
  categoryLeadTimeBreakdown: { category: string; avgLeadTimeDays: number; fulfillmentRate: number; orders: number }[];
  disputeBreakdown: { label: string; pct: number; count: number }[];
}

export const computeSupplierPerformance = ({
  wholesaler,
  restockOrders,
  products,
  now = new Date()
}: {
  wholesaler: Wholesaler | undefined;
  restockOrders: RestockOrder[];
  products: Product[];
  now?: Date;
}): SupplierPerformanceComputed => {
  const wsOrders = wholesaler
    ? restockOrders.filter(ro => ro.wholesalerId === wholesaler.id)
    : [];

  const delivered = wsOrders.filter(o => o.status === 'delivered');
  const dispatched = wsOrders.filter(o => o.status === 'dispatched');
  const rejected = wsOrders.filter(o => o.status === 'rejected');
  const pending = wsOrders.filter(o =>
    o.status === 'suggested' || o.status === 'quotation_sent' || o.status === 'po_created'
  );

  const productMap = new Map<string, Product>(products.map(p => [p.id, p]));

  // Derive real lead times when deliveryDate & createdAt exist
  const leadTimesDays: number[] = [];
  let onTimeDelivered = 0;
  for (const o of delivered) {
    const start = parseRecordDate(o.createdAt);
    const end = parseRecordDate(o.deliveryDate);
    if (start && end && end >= start) {
      const days = Math.max(0.5, (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
      leadTimesDays.push(days);
      if (days <= (wholesaler?.deliveryDays || 3)) {
        onTimeDelivered += 1;
      }
    } else {
      onTimeDelivered += 1;
    }
  }

  const decidedCount = delivered.length + rejected.length;
  const computedAvgLead =
    leadTimesDays.length > 0
      ? round2(leadTimesDays.reduce((a, b) => a + b, 0) / leadTimesDays.length)
      : (wholesaler?.performance?.avgLeadTimeDays ?? wholesaler?.deliveryDays ?? 0);

  const computedFulfillment =
    decidedCount > 0
      ? round2((delivered.length / decidedCount) * 100)
      : (wsOrders.length > 0
          ? (wholesaler?.performance?.fulfillmentSuccessRate ?? 0)
          : (wholesaler?.performance?.fulfillmentSuccessRate ?? 0));

  const computedOnTime =
    delivered.length > 0
      ? round2((onTimeDelivered / delivered.length) * 100)
      : (wholesaler?.performance?.onTimeDispatchRate ?? 0);

  const perf = wholesaler?.performance;
  const totalOrdersFulfilled =
    delivered.length > 0 ? delivered.length : (perf?.totalOrdersFulfilled ?? 0);

  const metrics: SupplierPerformanceMetrics = {
    avgLeadTimeDays: computedAvgLead,
    fulfillmentSuccessRate: computedFulfillment,
    onTimeDispatchRate: computedOnTime,
    accuracyRate: perf?.accuracyRate ?? (delivered.length > 0 ? 100 : 0),
    totalOrdersFulfilled,
    qualityRating: wholesaler?.rating ?? perf?.qualityRating ?? 0,
    tierStatus: perf?.tierStatus ?? (computedFulfillment >= 95 ? 'Platinum' : computedFulfillment >= 88 ? 'Gold' : 'Standard')
  };

  // Category Lead Time Breakdown from real POs or wholesaler breakdown
  const catMap = new Map<string, { daysSum: number; count: number; delivered: number }>();
  for (const o of wsOrders) {
    const prod = productMap.get(o.productId);
    const cat = prod?.category || wholesaler?.categories?.[0] || 'General';
    const cur = catMap.get(cat) || { daysSum: 0, count: 0, delivered: 0 };
    cur.count += 1;
    if (o.status === 'delivered') {
      cur.delivered += 1;
      const start = parseRecordDate(o.createdAt);
      const end = parseRecordDate(o.deliveryDate);
      const days = start && end && end >= start
        ? Math.max(0.5, (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24))
        : computedAvgLead || 1.5;
      cur.daysSum += days;
    }
    catMap.set(cat, cur);
  }

  const categoryLeadTimeBreakdown =
    catMap.size > 0
      ? Array.from(catMap.entries()).map(([category, v]) => ({
          category,
          avgLeadTimeDays: v.delivered > 0 ? round2(v.daysSum / v.delivered) : (computedAvgLead || 0),
          fulfillmentRate: v.count > 0 ? round2((v.delivered / v.count) * 100) : 0,
          orders: v.count
        }))
      : (perf?.leadTimeCategoryBreakdown || []).map(item => ({
          category: item.category,
          avgLeadTimeDays: item.avgLeadTimeDays,
          fulfillmentRate: item.fulfillmentRate,
          orders: 0
        }));

  // 6-Month Dynamic SLA Trend ending at current month
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthlySlaTrend: { month: string; onTimeRate: number; fulfillmentRate: number; orders: number }[] = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const monthKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const label = `${monthNames[d.getMonth()]} ${d.getFullYear()}`;
    const monthOrders = wsOrders.filter(o => {
      const dt = parseRecordDate(o.createdAt);
      if (!dt) return false;
      return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}` === monthKey;
    });
    const mDel = monthOrders.filter(o => o.status === 'delivered').length;
    const mRej = monthOrders.filter(o => o.status === 'rejected').length;
    const mDec = mDel + mRej;
    monthlySlaTrend.push({
      month: label,
      onTimeRate: mDel > 0 ? 100 : (wsOrders.length === 0 ? 0 : metrics.onTimeDispatchRate),
      fulfillmentRate: mDec > 0 ? round2((mDel / mDec) * 100) : (wsOrders.length === 0 ? 0 : metrics.fulfillmentSuccessRate),
      orders: monthOrders.length
    });
  }

  const totalDisputes = rejected.length;
  const cleanCount = delivered.length;
  const totalEvaluated = cleanCount + totalDisputes;
  const disputeBreakdown =
    totalEvaluated > 0
      ? [
          { label: 'Delivered Without Issue', pct: round2((cleanCount / totalEvaluated) * 100), count: cleanCount },
          { label: 'Rejected / Short-Shipped', pct: round2((totalDisputes / totalEvaluated) * 100), count: totalDisputes }
        ]
      : [];

  return {
    metrics,
    hasOrderData: wsOrders.length > 0,
    totalPOs: wsOrders.length,
    deliveredCount: delivered.length,
    dispatchedCount: dispatched.length,
    rejectedCount: rejected.length,
    pendingCount: pending.length,
    monthlySlaTrend,
    categoryLeadTimeBreakdown,
    disputeBreakdown
  };
};
