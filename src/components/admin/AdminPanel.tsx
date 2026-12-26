import React, { useState, useEffect } from 'react';
import { useStore } from '../../context/StoreContext';
import { useAuth } from '../../context/AuthContext';
import {
  ShieldAlert,
  Sliders,
  Database,
  Building2,
  Users,
  Lock,
  Activity,
  Truck,
  ShieldCheck
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AdminOverview } from './AdminOverview';
import { AdminOverviewSummary } from './AdminOverviewSummary';
import { AdminStores } from './AdminStores';
import { AdminWholesalers } from './AdminWholesalers';
import { AdminUsersRBAC } from './AdminUsersRBAC';
import { AdminDatabaseSync } from './AdminDatabaseSync';
import { AdminSecurity } from './AdminSecurity';
import { AdminAuditTrail } from './AdminAuditTrail';
import { AdminClients } from './AdminClients';
import { AdminPanelSkeleton } from '../common/skeletons';
import { normalizeCanonicalRole } from '../../types';

export type AdminTab = 'overview' | 'clients' | 'stores' | 'wholesalers' | 'users' | 'database' | 'security' | 'audit';

interface AdminPanelProps {
  initialTab?: AdminTab;
  onTabChange?: (tab: AdminTab) => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({
  initialTab = 'overview',
  onTabChange
}) => {
  const {
    stores,
    wholesalers,
    employees,
    auditLogs,
    businessApplications,
    activeRole,
    isDataLoading
  } = useStore();
  const { userProfile, currentUser: rawAuthUser } = useAuth();
  const authUser = rawAuthUser;

  const isSuperAdmin =
    authUser?.email?.toLowerCase() === 'ellixorrr@gmail.com' ||
    authUser?.email?.toLowerCase() === 'joshiakash1712@gmail.com' ||
    authUser?.email?.toLowerCase() === 'superadmin@ellic.com' ||
    normalizeCanonicalRole(activeRole) === 'super_admin' ||
    normalizeCanonicalRole(userProfile?.role) === 'super_admin';

  const [activeTab, setActiveTab] = useState<AdminTab>(() => {
    if (!isSuperAdmin && (initialTab === 'security' || initialTab === 'database')) {
      return 'overview';
    }
    return initialTab;
  });

  useEffect(() => {
    if (initialTab) {
      if (!isSuperAdmin && (initialTab === 'security' || initialTab === 'database')) {
        setActiveTab('overview');
      } else {
        setActiveTab(initialTab);
      }
    }
  }, [initialTab, isSuperAdmin]);

  useEffect(() => {
    if (!isSuperAdmin && (activeTab === 'security' || activeTab === 'database')) {
      setActiveTab('overview');
    }
  }, [isSuperAdmin, activeTab]);

  const handleSelectTab = (tab: AdminTab) => {
    if (!isSuperAdmin && (tab === 'security' || tab === 'database')) {
      return;
    }
    setActiveTab(tab);
    if (onTabChange) {
      onTabChange(tab);
    }
  };

  const pendingAppsCount = businessApplications?.filter(a => a.status === 'pending').length || 0;

  const navTabs: { id: AdminTab; label: string; icon: React.ReactNode; badge?: number | string }[] = [
    { id: 'overview', label: 'Platform Console', icon: <Sliders className="size-4 shrink-0" /> },
    {
      id: 'clients',
      label: 'Clients & Subscriptions',
      icon: <Building2 className="size-4 shrink-0" />,
      badge: pendingAppsCount > 0 ? `${pendingAppsCount} Pending` : undefined
    },
    { id: 'stores', label: 'Stores & Franchises', icon: <Building2 className="size-4 shrink-0" />, badge: stores.length },
    {
      id: 'users',
      label: isSuperAdmin ? 'Crew & RBAC Governance' : 'Client & User Access',
      icon: <Users className="size-4 shrink-0" />,
      badge: employees.length
    },
    { id: 'wholesalers', label: 'Wholesale Hub', icon: <Truck className="size-4 shrink-0" />, badge: wholesalers.length },
    ...(isSuperAdmin ? [
      { id: 'database' as AdminTab, label: 'Database & Sync', icon: <Database className="size-4 shrink-0" /> },
      { id: 'security' as AdminTab, label: 'Security & Hardware', icon: <Lock className="size-4 shrink-0" /> }
    ] : []),
    { id: 'audit', label: 'Audit Trail', icon: <Activity className="size-4 shrink-0" />, badge: auditLogs.length }
  ];

  const onlineStoresCount = stores.filter(s => s.status !== 'paused').length;
  const activeEmployeesCount = employees.filter(e => e.status === 'active' || (e as any).active !== false).length;

  const summaryStats: {
    label: string;
    value: string;
    hint: string;
    tab: AdminTab;
    icon: React.ComponentType<{ className?: string }>;
    ariaLabel: string;
  }[] = [
    {
      label: 'Active Stores',
      value: `${stores.length}`,
      hint: `${onlineStoresCount} operational online`,
      tab: 'stores',
      icon: Building2,
      ariaLabel: `View Active Stores: ${stores.length} Stores`
    },
    {
      label: 'Wholesalers',
      value: `${wholesalers.length}`,
      hint: 'Connected supplier hubs',
      tab: 'wholesalers',
      icon: Truck,
      ariaLabel: `View Wholesalers: ${wholesalers.length} Suppliers`
    },
    {
      label: 'Roster Staff',
      value: `${employees.length}`,
      hint: `${activeEmployeesCount} active accounts`,
      tab: 'users',
      icon: Users,
      ariaLabel: `View Roster Staff: ${employees.length} Users`
    },
    {
      label: 'Compliance',
      value: '100%',
      hint: `${auditLogs.length} audit events logged`,
      tab: 'audit',
      icon: ShieldCheck,
      ariaLabel: 'View Compliance Audit Trail: 100% Audit'
    }
  ];

  if (isDataLoading) {
    return <AdminPanelSkeleton />;
  }

  return (
    <div key="admin-panel-ready" className="min-w-0 max-w-7xl mx-auto flex flex-col gap-6 pb-12 ellix-fade-in">
      {/* 1. Header bar matching app-1 dashboard layout */}
      <header className="flex flex-col gap-3 border-b border-border pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3 min-w-0">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm">
            <ShieldAlert className="size-5" aria-hidden />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="truncate text-xl font-semibold tracking-tight text-foreground">
                {isSuperAdmin ? 'Superadmin Control Center' : 'Ellic Admin Operations Console'}
              </h1>
              <Badge variant="secondary" className="text-[11px] font-medium">
                {isSuperAdmin ? 'Tenant Superuser (L1)' : 'Operational Admin (L2)'}
              </Badge>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              {isSuperAdmin
                ? 'Centralized governance for multi-store franchise stores, B2B supplier hubs, staff RBAC, and JSON backups.'
                : 'Operational governance for onboarding reviews, client subscriptions, and franchise store monitoring.'}
            </p>
          </div>
        </div>

        <Badge variant="outline" className="self-start sm:self-center shrink-0 font-mono text-[11px] text-muted-foreground">
          {authUser?.email || 'Platform Active'}
        </Badge>
      </header>

      {/* 2. Top 4-column stat row (app-1 Card layout) */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {summaryStats.map((stat) => {
          const Icon = stat.icon;
          return (
            <button
              key={stat.label}
              type="button"
              onClick={() => handleSelectTab(stat.tab)}
              aria-label={stat.ariaLabel}
              className="group text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xl cursor-pointer"
            >
              <Card className="h-full transition-colors hover:border-primary/40">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 p-5">
                  <CardTitle className="text-sm font-medium text-muted-foreground group-hover:text-foreground transition-colors">
                    {stat.label}
                  </CardTitle>
                  <Icon aria-hidden className="size-4 text-muted-foreground group-hover:text-primary transition-colors" />
                </CardHeader>
                <CardContent className="p-5 pt-0">
                  <p className="text-2xl font-semibold tabular-nums text-foreground">
                    {stat.value}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {stat.hint}
                  </p>
                </CardContent>
              </Card>
            </button>
          );
        })}
      </div>

      {/* 3. Sub-navigation tabs */}
      <nav
        aria-label="Admin console sections"
        className="flex items-center gap-1 rounded-xl border border-border bg-card p-1.5 overflow-x-auto no-scrollbar"
      >
        {navTabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleSelectTab(tab.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isActive
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground hover:bg-secondary/80'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
              {tab.badge !== undefined && (
                <span
                  className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-md tabular-nums ${
                    isActive
                      ? 'bg-primary-foreground/20 text-primary-foreground'
                      : 'bg-secondary text-muted-foreground'
                  }`}
                >
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* 4. Active sub-view content */}
      <div className="min-w-0">
        {activeTab === 'overview' && (
          <div className="flex flex-col gap-6">
            <AdminOverviewSummary onNavigateTab={handleSelectTab} />
            <AdminOverview
              onNavigateTab={(tab) => handleSelectTab(tab as AdminTab)}
              onOpenAddStore={() => handleSelectTab('stores')}
            />
          </div>
        )}

        {activeTab === 'clients' && <AdminClients />}

        {activeTab === 'stores' && <AdminStores />}

        {activeTab === 'wholesalers' && <AdminWholesalers />}

        {activeTab === 'users' && <AdminUsersRBAC />}

        {activeTab === 'database' && <AdminDatabaseSync />}

        {activeTab === 'security' && <AdminSecurity />}

        {activeTab === 'audit' && <AdminAuditTrail />}
      </div>
    </div>
  );
};
