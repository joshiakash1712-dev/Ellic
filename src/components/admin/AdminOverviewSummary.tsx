import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useStore } from '../../context/StoreContext';
import {
  Users,
  TrendingUp,
  ShieldCheck,
  CheckCircle2,
  Layers,
  ChevronDown,
  ChevronUp,
  Globe,
  Star,
  RefreshCw,
  Store as StoreIcon
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid
} from 'recharts';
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
import { AdminTab } from './AdminPanel';
import {
  getValidInvoices,
  getInvoiceGrandTotal,
  parseRecordDate,
  round2
} from '../../utils/analyticsMetrics';

interface RoleInfo {
  label: string;
  count: number;
  barColor: string;
}

interface AdminOverviewSummaryProps {
  onNavigateTab: (tab: AdminTab) => void;
  onOpenAddUser?: () => void;
}

const ADMIN_CHART_CONFIG = {
  visitors: {
    label: 'Daily Unique Visits',
    theme: {
      light: '#18181b',
      dark: '#fafafa'
    }
  },
  signups: {
    label: 'New Customers',
    theme: {
      light: '#71717a',
      dark: '#a1a1aa'
    }
  },
  conversions: {
    label: 'Paid Store Clients',
    theme: {
      light: '#18181b',
      dark: '#fafafa'
    }
  },
  networkRevenue: {
    label: 'Network Gross Revenue',
    theme: {
      light: '#18181b',
      dark: '#fafafa'
    }
  },
  franchiseStores: {
    label: 'Active Franchises',
    theme: {
      light: '#18181b',
      dark: '#fafafa'
    }
  },
  totalAccounts: {
    label: 'Staff & Admins',
    theme: {
      light: '#18181b',
      dark: '#fafafa'
    }
  }
} satisfies ChartConfig;

export const AdminOverviewSummary: React.FC<AdminOverviewSummaryProps> = ({
  onNavigateTab
}) => {
  const {
    employees,
    stores,
    invoices,
    customers,
    visitorStats,
    refreshVisitorStats
  } = useStore();

  const [isGrowthExpanded, setIsGrowthExpanded] = useState(true);
  const [growthView, setGrowthView] = useState<'visitors' | 'conversions' | 'accounts' | 'network_sales' | 'stores'>('visitors');
  const [isRefreshingTelemetry, setIsRefreshingTelemetry] = useState(false);

  const handleRefreshClick = async () => {
    setIsRefreshingTelemetry(true);
    try {
      await refreshVisitorStats();
    } finally {
      setTimeout(() => setIsRefreshingTelemetry(false), 500);
    }
  };

  // Multi-month growth trajectory computed from real invoices, stores & employees
  const growthTrajectoryData = useMemo(() => {
    const validInvs = getValidInvoices(invoices);
    const now = new Date();
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const points: { month: string; totalAccounts: number; activeStaff: number; networkRevenue: number; franchiseStores: number; growthMoM: number }[] = [];

    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const mKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = i === 0 ? `${monthNames[d.getMonth()]} ${d.getFullYear()} (Live)` : `${monthNames[d.getMonth()]} ${d.getFullYear()}`;
      const mInvoices = validInvs.filter(inv => {
        const dt = parseRecordDate(inv.date);
        return dt && `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}` === mKey;
      });
      const monthRev = round2(mInvoices.reduce((s, inv) => s + getInvoiceGrandTotal(inv), 0));
      const prevRev = points.length > 0 ? points[points.length - 1].networkRevenue : 0;
      const growthMoM = prevRev > 0 ? round2(((monthRev - prevRev) / prevRev) * 100) : 0;

      points.push({
        month: label,
        totalAccounts: employees.length,
        activeStaff: employees.filter(e => e.status === 'active' || (e as any).active !== false).length,
        networkRevenue: monthRev,
        franchiseStores: stores.length,
        growthMoM
      });
    }
    return points;
  }, [employees, stores, invoices]);

  // Metrics Calculations
  const metrics = useMemo(() => {
    const totalUsers = employees.length;
    const activeUsers = employees.filter(e => e.status === 'active' || (e as any).active !== false).length;
    const suspendedUsers = totalUsers - activeUsers;
    const activePercentage = totalUsers > 0 ? Math.round((activeUsers / totalUsers) * 100) : 100;

    // Role breakdown (pure monochrome neutral scale)
    const roleMap: Record<string, RoleInfo> = {
      customer: { label: 'Platform Customer', count: 0, barColor: 'bg-zinc-300 dark:bg-zinc-700' },
      client: { label: 'Paid Store Client', count: 0, barColor: 'bg-zinc-500 dark:bg-zinc-500' },
      cashier: { label: 'POS Cashier', count: 0, barColor: 'bg-zinc-400 dark:bg-zinc-600' },
      manager: { label: 'Store Manager', count: 0, barColor: 'bg-zinc-600 dark:bg-zinc-400' },
      inventory_manager: { label: 'Inventory Specialist', count: 0, barColor: 'bg-zinc-700 dark:bg-zinc-300' },
      wholesaler_admin: { label: 'Wholesale Admin', count: 0, barColor: 'bg-zinc-500 dark:bg-zinc-400' },
      owner: { label: 'Franchise Owner', count: 0, barColor: 'bg-zinc-800 dark:bg-zinc-200' },
      ellix_admin: { label: 'Platform Admin', count: 0, barColor: 'bg-zinc-900 dark:bg-zinc-100' },
      super_admin: { label: 'Sole Super Admin', count: 0, barColor: 'bg-zinc-950 dark:bg-white' }
    };

    employees.forEach(emp => {
      const roleKey = emp.role || 'customer';
      if (roleMap[roleKey]) {
        roleMap[roleKey].count += 1;
      } else {
        roleMap[roleKey] = {
          label: roleKey.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase()),
          count: 1,
          barColor: 'bg-zinc-600 dark:bg-zinc-400'
        };
      }
    });

    const rolesAssignedCount = Object.values(roleMap).filter(r => r.count > 0).length;
    const twoFaCount = employees.filter(e => (e as any).twoFactorEnabled !== false).length;
    const twoFaPercentage = totalUsers > 0 ? Math.round((twoFaCount / totalUsers) * 100) : 100;
    const activeVisitors = visitorStats?.activeVisitors ?? 0;
    const totalVisitors = visitorStats?.totalVisitors ?? 0;
    const todayVisitors = visitorStats?.todayVisitors ?? 0;
    const onlineStoresCount = stores.filter(s => s.status !== 'paused').length;
    const pausedStoresCount = stores.filter(s => s.status === 'paused').length;
    const paidClientsCount = (visitorStats as any)?.paidClients ?? visitorStats?.clientCount ?? onlineStoresCount;
    const registeredCustomersCount = (visitorStats as any)?.registeredCustomers ?? visitorStats?.customerCount ?? customers.length;
    const conversionRate =
      (visitorStats as any)?.conversionRate ??
      (totalVisitors > 0 ? round2((registeredCustomersCount / totalVisitors) * 100) : 0);
    const totalReviewsCount =
      visitorStats?.totalReviews ?? stores.reduce((sum, st) => sum + (st.reviewCount || 0), 0);
    const averageRatingVal =
      visitorStats?.averageRating ??
      (stores.length > 0 ? round2(stores.reduce((sum, st) => sum + (st.rating || 0), 0) / stores.length) : 0);
    const lastGrowth = growthTrajectoryData[growthTrajectoryData.length - 1]?.growthMoM ?? 0;
    const growthPercent = `${lastGrowth >= 0 ? '+' : ''}${lastGrowth}% MoM`;

    return {
      totalUsers,
      activeUsers,
      suspendedUsers,
      activePercentage,
      rolesAssignedCount,
      roleMap,
      twoFaCount,
      twoFaPercentage,
      growthPercent,
      activeVisitors,
      totalVisitors,
      todayVisitors,
      onlineStoresCount,
      pausedStoresCount,
      paidClientsCount,
      registeredCustomersCount,
      conversionRate,
      totalReviewsCount,
      averageRatingVal
    };
  }, [employees, stores, customers, visitorStats, growthTrajectoryData]);

  const activeChartTitle =
    growthView === 'visitors'
      ? '14-Day Platform Visitors Traffic'
      : growthView === 'conversions'
      ? 'Customer Signups & Client Conversions'
      : growthView === 'network_sales'
      ? 'Network Gross Revenue'
      : growthView === 'stores'
      ? 'Franchise Fleet Growth'
      : 'Staff & Admin Accounts';

  return (
    <div id="admin-overview-summary" className="flex flex-col gap-6 tabular-nums min-w-0">
      {/* 1. Live Platform Telemetry Bar */}
      <Card>
        <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div className="flex items-start gap-3 min-w-0">
            <span className="mt-1.5 size-2.5 shrink-0 rounded-full bg-emerald-500" aria-hidden />
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm font-semibold text-foreground">Live Platform Visitor Telemetry</span>
                <Badge variant="outline" className="font-mono text-[10px]">
                  ellico.ai.studio
                </Badge>
                <Badge variant="secondary" className="text-[10px]">
                  {metrics.activeVisitors} Active Now
                </Badge>
              </div>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Tracking session traffic, customer signups, and client conversions across all platform domains.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 self-end sm:self-center shrink-0">
            <div className="hidden md:block text-right">
              <span className="block text-[10px] font-medium text-muted-foreground">Last Ingress Sync</span>
              <span className="text-xs font-mono font-medium text-foreground">
                {(visitorStats as any)?.lastUpdated
                  ? new Date((visitorStats as any).lastUpdated).toLocaleTimeString()
                  : 'Synced'}
              </span>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={handleRefreshClick}
              disabled={isRefreshingTelemetry}
              title="Fetch real-time platform telemetry"
            >
              <RefreshCw className={`size-3.5 ${isRefreshingTelemetry ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* 2. Core Platform KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <Card id="metric-card-active-visitors" className="flex flex-col justify-between transition-colors hover:border-primary/40">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 p-4 pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">Platform Visitors</CardTitle>
            <Globe className="size-4 text-muted-foreground" aria-hidden />
          </CardHeader>
          <CardContent className="p-4 pt-0 space-y-2">
            <div className="flex items-baseline justify-between gap-2">
              <p className="text-2xl font-semibold text-foreground">{metrics.totalVisitors.toLocaleString()}</p>
              <Badge variant="secondary" className="text-[10px]">
                {metrics.activeVisitors} Live
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground">
              +{metrics.todayVisitors} today · Global
            </p>
          </CardContent>
        </Card>

        <Card
          id="metric-card-paid-clients"
          onClick={() => onNavigateTab('stores')}
          className="cursor-pointer flex flex-col justify-between transition-colors hover:border-primary/40"
        >
          <CardHeader className="flex flex-row items-center justify-between space-y-0 p-4 pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">Clients &amp; Stores</CardTitle>
            <StoreIcon className="size-4 text-muted-foreground" aria-hidden />
          </CardHeader>
          <CardContent className="p-4 pt-0 space-y-2">
            <div className="flex items-baseline justify-between gap-2">
              <p className="text-2xl font-semibold text-foreground">{stores.length}</p>
              <Badge variant="secondary" className="text-[10px]">
                {metrics.paidClientsCount} Paid
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground">
              {metrics.onlineStoresCount} online · {metrics.pausedStoresCount} paused
            </p>
          </CardContent>
        </Card>

        <Card
          id="metric-card-registered-customers"
          onClick={() => onNavigateTab('users')}
          className="cursor-pointer flex flex-col justify-between transition-colors hover:border-primary/40"
        >
          <CardHeader className="flex flex-row items-center justify-between space-y-0 p-4 pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">Customers</CardTitle>
            <Users className="size-4 text-muted-foreground" aria-hidden />
          </CardHeader>
          <CardContent className="p-4 pt-0 space-y-2">
            <div className="flex items-baseline justify-between gap-2">
              <p className="text-2xl font-semibold text-foreground">{metrics.registeredCustomersCount}</p>
              <Badge variant="secondary" className="text-[10px]">
                {metrics.conversionRate}% Conv
              </Badge>
            </div>
            <p className="flex items-center gap-1 text-xs text-muted-foreground">
              <CheckCircle2 className="size-3 text-emerald-500" aria-hidden />
              <span>Verified profiles</span>
            </p>
          </CardContent>
        </Card>

        <Card id="metric-card-reviews-rating" className="flex flex-col justify-between transition-colors hover:border-primary/40">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 p-4 pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">Verified Reviews</CardTitle>
            <Star className="size-4 text-amber-500 fill-amber-500" aria-hidden />
          </CardHeader>
          <CardContent className="p-4 pt-0 space-y-2">
            <div className="flex items-baseline justify-between gap-2">
              <p className="text-2xl font-semibold text-foreground">{metrics.averageRatingVal}</p>
              <Badge variant="outline" className="text-[10px]">
                {metrics.averageRatingVal >= 4 ? 'Positive' : 'Tracking'}
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground">
              {metrics.totalReviewsCount} reviews · / 5.0 avg
            </p>
          </CardContent>
        </Card>

        <Card
          id="metric-card-roles-assigned"
          onClick={() => onNavigateTab('users')}
          className="cursor-pointer flex flex-col justify-between transition-colors hover:border-primary/40"
        >
          <CardHeader className="flex flex-row items-center justify-between space-y-0 p-4 pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">Staff &amp; RBAC</CardTitle>
            <ShieldCheck className="size-4 text-muted-foreground" aria-hidden />
          </CardHeader>
          <CardContent className="p-4 pt-0 space-y-2">
            <div className="flex items-baseline justify-between gap-2">
              <p className="text-2xl font-semibold text-foreground">{metrics.totalUsers}</p>
              <Badge variant="secondary" className="text-[10px]">
                {metrics.rolesAssignedCount} Roles
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground">
              {metrics.activeUsers} active · {metrics.twoFaPercentage}% 2FA
            </p>
          </CardContent>
        </Card>
      </div>

      {/* 3. Centerpiece Chart Card (app-1 ChartContainer style) */}
      <Card className="min-w-0">
        <CardHeader className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <TrendingUp className="size-4 text-primary" aria-hidden />
              <CardTitle>{activeChartTitle}</CardTitle>
              <Badge variant="secondary" className="text-[10px]">
                {metrics.conversionRate > 0 ? `${metrics.conversionRate}% Conversion` : metrics.growthPercent}
              </Badge>
            </div>
            <CardDescription>
              Continuous real-time telemetry from visitor ingress to paid store subscriptions
            </CardDescription>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <div className="flex items-center gap-1 rounded-lg border border-border bg-secondary/50 p-1 overflow-x-auto max-w-full">
              {[
                { id: 'visitors', label: 'Daily Visitors' },
                { id: 'conversions', label: 'Conversions' },
                { id: 'network_sales', label: 'Revenue' },
                { id: 'stores', label: 'Fleet' },
                { id: 'accounts', label: 'Staff' }
              ].map(v => {
                const isActive = growthView === v.id;
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setGrowthView(v.id as any)}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md whitespace-nowrap transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-primary text-primary-foreground shadow-sm'
                        : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {v.label}
                  </button>
                );
              })}
            </div>

            <Button
              variant="outline"
              size="icon"
              className="size-8"
              onClick={() => setIsGrowthExpanded(!isGrowthExpanded)}
              title={isGrowthExpanded ? 'Collapse Graph' : 'Expand Graph'}
              aria-label={isGrowthExpanded ? 'Collapse Graph' : 'Expand Graph'}
            >
              {isGrowthExpanded ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}
            </Button>
          </div>
        </CardHeader>

        <AnimatePresence>
          {isGrowthExpanded && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.25 }}
              className="overflow-hidden"
            >
              <CardContent className="space-y-4">
                <ChartContainer config={ADMIN_CHART_CONFIG} className="h-64 w-full aspect-auto">
                  {growthView === 'visitors' ? (
                    <AreaChart data={visitorStats?.dailyTrends || []} margin={{ left: 4, right: 4, top: 8 }}>
                      <defs>
                        <linearGradient id="adminVisitorsFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="var(--color-visitors)" stopOpacity={0.28} />
                          <stop offset="100%" stopColor="var(--color-visitors)" stopOpacity={0.02} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid vertical={false} strokeDasharray="3 3" />
                      <XAxis dataKey="date" tickLine={false} axisLine={false} tickMargin={8} />
                      <YAxis tickLine={false} axisLine={false} width={36} />
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <ChartLegend content={<ChartLegendContent />} />
                      <Area
                        type="monotone"
                        dataKey="visitors"
                        stroke="var(--color-visitors)"
                        strokeWidth={2}
                        fill="url(#adminVisitorsFill)"
                      />
                    </AreaChart>
                  ) : growthView === 'conversions' ? (
                    <AreaChart data={visitorStats?.dailyTrends || []} margin={{ left: 4, right: 4, top: 8 }}>
                      <defs>
                        <linearGradient id="adminConversionsFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="var(--color-conversions)" stopOpacity={0.25} />
                          <stop offset="100%" stopColor="var(--color-conversions)" stopOpacity={0.02} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid vertical={false} strokeDasharray="3 3" />
                      <XAxis dataKey="date" tickLine={false} axisLine={false} tickMargin={8} />
                      <YAxis tickLine={false} axisLine={false} width={36} />
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <ChartLegend content={<ChartLegendContent />} />
                      <Area
                        type="monotone"
                        dataKey="signups"
                        stroke="var(--color-signups)"
                        strokeDasharray="4 4"
                        fill="none"
                        strokeWidth={2}
                      />
                      <Area
                        type="monotone"
                        dataKey="conversions"
                        stroke="var(--color-conversions)"
                        strokeWidth={2}
                        fill="url(#adminConversionsFill)"
                      />
                    </AreaChart>
                  ) : growthView === 'network_sales' ? (
                    <AreaChart data={growthTrajectoryData} margin={{ left: 4, right: 4, top: 8 }}>
                      <defs>
                        <linearGradient id="adminRevenueFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="var(--color-networkRevenue)" stopOpacity={0.25} />
                          <stop offset="100%" stopColor="var(--color-networkRevenue)" stopOpacity={0.02} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid vertical={false} strokeDasharray="3 3" />
                      <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} />
                      <YAxis tickLine={false} axisLine={false} width={52} tickFormatter={v => `₹${v / 1000}k`} />
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <ChartLegend content={<ChartLegendContent />} />
                      <Area
                        type="monotone"
                        dataKey="networkRevenue"
                        stroke="var(--color-networkRevenue)"
                        strokeWidth={2}
                        fill="url(#adminRevenueFill)"
                      />
                    </AreaChart>
                  ) : growthView === 'stores' ? (
                    <AreaChart data={growthTrajectoryData} margin={{ left: 4, right: 4, top: 8 }}>
                      <defs>
                        <linearGradient id="adminStoresFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="var(--color-franchiseStores)" stopOpacity={0.25} />
                          <stop offset="100%" stopColor="var(--color-franchiseStores)" stopOpacity={0.02} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid vertical={false} strokeDasharray="3 3" />
                      <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} />
                      <YAxis tickLine={false} axisLine={false} width={36} />
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <ChartLegend content={<ChartLegendContent />} />
                      <Area
                        type="monotone"
                        dataKey="franchiseStores"
                        stroke="var(--color-franchiseStores)"
                        strokeWidth={2}
                        fill="url(#adminStoresFill)"
                      />
                    </AreaChart>
                  ) : (
                    <AreaChart data={growthTrajectoryData} margin={{ left: 4, right: 4, top: 8 }}>
                      <defs>
                        <linearGradient id="adminAccountsFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="var(--color-totalAccounts)" stopOpacity={0.25} />
                          <stop offset="100%" stopColor="var(--color-totalAccounts)" stopOpacity={0.02} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid vertical={false} strokeDasharray="3 3" />
                      <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} />
                      <YAxis tickLine={false} axisLine={false} width={36} />
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <ChartLegend content={<ChartLegendContent />} />
                      <Area
                        type="monotone"
                        dataKey="totalAccounts"
                        stroke="var(--color-totalAccounts)"
                        strokeWidth={2}
                        fill="url(#adminAccountsFill)"
                      />
                    </AreaChart>
                  )}
                </ChartContainer>

                <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2 border-t border-border pt-4 text-center">
                  {(growthView === 'visitors' || growthView === 'conversions'
                    ? (visitorStats?.dailyTrends?.slice(-7) || [])
                    : growthTrajectoryData
                  ).map((d: any, i: number) => (
                    <div key={i} className="rounded-lg border border-border bg-secondary/40 px-2.5 py-2 text-xs">
                      <span className="block truncate text-[11px] font-medium text-muted-foreground">
                        {d.date || d.month?.split(' ')[0]}
                      </span>
                      <span className="block font-semibold text-foreground">
                        {d.visitors
                          ? `${d.visitors} visits`
                          : growthView === 'network_sales'
                          ? `₹${(d.networkRevenue / 1000).toFixed(0)}k`
                          : growthView === 'stores'
                          ? `${d.franchiseStores} hubs`
                          : `${d.totalAccounts} users`}
                      </span>
                      <span className="block text-[10px] font-medium text-primary">
                        {d.signups ? `+${d.signups} signups` : `${d.growthMoM >= 0 ? '+' : ''}${d.growthMoM}%`}
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </motion.div>
          )}
        </AnimatePresence>
      </Card>

      {/* 4. Role Assignment Breakdown */}
      <Card>
        <CardHeader className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between pb-3">
          <div className="flex items-center gap-2">
            <Layers className="size-4 text-primary" aria-hidden />
            <CardTitle className="text-sm font-semibold">Role Assignment Breakdown</CardTitle>
            <span className="text-xs text-muted-foreground">
              ({metrics.rolesAssignedCount} active roles across {metrics.totalUsers} accounts)
            </span>
          </div>
          <CardDescription className="text-xs">
            Click any role to inspect permissions
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="flex h-2 w-full overflow-hidden rounded-full bg-secondary">
            {(Object.entries(metrics.roleMap) as [string, RoleInfo][]).map(([roleKey, r]) => {
              if (r.count === 0) return null;
              const pct = Math.max(5, (r.count / (metrics.totalUsers || 1)) * 100);
              return (
                <div
                  key={roleKey}
                  style={{ width: `${pct}%` }}
                  className={`${r.barColor} h-full border-r border-background last:border-r-0 transition-all`}
                  title={`${r.label}: ${r.count} users (${Math.round((r.count / metrics.totalUsers) * 100)}%)`}
                />
              );
            })}
          </div>

          <div className="flex flex-wrap gap-2">
            {(Object.entries(metrics.roleMap) as [string, RoleInfo][]).map(([roleKey, r]) => (
              <button
                key={roleKey}
                type="button"
                onClick={() => onNavigateTab('users')}
                className="inline-flex items-center gap-2 rounded-lg border border-border bg-secondary/40 px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-primary/40 hover:bg-secondary cursor-pointer"
              >
                <span className={`size-2 rounded-full ${r.barColor}`} aria-hidden />
                <span>{r.label}</span>
                <Badge variant="outline" className="px-1.5 py-0 text-[10px] font-semibold">
                  {r.count}
                </Badge>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
