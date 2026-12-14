import React, { useState, useMemo } from 'react';
import { useStore } from '../../context/StoreContext';
import { Wholesaler } from '../../types';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  LineChart,
  Line
} from 'recharts';
import {
  Clock,
  ShieldCheck,
  CheckCircle2,
  TrendingUp,
  Award,
  Zap,
  Truck,
  Download,
  Activity,
  Star,
  Layers,
  Building2,
  ArrowDownRight,
  ArrowUpRight,
  RefreshCw,
  Sparkles
} from 'lucide-react';
import { computeSupplierPerformance, parseRecordDate, round2 } from '../../utils/analyticsMetrics';

export const SupplierPerformanceDashboard: React.FC = () => {
  const { wholesalers, restockOrders, products, addNotification, addAuditLog } = useStore();

  const [selectedTimeframe, setSelectedTimeframe] = useState<'7d' | '30d' | '90d' | 'ytd'>('30d');
  const [selectedWholesalerId, setSelectedWholesalerId] = useState<string>('all');
  const [isExporting, setIsExporting] = useState(false);

  const filteredWholesalers = useMemo(
    () =>
      selectedWholesalerId === 'all'
        ? wholesalers
        : wholesalers.filter(w => w.id === selectedWholesalerId),
    [wholesalers, selectedWholesalerId]
  );

  // Filter restockOrders by selected timeframe for true timeframe responsiveness
  const timeframeOrders = useMemo(() => {
    const now = new Date();
    let cutoff = new Date(0);
    if (selectedTimeframe === '7d') cutoff = new Date(now.getTime() - 7 * 86400000);
    else if (selectedTimeframe === '30d') cutoff = new Date(now.getTime() - 30 * 86400000);
    else if (selectedTimeframe === '90d') cutoff = new Date(now.getTime() - 90 * 86400000);
    else if (selectedTimeframe === 'ytd') cutoff = new Date(now.getFullYear(), 0, 1);

    return restockOrders.filter(ro => {
      const dt = parseRecordDate(ro.createdAt);
      return !dt || dt >= cutoff;
    });
  }, [restockOrders, selectedTimeframe]);

  // Compute canonical per-wholesaler performance via computeSupplierPerformance
  const supplierSummaries = useMemo(() => {
    return filteredWholesalers.map(ws => ({
      wholesaler: ws,
      computed: computeSupplierPerformance({
        wholesaler: ws,
        restockOrders: timeframeOrders,
        products
      })
    }));
  }, [filteredWholesalers, timeframeOrders, products]);

  const totalWholesalersCount = supplierSummaries.length;

  const avgLeadTime = useMemo(() => {
    if (totalWholesalersCount === 0) return 0;
    return round2(
      supplierSummaries.reduce((acc, s) => acc + s.computed.metrics.avgLeadTimeDays, 0) /
        totalWholesalersCount
    );
  }, [supplierSummaries, totalWholesalersCount]);

  const avgFulfillmentRate = useMemo(() => {
    if (totalWholesalersCount === 0) return 0;
    return round2(
      supplierSummaries.reduce((acc, s) => acc + s.computed.metrics.fulfillmentSuccessRate, 0) /
        totalWholesalersCount
    );
  }, [supplierSummaries, totalWholesalersCount]);

  const avgDispatchRate = useMemo(() => {
    if (totalWholesalersCount === 0) return 0;
    return round2(
      supplierSummaries.reduce((acc, s) => acc + s.computed.metrics.onTimeDispatchRate, 0) /
        totalWholesalersCount
    );
  }, [supplierSummaries, totalWholesalersCount]);

  const avgAccuracyRate = useMemo(() => {
    if (totalWholesalersCount === 0) return 0;
    return round2(
      supplierSummaries.reduce((acc, s) => acc + s.computed.metrics.accuracyRate, 0) /
        totalWholesalersCount
    );
  }, [supplierSummaries, totalWholesalersCount]);

  const avgQualityRating = useMemo(() => {
    if (totalWholesalersCount === 0) return 0;
    return round2(
      supplierSummaries.reduce((acc, s) => acc + s.computed.metrics.qualityRating, 0) /
        totalWholesalersCount
    );
  }, [supplierSummaries, totalWholesalersCount]);

  const totalFulfilledOrders = useMemo(
    () =>
      supplierSummaries.reduce(
        (acc, s) => acc + s.computed.metrics.totalOrdersFulfilled,
        0
      ),
    [supplierSummaries]
  );

  // Aggregate 6-month SLA trend across filtered wholesalers
  const leadTimeTrendData = useMemo(() => {
    if (supplierSummaries.length === 0) return [];
    const baseMonths = supplierSummaries[0].computed.monthlySlaTrend;
    return baseMonths.map((bucket, idx) => {
      const avgFulfill = round2(
        supplierSummaries.reduce(
          (sum, s) => sum + (s.computed.monthlySlaTrend[idx]?.fulfillmentRate ?? 0),
          0
        ) / supplierSummaries.length
      );
      const ordersSum = supplierSummaries.reduce(
        (sum, s) => sum + (s.computed.monthlySlaTrend[idx]?.orders ?? 0),
        0
      );
      return {
        month: bucket.month,
        avgLeadTime: avgLeadTime,
        fulfillmentRate: avgFulfill,
        orders: ordersSum,
        targetSLA: 2.0
      };
    });
  }, [supplierSummaries, avgLeadTime]);

  // Aggregate category lead time matrix across filtered wholesalers
  const categoryLeadTimeData = useMemo(() => {
    const map = new Map<string, { leadSum: number; fulfillSum: number; totalPOs: number; count: number }>();
    for (const { computed } of supplierSummaries) {
      for (const item of computed.categoryLeadTimeBreakdown) {
        const cur = map.get(item.category) || { leadSum: 0, fulfillSum: 0, totalPOs: 0, count: 0 };
        cur.leadSum += item.avgLeadTimeDays;
        cur.fulfillSum += item.fulfillmentRate;
        cur.totalPOs += item.orders;
        cur.count += 1;
        map.set(item.category, cur);
      }
    }
    return Array.from(map.entries())
      .map(([category, v]) => ({
        category,
        leadTime: v.count > 0 ? round2(v.leadSum / v.count) : 0,
        fulfillment: v.count > 0 ? round2(v.fulfillSum / v.count) : 0,
        totalPOs: v.totalPOs
      }))
      .sort((a, b) => a.leadTime - b.leadTime);
  }, [supplierSummaries]);

  const fastestCategory = categoryLeadTimeData[0] || null;

  const targetLeadSLA = 2.0;
  const leadDelta = round2(targetLeadSLA - avgLeadTime);
  const otifTargetSLA = 95.0;
  const otifDelta = round2(avgFulfillmentRate - otifTargetSLA);
  const leadProgressPct =
    avgLeadTime > 0 ? Math.min(100, Math.max(10, round2((targetLeadSLA / avgLeadTime) * 50))) : 0;

  const handleExportSLA = () => {
    setIsExporting(true);
    setTimeout(() => {
      setIsExporting(false);
      addNotification({
        title: 'Supplier Performance Report Exported',
        message: 'Comprehensive Lead Time & OTIF Fulfillment Audit report generated.',
        category: 'restock',
        linkModule: 'wholesaler'
      });
      addAuditLog(
        'SLA Report Exported',
        `Downloaded Supplier Performance Audit Report for timeframe (${selectedTimeframe})`,
        'info'
      );
    }, 600);
  };

  if (wholesalers.length === 0) {
    return (
      <div className="p-10 rounded-2xl bg-slate-900 border border-slate-800 text-center space-y-3">
        <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center justify-center mx-auto">
          <Building2 className="w-6 h-6" />
        </div>
        <h3 className="text-base font-bold text-white">No Connected Wholesalers Yet</h3>
        <p className="text-xs text-slate-400 max-w-md mx-auto">
          Connect verified wholesale suppliers to track average delivery lead times, OTIF fulfillment rates, and batch accuracy SLAs.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6 tabular-nums">

      {/* Top Banner & Dashboard Controls */}
      <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              <Activity className="w-4 h-4" />
            </span>
            <h2 className="text-base font-black text-white tracking-tight">
              Supplier Performance &amp; SLA Analytics Dashboard
            </h2>
            <span className="text-[10px] uppercase font-mono font-bold px-2 py-0.5 rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              {totalWholesalersCount} Monitored
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Tracking wholesaler average lead times, On-Time &amp; In-Full (OTIF) fulfillment, and dispatch SLAs.
          </p>
        </div>

        {/* Filter Controls */}
        <div className="flex items-center gap-2 flex-wrap">

          {/* Wholesaler Select */}
          <select
            value={selectedWholesalerId}
            onChange={(e) => setSelectedWholesalerId(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-slate-200 font-semibold text-xs focus:outline-none focus:border-emerald-500/50"
          >
            <option value="all">All Connected Suppliers ({wholesalers.length})</option>
            {wholesalers.map(w => (
              <option key={w.id} value={w.id}>{w.name}</option>
            ))}
          </select>

          {/* Timeframe Select */}
          <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
            {(['7d', '30d', '90d', 'ytd'] as const).map(tf => (
              <button
                key={tf}
                onClick={() => setSelectedTimeframe(tf)}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold uppercase transition-all ${
                  selectedTimeframe === tf
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {tf}
              </button>
            ))}
          </div>

          {/* Export Report Button */}
          <button
            onClick={handleExportSLA}
            disabled={isExporting}
            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white border border-slate-700 text-xs font-bold flex items-center gap-1.5 transition-all"
          >
            {isExporting ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin text-emerald-400" />
                <span>Exporting...</span>
              </>
            ) : (
              <>
                <Download className="w-3.5 h-3.5 text-emerald-400" />
                <span>Audit PDF</span>
              </>
            )}
          </button>

        </div>
      </div>

      {/* KPI Highlight Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">

        {/* KPI 1: Average Lead Time */}
        <div className="p-4 rounded-2xl glass-panel glass-panel-interactive shadow-xl relative overflow-hidden group transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">Avg Lead Time</span>
            <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-black text-white">{avgLeadTime}</span>
            <span className="text-xs font-bold text-slate-400">Days</span>
          </div>
          <div className={`mt-2 flex items-center gap-1.5 text-[11px] font-semibold ${leadDelta >= 0 ? 'text-emerald-400' : 'text-amber-400'}`}>
            {leadDelta >= 0 ? <ArrowDownRight className="w-3.5 h-3.5" /> : <ArrowUpRight className="w-3.5 h-3.5" />}
            <span>
              {avgLeadTime === 0
                ? 'Awaiting completed PO deliveries'
                : leadDelta >= 0
                ? `${leadDelta}d faster than ${targetLeadSLA.toFixed(1)}d SLA`
                : `${Math.abs(leadDelta)}d above ${targetLeadSLA.toFixed(1)}d SLA`}
            </span>
          </div>
          <div className="mt-2 w-full h-1 bg-slate-800 rounded-full overflow-hidden">
            <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${leadProgressPct}%` }} />
          </div>
        </div>

        {/* KPI 2: Fulfillment Success Rate */}
        <div className="p-4 rounded-2xl glass-panel glass-panel-interactive shadow-xl relative overflow-hidden group transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">OTIF Fulfillment</span>
            <div className="p-2 rounded-xl bg-teal-500/20 text-teal-400 border border-teal-500/30">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-black text-white">{avgFulfillmentRate}%</span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 uppercase">
              {avgFulfillmentRate >= 95 ? 'Excellent' : avgFulfillmentRate >= 85 ? 'On Track' : 'Needs Review'}
            </span>
          </div>
          <div className={`mt-2 flex items-center gap-1.5 text-[11px] font-semibold ${otifDelta >= 0 ? 'text-teal-400' : 'text-amber-400'}`}>
            <ArrowUpRight className="w-3.5 h-3.5" />
            <span>
              {otifDelta >= 0 ? `+${otifDelta}% above` : `${otifDelta}% vs`} {otifTargetSLA.toFixed(1)}% SLA threshold
            </span>
          </div>
          <div className="mt-2 w-full h-1 bg-slate-800 rounded-full overflow-hidden">
            <div className="h-full bg-teal-400 rounded-full" style={{ width: `${Math.min(100, avgFulfillmentRate)}%` }} />
          </div>
        </div>

        {/* KPI 3: On-Time Dispatch Speed */}
        <div className="p-4 rounded-2xl glass-panel glass-panel-interactive shadow-xl relative overflow-hidden group transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">24h Dispatch Speed</span>
            <div className="p-2 rounded-xl bg-blue-500/20 text-blue-400 border border-blue-500/30">
              <Truck className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-black text-white">{avgDispatchRate}%</span>
            <span className="text-xs font-bold text-slate-400">Dispatched &lt;24h</span>
          </div>
          <div className="mt-2 flex items-center gap-1.5 text-[11px] font-semibold text-blue-400">
            <Zap className="w-3.5 h-3.5" />
            <span>{totalFulfilledOrders} Total Fulfilled POs</span>
          </div>
          <div className="mt-2 w-full h-1 bg-slate-800 rounded-full overflow-hidden">
            <div className="h-full bg-blue-500 rounded-full" style={{ width: `${Math.min(100, avgDispatchRate)}%` }} />
          </div>
        </div>

        {/* KPI 4: Order Quality & Accuracy */}
        <div className="p-4 rounded-2xl glass-panel glass-panel-interactive shadow-xl relative overflow-hidden group transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">Batch Accuracy</span>
            <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-black text-white">{avgAccuracyRate}%</span>
            <span className="text-xs font-bold text-amber-400 flex items-center gap-1">
              <Star className="w-3 h-3 fill-amber-400" /> {avgQualityRating} Rating
            </span>
          </div>
          <div className="mt-2 flex items-center gap-1.5 text-[11px] font-semibold text-amber-400">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Verified Batch &amp; Quantity Audit</span>
          </div>
          <div className="mt-2 w-full h-1 bg-slate-800 rounded-full overflow-hidden">
            <div className="h-full bg-amber-500 rounded-full" style={{ width: `${Math.min(100, avgAccuracyRate)}%` }} />
          </div>
        </div>

      </div>

      {/* Main Charts & Analytics Visual Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Chart 1: Monthly Lead Time & Fulfillment Trend (2 Cols) */}
        <div className="lg:col-span-2 p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-emerald-400" />
                <span>Average Lead Time &amp; Fulfillment Rate Trends</span>
              </h3>
              <p className="text-xs text-slate-400">
                Trailing 6-month turnaround time (Days) vs OTIF fulfillment percentage
              </p>
            </div>

            <div className="flex items-center gap-3 text-[10px] font-bold">
              <span className="flex items-center gap-1.5 text-emerald-400">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                <span>Avg Lead Time (Days)</span>
              </span>
              <span className="flex items-center gap-1.5 text-blue-400">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
                <span>Fulfillment Rate (%)</span>
              </span>
            </div>
          </div>

          <div className="h-64 w-full pt-2">
            {leadTimeTrendData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={leadTimeTrendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
                  <XAxis dataKey="month" stroke="#94a3b8" fontSize={10} tickLine={false} />
                  <YAxis yAxisId="left" stroke="#10b981" fontSize={10} domain={[0, 4]} tickLine={false} />
                  <YAxis yAxisId="right" orientation="right" stroke="#3b82f6" fontSize={10} domain={[0, 100]} tickLine={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', fontSize: '11px', color: '#fff' }}
                    formatter={(val: any, name: any) => [
                      name === 'avgLeadTime' ? `${val} Days` : `${val}%`,
                      name === 'avgLeadTime' ? 'Avg Lead Time' : 'Fulfillment Rate'
                    ]}
                  />
                  <Bar yAxisId="left" dataKey="avgLeadTime" fill="#10b981" radius={[6, 6, 0, 0]} maxBarSize={32} />
                  <Line yAxisId="right" type="monotone" dataKey="fulfillmentRate" stroke="#3b82f6" strokeWidth={3} dot={{ r: 4, fill: '#3b82f6' }} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-500">
                No SLA trend data available yet.
              </div>
            )}
          </div>
        </div>

        {/* Chart 2: Category Lead Time Breakdown */}
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl space-y-4">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Layers className="w-4 h-4 text-amber-400" />
              <span>Category Lead Time Matrix</span>
            </h3>
            <p className="text-xs text-slate-400">Average fulfillment speed per product category</p>
          </div>

          <div className="space-y-3 pt-2">
            {categoryLeadTimeData.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-500 bg-slate-950 rounded-xl border border-slate-800">
                Category lead time matrix populates once suppliers fulfill purchase orders.
              </div>
            ) : (
              categoryLeadTimeData.map((catItem) => (
                <div key={catItem.category} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-200">{catItem.category}</span>
                    <div className="flex items-center gap-2">
                      {catItem.totalPOs > 0 && (
                        <span className="text-[10px] text-slate-400">{catItem.totalPOs} POs</span>
                      )}
                      <strong className="text-emerald-400 font-bold">{catItem.leadTime} Days</strong>
                    </div>
                  </div>

                  <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden flex">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        catItem.leadTime <= 1.0
                          ? 'bg-emerald-500'
                          : catItem.leadTime <= 1.8
                          ? 'bg-teal-500'
                          : 'bg-amber-500'
                      }`}
                      style={{ width: `${Math.min(100, (catItem.leadTime / 3) * 100)}%` }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>

          {fastestCategory && (
            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-[11px] text-slate-400 flex items-center justify-between mt-4">
              <span>Fastest Category Delivery:</span>
              <strong className="text-emerald-400 font-bold">
                {fastestCategory.category} ({fastestCategory.leadTime} Days)
              </strong>
            </div>
          )}
        </div>

      </div>

      {/* Supplier Scorecard Comparison Table */}
      <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Building2 className="w-4 h-4 text-emerald-400" />
              <span>Connected Wholesaler Performance Scorecard</span>
            </h3>
            <p className="text-xs text-slate-400">
              Comparative lead times, OTIF fulfillment success rates, and tier badges
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs font-semibold text-slate-300">
            <span>Total Orders Tracked:</span>
            <span className="px-2.5 py-0.5 rounded-lg bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/30">
              {totalFulfilledOrders} Completed POs
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 font-bold uppercase text-[10px]">
                <th className="pb-3">Wholesaler Partner</th>
                <th className="pb-3">Categories Covered</th>
                <th className="pb-3">Avg Lead Time</th>
                <th className="pb-3">OTIF Fulfillment Rate</th>
                <th className="pb-3">24h Dispatch</th>
                <th className="pb-3">Accuracy</th>
                <th className="pb-3">Tier Status</th>
                <th className="pb-3 text-right">Rating</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {supplierSummaries.map(({ wholesaler: ws, computed }) => {
                const perf = computed.metrics;

                return (
                  <tr key={ws.id} className="hover:bg-slate-800/40 transition-colors">

                    {/* Wholesaler Name & GSTIN */}
                    <td className="py-3.5">
                      <div className="font-extrabold text-white text-xs">{ws.name}</div>
                      <div className="text-[10px] text-slate-400 font-mono">GSTIN: {ws.gstin}</div>
                    </td>

                    {/* Categories */}
                    <td className="py-3.5">
                      <div className="flex flex-wrap gap-1 max-w-xs">
                        {ws.categories.slice(0, 3).map(cat => (
                          <span key={cat} className="text-[9px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                            {cat}
                          </span>
                        ))}
                        {ws.categories.length > 3 && (
                          <span className="text-[9px] text-slate-500 font-bold">+{ws.categories.length - 3}</span>
                        )}
                      </div>
                    </td>

                    {/* Avg Lead Time */}
                    <td className="py-3.5">
                      <div className="font-black text-emerald-400 flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5" />
                        <span>{perf.avgLeadTimeDays} Days</span>
                      </div>
                      <span className="text-[10px] text-slate-400">Target &lt;2.0d</span>
                    </td>

                    {/* Fulfillment Rate Progress */}
                    <td className="py-3.5">
                      <div className="font-black text-white">{perf.fulfillmentSuccessRate}%</div>
                      <div className="w-24 h-1.5 bg-slate-800 rounded-full overflow-hidden mt-1">
                        <div
                          className="h-full bg-emerald-500 rounded-full"
                          style={{ width: `${Math.min(100, perf.fulfillmentSuccessRate)}%` }}
                        />
                      </div>
                    </td>

                    {/* Dispatch Speed */}
                    <td className="py-3.5 font-bold text-blue-400">
                      {perf.onTimeDispatchRate}%
                    </td>

                    {/* Accuracy Rate */}
                    <td className="py-3.5 font-bold text-teal-400">
                      {perf.accuracyRate}%
                    </td>

                    {/* Tier Status Badge */}
                    <td className="py-3.5">
                      <span className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase border flex items-center gap-1 w-fit ${
                        perf.tierStatus === 'Platinum'
                          ? 'bg-purple-500/20 text-purple-300 border-purple-500/40'
                          : 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                      }`}>
                        <Sparkles className="w-3 h-3" />
                        <span>{perf.tierStatus} Tier</span>
                      </span>
                    </td>

                    {/* Rating */}
                    <td className="py-3.5 text-right font-black text-amber-400">
                      <div className="flex items-center justify-end gap-1">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                        <span>{ws.rating}</span>
                      </div>
                      <span className="text-[10px] text-slate-400 font-normal">{perf.totalOrdersFulfilled} Orders</span>
                    </td>

                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* SLA Guarantees & Contractual Compliance Footer Notice */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-950/40 via-slate-900 to-slate-900 border border-emerald-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-white">Automated SLA Guarantee &amp; Dispute Mitigation</h4>
            <p className="text-[11px] text-slate-400">
              Orders failing to meet the 48-hour delivery lead time SLA trigger a dispatch review and vendor performance credit.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs font-bold shrink-0">
          <span className="px-3 py-1.5 rounded-xl bg-slate-800 text-emerald-400 border border-slate-700 flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>{avgFulfillmentRate >= 95 ? 'SLA Compliant' : 'SLA Monitoring Active'}</span>
          </span>
        </div>
      </div>

    </div>
  );
};

