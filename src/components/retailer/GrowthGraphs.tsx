import React, { useState, useMemo } from 'react';
import { useStore } from '../../context/StoreContext';
import { ScrollChartReveal } from '../common/ScrollChartReveal';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  ComposedChart
} from 'recharts';
import {
  TrendingUp,
  DollarSign,
  Users,
  ShoppingCart,
  Layers,
  ArrowUpRight,
  ArrowDownRight,
  Building2,
  CheckCircle2,
  Percent,
  Target,
  FileSpreadsheet
} from 'lucide-react';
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
import { computeGrowthAnalytics } from '../../utils/analyticsMetrics';

interface GrowthGraphsProps {
  storeFilterId?: string;
  className?: string;
}

export type GrowthPeriod = '7d' | '30d' | '6m' | '1y' | 'yoy';
export type GrowthMetricMode =
  | 'revenue_profit'
  | 'customer_retention'
  | 'aov_basket'
  | 'category_velocity'
  | 'outlet_comparison';

const STORE_SERIES_COLORS = ['#18181b', '#52525b', '#71717a', '#a1a1aa', '#d4d4d8'];

const GROWTH_CHART_CONFIG = {
  revenue: {
    label: 'Gross Revenue',
    theme: { light: '#18181b', dark: '#fafafa' }
  },
  profit: {
    label: 'Gross Profit',
    theme: { light: '#71717a', dark: '#a1a1aa' }
  },
  bills: {
    label: 'Completed Bills',
    theme: { light: '#18181b', dark: '#fafafa' }
  },
  customers: {
    label: 'Cumulative Customers',
    theme: { light: '#71717a', dark: '#a1a1aa' }
  },
  avgBillValue: {
    label: 'Avg Bill Value (₹)',
    theme: { light: '#18181b', dark: '#fafafa' }
  },
  itemsPerBill: {
    label: 'Items / Bill',
    theme: { light: '#71717a', dark: '#a1a1aa' }
  }
} satisfies ChartConfig;

export const GrowthGraphs: React.FC<GrowthGraphsProps> = ({
  storeFilterId,
  className = ''
}) => {
  const { invoices, products, customers, stores, activeStore, addAuditLog, addNotification } = useStore();

  const [period, setPeriod] = useState<GrowthPeriod>('6m');
  const [activeMetric, setActiveMetric] = useState<GrowthMetricMode>('revenue_profit');
  const [projectionRate, setProjectionRate] = useState<number>(25);
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  const effectiveStoreId =
    storeFilterId === 'all' ? undefined : (storeFilterId || activeStore?.id);

  const analytics = useMemo(
    () =>
      computeGrowthAnalytics({
        invoices,
        products,
        customers,
        stores,
        activeStoreId: effectiveStoreId,
        period
      }),
    [invoices, products, customers, stores, effectiveStoreId, period]
  );

  const periodBucketCount = Math.max(1, analytics.series.length);
  const avgBucketRevenue = analytics.totalRevenue / periodBucketCount;
  const activeRunRate = Math.round(
    analytics.series[analytics.series.length - 1]?.revenue || avgBucketRevenue
  );

  const forecastMetrics = useMemo(() => {
    const base = analytics.hasSalesData ? Math.max(activeRunRate, avgBucketRevenue) : 0;
    const projectedNextQ = Math.round(base * 3 * (1 + projectionRate / 100));
    const projectedAnnualRunRate = Math.round(base * 12 * (1 + projectionRate / 100));
    const marginRatio = analytics.grossMarginPct > 0 ? analytics.grossMarginPct / 100 : 0.25;
    const projectedGrossProfit = Math.round(projectedNextQ * marginRatio);

    return {
      currentRunRate: Math.round(base),
      projectedNextQ,
      projectedAnnualRunRate,
      projectedGrossProfit,
      marginRatioPct: Math.round(marginRatio * 100)
    };
  }, [analytics.hasSalesData, analytics.grossMarginPct, activeRunRate, avgBucketRevenue, projectionRate]);

  const handleExportGrowthCSV = () => {
    const headers = 'Period,Revenue (INR),Gross Profit (INR),Bills,Avg Bill Value (INR),Active Customers\n';
    const rows = analytics.series
      .map(
        r =>
          `"${r.label}",${r.revenue},${r.profit},${r.bills},${r.avgBillValue},${r.customers}`
      )
      .join('\n');

    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Growth_Analytics_${period.toUpperCase()}_${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);

    addAuditLog('Growth Analytics Exported', `Exported ${period.toUpperCase()} growth trajectory data to CSV`);
    addNotification({
      title: 'Growth Report Downloaded',
      message: `Exported verified growth analytics ledger for ${activeStore?.name || 'Store'}.`,
      category: 'system',
      linkModule: 'retailer'
    });

    setExportNotice('Growth trajectory CSV exported successfully');
    setTimeout(() => setExportNotice(null), 3500);
  };

  return (
    <div className={`flex flex-col gap-6 text-foreground ${className}`}>
      {/* 1. Header & Growth Timeline Navigation */}
      <Card>
        <CardContent className="flex flex-col gap-4 p-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <TrendingUp className="size-4 text-foreground" aria-hidden />
              <h2 className="text-base font-semibold tracking-tight text-foreground">
                Growth &amp; Sales Trends
              </h2>
              {analytics.revenueGrowthPct !== null ? (
                <Badge variant="secondary" className="tabular-nums">
                  {analytics.revenueGrowthPct >= 0 ? `+${analytics.revenueGrowthPct}%` : `${analytics.revenueGrowthPct}%`} Period Trend
                </Badge>
              ) : (
                <Badge variant="outline">Live Ledger Calculation</Badge>
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              Real-time revenue expansion, COGS-verified profitability, customer retention, and multi-store comparison.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 rounded-lg border border-border bg-secondary/50 p-1 overflow-x-auto">
              {[
                { id: '7d', label: '7 Days' },
                { id: '30d', label: '30 Days' },
                { id: '6m', label: '6 Months' },
                { id: '1y', label: '1 Year' },
                { id: 'yoy', label: 'YoY Comp' }
              ].map(p => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPeriod(p.id as GrowthPeriod)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md whitespace-nowrap transition-colors cursor-pointer ${
                    period === p.id
                      ? 'bg-primary text-primary-foreground shadow-sm'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={handleExportGrowthCSV}
              title="Download formatted Growth trajectory spreadsheet"
            >
              <FileSpreadsheet className="size-3.5" />
              <span className="hidden sm:inline">Export CSV</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      {exportNotice && (
        <div className="flex items-center gap-2 rounded-lg border border-border bg-secondary px-3.5 py-2.5 text-xs font-medium text-foreground">
          <CheckCircle2 className="size-4 shrink-0" />
          <span>{exportNotice}</span>
        </div>
      )}

      {/* 2. Top 4-column KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 tabular-nums">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 p-5 pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">Period Billed Revenue</CardTitle>
            <DollarSign className="size-4 text-muted-foreground" aria-hidden />
          </CardHeader>
          <CardContent className="p-5 pt-0 space-y-1.5">
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-semibold text-foreground">
                ₹{Math.round(analytics.totalRevenue).toLocaleString('en-IN')}
              </span>
              {analytics.revenueGrowthPct !== null && (
                <span className="inline-flex items-center gap-0.5 text-xs font-medium text-muted-foreground">
                  {analytics.revenueGrowthPct >= 0 ? (
                    <ArrowUpRight className="size-3.5" />
                  ) : (
                    <ArrowDownRight className="size-3.5" />
                  )}
                  {analytics.revenueGrowthPct >= 0 ? `+${analytics.revenueGrowthPct}%` : `${analytics.revenueGrowthPct}%`}
                </span>
              )}
            </div>
            <p className="text-[11px] text-muted-foreground">
              Run-Rate: ₹{((forecastMetrics.currentRunRate * 12) / 100000).toFixed(2)} Lakhs / yr
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 p-5 pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">Active Customer Accounts</CardTitle>
            <Users className="size-4 text-muted-foreground" aria-hidden />
          </CardHeader>
          <CardContent className="p-5 pt-0 space-y-1.5">
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-semibold text-foreground">{analytics.activeCustomersCount}</span>
              <span className="text-xs text-muted-foreground">{analytics.repeatCustomersCount} repeat</span>
            </div>
            <p className="text-[11px] text-muted-foreground">
              Repeat Purchase Rate: {analytics.repeatCustomerRate}%
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 p-5 pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">Average Bill (AOV)</CardTitle>
            <ShoppingCart className="size-4 text-muted-foreground" aria-hidden />
          </CardHeader>
          <CardContent className="p-5 pt-0 space-y-1.5">
            <span className="block text-2xl font-semibold text-foreground">
              ₹{Math.round(analytics.avgOrderValue).toLocaleString('en-IN')}
            </span>
            <p className="text-[11px] text-muted-foreground">
              Items per Bill: {analytics.avgItemsPerBill.toFixed(1)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 p-5 pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">COGS-Verified Margin</CardTitle>
            <Percent className="size-4 text-muted-foreground" aria-hidden />
          </CardHeader>
          <CardContent className="p-5 pt-0 space-y-1.5">
            <span className="block text-2xl font-semibold text-foreground">
              {analytics.grossMarginPct.toFixed(1)}%
            </span>
            <p className="text-[11px] text-muted-foreground">
              Gross Profit: ₹{Math.round(analytics.totalProfit).toLocaleString('en-IN')}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* 3. Metric Dimension Switcher */}
      <div className="flex items-center gap-1 rounded-xl border border-border bg-card p-1.5 overflow-x-auto no-scrollbar">
        {[
          { id: 'revenue_profit', label: 'Sales & Gross Profit', icon: DollarSign },
          { id: 'customer_retention', label: 'Customers & Repeat Visits', icon: Users },
          { id: 'aov_basket', label: 'Average Bill & Basket Size', icon: ShoppingCart },
          { id: 'category_velocity', label: 'Category Sales Breakdown', icon: Layers },
          { id: 'outlet_comparison', label: 'Multi-Store Comparison', icon: Building2 }
        ].map(tab => {
          const Icon = tab.icon;
          const isActive = activeMetric === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveMetric(tab.id as GrowthMetricMode)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isActive
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground hover:bg-secondary/80'
              }`}
            >
              <Icon className="size-3.5 shrink-0" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* 4. Primary Chart Card */}
      <Card>
        <CardContent className="p-5 sm:p-6">
          {!analytics.hasSalesData && activeMetric !== 'outlet_comparison' ? (
            <div className="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border bg-secondary/30 py-14 text-center">
              <TrendingUp className="size-9 text-muted-foreground" aria-hidden />
              <h3 className="text-sm font-semibold text-foreground">No sales records in selected period</h3>
              <p className="max-w-md text-xs text-muted-foreground">
                Complete counter sales in POS Billing to populate real revenue trends, basket metrics, and category velocity curves.
              </p>
            </div>
          ) : (
            <>
              {activeMetric === 'revenue_profit' && (
                <div className="space-y-4">
                  <div>
                    <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
                      <DollarSign className="size-4" aria-hidden />
                      <span>Revenue &amp; Gross Profit Trend ({period.toUpperCase()})</span>
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      Aggregated directly from verified store invoices and item purchase prices.
                    </p>
                  </div>

                  <ScrollChartReveal className="h-72 w-full pt-2" triggerKey={`rev-${period}-${analytics.totalRevenue}`}>
                    <ChartContainer config={GROWTH_CHART_CONFIG} className="h-72 w-full aspect-auto">
                      <AreaChart data={analytics.series} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                        <defs>
                          <linearGradient id="growthRevenueGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="var(--color-revenue)" stopOpacity={0.22} />
                            <stop offset="100%" stopColor="var(--color-revenue)" stopOpacity={0.02} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} />
                        <YAxis
                          tickLine={false}
                          axisLine={false}
                          width={48}
                          tickFormatter={v => `₹${v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v}`}
                        />
                        <ChartTooltip content={<ChartTooltipContent />} />
                        <ChartLegend content={<ChartLegendContent />} />
                        <Area
                          type="monotone"
                          dataKey="profit"
                          stroke="var(--color-profit)"
                          strokeDasharray="4 4"
                          strokeWidth={2}
                          fill="none"
                          isAnimationActive={false}
                        />
                        <Area
                          type="monotone"
                          dataKey="revenue"
                          stroke="var(--color-revenue)"
                          strokeWidth={2}
                          fill="url(#growthRevenueGrad)"
                          isAnimationActive={false}
                        />
                      </AreaChart>
                    </ChartContainer>
                  </ScrollChartReveal>

                  <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2 border-t border-border pt-4 text-center tabular-nums">
                    {analytics.series.slice(-6).map((d, i) => (
                      <div key={i} className="rounded-lg border border-border bg-secondary/40 p-2">
                        <span className="block truncate text-[10px] font-medium text-muted-foreground">{d.label}</span>
                        <span className="mt-0.5 block text-xs font-semibold text-foreground">
                          ₹{Math.round(d.revenue).toLocaleString('en-IN')}
                        </span>
                        <span className="mt-0.5 block text-[10px] text-muted-foreground">
                          {d.bills} bill{d.bills === 1 ? '' : 's'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeMetric === 'customer_retention' && (
                <div className="space-y-4">
                  <div>
                    <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
                      <Users className="size-4" aria-hidden />
                      <span>Active Buyer Reach &amp; Transaction Volume</span>
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      Cumulative unique customers reached vs invoice count across the selected timeframe.
                    </p>
                  </div>

                  <ScrollChartReveal className="h-72 w-full pt-2" triggerKey={`cust-${period}-${analytics.activeCustomersCount}`}>
                    <ChartContainer config={GROWTH_CHART_CONFIG} className="h-72 w-full aspect-auto">
                      <ComposedChart data={analytics.series} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} />
                        <YAxis tickLine={false} axisLine={false} allowDecimals={false} />
                        <ChartTooltip content={<ChartTooltipContent />} />
                        <ChartLegend content={<ChartLegendContent />} />
                        <Bar dataKey="bills" fill="var(--color-bills)" radius={[4, 4, 0, 0]} isAnimationActive={false} />
                        <Line type="monotone" dataKey="customers" stroke="var(--color-customers)" strokeWidth={2} strokeDasharray="4 4" isAnimationActive={false} />
                      </ComposedChart>
                    </ChartContainer>
                  </ScrollChartReveal>
                </div>
              )}

              {activeMetric === 'aov_basket' && (
                <div className="space-y-4">
                  <div>
                    <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
                      <ShoppingCart className="size-4" aria-hidden />
                      <span>Average Order Value (AOV) &amp; Items Per Bill</span>
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      Real ticket size and average Units Per Transaction (UPT) from billed receipts.
                    </p>
                  </div>

                  <ScrollChartReveal className="h-72 w-full pt-2" triggerKey={`aov-${period}-${analytics.avgOrderValue}`}>
                    <ChartContainer config={GROWTH_CHART_CONFIG} className="h-72 w-full aspect-auto">
                      <ComposedChart data={analytics.series} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} />
                        <YAxis yAxisId="left" tickLine={false} axisLine={false} tickFormatter={v => `₹${v}`} />
                        <YAxis yAxisId="right" orientation="right" tickLine={false} axisLine={false} />
                        <ChartTooltip content={<ChartTooltipContent />} />
                        <ChartLegend content={<ChartLegendContent />} />
                        <Bar yAxisId="left" dataKey="avgBillValue" fill="var(--color-avgBillValue)" radius={[4, 4, 0, 0]} isAnimationActive={false} />
                        <Line yAxisId="right" type="monotone" dataKey="itemsPerBill" stroke="var(--color-itemsPerBill)" strokeWidth={2} strokeDasharray="4 4" isAnimationActive={false} />
                      </ComposedChart>
                    </ChartContainer>
                  </ScrollChartReveal>
                </div>
              )}

              {activeMetric === 'category_velocity' && (
                <div className="space-y-4">
                  <div>
                    <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
                      <Layers className="size-4" aria-hidden />
                      <span>Category Revenue &amp; Margin Matrix</span>
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      Billed sales share and verified gross margin across product categories.
                    </p>
                  </div>

                  {analytics.categoryVelocity.length === 0 ? (
                    <div className="py-10 text-center text-xs text-muted-foreground">No category sales recorded in this period.</div>
                  ) : (
                    <ScrollChartReveal className="h-72 w-full pt-2" triggerKey={`cat-${period}`} barDirection="vertical">
                      <ChartContainer config={GROWTH_CHART_CONFIG} className="h-72 w-full aspect-auto">
                        <BarChart data={analytics.categoryVelocity} layout="vertical" margin={{ top: 10, right: 20, left: 40, bottom: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                          <XAxis type="number" tickLine={false} axisLine={false} tickFormatter={v => `₹${v >= 1000 ? `${Math.round(v / 1000)}k` : v}`} />
                          <YAxis type="category" dataKey="category" tickLine={false} axisLine={false} width={130} />
                          <ChartTooltip content={<ChartTooltipContent />} />
                          <Bar dataKey="revenue" fill="var(--color-revenue)" radius={[0, 4, 4, 0]} isAnimationActive={false} />
                        </BarChart>
                      </ChartContainer>
                    </ScrollChartReveal>
                  )}
                </div>
              )}

              {activeMetric === 'outlet_comparison' && (
                <div className="space-y-4">
                  <div>
                    <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
                      <Building2 className="size-4" aria-hidden />
                      <span>Authorized Store Comparison ({period.toUpperCase()})</span>
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      Comparative revenue and billed invoice count across your authorized store outlets.
                    </p>
                  </div>

                  {analytics.storeComparison.length === 0 ? (
                    <div className="py-10 text-center text-xs text-muted-foreground">No stores available for comparison.</div>
                  ) : (
                    <div className="space-y-4">
                      <ScrollChartReveal className="h-64 w-full pt-2" triggerKey={`outlet-${period}`}>
                        <ChartContainer config={GROWTH_CHART_CONFIG} className="h-64 w-full aspect-auto">
                          <BarChart data={analytics.storeComparison} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} />
                            <XAxis dataKey="storeName" tickLine={false} axisLine={false} tickMargin={8} />
                            <YAxis tickLine={false} axisLine={false} tickFormatter={v => `₹${v >= 1000 ? `${Math.round(v / 1000)}k` : v}`} />
                            <ChartTooltip content={<ChartTooltipContent />} />
                            <Bar dataKey="revenue" fill="var(--color-revenue)" radius={[4, 4, 0, 0]} isAnimationActive={false} />
                          </BarChart>
                        </ChartContainer>
                      </ScrollChartReveal>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 tabular-nums">
                        {analytics.storeComparison.map((row, i) => (
                          <div
                            key={row.storeId}
                            className={`rounded-lg border p-3 ${
                              row.isCurrent
                                ? 'border-foreground/40 bg-secondary'
                                : 'border-border bg-secondary/35'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="truncate text-xs font-semibold text-foreground">{row.storeName}</span>
                              <span
                                className="size-2.5 rounded-full shrink-0 border border-border"
                                style={{ backgroundColor: STORE_SERIES_COLORS[i % STORE_SERIES_COLORS.length] }}
                              />
                            </div>
                            <div className="mt-1 text-base font-semibold text-foreground">
                              ₹{Math.round(row.revenue).toLocaleString('en-IN')}
                            </div>
                            <div className="mt-0.5 text-[11px] text-muted-foreground">
                              {row.bills} bills · {row.sharePct}% share
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      {/* 5. Predictive Growth Simulator */}
      <Card className="tabular-nums">
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-border pb-4">
          <div className="space-y-1">
            <CardTitle className="flex items-center gap-2 text-sm font-semibold">
              <Target className="size-4" aria-hidden />
              <span>Revenue Scenario Simulator</span>
              <Badge variant="outline">Run-Rate Projection</Badge>
            </CardTitle>
            <CardDescription className="text-xs">
              Models quarterly and annual targets directly from your current store run-rate (₹{forecastMetrics.currentRunRate.toLocaleString('en-IN')}).
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">Target Expansion:</span>
            <Badge variant="secondary" className="font-mono">+{projectionRate}%</Badge>
          </div>
        </CardHeader>

        <CardContent className="space-y-4 pt-4">
          <div className="space-y-2">
            <div className="flex justify-between text-xs font-medium text-muted-foreground">
              <span>Conservative (+10%)</span>
              <span>Balanced (+25%)</span>
              <span>Aggressive (+50%)</span>
            </div>
            <input
              type="range"
              min="5"
              max="60"
              step="5"
              value={projectionRate}
              onChange={e => setProjectionRate(Number(e.target.value))}
              className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-secondary accent-zinc-900 dark:accent-zinc-100"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-lg border border-border bg-secondary/35 p-3.5 space-y-1">
              <span className="block text-[11px] font-medium text-muted-foreground">Projected Next Quarter</span>
              <span className="block text-lg font-semibold text-foreground">
                ₹{forecastMetrics.projectedNextQ.toLocaleString('en-IN')}
              </span>
              <span className="block text-[10px] text-muted-foreground">
                +₹{(forecastMetrics.projectedNextQ - forecastMetrics.currentRunRate * 3).toLocaleString('en-IN')} incremental surge
              </span>
            </div>

            <div className="rounded-lg border border-border bg-secondary/35 p-3.5 space-y-1">
              <span className="block text-[11px] font-medium text-muted-foreground">Projected Annual Run-Rate (ARR)</span>
              <span className="block text-lg font-semibold text-foreground">
                ₹{(forecastMetrics.projectedAnnualRunRate / 100000).toFixed(2)} Lakhs
              </span>
              <span className="block text-[10px] text-muted-foreground">
                Calculated at +{projectionRate}% compound growth
              </span>
            </div>

            <div className="rounded-lg border border-border bg-secondary/35 p-3.5 space-y-1">
              <span className="block text-[11px] font-medium text-muted-foreground">Simulated Gross Margin Pool</span>
              <span className="block text-lg font-semibold text-foreground">
                ₹{forecastMetrics.projectedGrossProfit.toLocaleString('en-IN')}
              </span>
              <span className="block text-[10px] text-muted-foreground">
                {forecastMetrics.marginRatioPct}% store margin baseline
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
