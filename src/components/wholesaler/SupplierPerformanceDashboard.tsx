import React, { useState, useMemo } from 'react';
import { useStore } from '../../context/StoreContext';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Line,
  ComposedChart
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
  RefreshCw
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
import { Progress } from '@/components/ui/progress';
import { computeSupplierPerformance, parseRecordDate, round2 } from '../../utils/analyticsMetrics';

const SLA_CHART_CONFIG = {
  avgLeadTime: {
    label: 'Avg Lead Time (Days)',
    theme: { light: '#18181b', dark: '#fafafa' }
  },
  fulfillmentRate: {
    label: 'Fulfillment Rate (%)',
    theme: { light: '#71717a', dark: '#a1a1aa' }
  }
} satisfies ChartConfig;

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
      <Card>
        <CardContent className="flex flex-col items-center justify-center gap-3 p-10 text-center">
          <div className="flex size-12 items-center justify-center rounded-xl border border-border bg-secondary text-foreground">
            <Building2 className="size-6" aria-hidden />
          </div>
          <h3 className="text-base font-semibold text-foreground">No Connected Wholesalers Yet</h3>
          <p className="max-w-md text-xs text-muted-foreground">
            Connect verified wholesale suppliers to track average delivery lead times, OTIF fulfillment rates, and batch accuracy SLAs.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="flex flex-col gap-6 text-foreground tabular-nums">
      {/* 1. Header & Dashboard Controls */}
      <Card>
        <CardContent className="flex flex-col gap-4 p-5 md:flex-row md:items-center md:justify-between">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <Activity className="size-4 text-foreground" aria-hidden />
              <h2 className="text-base font-semibold tracking-tight text-foreground">
                Supplier Performance &amp; SLA Analytics Dashboard
              </h2>
              <Badge variant="secondary" className="text-[10px] uppercase font-mono">
                {totalWholesalersCount} Monitored
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground">
              Tracking wholesaler average lead times, On-Time &amp; In-Full (OTIF) fulfillment, and dispatch SLAs.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={selectedWholesalerId}
              onChange={(e) => setSelectedWholesalerId(e.target.value)}
              className="rounded-lg border border-input bg-background px-3 py-1.5 text-xs font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="all">All Connected Suppliers ({wholesalers.length})</option>
              {wholesalers.map(w => (
                <option key={w.id} value={w.id}>{w.name}</option>
              ))}
            </select>

            <div className="flex items-center gap-1 rounded-lg border border-border bg-secondary/50 p-1">
              {(['7d', '30d', '90d', 'ytd'] as const).map(tf => (
                <button
                  key={tf}
                  type="button"
                  onClick={() => setSelectedTimeframe(tf)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium uppercase transition-colors cursor-pointer ${
                    selectedTimeframe === tf
                      ? 'bg-primary text-primary-foreground shadow-sm'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {tf}
                </button>
              ))}
            </div>

            <Button variant="outline" size="sm" onClick={handleExportSLA} disabled={isExporting}>
              {isExporting ? (
                <>
                  <RefreshCw className="size-3.5 animate-spin" />
                  <span>Exporting...</span>
                </>
              ) : (
                <>
                  <Download className="size-3.5" />
                  <span>Audit PDF</span>
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* 2. 4-Column KPI Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 p-5 pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">Avg Lead Time</CardTitle>
            <Clock className="size-4 text-muted-foreground" aria-hidden />
          </CardHeader>
          <CardContent className="p-5 pt-0 space-y-2">
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-semibold text-foreground">{avgLeadTime}</span>
              <span className="text-xs text-muted-foreground">Days</span>
            </div>
            <p className="flex items-center gap-1 text-[11px] text-muted-foreground">
              {leadDelta >= 0 ? <ArrowDownRight className="size-3.5" /> : <ArrowUpRight className="size-3.5" />}
              <span>
                {avgLeadTime === 0
                  ? 'Awaiting completed PO deliveries'
                  : leadDelta >= 0
                  ? `${leadDelta}d faster than ${targetLeadSLA.toFixed(1)}d SLA`
                  : `${Math.abs(leadDelta)}d above ${targetLeadSLA.toFixed(1)}d SLA`}
              </span>
            </p>
            <Progress value={leadProgressPct} aria-label="Average lead time SLA progress" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 p-5 pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">OTIF Fulfillment</CardTitle>
            <CheckCircle2 className="size-4 text-muted-foreground" aria-hidden />
          </CardHeader>
          <CardContent className="p-5 pt-0 space-y-2">
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-semibold text-foreground">{avgFulfillmentRate}%</span>
              <Badge variant="secondary" className="text-[10px]">
                {avgFulfillmentRate >= 95 ? 'Excellent' : avgFulfillmentRate >= 85 ? 'On Track' : 'Needs Review'}
              </Badge>
            </div>
            <p className="flex items-center gap-1 text-[11px] text-muted-foreground">
              <ArrowUpRight className="size-3.5" />
              <span>
                {otifDelta >= 0 ? `+${otifDelta}% above` : `${otifDelta}% vs`} {otifTargetSLA.toFixed(1)}% SLA
              </span>
            </p>
            <Progress value={Math.min(100, avgFulfillmentRate)} aria-label="OTIF fulfillment rate" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 p-5 pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">24h Dispatch Speed</CardTitle>
            <Truck className="size-4 text-muted-foreground" aria-hidden />
          </CardHeader>
          <CardContent className="p-5 pt-0 space-y-2">
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-semibold text-foreground">{avgDispatchRate}%</span>
              <span className="text-xs text-muted-foreground">&lt;24h</span>
            </div>
            <p className="flex items-center gap-1 text-[11px] text-muted-foreground">
              <Zap className="size-3.5" />
              <span>{totalFulfilledOrders} Total Fulfilled POs</span>
            </p>
            <Progress value={Math.min(100, avgDispatchRate)} aria-label="24 hour dispatch speed" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 p-5 pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">Batch Accuracy</CardTitle>
            <Award className="size-4 text-muted-foreground" aria-hidden />
          </CardHeader>
          <CardContent className="p-5 pt-0 space-y-2">
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-semibold text-foreground">{avgAccuracyRate}%</span>
              <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                <Star className="size-3 fill-foreground text-foreground" /> {avgQualityRating}
              </span>
            </div>
            <p className="flex items-center gap-1 text-[11px] text-muted-foreground">
              <ShieldCheck className="size-3.5" />
              <span>Verified Batch &amp; Quantity Audit</span>
            </p>
            <Progress value={Math.min(100, avgAccuracyRate)} aria-label="Batch accuracy rate" />
          </CardContent>
        </Card>
      </div>

      {/* 3. Main Charts Row */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-sm font-semibold">
              <TrendingUp className="size-4" aria-hidden />
              <span>Average Lead Time &amp; Fulfillment Rate Trends</span>
            </CardTitle>
            <CardDescription className="text-xs">
              Trailing 6-month turnaround time (Days) vs OTIF fulfillment percentage
            </CardDescription>
          </CardHeader>
          <CardContent>
            {leadTimeTrendData.length > 0 ? (
              <ChartContainer config={SLA_CHART_CONFIG} className="h-64 w-full aspect-auto">
                <ComposedChart data={leadTimeTrendData} margin={{ top: 10, right: 10, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} />
                  <YAxis yAxisId="left" domain={[0, 4]} tickLine={false} axisLine={false} />
                  <YAxis yAxisId="right" orientation="right" domain={[0, 100]} tickLine={false} axisLine={false} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <ChartLegend content={<ChartLegendContent />} />
                  <Bar
                    yAxisId="left"
                    dataKey="avgLeadTime"
                    fill="var(--color-avgLeadTime)"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={32}
                  />
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="fulfillmentRate"
                    stroke="var(--color-fulfillmentRate)"
                    strokeWidth={2}
                    strokeDasharray="4 4"
                    dot={{ r: 3 }}
                  />
                </ComposedChart>
              </ChartContainer>
            ) : (
              <div className="flex h-64 items-center justify-center text-xs text-muted-foreground">
                No SLA trend data available yet.
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="flex flex-col justify-between">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-sm font-semibold">
              <Layers className="size-4" aria-hidden />
              <span>Category Lead Time Matrix</span>
            </CardTitle>
            <CardDescription className="text-xs">Average fulfillment speed per product category</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-1 flex-col justify-between gap-4">
            <div className="space-y-3">
              {categoryLeadTimeData.length === 0 ? (
                <div className="rounded-lg border border-dashed border-border bg-secondary/30 py-8 text-center text-xs text-muted-foreground">
                  Category lead time matrix populates once suppliers fulfill purchase orders.
                </div>
              ) : (
                categoryLeadTimeData.map((catItem) => (
                  <div key={catItem.category} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-foreground">{catItem.category}</span>
                      <div className="flex items-center gap-2">
                        {catItem.totalPOs > 0 && (
                          <span className="text-[10px] text-muted-foreground">{catItem.totalPOs} POs</span>
                        )}
                        <strong className="font-semibold text-foreground">{catItem.leadTime} Days</strong>
                      </div>
                    </div>
                    <Progress
                      value={Math.min(100, (catItem.leadTime / 3) * 100)}
                      aria-label={`${catItem.category} lead time`}
                    />
                  </div>
                ))
              )}
            </div>

            {fastestCategory && (
              <div className="flex items-center justify-between rounded-lg border border-border bg-secondary/35 p-3 text-xs">
                <span className="text-muted-foreground">Fastest Delivery</span>
                <strong className="font-semibold text-foreground">
                  {fastestCategory.category} ({fastestCategory.leadTime} Days)
                </strong>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* 4. Supplier Scorecard Table */}
      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <CardTitle className="flex items-center gap-2 text-sm font-semibold">
              <Building2 className="size-4" aria-hidden />
              <span>Connected Wholesaler Performance Scorecard</span>
            </CardTitle>
            <CardDescription className="text-xs">
              Comparative lead times, OTIF fulfillment success rates, and tier badges
            </CardDescription>
          </div>
          <Badge variant="secondary">{totalFulfilledOrders} Completed POs</Badge>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-border text-[10px] font-medium uppercase text-muted-foreground">
                  <th className="pb-3 pr-3">Wholesaler Partner</th>
                  <th className="pb-3 pr-3">Categories Covered</th>
                  <th className="pb-3 pr-3">Avg Lead Time</th>
                  <th className="pb-3 pr-3">OTIF Fulfillment Rate</th>
                  <th className="pb-3 pr-3">24h Dispatch</th>
                  <th className="pb-3 pr-3">Accuracy</th>
                  <th className="pb-3 pr-3">Tier Status</th>
                  <th className="pb-3 text-right">Rating</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {supplierSummaries.map(({ wholesaler: ws, computed }) => {
                  const perf = computed.metrics;
                  return (
                    <tr key={ws.id} className="transition-colors hover:bg-secondary/40">
                      <td className="py-3.5 pr-3">
                        <div className="font-semibold text-foreground">{ws.name}</div>
                        <div className="font-mono text-[10px] text-muted-foreground">GSTIN: {ws.gstin}</div>
                      </td>
                      <td className="py-3.5 pr-3">
                        <div className="flex max-w-xs flex-wrap gap-1">
                          {ws.categories.slice(0, 3).map(cat => (
                            <span key={cat}>
                              <Badge variant="outline" className="px-1.5 py-0 text-[10px]">
                                {cat}
                              </Badge>
                            </span>
                          ))}
                          {ws.categories.length > 3 && (
                            <span className="text-[10px] text-muted-foreground">+{ws.categories.length - 3}</span>
                          )}
                        </div>
                      </td>
                      <td className="py-3.5 pr-3">
                        <div className="inline-flex items-center gap-1 font-semibold text-foreground">
                          <Clock className="size-3.5 text-muted-foreground" aria-hidden />
                          <span>{perf.avgLeadTimeDays} Days</span>
                        </div>
                        <span className="block text-[10px] text-muted-foreground">Target &lt;2.0d</span>
                      </td>
                      <td className="py-3.5 pr-3">
                        <div className="font-semibold text-foreground">{perf.fulfillmentSuccessRate}%</div>
                        <Progress
                          value={Math.min(100, perf.fulfillmentSuccessRate)}
                          className="mt-1 h-1.5 w-24"
                          aria-label={`${ws.name} fulfillment rate`}
                        />
                      </td>
                      <td className="py-3.5 pr-3 font-medium text-foreground">{perf.onTimeDispatchRate}%</td>
                      <td className="py-3.5 pr-3 font-medium text-foreground">{perf.accuracyRate}%</td>
                      <td className="py-3.5 pr-3">
                        <Badge variant={perf.tierStatus === 'Platinum' ? 'default' : 'outline'}>
                          {perf.tierStatus} Tier
                        </Badge>
                      </td>
                      <td className="py-3.5 text-right">
                        <div className="inline-flex items-center justify-end gap-1 font-semibold text-foreground">
                          <Star className="size-3.5 fill-foreground text-foreground" aria-hidden />
                          <span>{ws.rating}</span>
                        </div>
                        <span className="block text-[10px] text-muted-foreground">{perf.totalOrdersFulfilled} Orders</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* 5. SLA Compliance Footer Notice */}
      <Card>
        <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-border bg-secondary text-foreground">
              <ShieldCheck className="size-4" aria-hidden />
            </div>
            <div>
              <h4 className="text-xs font-semibold text-foreground">Automated SLA Guarantee &amp; Dispute Mitigation</h4>
              <p className="text-[11px] text-muted-foreground">
                Orders failing to meet the 48-hour delivery lead time SLA trigger a dispatch review and vendor performance credit.
              </p>
            </div>
          </div>
          <Badge variant="secondary" className="self-start sm:self-center gap-1.5 py-1 px-2.5">
            <CheckCircle2 className="size-3.5" aria-hidden />
            <span>{avgFulfillmentRate >= 95 ? 'SLA Compliant' : 'SLA Monitoring Active'}</span>
          </Badge>
        </CardContent>
      </Card>
    </div>
  );
};
