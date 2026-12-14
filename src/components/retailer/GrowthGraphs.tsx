import React, { useState, useMemo } from 'react';
import { useStore } from '../../context/StoreContext';
import { ScrollChartReveal } from '../common/ScrollChartReveal';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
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
  Sparkles,
  Building2,
  CheckCircle2,
  Percent,
  Target,
  FileSpreadsheet
} from 'lucide-react';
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

const STORE_SERIES_COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#8b5cf6', '#ec4899'];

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

  // Average monthly/period run-rate from actual non-empty data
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
    <div className={`space-y-6 ${className}`}>
      {/* 1. Header & Growth Timeline Navigation */}
      <div className="p-5 sm:p-6 rounded-3xl bg-gradient-to-r from-slate-900 via-slate-900 to-emerald-950/40 border border-slate-800 shadow-2xl flex flex-col lg:flex-row items-start lg:items-center justify-between gap-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 shadow-inner">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-lg font-black text-white tracking-tight">Growth &amp; Sales Trends</h2>
                {analytics.revenueGrowthPct !== null ? (
                  <span
                    className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full border flex items-center gap-1 tabular-nums ${
                      analytics.revenueGrowthPct >= 0
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                        : 'bg-rose-500/20 text-rose-300 border-rose-500/30'
                    }`}
                  >
                    <Sparkles className="w-3 h-3" />
                    <span>
                      {analytics.revenueGrowthPct >= 0 ? `+${analytics.revenueGrowthPct}%` : `${analytics.revenueGrowthPct}%`} Period Trend
                    </span>
                  </span>
                ) : (
                  <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                    Live Ledger Calculation
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400">
                Real-time revenue expansion, COGS-verified profitability, customer retention, and multi-store comparison.
              </p>
            </div>
          </div>
        </div>

        {/* Period Selector & Action Controls */}
        <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto">
          <div className="flex items-center gap-1 bg-slate-800/90 p-1 rounded-xl border border-slate-700/80">
            {[
              { id: '7d', label: '7 Days' },
              { id: '30d', label: '30 Days' },
              { id: '6m', label: '6 Months' },
              { id: '1y', label: '1 Year' },
              { id: 'yoy', label: 'YoY Comp' }
            ].map(p => (
              <button
                key={p.id}
                onClick={() => setPeriod(p.id as GrowthPeriod)}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all whitespace-nowrap ${
                  period === p.id
                    ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30'
                    : 'text-slate-400 hover:text-white hover:bg-slate-700/50'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          <button
            onClick={handleExportGrowthCSV}
            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-slate-700 flex items-center gap-1.5 transition-colors shadow-sm whitespace-nowrap shrink-0"
            title="Download formatted Growth trajectory spreadsheet"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
            <span className="hidden sm:inline">Export CSV</span>
          </button>
        </div>
      </div>

      {exportNotice && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold flex items-center gap-2 shadow-lg">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{exportNotice}</span>
        </div>
      )}

      {/* 2. Top-Level Growth KPI Cards Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
        {/* Metric 1: Period Billed Sales */}
        <div className="p-4 sm:p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-400">
            <span>Period Billed Revenue</span>
            <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black text-white">
              ₹{Math.round(analytics.totalRevenue).toLocaleString('en-IN')}
            </span>
            {analytics.revenueGrowthPct !== null && (
              <span
                className={`text-xs font-bold flex items-center gap-0.5 ${
                  analytics.revenueGrowthPct >= 0 ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {analytics.revenueGrowthPct >= 0 ? (
                  <ArrowUpRight className="w-3.5 h-3.5" />
                ) : (
                  <ArrowDownRight className="w-3.5 h-3.5" />
                )}
                {analytics.revenueGrowthPct >= 0 ? `+${analytics.revenueGrowthPct}%` : `${analytics.revenueGrowthPct}%`}
              </span>
            )}
          </div>
          <div className="text-[11px] text-slate-400 pt-2 border-t border-slate-800 flex justify-between">
            <span>Annualized Run-Rate:</span>
            <span className="text-slate-200 font-bold font-mono">
              ₹{((forecastMetrics.currentRunRate * 12) / 100000).toFixed(2)} Lakhs
            </span>
          </div>
        </div>

        {/* Metric 2: Active Customer Base */}
        <div className="p-4 sm:p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-400">
            <span>Active Customer Accounts</span>
            <div className="p-1.5 rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/20">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black text-blue-300">
              {analytics.activeCustomersCount}
            </span>
            <span className="text-xs font-bold text-slate-400">
              {analytics.repeatCustomersCount} repeat buyers
            </span>
          </div>
          <div className="text-[11px] text-slate-400 pt-2 border-t border-slate-800 flex justify-between">
            <span>Repeat Purchase Rate:</span>
            <span className="text-emerald-400 font-bold">{analytics.repeatCustomerRate}%</span>
          </div>
        </div>

        {/* Metric 3: Average Order Value (AOV) */}
        <div className="p-4 sm:p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-400">
            <span>Average Bill (AOV)</span>
            <div className="p-1.5 rounded-lg bg-purple-500/10 text-purple-400 border border-purple-500/20">
              <ShoppingCart className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black text-purple-300">
              ₹{Math.round(analytics.avgOrderValue).toLocaleString('en-IN')}
            </span>
          </div>
          <div className="text-[11px] text-slate-400 pt-2 border-t border-slate-800 flex justify-between">
            <span>Items per Bill:</span>
            <span className="text-purple-300 font-bold">{analytics.avgItemsPerBill.toFixed(1)} items</span>
          </div>
        </div>

        {/* Metric 4: Verified Gross Margin */}
        <div className="p-4 sm:p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-400">
            <span>COGS-Verified Margin</span>
            <div className="p-1.5 rounded-lg bg-teal-500/10 text-teal-400 border border-teal-500/20">
              <Percent className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black text-teal-300">
              {analytics.grossMarginPct.toFixed(1)}%
            </span>
          </div>
          <div className="text-[11px] text-slate-400 pt-2 border-t border-slate-800 flex justify-between">
            <span>Net Gross Profit:</span>
            <span className="text-emerald-400 font-bold font-mono">
              ₹{Math.round(analytics.totalProfit).toLocaleString('en-IN')}
            </span>
          </div>
        </div>
      </div>

      {/* 3. Interactive Metric Dimension Switcher Tabs */}
      <div className="flex items-center gap-1.5 p-1.5 rounded-2xl bg-slate-900 border border-slate-800 shadow-lg overflow-x-auto no-scrollbar">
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
              onClick={() => setActiveMetric(tab.id as GrowthMetricMode)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0 ${
                isActive
                  ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/80'
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-white' : 'text-slate-400'}`} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* 4. PRIMARY DYNAMIC GRAPH DISPLAY CANVAS */}
      <div className="p-5 sm:p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl space-y-6">
        {!analytics.hasSalesData && activeMetric !== 'outlet_comparison' ? (
          <div className="py-14 text-center space-y-3 rounded-2xl bg-slate-950/60 border border-slate-800/80">
            <TrendingUp className="w-10 h-10 text-slate-600 mx-auto" />
            <div>
              <h3 className="text-sm font-bold text-white">No sales records in selected period</h3>
              <p className="text-xs text-slate-400 max-w-md mx-auto mt-1">
                Complete counter sales in POS Billing to populate real revenue trends, basket metrics, and category velocity curves.
              </p>
            </div>
          </div>
        ) : (
          <>
            {/* GRAPH 1: Revenue & Profit */}
            {activeMetric === 'revenue_profit' && (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-white flex items-center gap-2">
                      <DollarSign className="w-4 h-4 text-emerald-400" />
                      <span>Revenue &amp; Gross Profit Trend ({period.toUpperCase()})</span>
                    </h3>
                    <p className="text-xs text-slate-400">
                      Aggregated directly from verified store invoices and item purchase prices.
                    </p>
                  </div>
                  <div className="flex items-center gap-3 text-xs">
                    <div className="flex items-center gap-1.5 text-slate-300">
                      <span className="w-3 h-3 rounded-full bg-emerald-500 inline-block" />
                      <span>Revenue</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-slate-300">
                      <span className="w-3 h-3 rounded-full bg-teal-400 inline-block" />
                      <span>Gross Profit</span>
                    </div>
                  </div>
                </div>

                <ScrollChartReveal className="h-72 w-full pt-2" triggerKey={`rev-${period}-${analytics.totalRevenue}`}>
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={analytics.series} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                      <defs>
                        <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                          <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                        </linearGradient>
                        <linearGradient id="profitGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#14b8a6" stopOpacity={0.4} />
                          <stop offset="95%" stopColor="#14b8a6" stopOpacity={0.0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                      <XAxis dataKey="label" stroke="#64748b" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                      <YAxis
                        stroke="#64748b"
                        tick={{ fill: '#94a3b8', fontSize: 11 }}
                        tickFormatter={v => `₹${v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v}`}
                      />
                      <Tooltip
                        contentStyle={{ backgroundColor: '#090d16', borderColor: '#334155', borderRadius: '14px', fontSize: '12px' }}
                        formatter={(val: any, name: any) => [
                          `₹${Number(val).toLocaleString('en-IN')}`,
                          name === 'revenue' ? 'Gross Revenue' : 'Gross Profit'
                        ]}
                      />
                      <Area type="monotone" dataKey="revenue" stroke="#10b981" strokeWidth={2.5} fill="url(#revenueGrad)" name="revenue" isAnimationActive={false} />
                      <Area type="monotone" dataKey="profit" stroke="#14b8a6" strokeWidth={2} fill="url(#profitGrad)" name="profit" isAnimationActive={false} />
                    </AreaChart>
                  </ResponsiveContainer>
                </ScrollChartReveal>

                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2 pt-2 border-t border-slate-800 text-center tabular-nums">
                  {analytics.series.slice(-6).map((d, i) => (
                    <div key={i} className="p-2 rounded-xl bg-slate-800/40 border border-slate-700/50">
                      <span className="text-[10px] text-slate-400 block truncate font-medium">{d.label}</span>
                      <span className="text-xs font-bold text-white block mt-0.5">
                        ₹{Math.round(d.revenue).toLocaleString('en-IN')}
                      </span>
                      <span className="text-[10px] font-bold text-emerald-400 block mt-0.5">
                        {d.bills} bill{d.bills === 1 ? '' : 's'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* GRAPH 2: Customer Acquisition & Retention */}
            {activeMetric === 'customer_retention' && (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-white flex items-center gap-2">
                      <Users className="w-4 h-4 text-blue-400" />
                      <span>Active Buyer Reach &amp; Transaction Volume</span>
                    </h3>
                    <p className="text-xs text-slate-400">
                      Cumulative unique customers reached vs invoice count across the selected timeframe.
                    </p>
                  </div>
                </div>

                <ScrollChartReveal className="h-72 w-full pt-2" triggerKey={`cust-${period}-${analytics.activeCustomersCount}`}>
                  <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart data={analytics.series} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                      <XAxis dataKey="label" stroke="#64748b" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                      <YAxis stroke="#64748b" tick={{ fill: '#94a3b8', fontSize: 11 }} allowDecimals={false} />
                      <Tooltip
                        contentStyle={{ backgroundColor: '#090d16', borderColor: '#334155', borderRadius: '14px', fontSize: '12px' }}
                      />
                      <Legend />
                      <Bar dataKey="bills" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Completed Bills" isAnimationActive={false} />
                      <Line type="monotone" dataKey="customers" stroke="#10b981" strokeWidth={2.5} name="Cumulative Customers" isAnimationActive={false} />
                    </ComposedChart>
                  </ResponsiveContainer>
                </ScrollChartReveal>
              </div>
            )}

            {/* GRAPH 3: AOV & Basket Size */}
            {activeMetric === 'aov_basket' && (
              <div className="space-y-4">
                <div>
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <ShoppingCart className="w-4 h-4 text-purple-400" />
                    <span>Average Order Value (AOV) &amp; Items Per Bill</span>
                  </h3>
                  <p className="text-xs text-slate-400">
                    Real ticket size and average Units Per Transaction (UPT) from billed receipts.
                  </p>
                </div>

                <ScrollChartReveal className="h-72 w-full pt-2" triggerKey={`aov-${period}-${analytics.avgOrderValue}`}>
                  <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart data={analytics.series} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                      <XAxis dataKey="label" stroke="#64748b" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                      <YAxis yAxisId="left" stroke="#64748b" tick={{ fill: '#94a3b8', fontSize: 11 }} tickFormatter={v => `₹${v}`} />
                      <YAxis yAxisId="right" orientation="right" stroke="#64748b" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                      <Tooltip
                        contentStyle={{ backgroundColor: '#090d16', borderColor: '#334155', borderRadius: '14px', fontSize: '12px' }}
                      />
                      <Legend />
                      <Bar yAxisId="left" dataKey="avgBillValue" fill="#8b5cf6" radius={[4, 4, 0, 0]} name="Avg Bill Value (₹)" isAnimationActive={false} />
                      <Line yAxisId="right" type="monotone" dataKey="itemsPerBill" stroke="#14b8a6" strokeWidth={2.5} name="Items / Bill" isAnimationActive={false} />
                    </ComposedChart>
                  </ResponsiveContainer>
                </ScrollChartReveal>
              </div>
            )}

            {/* GRAPH 4: Category Revenue Breakdown */}
            {activeMetric === 'category_velocity' && (
              <div className="space-y-4">
                <div>
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <Layers className="w-4 h-4 text-amber-400" />
                    <span>Category Revenue &amp; Margin Matrix</span>
                  </h3>
                  <p className="text-xs text-slate-400">
                    Billed sales share and verified gross margin across product categories.
                  </p>
                </div>

                {analytics.categoryVelocity.length === 0 ? (
                  <div className="py-10 text-center text-xs text-slate-400">No category sales recorded in this period.</div>
                ) : (
                  <ScrollChartReveal className="h-72 w-full pt-2" triggerKey={`cat-${period}`} barDirection="vertical">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={analytics.categoryVelocity} layout="vertical" margin={{ top: 10, right: 20, left: 40, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" horizontal={false} />
                        <XAxis type="number" stroke="#64748b" tick={{ fill: '#94a3b8', fontSize: 11 }} tickFormatter={v => `₹${v >= 1000 ? `${Math.round(v / 1000)}k` : v}`} />
                        <YAxis type="category" dataKey="category" stroke="#64748b" tick={{ fill: '#94a3b8', fontSize: 11 }} width={130} />
                        <Tooltip
                          contentStyle={{ backgroundColor: '#090d16', borderColor: '#334155', borderRadius: '14px', fontSize: '12px' }}
                          formatter={(val: any, name: any) => [
                            name === 'marginPct' ? `${val}%` : `₹${Number(val).toLocaleString('en-IN')}`,
                            name === 'marginPct' ? 'Gross Margin' : 'Billed Revenue'
                          ]}
                        />
                        <Legend />
                        <Bar dataKey="revenue" fill="#10b981" radius={[0, 4, 4, 0]} name="Billed Revenue (₹)" isAnimationActive={false} />
                      </BarChart>
                    </ResponsiveContainer>
                  </ScrollChartReveal>
                )}
              </div>
            )}

            {/* GRAPH 5: Multi-Store Comparison */}
            {activeMetric === 'outlet_comparison' && (
              <div className="space-y-4">
                <div>
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-teal-400" />
                    <span>Authorized Store Comparison ({period.toUpperCase()})</span>
                  </h3>
                  <p className="text-xs text-slate-400">
                    Comparative revenue and billed invoice count across your authorized store outlets.
                  </p>
                </div>

                {analytics.storeComparison.length === 0 ? (
                  <div className="py-10 text-center text-xs text-slate-400">No stores available for comparison.</div>
                ) : (
                  <div className="space-y-4">
                    <ScrollChartReveal className="h-64 w-full pt-2" triggerKey={`outlet-${period}`}>
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={analytics.storeComparison} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                          <XAxis dataKey="storeName" stroke="#64748b" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                          <YAxis stroke="#64748b" tick={{ fill: '#94a3b8', fontSize: 11 }} tickFormatter={v => `₹${v >= 1000 ? `${Math.round(v / 1000)}k` : v}`} />
                          <Tooltip
                            contentStyle={{ backgroundColor: '#090d16', borderColor: '#334155', borderRadius: '14px', fontSize: '12px' }}
                            formatter={(val: any) => [`₹${Number(val).toLocaleString('en-IN')}`, 'Revenue']}
                          />
                          <Bar dataKey="revenue" fill="#10b981" radius={[6, 6, 0, 0]} name="Billed Revenue" isAnimationActive={false} />
                        </BarChart>
                      </ResponsiveContainer>
                    </ScrollChartReveal>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 tabular-nums">
                      {analytics.storeComparison.map((row, i) => (
                        <div
                          key={row.storeId}
                          className={`p-3 rounded-xl border ${
                            row.isCurrent
                              ? 'bg-emerald-500/10 border-emerald-500/40'
                              : 'bg-slate-800/40 border-slate-700/60'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-white truncate">{row.storeName}</span>
                            <span
                              className="w-2.5 h-2.5 rounded-full shrink-0"
                              style={{ backgroundColor: STORE_SERIES_COLORS[i % STORE_SERIES_COLORS.length] }}
                            />
                          </div>
                          <div className="text-base font-black text-emerald-400 mt-1">
                            ₹{Math.round(row.revenue).toLocaleString('en-IN')}
                          </div>
                          <div className="text-[11px] text-slate-400 mt-0.5">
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
      </div>

      {/* 5. PREDICTIVE GROWTH SIMULATOR */}
      <div className="p-5 sm:p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl space-y-4 tabular-nums">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400">
              <Target className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <span>Revenue Scenario Simulator</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
                  Run-Rate Projection
                </span>
              </h3>
              <p className="text-xs text-slate-400">
                Models quarterly and annual targets directly from your current store run-rate (₹{forecastMetrics.currentRunRate.toLocaleString('en-IN')}).
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 font-medium">Target Expansion:</span>
            <span className="text-xs font-black text-amber-400 px-2 py-1 bg-slate-800 rounded-lg border border-slate-700 font-mono">
              +{projectionRate}%
            </span>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between text-xs text-slate-400 font-semibold">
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
            className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
          <div className="p-3.5 rounded-2xl bg-slate-800/60 border border-slate-700/60 space-y-1">
            <span className="text-[11px] text-slate-400 block font-medium">Projected Next Quarter</span>
            <span className="text-lg font-black text-white">
              ₹{forecastMetrics.projectedNextQ.toLocaleString('en-IN')}
            </span>
            <span className="text-[10px] text-emerald-400 block font-semibold">
              +₹{(forecastMetrics.projectedNextQ - forecastMetrics.currentRunRate * 3).toLocaleString('en-IN')} incremental surge
            </span>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-800/60 border border-slate-700/60 space-y-1">
            <span className="text-[11px] text-slate-400 block font-medium">Projected Annual Run-Rate (ARR)</span>
            <span className="text-lg font-black text-emerald-400">
              ₹{(forecastMetrics.projectedAnnualRunRate / 100000).toFixed(2)} Lakhs
            </span>
            <span className="text-[10px] text-slate-400 block">
              Calculated at +{projectionRate}% compound growth
            </span>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-800/60 border border-slate-700/60 space-y-1">
            <span className="text-[11px] text-slate-400 block font-medium">Simulated Gross Margin Pool</span>
            <span className="text-lg font-black text-teal-300">
              ₹{forecastMetrics.projectedGrossProfit.toLocaleString('en-IN')}
            </span>
            <span className="text-[10px] text-teal-400 block font-semibold">
              {forecastMetrics.marginRatioPct}% store margin baseline
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
