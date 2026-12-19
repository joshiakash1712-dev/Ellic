import React, { useState, useMemo, useRef } from 'react';
import { AnimatePresence, motion, useInView, useReducedMotion } from 'motion/react';
import { useStore } from '../../context/StoreContext';
import { useAuth } from '../../context/AuthContext';
import {
  DollarSign,
  TrendingUp,
  Package,
  AlertTriangle,
  ShoppingCart,
  Plus,
  FileText,
  Clock,
  ArrowUpRight,
  ArrowDownRight,
  Sparkles,
  Zap,
  CheckCircle2,
  Activity,
  Boxes,
  BarChart3,
  Flame,
  MapPin,
  ChevronRight,
  Wifi,
  Calendar,
  Check,
  ShieldCheck,
  Building2,
  Users,
  RotateCcw,
  ArrowLeft,
  ArrowRight,
  Tag,
  CreditCard,
  Receipt,
  Truck,
  Eye,
  X
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { DashboardSkeleton } from '../common/skeletons/DashboardSkeleton';
import { StockStatusBadge } from '../common/StockStatusBadge';
import { ScrollChartReveal } from '../common/ScrollChartReveal';
import { computeStoreFinancialMetrics, getInvoiceGrandTotal } from '../../utils/analyticsMetrics';
import { InvoiceModal } from '../common/InvoiceModal';
import { POSInvoice } from '../../types';
import { resolveBusinessCategorySummary } from '../../data/businessCategories';

export interface RetailerDashboardProps {
  onNavigateToInventory: () => void;
  onNavigateToRestock: () => void;
  onNavigateToPOS?: () => void;
  onNavigateToWholesale?: () => void;
  onNavigateToReports?: () => void;
  onNavigateToCRM?: () => void;
  onNavigateToJourneyMap?: () => void;
  isLoading?: boolean;
  activeModule?: string;
  onModuleChange?: (module: string) => void;
}

// Crisp SVG Sparkline Component — Scroll-Triggered Left-to-Right Line Draw (Section 17)
const Sparkline: React.FC<{ points: number[]; color?: string }> = ({
  points,
  color = '#2563EB'
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const isInView = useInView(svgRef, { once: true, amount: 0.3 });
  const prefersReducedMotion = useReducedMotion();

  const min = Math.min(...points);
  const max = Math.max(...points);
  const range = max - min || 1;
  const width = 68;
  const height = 24;

  const coords = points.map((val, idx) => {
    const x = (idx / (points.length - 1)) * width;
    const y = height - ((val - min) / range) * (height - 6) - 3;
    return { x: Number(x.toFixed(1)), y: Number(y.toFixed(1)) };
  });

  const pathData = coords
    .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${pt.x} ${pt.y}`)
    .join(' ');

  const lastPt = coords[coords.length - 1] || { x: width, y: height / 2 };

  return (
    <svg
      ref={svgRef}
      className="w-16 h-6 overflow-visible shrink-0"
      viewBox={`0 0 ${width} ${height}`}
    >
      <motion.path
        d={pathData}
        fill="none"
        stroke={color}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={prefersReducedMotion ? false : { pathLength: 0, opacity: 0.25 }}
        animate={
          prefersReducedMotion
            ? { pathLength: 1, opacity: 1 }
            : isInView
            ? { pathLength: 1, opacity: 1 }
            : { pathLength: 0, opacity: 0.25 }
        }
        transition={{
          duration: 0.78,
          ease: [0.16, 1, 0.3, 1]
        }}
      />
      <motion.circle
        cx={lastPt.x}
        cy={lastPt.y}
        r="2.4"
        fill={color}
        initial={prefersReducedMotion ? false : { scale: 0, opacity: 0 }}
        animate={
          prefersReducedMotion
            ? { scale: 1, opacity: 1 }
            : isInView
            ? { scale: 1, opacity: 1 }
            : { scale: 0, opacity: 0 }
        }
        transition={{
          delay: 0.62,
          duration: 0.28,
          ease: [0.16, 1, 0.3, 1]
        }}
      />
    </svg>
  );
};

export const RetailerDashboard: React.FC<RetailerDashboardProps> = ({
  onNavigateToInventory,
  onNavigateToRestock,
  onNavigateToPOS,
  onNavigateToWholesale,
  onNavigateToReports,
  onNavigateToCRM,
  onNavigateToJourneyMap,
  isLoading,
  activeModule: propActiveModule,
  onModuleChange
}) => {
  const {
    isDemoMode,
    activeStore,
    products,
    invoices,
    restockOrders,
    sendRestockRequest,
    isDataLoading,
    customers,
    employees
  } = useStore();
  const { currentUser: rawAuthUser } = useAuth();
  const authUser = isDemoMode ? null : rawAuthUser;

  const isActuallyLoading = isLoading ?? isDataLoading;

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [brokenImageIds, setBrokenImageIds] = useState<Record<string, boolean>>({});
  const [selectedInvoiceForModal, setSelectedInvoiceForModal] = useState<POSInvoice | null>(null);

  const isOnline = typeof navigator !== 'undefined' && typeof navigator.onLine === 'boolean' ? navigator.onLine : true;

  // Single Source of Truth Metrics via Canonical Analytics Engine
  const metrics = useMemo(
    () =>
      computeStoreFinancialMetrics({
        invoices,
        products,
        customers,
        employees,
        restockOrders,
        storeId: activeStore?.id
      }),
    [invoices, products, customers, employees, restockOrders, activeStore?.id]
  );

  const validInvoices = metrics.validInvoices;
  const todayInvoices = metrics.todayInvoices;
  const todaySales = metrics.todaySales;
  const salesDeltaPct = metrics.salesDeltaPct;
  const billCount = todayInvoices.length;
  const totalItemsSold = useMemo(
    () =>
      todayInvoices.reduce(
        (acc, inv) => acc + (inv.items?.reduce((s, it) => s + Number(it.quantity || 0), 0) || 0),
        0
      ),
    [todayInvoices]
  );
  const avgBillValue = billCount > 0 ? Math.round(todaySales / billCount) : 0;
  const estimatedProfit = Math.round(metrics.todayProfit);
  const todayMarginPct = metrics.todayMarginPct;

  const paymentMix = useMemo(() => {
    const totals = { cash: 0, upi: 0, card: 0, credit: 0 };
    todayInvoices.forEach(inv => {
      const amt = getInvoiceGrandTotal(inv);
      const method = (inv.paymentMethod || 'cash').toLowerCase();
      if (method === 'upi') totals.upi += amt;
      else if (method === 'card') totals.card += amt;
      else if (method === 'credit' || method === 'khata') totals.credit += amt;
      else totals.cash += amt;
    });
    return totals;
  }, [todayInvoices]);

  const khataReceivables = metrics.khataReceivables;
  const khataAccountsCount = metrics.khataAccountsCount;
  const activeCrewCount = metrics.activeCrewCount;

  // Inventory Health Metrics (Unified with Sidebar attention count)
  const lowStockProducts = useMemo(
    () => products.filter(p => p.stock <= p.minThreshold && p.stock > 0),
    [products]
  );
  const outOfStockProducts = metrics.outOfStockProducts;
  const attentionStockProducts = useMemo(
    () => products.filter(p => p.stock <= p.minThreshold),
    [products]
  );
  const healthyProducts = metrics.healthyProducts;
  const totalInventoryCostValue = metrics.inventoryCostValuation;
  const totalInventoryValue = metrics.inventoryRetailValuation;

  // Wholesale Orders
  const activeRestocks = metrics.activeRestockOrders;
  const pipelineValue = metrics.restockPipelineValue;
  const pendingOrdersCount = metrics.pendingQuotesCount;

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleRestockSingle = (productId: string, productName: string, deficit: number) => {
    const qty = Math.max(10, deficit * 2);
    sendRestockRequest(productId, qty);
    showToast(`Wholesale PO generated: +${qty} units for ${productName}`);
  };

  const handleRestockAll = () => {
    if (attentionStockProducts.length === 0) return;
    attentionStockProducts.forEach(p => {
      const deficit = Math.max(1, p.minThreshold - p.stock);
      sendRestockRequest(p.id, Math.max(10, deficit * 2));
    });
    showToast(`Bulk restock POs sent for ${attentionStockProducts.length} low-stock items!`);
  };

  // Real Hourly Sales Trend Data (never fabricates fake bars when empty)
  const hourlySalesData = useMemo(
    () => metrics.hourlySalesBuckets.map(b => ({ time: b.slot, sales: b.revenue })),
    [metrics.hourlySalesBuckets]
  );
  const hasHourlySalesData = metrics.hasHourlySalesData;

  // Real Top Selling Items from valid invoices (never fabricates fake "12 units sold")
  const topSellingItems = useMemo(
    () =>
      metrics.topSellingItems.slice(0, 4).map(it => {
        const match = products.find(p => p.id === it.productId);
        return {
          name: it.name,
          category: match?.category || 'General',
          quantity: it.unitsSold,
          revenue: it.revenue
        };
      }),
    [metrics.topSellingItems, products]
  );

  // Dynamic Inventory Donut Ring
  const totalSkus = products.length || 1;
  const circumference = 2 * Math.PI * 38; // ~238.76
  const healthyDash = products.length > 0 ? (healthyProducts.length / totalSkus) * circumference : 0;
  const lowStockDash = products.length > 0 ? (lowStockProducts.length / totalSkus) * circumference : 0;
  const outStockDash = products.length > 0 ? (outOfStockProducts.length / totalSkus) * circumference : 0;

  // Dynamic User Greeting
  const userGreetingName = authUser?.displayName?.split(' ')[0] || activeStore?.ownerName?.split(' ')[0] || 'Store Owner';

  // Format dynamic date
  const todayDateString = new Date().toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });



  if (isActuallyLoading) {
    return <DashboardSkeleton />;
  }

  return (
    <div key="dashboard-ready" className="space-y-4 sm:space-y-5 lg:space-y-6 w-full min-w-0 text-slate-100 pb-8 ellix-fade-in">
      
      {/* Real-time Notification Toast */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -16, scale: 0.96 }}
            className="fixed top-20 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-xl bg-blue-600 text-white text-sm font-bold shadow-2xl shadow-blue-600/40 flex items-center gap-2.5 border border-sky-400/40"
          >
            <CheckCircle2 className="w-5 h-5 text-sky-200" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ========================================================================= */}
      {/* SECTION 1: DASHBOARD HERO / STORE STATUS & QUICK ACTIONS                  */}
      {/* ========================================================================= */}
      <div className="p-4 sm:p-5 lg:p-6 rounded-2xl bg-[#0E1726] shadow-xs flex flex-col justify-between gap-4 sm:gap-5 relative overflow-hidden border border-slate-800 w-full min-w-0">

        <div className="flex flex-col 2xl:flex-row 2xl:items-center justify-between gap-4 sm:gap-5 z-10 w-full min-w-0">
          {/* Introductory Content */}
          <div className="space-y-1.5 w-full min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 w-full min-w-0 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <Calendar className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                <span>{todayDateString}</span>
              </span>
              {attentionStockProducts.length > 0 && (
                <button
                  type="button"
                  onClick={onNavigateToInventory}
                  className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-amber-500/15 border border-amber-500/30 text-xs font-semibold text-amber-300 tabular-nums shrink-0 whitespace-nowrap hover:bg-amber-500/20 transition-colors"
                >
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span>{attentionStockProducts.length} Stock Alert{attentionStockProducts.length > 1 ? 's' : ''}</span>
                </button>
              )}
            </div>

            {/* Welcome Heading */}
            <h1 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight w-full min-w-0 break-words">
              Welcome back, {userGreetingName}
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 max-w-2xl leading-relaxed">
              Daily sales, counter billing, credit khata, and stock status for your store.
            </p>
          </div>

          {/* Quick Action Navigation Buttons */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 w-full 2xl:w-auto 2xl:shrink-0 pt-1 2xl:pt-0">
            <button
              id="btn-hero-new-bill"
              onClick={onNavigateToPOS || onNavigateToInventory}
              className="flex-1 sm:flex-initial min-w-[140px] min-h-[42px] sm:min-h-[40px] px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs sm:text-sm font-bold shadow-xs flex items-center justify-center gap-1.5 transition-colors active:scale-95 cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4 shrink-0" />
              <span>New POS Bill</span>
            </button>

            <button
              id="btn-hero-add-stock"
              onClick={onNavigateToInventory}
              className="flex-1 sm:flex-initial min-w-[110px] min-h-[42px] sm:min-h-[40px] px-3.5 py-2 rounded-xl bg-slate-800/90 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors active:scale-95 cursor-pointer whitespace-nowrap"
            >
              <Boxes className="w-4 h-4 text-slate-300 shrink-0" />
              <span>Add Stock</span>
            </button>

            <button
              id="btn-hero-wholesale-order"
              onClick={onNavigateToWholesale || onNavigateToRestock}
              className="flex-1 sm:flex-initial min-w-[145px] min-h-[42px] sm:min-h-[40px] px-3.5 py-2 rounded-xl bg-slate-800/90 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors active:scale-95 cursor-pointer whitespace-nowrap"
            >
              <ShoppingCart className="w-4 h-4 text-slate-300 shrink-0" />
              <span>Wholesale Orders</span>
            </button>

            <button
              id="btn-hero-view-reports"
              onClick={onNavigateToReports || onNavigateToInventory}
              className="flex-1 sm:flex-initial min-w-[130px] min-h-[42px] sm:min-h-[40px] px-3.5 py-2 rounded-xl bg-slate-800/90 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors active:scale-95 cursor-pointer whitespace-nowrap"
            >
              <BarChart3 className="w-4 h-4 text-slate-300 shrink-0" />
              <span>Reports & GST</span>
            </button>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* SECTION 2: PRIMARY FINANCIAL & OPERATIONAL KPIs                           */}
      {/* ========================================================================= */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm sm:text-base font-bold text-slate-200 tracking-tight flex items-center gap-2">
            <DollarSign className="w-4 h-4 text-sky-400" />
            <span>Today's Business Performance</span>
          </h2>
        </div>

        <div className="grid grid-cols-[repeat(auto-fit,minmax(230px,1fr))] gap-3 sm:gap-4 w-full min-w-0 tabular-nums">

          {/* KPI 1: Today's Sales */}
          <div className="p-4 sm:p-5 rounded-2xl bg-[#0E1726] shadow-xs transition-colors flex flex-col justify-between min-w-0 border border-slate-800 hover:border-slate-700">
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs sm:text-[13px] font-semibold text-slate-300">Today's Gross Sales</span>
              <div className="w-8 h-8 rounded-lg bg-slate-800/80 text-slate-300 border border-slate-700/80 flex items-center justify-center font-bold text-sm shrink-0">
                ₹
              </div>
            </div>
            <div className="mt-3">
              <div className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                ₹{todaySales.toLocaleString('en-IN')}
              </div>
              <div className={`flex items-center gap-1.5 text-xs font-semibold mt-1.5 ${
                salesDeltaPct === null
                  ? 'text-slate-400'
                  : salesDeltaPct >= 0
                  ? 'text-emerald-400'
                  : 'text-rose-400'
              }`}>
                {salesDeltaPct === null ? (
                  <span>{todaySales > 0 ? 'First billing day logged' : 'No sales recorded today yet'}</span>
                ) : (
                  <>
                    {salesDeltaPct >= 0 ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownRight className="w-3.5 h-3.5" />}
                    <span>{salesDeltaPct >= 0 ? `+${salesDeltaPct}%` : `${salesDeltaPct}%`} vs yesterday</span>
                  </>
                )}
              </div>
              <div className="text-xs text-slate-400 mt-1">
                {totalItemsSold} items sold across {billCount} bill{billCount === 1 ? '' : 's'} today
              </div>
            </div>
          </div>

          {/* KPI 2: Total Orders / Completed Bills */}
          <div className="p-4 sm:p-5 rounded-2xl bg-[#0E1726] shadow-xs transition-colors flex flex-col justify-between min-w-0 border border-slate-800 hover:border-slate-700">
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs sm:text-[13px] font-semibold text-slate-300">Total Orders / Bills</span>
              <div className="w-8 h-8 rounded-lg bg-slate-800/80 text-slate-300 border border-slate-700/80 flex items-center justify-center shrink-0">
                <Receipt className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3">
              <div className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                {billCount}
              </div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-sky-400 mt-1.5">
                <span>Avg. Basket: ₹{avgBillValue.toLocaleString('en-IN')}</span>
              </div>
              <div className="text-xs text-slate-400 mt-1">
                Completed counter POS transactions today
              </div>
            </div>
          </div>

          {/* KPI 3: Pending Payments (Customer Khata) */}
          <div
            onClick={onNavigateToCRM || onNavigateToReports || onNavigateToInventory}
            className="p-4 sm:p-5 rounded-2xl bg-[#0E1726] shadow-xs transition-colors flex flex-col justify-between min-w-0 border border-slate-800 hover:border-slate-600 cursor-pointer"
          >
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs sm:text-[13px] font-semibold text-slate-300">Pending Payments (Khata)</span>
              <div className="w-8 h-8 rounded-lg bg-slate-800/80 text-amber-400 border border-slate-700/80 flex items-center justify-center shrink-0">
                <CreditCard className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3">
              <div className={`text-2xl sm:text-3xl font-extrabold tracking-tight ${khataReceivables > 0 ? 'text-amber-300' : 'text-white'}`}>
                ₹{khataReceivables.toLocaleString('en-IN')}
              </div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-300 mt-1.5">
                <span>{khataAccountsCount} active credit account{khataAccountsCount === 1 ? '' : 's'}</span>
              </div>
              <div className="text-xs text-slate-400 mt-1">
                Receivables awaiting collection
              </div>
            </div>
          </div>

          {/* KPI 4: Inventory Valuation */}
          <div
            onClick={onNavigateToInventory}
            className="p-4 sm:p-5 rounded-2xl bg-[#0E1726] shadow-xs transition-colors flex flex-col justify-between min-w-0 border border-slate-800 hover:border-slate-600 cursor-pointer"
          >
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs sm:text-[13px] font-semibold text-slate-300">Inventory Valuation</span>
              <div className="w-8 h-8 rounded-lg bg-slate-800/80 text-sky-400 border border-slate-700/80 flex items-center justify-center shrink-0">
                <Boxes className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3">
              <div className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                ₹{Math.round(totalInventoryValue).toLocaleString('en-IN')}
              </div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-sky-400 mt-1.5">
                <span>{products.length} catalog SKUs · Cost ₹{Math.round(totalInventoryCostValue).toLocaleString('en-IN')}</span>
              </div>
              <div className="text-xs text-slate-400 mt-1">
                {products.length === 0
                  ? 'No products added to catalog yet'
                  : `${healthyProducts.length} healthy · ${attentionStockProducts.length} need restock`}
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* ========================================================================= */}
      {/* SECTION 3: SALES ANALYTICS & INTRADAY PERFORMANCE                         */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 sm:gap-5 w-full min-w-0 items-stretch">
        
        {/* Left (8 Cols): Spacious Hourly Sales Trend Bar Chart */}
        <div className="xl:col-span-8 p-4 sm:p-5 lg:p-6 rounded-2xl bg-[#0E1726] border border-slate-800 shadow-xs space-y-3.5 min-w-0 flex flex-col justify-between">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-2 border-b border-slate-800">
            <div>
              <div className="flex items-center gap-2">
                <div className="p-1.5 sm:p-2 rounded-xl bg-blue-600/20 text-sky-400 border border-blue-500/30">
                  <BarChart3 className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
                <div>
                  <h2 className="text-sm sm:text-base font-bold text-white tracking-tight">
                    Intraday Hourly Sales Analytics
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Real-time hourly revenue distribution across counter hours
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 self-start sm:self-auto">
              <span className="text-xs font-semibold text-slate-300 bg-slate-800 px-2.5 py-1 rounded-lg border border-slate-700">
                Today
              </span>
            </div>
          </div>

          {/* Generous Chart Height for High Readability — Authentic Empty State when 0 sales */}
          {!hasHourlySalesData ? (
            <div className="h-56 sm:h-64 lg:h-72 w-full rounded-xl bg-[#070B14] border border-slate-800/80 flex flex-col items-center justify-center p-6 text-center space-y-3">
              <div className="w-11 h-11 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-sky-400">
                <BarChart3 className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm font-bold text-white">No hourly sales recorded yet</div>
                <p className="text-xs text-slate-400 mt-1 max-w-xs">
                  Complete your first POS bill to populate hourly revenue bars.
                </p>
              </div>
              {onNavigateToPOS && (
                <button
                  type="button"
                  onClick={onNavigateToPOS}
                  className="min-h-[40px] px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
                >
                  Open POS Billing
                </button>
              )}
            </div>
          ) : (
            <ScrollChartReveal className="h-56 sm:h-64 lg:h-72 w-full min-w-0 pt-2" triggerKey={validInvoices.length}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={hourlySalesData} margin={{ top: 15, right: 15, left: -10, bottom: 5 }}>
                  <XAxis
                    dataKey="time"
                    stroke="#64748b"
                    fontSize={11}
                    tickLine={false}
                    axisLine={{ stroke: '#1e293b' }}
                  />
                  <YAxis
                    stroke="#64748b"
                    fontSize={11}
                    tickLine={false}
                    axisLine={{ stroke: '#1e293b' }}
                    tickFormatter={(v) => `₹${v >= 1000 ? Math.round(v / 1000) + 'k' : v}`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#152238',
                      borderColor: '#1e293b',
                      borderRadius: '0.75rem',
                      fontSize: '12px',
                      color: '#fff',
                      boxShadow: '0 10px 25px rgba(0,0,0,0.5)'
                    }}
                    formatter={(val: number) => [`₹${val.toLocaleString('en-IN')}`, 'Billed Revenue']}
                  />
                  <Bar dataKey="sales" fill="#2563EB" radius={[6, 6, 0, 0]} isAnimationActive={false} />
                </BarChart>
              </ResponsiveContainer>
            </ScrollChartReveal>
          )}

          {/* Non-duplicative Payment Mode Breakdown Strip under Chart */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-2.5 pt-2.5 border-t border-slate-800 tabular-nums">
            <div className="p-2 sm:p-2.5 rounded-xl bg-[#070B14] border border-slate-800 text-center">
              <div className="text-[11px] text-slate-400 font-medium">Cash Tender</div>
              <div className="text-sm sm:text-base font-extrabold text-white mt-0.5">₹{Math.round(paymentMix.cash).toLocaleString('en-IN')}</div>
            </div>
            <div className="p-2 sm:p-2.5 rounded-xl bg-[#070B14] border border-slate-800 text-center">
              <div className="text-[11px] text-slate-400 font-medium">UPI Payments</div>
              <div className="text-sm sm:text-base font-extrabold text-sky-400 mt-0.5">₹{Math.round(paymentMix.upi).toLocaleString('en-IN')}</div>
            </div>
            <div className="p-2 sm:p-2.5 rounded-xl bg-[#070B14] border border-slate-800 text-center">
              <div className="text-[11px] text-slate-400 font-medium">Card Payments</div>
              <div className="text-sm sm:text-base font-extrabold text-white mt-0.5">₹{Math.round(paymentMix.card).toLocaleString('en-IN')}</div>
            </div>
            <div className="p-2 sm:p-2.5 rounded-xl bg-[#070B14] border border-slate-800 text-center">
              <div className="text-[11px] text-slate-400 font-medium">Credit (Khata)</div>
              <div className="text-sm sm:text-base font-extrabold text-amber-400 mt-0.5">₹{Math.round(paymentMix.credit).toLocaleString('en-IN')}</div>
            </div>
          </div>
        </div>

        {/* Right (4 Cols): Business Drivers & Margin Summary */}
        <div className="xl:col-span-4 p-4 sm:p-5 lg:p-6 rounded-2xl bg-[#0E1726] border border-slate-800 shadow-xs space-y-4 min-w-0 flex flex-col justify-between tabular-nums">
          <div>
            <div className="flex items-center gap-2 pb-2.5 border-b border-slate-800">
              <div className="p-1.5 sm:p-2 rounded-xl bg-slate-800 text-sky-400 border border-slate-700">
                <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-bold text-white tracking-tight">Financial Drivers</h3>
                <p className="text-xs text-slate-400 mt-0.5">Margin &amp; operational load</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 xl:grid-cols-1 gap-2.5 mt-3">
              <div className="p-2.5 sm:p-3 rounded-xl bg-[#070B14] border border-slate-800 flex items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-semibold text-slate-300">Today's Gross Profit</div>
                  <div className="text-base sm:text-lg font-black text-emerald-400 mt-0.5">₹{estimatedProfit.toLocaleString('en-IN')}</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    {billCount > 0 ? `${todayMarginPct.toFixed(1)}% COGS-verified margin` : 'No completed bills today'}
                  </div>
                </div>
                <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center text-emerald-400 shrink-0">
                  <TrendingUp className="w-4 h-4" />
                </div>
              </div>

              <div className="p-2.5 sm:p-3 rounded-xl bg-[#070B14] border border-slate-800 flex items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-semibold text-slate-300">Store Crew on Duty</div>
                  <div className="text-base sm:text-lg font-black text-white mt-0.5">
                    {activeCrewCount} Staff Member{activeCrewCount === 1 ? '' : 's'}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    {activeCrewCount > 0 ? 'Active store staff assigned' : 'No store staff added yet'}
                  </div>
                </div>
                <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center text-sky-400 shrink-0">
                  <Users className="w-4 h-4" />
                </div>
              </div>

              <div className="p-2.5 sm:p-3 rounded-xl bg-[#070B14] border border-slate-800 flex items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-semibold text-slate-300">Wholesale Orders</div>
                  <div className="text-base sm:text-lg font-black text-white mt-0.5">₹{Math.round(pipelineValue).toLocaleString('en-IN')}</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    {pendingOrdersCount} active restock quote{pendingOrdersCount === 1 ? '' : 's'}
                  </div>
                </div>
                <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center text-amber-400 shrink-0">
                  <Truck className="w-4 h-4" />
                </div>
              </div>
            </div>
          </div>

          <button
            onClick={onNavigateToReports || onNavigateToInventory}
            className="w-full py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white border border-slate-700 text-xs font-bold transition-all flex items-center justify-center gap-2 mt-3 cursor-pointer"
          >
            <BarChart3 className="w-4 h-4 text-sky-400" />
            <span>Open Financial Reports</span>
            <ChevronRight className="w-4 h-4 ml-auto" />
          </button>
        </div>

      </div>

      {/* ========================================================================= */}
      {/* SECTION 4: LOW-STOCK ALERTS & INVENTORY ACTION CENTER                     */}
      {/* ========================================================================= */}
      <div className="p-4 sm:p-5 lg:p-6 rounded-2xl bg-[#0E1726] border border-slate-800 shadow-xs space-y-4 min-w-0">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2.5 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className={`p-2 sm:p-2.5 rounded-xl border ${
              attentionStockProducts.length > 0
                ? 'bg-amber-500/15 text-amber-400 border-amber-500/30'
                : 'bg-slate-800 text-slate-300 border-slate-700'
            }`}>
              {attentionStockProducts.length > 0 ? (
                <AlertTriangle className="w-4 h-4 sm:w-5 sm:h-5" />
              ) : (
                <Package className="w-4 h-4 sm:w-5 sm:h-5" />
              )}
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-sm sm:text-base font-bold text-white tracking-tight">
                  Inventory Alerts &amp; Replenishment
                </h2>
                {products.length > 0 && (
                  <span className={`px-2 py-0.5 rounded-lg border font-bold text-[11px] tabular-nums ${
                    attentionStockProducts.length > 0
                      ? 'bg-amber-500/15 border-amber-500/30 text-amber-300'
                      : 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                  }`}>
                    {attentionStockProducts.length > 0
                      ? `${attentionStockProducts.length} item${attentionStockProducts.length === 1 ? '' : 's'} below safety min`
                      : 'All items above safety min'}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                {products.length === 0
                  ? 'Add catalog items to monitor stock levels and trigger wholesale restock orders.'
                  : 'Products needing distributor restock to avoid counter stockouts.'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
            {attentionStockProducts.length > 0 && (
              <button
                id="btn-restock-all"
                onClick={handleRestockAll}
                className="min-h-[40px] sm:min-h-[36px] px-3.5 py-2 sm:py-1.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold transition-colors flex items-center gap-1.5 shadow-xs active:scale-95 cursor-pointer"
              >
                <ShoppingCart className="w-3.5 h-3.5" />
                <span>Restock All ({attentionStockProducts.length})</span>
              </button>
            )}
            <button
              onClick={onNavigateToInventory}
              className="min-h-[40px] sm:min-h-[36px] px-3 py-2 sm:py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 text-xs font-semibold transition-colors cursor-pointer"
            >
              {products.length === 0 ? 'Add Products' : 'All Inventory'}
            </button>
          </div>
        </div>

        {/* Low Stock / Empty Catalog Container */}
        <div className="space-y-2.5">
          {products.length === 0 ? (
            <div className="py-8 text-center bg-[#070B14] rounded-2xl border border-slate-800/80 space-y-2.5 px-4">
              <Package className="w-8 h-8 text-slate-500 mx-auto" />
              <div className="text-sm sm:text-base font-bold text-white">No products in catalog yet</div>
              <div className="text-xs text-slate-400 max-w-md mx-auto">
                Add products with unit price, GST slab, and safety stock minimum to track inventory health.
              </div>
              <button
                type="button"
                onClick={onNavigateToInventory}
                className="min-h-[38px] px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-colors cursor-pointer"
              >
                Add First Product
              </button>
            </div>
          ) : attentionStockProducts.length === 0 ? (
            <div className="py-8 text-center bg-[#070B14] rounded-2xl border border-slate-800/80 px-4">
              <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto mb-2" />
              <div className="text-sm sm:text-base font-bold text-white">All catalog items are stocked</div>
              <div className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
                All {products.length} SKU{products.length === 1 ? '' : 's'} are currently above minimum replenishment thresholds.
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,260px),1fr))] gap-2.5 sm:gap-3">
              {attentionStockProducts.map(p => {
                const deficit = Math.max(1, p.minThreshold - p.stock);

                return (
                  <div
                    key={p.id}
                    className="p-3 sm:p-3.5 rounded-xl bg-[#070B14] border border-slate-800 hover:border-slate-700 transition-all flex flex-wrap items-center justify-between gap-3 group min-w-0 overflow-hidden"
                  >
                    <div className="flex items-start sm:items-center gap-3 min-w-0 flex-1">
                      {p.image && !brokenImageIds[p.id] ? (
                        <img
                          src={p.image}
                          alt={p.name}
                          referrerPolicy="no-referrer"
                          onError={() => setBrokenImageIds(prev => ({ ...prev, [p.id]: true }))}
                          className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl object-cover border border-slate-700/60 shrink-0 bg-slate-800"
                        />
                      ) : (
                        <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-slate-800 border border-slate-700/60 flex items-center justify-center text-slate-400 shrink-0">
                          <Package className="w-5 h-5" />
                        </div>
                      )}

                      <div className="min-w-0 flex-1">
                        <div className="text-xs sm:text-sm font-bold text-slate-100 break-words line-clamp-2 sm:truncate group-hover:text-white">
                          {p.name}
                        </div>
                        <div className="text-[11px] text-slate-400 mt-0.5 break-words">
                          {p.category} · {p.brand}
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                          <StockStatusBadge stock={p.stock} unit={p.unit} showQuantity={true} size="sm" />
                          <span className="text-[11px] text-slate-400 font-mono tabular-nums">
                            Min: {p.minThreshold} {p.unit}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0 max-w-full ml-auto tabular-nums space-y-1">
                      <div>
                        <div className="text-xs sm:text-sm font-black text-amber-400">
                          -{deficit} {p.unit}
                        </div>
                        <div className="text-[10px] text-slate-400">deficit</div>
                      </div>

                      <button
                        id={`btn-restock-${p.id}`}
                        onClick={() => handleRestockSingle(p.id, p.name, deficit)}
                        className="min-h-[40px] sm:min-h-[34px] px-3.5 py-2 sm:py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-colors active:scale-95 cursor-pointer"
                      >
                        Restock
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* SECTION 5: RECENT TRANSACTIONS & ACTIVITY STREAM                          */}
      {/* ========================================================================= */}
      <div className="p-4 sm:p-5 lg:p-6 rounded-2xl bg-[#0E1726] border border-slate-800 shadow-xs space-y-3.5 min-w-0">
        <div className="flex items-center justify-between pb-2.5 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 sm:p-2.5 rounded-xl bg-blue-600/20 text-sky-400 border border-blue-500/30">
              <FileText className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-bold text-white tracking-tight">
                Recent Store Invoices &amp; Transactions
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Completed counter sales and customer billing activity
              </p>
            </div>
          </div>

          <button
            onClick={onNavigateToReports || onNavigateToInventory}
            className="text-xs sm:text-sm font-bold text-sky-400 hover:text-sky-300 hover:underline flex items-center gap-1 cursor-pointer"
          >
            <span>View All Invoices</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Mobile Recent Invoices Cards */}
        <div className="grid grid-cols-1 gap-2.5 md:hidden tabular-nums">
          {validInvoices.slice(0, 5).map(inv => {
            const timePart = inv.date?.includes(' ') ? inv.date.split(' ')[1] : inv.date || '';
            const itemsCount = inv.items?.reduce((s, it) => s + (it.quantity || 1), 0) || 1;
            return (
              <div
                key={inv.id}
                onClick={() => setSelectedInvoiceForModal(inv)}
                className="p-3 rounded-xl bg-[#070B14] border border-slate-800 hover:border-slate-700 cursor-pointer space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono font-bold text-slate-200 text-xs">{inv.invoiceNumber}</span>
                  <span className="text-sm font-black text-white">₹{getInvoiceGrandTotal(inv).toLocaleString('en-IN')}</span>
                </div>
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span className="font-semibold text-slate-200 truncate">{inv.customerName || 'Walk-in Customer'}</span>
                  <span>{itemsCount} {itemsCount === 1 ? 'item' : 'items'} · {timePart}</span>
                </div>
                <div className="flex items-center justify-between pt-1 border-t border-slate-800/80">
                  <span className="px-2 py-0.5 rounded-lg bg-slate-800 border border-slate-700 text-[10px] font-semibold text-slate-300 uppercase">
                    {inv.paymentMethod || 'Cash'}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-sky-400">
                    <Eye className="w-3.5 h-3.5" />
                    <span>View / Print Bill</span>
                  </span>
                </div>
              </div>
            );
          })}
          {validInvoices.length === 0 && (
            <div className="py-8 text-center text-slate-400 bg-[#070B14] rounded-xl border border-slate-800 p-4 space-y-2">
              <FileText className="w-7 h-7 text-slate-600 mx-auto" />
              <div className="font-bold text-slate-200 text-sm">No transactions logged yet today</div>
              <div className="text-slate-400 text-xs">
                New sales created at the counter POS will immediately appear here.
              </div>
              {onNavigateToPOS && (
                <button
                  type="button"
                  onClick={onNavigateToPOS}
                  className="mt-1 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs cursor-pointer"
                >
                  Launch POS Terminal
                </button>
              )}
            </div>
          )}
        </div>

        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm text-slate-200 tabular-nums">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 font-bold uppercase text-[11px]">
                <th className="py-2.5 px-3">Invoice #</th>
                <th className="py-2.5 px-3">Time</th>
                <th className="py-2.5 px-3">Customer</th>
                <th className="py-2.5 px-3">Payment Method</th>
                <th className="py-2.5 px-3">Items</th>
                <th className="py-2.5 px-3 text-right">Amount</th>
                <th className="py-2.5 px-3 text-right">Bill Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {validInvoices.slice(0, 5).map(inv => {
                const timePart = inv.date?.includes(' ') ? inv.date.split(' ')[1] : '14:30';
                const itemsCount = inv.items?.reduce((s, it) => s + (it.quantity || 1), 0) || 1;
                return (
                  <tr
                    key={inv.id}
                    onClick={() => setSelectedInvoiceForModal(inv)}
                    className="hover:bg-slate-800/40 transition-colors cursor-pointer"
                  >
                    <td className="py-2.5 sm:py-3 px-3 font-mono font-bold text-slate-200 text-xs sm:text-sm">
                      {inv.invoiceNumber}
                    </td>
                    <td className="py-2.5 sm:py-3 px-3 text-slate-400 text-xs">{timePart}</td>
                    <td className="py-2.5 sm:py-3 px-3 font-semibold text-white">
                      {inv.customerName || 'Walk-in Customer'}
                    </td>
                    <td className="py-2.5 sm:py-3 px-3">
                      <span className="px-2 py-0.5 rounded-lg bg-slate-800 border border-slate-700 text-[11px] font-semibold text-slate-300 uppercase">
                        {inv.paymentMethod || 'Cash'}
                      </span>
                    </td>
                    <td className="py-2.5 sm:py-3 px-3 text-slate-400 text-xs">
                      {itemsCount} {itemsCount === 1 ? 'item' : 'items'}
                    </td>
                    <td className="py-2.5 sm:py-3 px-3 text-right font-black text-white text-sm sm:text-base">
                      ₹{getInvoiceGrandTotal(inv).toLocaleString('en-IN')}
                    </td>
                    <td className="py-2.5 sm:py-3 px-3 text-right">
                      <button
                        type="button"
                        onClick={e => {
                          e.stopPropagation();
                          setSelectedInvoiceForModal(inv);
                        }}
                        className="inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 text-sky-300 border border-sky-500/30 transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5 shrink-0" />
                        <span>View Bill</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
              {validInvoices.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400">
                    <div className="flex flex-col items-center justify-center space-y-2">
                      <FileText className="w-7 h-7 text-slate-600 mb-1" />
                      <div className="font-bold text-slate-200 text-sm sm:text-base">No transactions logged yet today</div>
                      <div className="text-slate-400 text-xs max-w-sm">
                        New sales created at the counter POS will immediately appear in this live ledger.
                      </div>
                      {onNavigateToPOS && (
                        <button
                          type="button"
                          onClick={onNavigateToPOS}
                          className="mt-2.5 px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs transition-all cursor-pointer"
                        >
                          Launch POS Terminal
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* SECTION 6: BUSINESS PERFORMANCE ANALYTICS & INVENTORY HEALTH              */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,260px),1fr))] gap-4 sm:gap-5 w-full min-w-0 items-stretch">
        
        {/* Card 1: Top Selling Items (Today) */}
        <div className="p-4 sm:p-5 lg:p-6 rounded-2xl bg-[#0E1726] border border-slate-800 shadow-xs space-y-3.5 flex flex-col justify-between tabular-nums">
          <div className="space-y-3">
            <div className="flex items-center justify-between pb-2.5 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <div className="p-1.5 sm:p-2 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
                  <Flame className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-white tracking-tight">Top Selling Items</h3>
                  <p className="text-xs text-slate-400">Highest revenue contributors today</p>
                </div>
              </div>
              <button
                onClick={onNavigateToInventory}
                className="text-xs font-bold text-sky-400 hover:text-sky-300 hover:underline flex items-center gap-0.5 cursor-pointer"
              >
                <span>Catalog</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-2">
              {topSellingItems.length === 0 ? (
                <div className="py-8 px-4 rounded-xl bg-[#070B14] border border-slate-800 text-center space-y-2.5">
                  <Flame className="w-7 h-7 text-slate-600 mx-auto" />
                  <div className="text-xs sm:text-sm font-bold text-slate-200">No product sales recorded yet</div>
                  <p className="text-xs text-slate-400 max-w-xs mx-auto">
                    Top-performing SKUs ranked by billed revenue will appear here after your first sale.
                  </p>
                  {onNavigateToPOS && (
                    <button
                      type="button"
                      onClick={onNavigateToPOS}
                      className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-colors cursor-pointer"
                    >
                      Launch POS Terminal
                    </button>
                  )}
                </div>
              ) : (
                topSellingItems.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between p-2.5 rounded-xl bg-[#070B14] border border-slate-800 hover:border-slate-700 transition-colors">
                    <div className="min-w-0 pr-2">
                      <div className="text-xs sm:text-sm font-bold text-slate-200 truncate">
                        {item.name}
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5 flex items-center gap-1.5">
                        <span>{item.quantity} units sold</span>
                        <span>•</span>
                        <span className="text-slate-500">{item.category}</span>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-xs sm:text-sm font-black text-sky-400">₹{item.revenue.toLocaleString('en-IN')}</div>
                      <div className="text-[10px] text-slate-500">Gross Sales</div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Card 2: Inventory Health Donut */}
        <div className="p-4 sm:p-5 lg:p-6 rounded-2xl bg-[#0E1726] border border-slate-800 shadow-xs space-y-3.5 flex flex-col justify-between tabular-nums">
          <div className="space-y-3">
            <div className="flex items-center justify-between pb-2.5 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <div className="p-1.5 sm:p-2 rounded-xl bg-blue-600/20 text-sky-400 border border-blue-500/30">
                  <Boxes className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-white tracking-tight">Inventory Health Ratio</h3>
                  <p className="text-xs text-slate-400">Stock distribution across safety levels</p>
                </div>
              </div>
              <button
                onClick={onNavigateToInventory}
                className="text-xs font-bold text-sky-400 hover:text-sky-300 hover:underline flex items-center gap-0.5 cursor-pointer"
              >
                <span>Inventory</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Crisp Animated SVG Donut Ring */}
            <div className="flex items-center justify-center py-2">
              <div className="relative w-32 h-32 sm:w-36 sm:h-36 flex items-center justify-center">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="38" fill="none" stroke="#1e293b" strokeWidth="10" />
                  <motion.circle
                    cx="50"
                    cy="50"
                    r="38"
                    fill="none"
                    stroke="#2563EB"
                    strokeWidth="10"
                    initial={{ strokeDasharray: `0 ${circumference}` }}
                    whileInView={{ strokeDasharray: `${healthyDash} ${circumference}` }}
                    viewport={{ once: true, amount: 0.3 }}
                    transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                    strokeDashoffset="0"
                    strokeLinecap="round"
                  />
                  {lowStockProducts.length > 0 && (
                    <motion.circle
                      cx="50"
                      cy="50"
                      r="38"
                      fill="none"
                      stroke="#f59e0b"
                      strokeWidth="10"
                      initial={{ strokeDasharray: `0 ${circumference}` }}
                      whileInView={{ strokeDasharray: `${lowStockDash} ${circumference}` }}
                      viewport={{ once: true, amount: 0.3 }}
                      transition={{ duration: 0.75, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
                      strokeDashoffset={-healthyDash}
                      strokeLinecap="round"
                    />
                  )}
                  {outOfStockProducts.length > 0 && (
                    <motion.circle
                      cx="50"
                      cy="50"
                      r="38"
                      fill="none"
                      stroke="#f43f5e"
                      strokeWidth="10"
                      initial={{ strokeDasharray: `0 ${circumference}` }}
                      whileInView={{ strokeDasharray: `${outStockDash} ${circumference}` }}
                      viewport={{ once: true, amount: 0.3 }}
                      transition={{ duration: 0.75, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
                      strokeDashoffset={-(healthyDash + lowStockDash)}
                      strokeLinecap="round"
                    />
                  )}
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-xl sm:text-2xl font-black text-white">{products.length}</span>
                  <span className="text-[11px] text-slate-400 font-semibold">Total SKUs</span>
                </div>
              </div>
            </div>

            {/* Stock Health Legend Breakdown */}
            <div className="grid grid-cols-3 gap-2 pt-1 text-xs">
              <div className="flex flex-col items-center gap-1 p-2 rounded-xl bg-[#070B14] border border-slate-800 text-center">
                <span className="w-2 h-2 rounded-full bg-blue-500 shrink-0" />
                <span className="text-sm font-extrabold text-white">{healthyProducts.length}</span>
                <span className="text-slate-400 text-[11px]">Healthy</span>
              </div>
              <div className="flex flex-col items-center gap-1 p-2 rounded-xl bg-[#070B14] border border-slate-800 text-center">
                <span className="w-2 h-2 rounded-full bg-amber-400 shrink-0" />
                <span className="text-sm font-extrabold text-amber-400">{lowStockProducts.length}</span>
                <span className="text-slate-400 text-[11px]">Low Stock</span>
              </div>
              <div className="flex flex-col items-center gap-1 p-2 rounded-xl bg-[#070B14] border border-slate-800 text-center">
                <span className="w-2 h-2 rounded-full bg-rose-500 shrink-0" />
                <span className="text-sm font-extrabold text-rose-400">{outOfStockProducts.length}</span>
                <span className="text-slate-400 text-[11px]">Out of Stock</span>
              </div>
            </div>
          </div>
        </div>

        {/* Card 3: Store Readiness & Real Configuration Checks */}
        <div className="p-4 sm:p-5 lg:p-6 rounded-2xl bg-[#0E1726] border border-slate-800 shadow-xs space-y-3.5 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between pb-2.5 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <div className="p-1.5 sm:p-2 rounded-xl bg-slate-800 text-sky-400 border border-slate-700">
                  <Wifi className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-white tracking-tight">Store Operations Status</h3>
                  <p className="text-xs text-slate-400">Live connection &amp; store configuration</p>
                </div>
              </div>
              <span className={`text-xs font-bold px-2.5 py-0.5 rounded-lg border ${
                isOnline
                  ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20'
                  : 'text-amber-300 bg-amber-500/10 border-amber-500/20'
              }`}>
                {isOnline ? 'Online' : 'Offline'}
              </span>
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2 text-xs sm:text-sm p-2.5 rounded-xl bg-[#070B14] border border-slate-800">
                <span className="text-slate-300 font-medium shrink-0">Business Category</span>
                <span
                  className="text-white font-semibold text-xs text-right truncate"
                  title={resolveBusinessCategorySummary(activeStore).breadcrumb || resolveBusinessCategorySummary(activeStore).displayName}
                >
                  {resolveBusinessCategorySummary(activeStore).displayName || activeStore?.businessType || 'General Retail'}
                </span>
              </div>

              <div className="flex items-center justify-between text-xs sm:text-sm p-2.5 rounded-xl bg-[#070B14] border border-slate-800">
                <span className="text-slate-300 font-medium">Catalog Status</span>
                <span className="text-white font-semibold text-xs tabular-nums">
                  {products.length > 0 ? `${products.length} SKUs configured` : 'No SKUs added'}
                </span>
              </div>

              <div className="flex items-center justify-between text-xs sm:text-sm p-2.5 rounded-xl bg-[#070B14] border border-slate-800">
                <span className="text-slate-300 font-medium">Wholesale Restock</span>
                <span className="text-sky-400 font-semibold text-xs tabular-nums">
                  {activeRestocks.length} Active PO{activeRestocks.length === 1 ? '' : 's'}
                </span>
              </div>

              <div className="flex items-center justify-between text-xs sm:text-sm p-2.5 rounded-xl bg-[#070B14] border border-slate-800">
                <span className="text-slate-300 font-medium">Store GSTIN</span>
                <span className={`font-semibold text-xs font-mono ${
                  activeStore?.gstin && activeStore.gstin !== 'UNREGISTERED'
                    ? 'text-emerald-400'
                    : 'text-slate-400'
                }`}>
                  {activeStore?.gstin && activeStore.gstin !== 'UNREGISTERED'
                    ? activeStore.gstin
                    : 'Not configured'}
                </span>
              </div>

              <div className="flex items-center justify-between text-xs sm:text-sm p-2.5 rounded-xl bg-[#070B14] border border-slate-800">
                <span className="text-slate-300 font-medium">Invoices Logged</span>
                <span className="text-white font-semibold text-xs tabular-nums">
                  {validInvoices.length} total ({billCount} today)
                </span>
              </div>
            </div>
          </div>
        </div>

      </div>

      <InvoiceModal
        invoice={selectedInvoiceForModal}
        isOpen={Boolean(selectedInvoiceForModal)}
        onClose={() => setSelectedInvoiceForModal(null)}
      />

    </div>
  );
};
