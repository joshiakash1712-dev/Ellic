import React, { useState, useMemo } from 'react';
import { AnimatePresence, motion } from 'motion/react';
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
  ArrowUpRight,
  ArrowDownRight,
  CheckCircle2,
  Boxes,
  BarChart3,
  Flame,
  ChevronRight,
  Wifi,
  Calendar,
  Users,
  CreditCard,
  Receipt,
  Truck,
  Eye
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '@/components/ui/card';
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig
} from '@/components/ui/chart';
import { Progress } from '@/components/ui/progress';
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

const HOURLY_SALES_CHART_CONFIG = {
  sales: {
    label: 'Billed Revenue',
    theme: {
      light: '#18181b',
      dark: '#fafafa'
    }
  }
} satisfies ChartConfig;

export const RetailerDashboard: React.FC<RetailerDashboardProps> = ({
  onNavigateToInventory,
  onNavigateToRestock,
  onNavigateToPOS,
  onNavigateToWholesale,
  onNavigateToReports,
  onNavigateToCRM,
  isLoading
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

  // Inventory Health Metrics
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

  const hourlySalesData = useMemo(
    () => metrics.hourlySalesBuckets.map(b => ({ time: b.slot, sales: b.revenue })),
    [metrics.hourlySalesBuckets]
  );
  const hasHourlySalesData = metrics.hasHourlySalesData;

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

  const healthyPct = products.length > 0 ? Math.round((healthyProducts.length / products.length) * 100) : 0;
  const lowPct = products.length > 0 ? Math.round((lowStockProducts.length / products.length) * 100) : 0;
  const outPct = products.length > 0 ? Math.round((outOfStockProducts.length / products.length) * 100) : 0;

  const userGreetingName = authUser?.displayName?.split(' ')[0] || activeStore?.ownerName?.split(' ')[0] || 'Store Owner';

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
    <div
      key="dashboard-ready"
      className="min-w-0 w-full flex flex-col gap-6 pb-8 text-foreground ellix-fade-in"
    >
      {/* Real-time Notification Toast */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -16, scale: 0.96 }}
            className="fixed top-20 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2.5 rounded-xl border border-border bg-primary px-5 py-3 text-sm font-medium text-primary-foreground shadow-xl"
          >
            <CheckCircle2 className="size-4 shrink-0" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 1. Header bar matching app-1 dashboard layout (pure monochrome) */}
      <header className="flex flex-col gap-4 border-b border-border pb-5 2xl:flex-row 2xl:items-center 2xl:justify-between">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <Calendar className="size-3.5 shrink-0" aria-hidden />
              <span>{todayDateString}</span>
            </span>
            {attentionStockProducts.length > 0 && (
              <button
                type="button"
                onClick={onNavigateToInventory}
                className="inline-flex items-center gap-1 rounded-md border border-border bg-secondary px-2 py-0.5 text-[11px] font-medium text-foreground transition-colors hover:bg-secondary/80 tabular-nums cursor-pointer"
              >
                <AlertTriangle className="size-3 shrink-0" aria-hidden />
                <span>{attentionStockProducts.length} Stock Alert{attentionStockProducts.length > 1 ? 's' : ''}</span>
              </button>
            )}
          </div>
          <h1 className="truncate text-xl sm:text-2xl font-semibold tracking-tight text-foreground">
            Welcome back, {userGreetingName}
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Daily sales, counter billing, credit khata, and stock status for your store.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Button
            id="btn-hero-new-bill"
            size="sm"
            onClick={onNavigateToPOS || onNavigateToInventory}
            className="h-9"
          >
            <Plus className="size-4" />
            <span>New POS Bill</span>
          </Button>
          <Button
            id="btn-hero-add-stock"
            variant="outline"
            size="sm"
            onClick={onNavigateToInventory}
            className="h-9"
          >
            <Boxes className="size-4" />
            <span>Add Stock</span>
          </Button>
          <Button
            id="btn-hero-wholesale-order"
            variant="outline"
            size="sm"
            onClick={onNavigateToWholesale || onNavigateToRestock}
            className="h-9"
          >
            <ShoppingCart className="size-4" />
            <span>Wholesale Orders</span>
          </Button>
          <Button
            id="btn-hero-view-reports"
            variant="outline"
            size="sm"
            onClick={onNavigateToReports || onNavigateToInventory}
            className="h-9"
          >
            <BarChart3 className="size-4" />
            <span>Reports &amp; GST</span>
          </Button>
        </div>
      </header>

      {/* 2. Top 4-column KPI stat row (exact app-1 Card pattern) */}
      <section aria-label="Today's Business Performance" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4 tabular-nums">
        <Card className="transition-colors hover:border-foreground/30">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 p-5 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Today&apos;s Gross Sales
            </CardTitle>
            <DollarSign aria-hidden className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent className="p-5 pt-0 space-y-1">
            <p className="text-2xl font-semibold text-foreground">
              ₹{todaySales.toLocaleString('en-IN')}
            </p>
            <p className="flex items-center gap-1 text-xs text-muted-foreground">
              {salesDeltaPct === null ? (
                <span>{todaySales > 0 ? 'First billing day logged' : 'No sales recorded today yet'}</span>
              ) : (
                <>
                  {salesDeltaPct >= 0 ? (
                    <ArrowUpRight className="size-3.5 text-foreground" aria-hidden />
                  ) : (
                    <ArrowDownRight className="size-3.5 text-muted-foreground" aria-hidden />
                  )}
                  <span className={salesDeltaPct >= 0 ? 'font-medium text-foreground' : 'text-muted-foreground'}>
                    {salesDeltaPct >= 0 ? `+${salesDeltaPct}%` : `${salesDeltaPct}%`} vs yesterday
                  </span>
                </>
              )}
            </p>
            <p className="text-[11px] text-muted-foreground">
              {totalItemsSold} items sold across {billCount} bill{billCount === 1 ? '' : 's'}
            </p>
          </CardContent>
        </Card>

        <Card className="transition-colors hover:border-foreground/30">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 p-5 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Orders / Bills
            </CardTitle>
            <Receipt aria-hidden className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent className="p-5 pt-0 space-y-1">
            <p className="text-2xl font-semibold text-foreground">{billCount}</p>
            <p className="text-xs font-medium text-foreground">
              Avg. Basket: ₹{avgBillValue.toLocaleString('en-IN')}
            </p>
            <p className="text-[11px] text-muted-foreground">
              Completed counter POS transactions today
            </p>
          </CardContent>
        </Card>

        <Card
          onClick={onNavigateToCRM || onNavigateToReports || onNavigateToInventory}
          className="cursor-pointer transition-colors hover:border-foreground/30"
        >
          <CardHeader className="flex flex-row items-center justify-between space-y-0 p-5 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Pending Payments (Khata)
            </CardTitle>
            <CreditCard aria-hidden className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent className="p-5 pt-0 space-y-1">
            <p className="text-2xl font-semibold text-foreground">
              ₹{khataReceivables.toLocaleString('en-IN')}
            </p>
            <p className="text-xs text-muted-foreground">
              {khataAccountsCount} active credit account{khataAccountsCount === 1 ? '' : 's'}
            </p>
            <p className="text-[11px] text-muted-foreground">
              Receivables awaiting collection
            </p>
          </CardContent>
        </Card>

        <Card
          onClick={onNavigateToInventory}
          className="cursor-pointer transition-colors hover:border-foreground/30"
        >
          <CardHeader className="flex flex-row items-center justify-between space-y-0 p-5 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Inventory Valuation
            </CardTitle>
            <Boxes aria-hidden className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent className="p-5 pt-0 space-y-1">
            <p className="text-2xl font-semibold text-foreground">
              ₹{Math.round(totalInventoryValue).toLocaleString('en-IN')}
            </p>
            <p className="text-xs text-muted-foreground">
              {products.length} catalog SKUs · Cost ₹{Math.round(totalInventoryCostValue).toLocaleString('en-IN')}
            </p>
            <p className="text-[11px] text-muted-foreground">
              {products.length === 0
                ? 'No products added to catalog yet'
                : `${healthyProducts.length} healthy · ${attentionStockProducts.length} need restock`}
            </p>
          </CardContent>
        </Card>
      </section>

      {/* 3. Centerpiece Hourly Sales Chart Card + Financial Drivers */}
      <div className="grid gap-6 xl:grid-cols-12 min-w-0 items-stretch">
        <Card className="xl:col-span-8 flex flex-col justify-between min-w-0">
          <CardHeader className="flex flex-row items-start justify-between space-y-0 gap-3">
            <div className="space-y-1">
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="size-4 text-foreground" aria-hidden />
                <span>Intraday Hourly Sales Analytics</span>
              </CardTitle>
              <CardDescription>
                Real-time hourly revenue distribution across counter hours
              </CardDescription>
            </div>
            <Badge variant="outline" className="shrink-0">Today</Badge>
          </CardHeader>

          <CardContent className="space-y-4">
            {!hasHourlySalesData ? (
              <div className="flex h-60 flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-border bg-secondary/30 p-6 text-center">
                <div className="flex size-10 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground">
                  <BarChart3 className="size-5" aria-hidden />
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-medium text-foreground">No hourly sales recorded yet</p>
                  <p className="max-w-xs text-xs text-muted-foreground">
                    Complete your first POS bill to populate hourly revenue bars.
                  </p>
                </div>
                {onNavigateToPOS && (
                  <Button size="sm" onClick={onNavigateToPOS}>
                    Open POS Billing
                  </Button>
                )}
              </div>
            ) : (
              <ScrollChartReveal className="h-64 w-full min-w-0" triggerKey={validInvoices.length}>
                <ChartContainer config={HOURLY_SALES_CHART_CONFIG} className="h-64 w-full aspect-auto">
                  <BarChart data={hourlySalesData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                    <CartesianGrid vertical={false} strokeDasharray="3 3" />
                    <XAxis dataKey="time" tickLine={false} axisLine={false} tickMargin={8} />
                    <YAxis
                      tickLine={false}
                      axisLine={false}
                      width={46}
                      tickFormatter={(v) => `₹${v >= 1000 ? `${Math.round(v / 1000)}k` : v}`}
                    />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <ChartLegend content={<ChartLegendContent />} />
                    <Bar
                      dataKey="sales"
                      fill="var(--color-sales)"
                      radius={[4, 4, 0, 0]}
                      isAnimationActive={false}
                    />
                  </BarChart>
                </ChartContainer>
              </ScrollChartReveal>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 border-t border-border pt-4 tabular-nums">
              {[
                { label: 'Cash Tender', value: paymentMix.cash },
                { label: 'UPI Payments', value: paymentMix.upi },
                { label: 'Card Payments', value: paymentMix.card },
                { label: 'Credit (Khata)', value: paymentMix.credit }
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-lg border border-border bg-secondary/40 px-3 py-2 text-center"
                >
                  <div className="text-[11px] font-medium text-muted-foreground">{item.label}</div>
                  <div className="mt-0.5 text-sm font-semibold text-foreground">
                    ₹{Math.round(item.value).toLocaleString('en-IN')}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="xl:col-span-4 flex flex-col justify-between min-w-0 tabular-nums">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="size-4 text-foreground" aria-hidden />
              <span>Financial Drivers</span>
            </CardTitle>
            <CardDescription>Margin &amp; operational load</CardDescription>
          </CardHeader>

          <CardContent className="flex flex-1 flex-col justify-between gap-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 xl:grid-cols-1 gap-2.5">
              <div className="flex items-center justify-between gap-3 rounded-lg border border-border bg-secondary/35 p-3">
                <div className="min-w-0">
                  <div className="text-xs font-medium text-muted-foreground">Today&apos;s Gross Profit</div>
                  <div className="mt-0.5 text-lg font-semibold text-foreground">
                    ₹{estimatedProfit.toLocaleString('en-IN')}
                  </div>
                  <div className="text-[11px] text-muted-foreground">
                    {billCount > 0 ? `${todayMarginPct.toFixed(1)}% COGS-verified margin` : 'No completed bills today'}
                  </div>
                </div>
                <TrendingUp className="size-4 shrink-0 text-muted-foreground" aria-hidden />
              </div>

              <div className="flex items-center justify-between gap-3 rounded-lg border border-border bg-secondary/35 p-3">
                <div className="min-w-0">
                  <div className="text-xs font-medium text-muted-foreground">Store Crew on Duty</div>
                  <div className="mt-0.5 text-lg font-semibold text-foreground">
                    {activeCrewCount} Staff Member{activeCrewCount === 1 ? '' : 's'}
                  </div>
                  <div className="text-[11px] text-muted-foreground">
                    {activeCrewCount > 0 ? 'Active store staff assigned' : 'No store staff added yet'}
                  </div>
                </div>
                <Users className="size-4 shrink-0 text-muted-foreground" aria-hidden />
              </div>

              <div className="flex items-center justify-between gap-3 rounded-lg border border-border bg-secondary/35 p-3">
                <div className="min-w-0">
                  <div className="text-xs font-medium text-muted-foreground">Wholesale Orders</div>
                  <div className="mt-0.5 text-lg font-semibold text-foreground">
                    ₹{Math.round(pipelineValue).toLocaleString('en-IN')}
                  </div>
                  <div className="text-[11px] text-muted-foreground">
                    {pendingOrdersCount} active restock quote{pendingOrdersCount === 1 ? '' : 's'}
                  </div>
                </div>
                <Truck className="size-4 shrink-0 text-muted-foreground" aria-hidden />
              </div>
            </div>

            <Button
              variant="outline"
              onClick={onNavigateToReports || onNavigateToInventory}
              className="w-full justify-between"
            >
              <span className="inline-flex items-center gap-2">
                <BarChart3 className="size-4" />
                <span>Open Financial Reports</span>
              </span>
              <ChevronRight className="size-4" />
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* 4. Low-Stock Alerts & Replenishment */}
      <Card className="min-w-0">
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <CardTitle className="flex items-center gap-2">
                {attentionStockProducts.length > 0 ? (
                  <AlertTriangle className="size-4 text-foreground" aria-hidden />
                ) : (
                  <Package className="size-4 text-foreground" aria-hidden />
                )}
                <span>Inventory Alerts &amp; Replenishment</span>
              </CardTitle>
              {products.length > 0 && (
                <Badge variant={attentionStockProducts.length > 0 ? 'default' : 'secondary'}>
                  {attentionStockProducts.length > 0
                    ? `${attentionStockProducts.length} item${attentionStockProducts.length === 1 ? '' : 's'} below safety min`
                    : 'All items above safety min'}
                </Badge>
              )}
            </div>
            <CardDescription>
              {products.length === 0
                ? 'Add catalog items to monitor stock levels and trigger wholesale restock orders.'
                : 'Products needing distributor restock to avoid counter stockouts.'}
            </CardDescription>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {attentionStockProducts.length > 0 && (
              <Button id="btn-restock-all" size="sm" onClick={handleRestockAll}>
                <ShoppingCart className="size-3.5" />
                <span>Restock All ({attentionStockProducts.length})</span>
              </Button>
            )}
            <Button variant="outline" size="sm" onClick={onNavigateToInventory}>
              {products.length === 0 ? 'Add Products' : 'All Inventory'}
            </Button>
          </div>
        </CardHeader>

        <CardContent>
          {products.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2.5 rounded-lg border border-dashed border-border bg-secondary/30 py-8 px-4 text-center">
              <Package className="size-8 text-muted-foreground" aria-hidden />
              <div className="text-sm font-semibold text-foreground">No products in catalog yet</div>
              <p className="max-w-md text-xs text-muted-foreground">
                Add products with unit price, GST slab, and safety stock minimum to track inventory health.
              </p>
              <Button size="sm" onClick={onNavigateToInventory} className="mt-1">
                Add First Product
              </Button>
            </div>
          ) : attentionStockProducts.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border bg-secondary/30 py-8 px-4 text-center">
              <CheckCircle2 className="size-8 text-foreground" aria-hidden />
              <div className="text-sm font-semibold text-foreground">All catalog items are stocked</div>
              <p className="max-w-md text-xs text-muted-foreground">
                All {products.length} SKU{products.length === 1 ? '' : 's'} are currently above minimum replenishment thresholds.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,260px),1fr))] gap-3">
              {attentionStockProducts.map(p => {
                const deficit = Math.max(1, p.minThreshold - p.stock);
                return (
                  <div
                    key={p.id}
                    className="p-3.5 rounded-lg border border-border bg-secondary/30 hover:bg-secondary/50 transition-colors flex flex-wrap items-center justify-between gap-3 group min-w-0 overflow-hidden"
                  >
                    <div className="flex items-start sm:items-center gap-3 min-w-0 flex-1">
                      {p.image && !brokenImageIds[p.id] ? (
                        <img
                          src={p.image}
                          alt={p.name}
                          referrerPolicy="no-referrer"
                          onError={() => setBrokenImageIds(prev => ({ ...prev, [p.id]: true }))}
                          className="size-11 rounded-lg object-cover border border-border shrink-0 bg-muted"
                        />
                      ) : (
                        <div className="size-11 rounded-lg bg-muted border border-border flex items-center justify-center text-muted-foreground shrink-0">
                          <Package className="size-5" aria-hidden />
                        </div>
                      )}

                      <div className="min-w-0 flex-1">
                        <div className="text-xs sm:text-sm font-medium text-foreground break-words line-clamp-2 sm:truncate">
                          {p.name}
                        </div>
                        <div className="text-[11px] text-muted-foreground mt-0.5 break-words">
                          {p.category} · {p.brand}
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                          <StockStatusBadge stock={p.stock} unit={p.unit} showQuantity={true} size="sm" />
                          <span className="text-[11px] text-muted-foreground font-mono tabular-nums">
                            Min: {p.minThreshold} {p.unit}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0 max-w-full ml-auto tabular-nums space-y-1">
                      <div>
                        <div className="text-xs font-semibold text-foreground">
                          -{deficit} {p.unit}
                        </div>
                        <div className="text-[10px] text-muted-foreground">deficit</div>
                      </div>
                      <Button
                        id={`btn-restock-${p.id}`}
                        size="sm"
                        className="h-8 px-3 text-xs"
                        onClick={() => handleRestockSingle(p.id, p.name, deficit)}
                      >
                        Restock
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* 5. Recent Store Invoices & Transactions */}
      <Card className="min-w-0">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 gap-3">
          <div className="space-y-1">
            <CardTitle className="flex items-center gap-2">
              <FileText className="size-4 text-foreground" aria-hidden />
              <span>Recent Store Invoices &amp; Transactions</span>
            </CardTitle>
            <CardDescription>
              Completed counter sales and customer billing activity
            </CardDescription>
          </div>
          <button
            type="button"
            onClick={onNavigateToReports || onNavigateToInventory}
            className="inline-flex items-center gap-1 text-xs font-medium text-foreground hover:underline shrink-0 cursor-pointer"
          >
            <span>View All Invoices</span>
            <ChevronRight className="size-3.5" aria-hidden />
          </button>
        </CardHeader>

        <CardContent>
          {/* Mobile Recent Invoices Cards */}
          <div className="grid grid-cols-1 gap-2.5 md:hidden tabular-nums">
            {validInvoices.slice(0, 5).map(inv => {
              const timePart = inv.date?.includes(' ') ? inv.date.split(' ')[1] : inv.date || '';
              const itemsCount = inv.items?.reduce((s, it) => s + (it.quantity || 1), 0) || 1;
              return (
                <div
                  key={inv.id}
                  onClick={() => setSelectedInvoiceForModal(inv)}
                  className="cursor-pointer space-y-2 rounded-lg border border-border bg-secondary/30 p-3 hover:bg-secondary/50 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-foreground">{inv.invoiceNumber}</span>
                    <span className="text-sm font-semibold text-foreground">
                      ₹{getInvoiceGrandTotal(inv).toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                    <span className="truncate font-medium text-foreground">{inv.customerName || 'Walk-in Customer'}</span>
                    <span>{itemsCount} {itemsCount === 1 ? 'item' : 'items'} · {timePart}</span>
                  </div>
                  <div className="flex items-center justify-between border-t border-border pt-2">
                    <Badge variant="outline" className="text-[10px] uppercase">
                      {inv.paymentMethod || 'Cash'}
                    </Badge>
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-foreground">
                      <Eye className="size-3.5" aria-hidden />
                      <span>View / Print Bill</span>
                    </span>
                  </div>
                </div>
              );
            })}
            {validInvoices.length === 0 && (
              <div className="space-y-2 rounded-lg border border-dashed border-border bg-secondary/30 p-6 text-center">
                <FileText className="mx-auto size-7 text-muted-foreground" aria-hidden />
                <div className="text-sm font-medium text-foreground">No transactions logged yet today</div>
                <p className="text-xs text-muted-foreground">
                  New sales created at the counter POS will immediately appear here.
                </p>
                {onNavigateToPOS && (
                  <Button size="sm" onClick={onNavigateToPOS} className="mt-1">
                    Launch POS Terminal
                  </Button>
                )}
              </div>
            )}
          </div>

          {/* Desktop Invoices Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm tabular-nums">
              <thead>
                <tr className="border-b border-border text-[11px] font-medium uppercase text-muted-foreground">
                  <th className="py-2.5 px-3">Invoice #</th>
                  <th className="py-2.5 px-3">Time</th>
                  <th className="py-2.5 px-3">Customer</th>
                  <th className="py-2.5 px-3">Payment Method</th>
                  <th className="py-2.5 px-3">Items</th>
                  <th className="py-2.5 px-3 text-right">Amount</th>
                  <th className="py-2.5 px-3 text-right">Bill Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {validInvoices.slice(0, 5).map(inv => {
                  const timePart = inv.date?.includes(' ') ? inv.date.split(' ')[1] : '14:30';
                  const itemsCount = inv.items?.reduce((s, it) => s + (it.quantity || 1), 0) || 1;
                  return (
                    <tr
                      key={inv.id}
                      onClick={() => setSelectedInvoiceForModal(inv)}
                      className="cursor-pointer transition-colors hover:bg-secondary/40"
                    >
                      <td className="py-3 px-3 font-mono font-medium text-foreground">{inv.invoiceNumber}</td>
                      <td className="py-3 px-3 text-xs text-muted-foreground">{timePart}</td>
                      <td className="py-3 px-3 font-medium text-foreground">
                        {inv.customerName || 'Walk-in Customer'}
                      </td>
                      <td className="py-3 px-3">
                        <Badge variant="outline" className="text-[10px] uppercase">
                          {inv.paymentMethod || 'Cash'}
                        </Badge>
                      </td>
                      <td className="py-3 px-3 text-xs text-muted-foreground">
                        {itemsCount} {itemsCount === 1 ? 'item' : 'items'}
                      </td>
                      <td className="py-3 px-3 text-right font-semibold text-foreground">
                        ₹{getInvoiceGrandTotal(inv).toLocaleString('en-IN')}
                      </td>
                      <td className="py-3 px-3 text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-7 px-2.5 text-xs"
                          onClick={e => {
                            e.stopPropagation();
                            setSelectedInvoiceForModal(inv);
                          }}
                        >
                          <Eye className="size-3.5" />
                          <span>View Bill</span>
                        </Button>
                      </td>
                    </tr>
                  );
                })}
                {validInvoices.length === 0 && (
                  <tr>
                    <td colSpan={7} className="py-10 text-center">
                      <div className="flex flex-col items-center justify-center gap-2">
                        <FileText className="size-7 text-muted-foreground" aria-hidden />
                        <div className="text-sm font-medium text-foreground">No transactions logged yet today</div>
                        <p className="max-w-sm text-xs text-muted-foreground">
                          New sales created at the counter POS will immediately appear in this live ledger.
                        </p>
                        {onNavigateToPOS && (
                          <Button size="sm" onClick={onNavigateToPOS} className="mt-1">
                            Launch POS Terminal
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* 6. Lower grid matching app-1 (Top Selling Items, Inventory Health Progress, Store Ops Status) */}
      <div className="grid gap-6 lg:grid-cols-3 min-w-0 items-stretch">
        {/* Card 1: Top Selling Items */}
        <Card className="flex flex-col justify-between tabular-nums">
          <CardHeader className="flex flex-row items-start justify-between space-y-0 gap-2 pb-3">
            <div className="space-y-1">
              <CardTitle className="flex items-center gap-2 text-sm font-semibold">
                <Flame className="size-4 text-foreground" aria-hidden />
                <span>Top Selling Items</span>
              </CardTitle>
              <CardDescription className="text-xs">Highest revenue contributors today</CardDescription>
            </div>
            <button
              type="button"
              onClick={onNavigateToInventory}
              className="inline-flex items-center gap-0.5 text-xs font-medium text-foreground hover:underline cursor-pointer shrink-0"
            >
              <span>Catalog</span>
              <ChevronRight className="size-3.5" aria-hidden />
            </button>
          </CardHeader>
          <CardContent className="flex flex-1 flex-col gap-2.5">
            {topSellingItems.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border bg-secondary/30 p-6 text-center">
                <Flame className="size-6 text-muted-foreground" aria-hidden />
                <div className="text-xs font-medium text-foreground">No product sales recorded yet</div>
                <p className="text-[11px] text-muted-foreground">
                  Top-performing SKUs ranked by billed revenue will appear here after your first sale.
                </p>
                {onNavigateToPOS && (
                  <Button size="sm" onClick={onNavigateToPOS} className="mt-1">
                    Launch POS Terminal
                  </Button>
                )}
              </div>
            ) : (
              topSellingItems.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between gap-2 rounded-lg border border-border bg-secondary/35 px-3 py-2.5"
                >
                  <div className="min-w-0">
                    <div className="truncate text-xs font-medium text-foreground">{item.name}</div>
                    <div className="text-[11px] text-muted-foreground">
                      {item.quantity} units sold · {item.category}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-xs font-semibold text-foreground">
                      ₹{item.revenue.toLocaleString('en-IN')}
                    </div>
                    <div className="text-[10px] text-muted-foreground">Gross Sales</div>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        {/* Card 2: Inventory Health Progress (exact app-1 Progress style) */}
        <Card className="flex flex-col justify-between tabular-nums">
          <CardHeader className="flex flex-row items-start justify-between space-y-0 gap-2 pb-3">
            <div className="space-y-1">
              <CardTitle className="flex items-center gap-2 text-sm font-semibold">
                <Boxes className="size-4 text-foreground" aria-hidden />
                <span>Inventory Health Ratio</span>
              </CardTitle>
              <CardDescription className="text-xs">Stock distribution across safety levels</CardDescription>
            </div>
            <button
              type="button"
              onClick={onNavigateToInventory}
              className="inline-flex items-center gap-0.5 text-xs font-medium text-foreground hover:underline cursor-pointer shrink-0"
            >
              <span>Inventory</span>
              <ChevronRight className="size-3.5" aria-hidden />
            </button>
          </CardHeader>
          <CardContent className="flex flex-1 flex-col justify-between gap-4">
            <div className="space-y-4">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-foreground">Healthy Stock</span>
                  <span className="text-muted-foreground">{healthyProducts.length} SKUs ({healthyPct}%)</span>
                </div>
                <Progress value={healthyPct} aria-label="Healthy stock percentage" />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-foreground">Low Stock</span>
                  <span className="text-muted-foreground">{lowStockProducts.length} SKUs ({lowPct}%)</span>
                </div>
                <Progress value={lowPct} aria-label="Low stock percentage" />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-foreground">Out of Stock</span>
                  <span className="text-muted-foreground">{outOfStockProducts.length} SKUs ({outPct}%)</span>
                </div>
                <Progress value={outPct} aria-label="Out of stock percentage" />
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-border pt-3 text-xs">
              <span className="text-muted-foreground">Total Catalog SKUs</span>
              <Badge variant="secondary">{products.length} SKUs</Badge>
            </div>
          </CardContent>
        </Card>

        {/* Card 3: Store Operations Status */}
        <Card className="flex flex-col justify-between">
          <CardHeader className="flex flex-row items-start justify-between space-y-0 gap-2 pb-3">
            <div className="space-y-1">
              <CardTitle className="flex items-center gap-2 text-sm font-semibold">
                <Wifi className="size-4 text-foreground" aria-hidden />
                <span>Store Operations Status</span>
              </CardTitle>
              <CardDescription className="text-xs">Live connection &amp; store configuration</CardDescription>
            </div>
            <Badge variant={isOnline ? 'default' : 'outline'}>
              {isOnline ? 'Online' : 'Offline'}
            </Badge>
          </CardHeader>
          <CardContent className="space-y-2.5 text-xs">
            <div className="flex items-center justify-between gap-2 rounded-lg border border-border bg-secondary/35 px-3 py-2">
              <span className="text-muted-foreground shrink-0">Business Category</span>
              <span
                className="truncate text-right font-medium text-foreground"
                title={resolveBusinessCategorySummary(activeStore).breadcrumb || resolveBusinessCategorySummary(activeStore).displayName}
              >
                {resolveBusinessCategorySummary(activeStore).displayName || activeStore?.businessType || 'General Retail'}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 rounded-lg border border-border bg-secondary/35 px-3 py-2">
              <span className="text-muted-foreground">Catalog Status</span>
              <span className="font-medium text-foreground tabular-nums">
                {products.length > 0 ? `${products.length} SKUs configured` : 'No SKUs added'}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 rounded-lg border border-border bg-secondary/35 px-3 py-2">
              <span className="text-muted-foreground">Wholesale Restock</span>
              <span className="font-medium text-foreground tabular-nums">
                {activeRestocks.length} Active PO{activeRestocks.length === 1 ? '' : 's'}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 rounded-lg border border-border bg-secondary/35 px-3 py-2">
              <span className="text-muted-foreground">Store GSTIN</span>
              <span className="font-mono font-medium text-foreground">
                {activeStore?.gstin && activeStore.gstin !== 'UNREGISTERED'
                  ? activeStore.gstin
                  : 'Not configured'}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 rounded-lg border border-border bg-secondary/35 px-3 py-2">
              <span className="text-muted-foreground">Invoices Logged</span>
              <span className="font-medium text-foreground tabular-nums">
                {validInvoices.length} total ({billCount} today)
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      <InvoiceModal
        invoice={selectedInvoiceForModal}
        isOpen={Boolean(selectedInvoiceForModal)}
        onClose={() => setSelectedInvoiceForModal(null)}
      />
    </div>
  );
};
