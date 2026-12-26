import React, { useState } from 'react';
import { useStore } from '../../context/StoreContext';
import {
  Sliders,
  Bell,
  CheckCircle2,
  Radio,
  Building2,
  ShieldCheck,
  Server,
  X
} from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';

interface AdminOverviewProps {
  onNavigateTab: (tab: string) => void;
  onOpenAddStore: () => void;
}

export const AdminOverview: React.FC<AdminOverviewProps> = ({
  onNavigateTab
}) => {
  const {
    stores,
    wholesalers,
    employees,
    auditLogs,
    addAuditLog,
    products,
    invoices,
    customers,
    activeStore,
    activeRole,
    userProfile
  } = useStore();

  const isSuperAdmin = activeRole === 'super_admin' || userProfile?.role === 'super_admin';

  // Feature Flags
  const [featureFlags, setFeatureFlags] = useState({
    whatsAppInvoices: true,
    realtimeSync: true,
    twoFactorAuth: true,
    escPosHardwareDriver: true,
    gstEWayBillSync: false,
    offlineIndexedDBCache: true,
    autoBackupHourly: true,
    smartInventoryAlerts: true
  });

  // Announcement State
  const [announcement, setAnnouncement] = useState('');
  const [announcementTarget, setAnnouncementTarget] = useState<'all' | 'retailers' | 'wholesalers' | 'staff'>('all');
  const [announcementPriority, setAnnouncementPriority] = useState<'info' | 'urgent' | 'tax_compliance'>('info');
  const [announcementPosted, setAnnouncementPosted] = useState(false);

  // Broadcast History
  const [broadcastHistory, setBroadcastHistory] = useState([
    {
      id: 'bc-1',
      target: 'all',
      priority: 'urgent',
      message: 'GST E-Way Bill 2.0 portal integration update scheduled for Sunday midnight.',
      timestamp: '2 hours ago',
      author: 'Platform Admin'
    },
    {
      id: 'bc-2',
      target: 'retailers',
      priority: 'info',
      message: 'New Wholesale Monsoon Catalog with 15% bulk discounts is now live.',
      timestamp: 'Yesterday',
      author: 'Wholesale Ops'
    }
  ]);

  const toggleFlag = (flag: keyof typeof featureFlags) => {
    const nextVal = !featureFlags[flag];
    setFeatureFlags(prev => ({ ...prev, [flag]: nextVal }));
    addAuditLog('Feature Flag Toggled', `Flag ${String(flag)} changed to ${nextVal}`);
  };

  const handlePostAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!announcement.trim()) return;

    const newBroadcast = {
      id: `bc-${Date.now()}`,
      target: announcementTarget,
      priority: announcementPriority,
      message: announcement.trim(),
      timestamp: 'Just now',
      author: 'Superadmin'
    };

    setBroadcastHistory(prev => [newBroadcast, ...prev]);
    setAnnouncementPosted(true);
    addAuditLog('Platform Broadcast Dispatched', `Target: ${announcementTarget} | Priority: ${announcementPriority} | Message: "${announcement}"`);

    setTimeout(() => {
      setAnnouncementPosted(false);
      setAnnouncement('');
    }, 3500);
  };

  const deleteBroadcast = (id: string) => {
    setBroadcastHistory(prev => prev.filter(b => b.id !== id));
    addAuditLog('Broadcast Notice Removed', `Deleted broadcast message ID ${id}`);
  };

  const storageKB = Math.round(
    (JSON.stringify(products).length +
      JSON.stringify(invoices).length +
      JSON.stringify(customers).length +
      JSON.stringify(auditLogs).length +
      JSON.stringify(wholesalers).length) / 1024
  );
  const quotaPct = Math.min(100, Math.max(2, Math.round((storageKB / 5120) * 100)));
  const onlineCount = stores.filter(s => s.status !== 'paused').length;
  const pausedCount = stores.filter(s => s.status === 'paused').length;
  const onlinePct = stores.length > 0 ? Math.round((onlineCount / stores.length) * 100) : 0;
  const activeFlagsCount = Object.values(featureFlags).filter(Boolean).length;
  const totalRecords = products.length + invoices.length + customers.length + wholesalers.length + employees.length;

  return (
    <div className="flex flex-col gap-6 tabular-nums">
      {/* 1. Operational Health & Progress Cards (app-1 Progress pattern) */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
            <CardTitle className="flex items-center gap-2 text-sm font-semibold">
              <Server className="size-4 text-primary" aria-hidden />
              <span>Workspace Data &amp; Sync</span>
            </CardTitle>
            <Badge variant="secondary" className="text-[10px]">
              {activeFlagsCount}/{Object.keys(featureFlags).length} Flags
            </Badge>
          </CardHeader>
          <CardContent className="space-y-3 text-xs">
            <div className="flex items-center justify-between gap-2 text-muted-foreground">
              <span>Active Store Tenant</span>
              <span className="truncate max-w-[150px] font-mono font-medium text-foreground">
                {activeStore?.name || 'None'}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 text-muted-foreground">
              <span>Indexed Entity Records</span>
              <span className="font-mono font-medium text-foreground">
                {totalRecords.toLocaleString('en-IN')}
              </span>
            </div>
            <div className="space-y-1.5 pt-1">
              <div className="flex items-center justify-between text-muted-foreground">
                <span>Local Cache Payload</span>
                <span className="font-mono font-medium text-foreground">{storageKB} KB / 5,120 KB</span>
              </div>
              <Progress value={quotaPct} aria-label="Local cache payload usage" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
            <CardTitle className="flex items-center gap-2 text-sm font-semibold">
              <Building2 className="size-4 text-primary" aria-hidden />
              <span>Branch Fleet Status</span>
            </CardTitle>
            <button
              type="button"
              onClick={() => onNavigateTab('stores')}
              className="text-xs font-medium text-primary hover:underline cursor-pointer"
            >
              View All ({stores.length})
            </button>
          </CardHeader>
          <CardContent className="space-y-3 text-xs">
            <div className="flex items-center justify-between gap-2 text-muted-foreground">
              <span>Active Online Stores</span>
              <span className="font-mono font-medium text-foreground">{onlineCount} Operational</span>
            </div>
            <div className="flex items-center justify-between gap-2 text-muted-foreground">
              <span>Paused Stores (Unpaid)</span>
              <span className={`font-mono font-medium ${pausedCount > 0 ? 'text-amber-500' : 'text-foreground'}`}>
                {pausedCount} Paused
              </span>
            </div>
            <div className="space-y-1.5 pt-1">
              <div className="flex items-center justify-between text-muted-foreground">
                <span>Fleet Availability</span>
                <span className="font-mono font-medium text-foreground">{onlinePct}%</span>
              </div>
              <Progress value={onlinePct} aria-label="Branch fleet availability" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
            <CardTitle className="flex items-center gap-2 text-sm font-semibold">
              <ShieldCheck className="size-4 text-primary" aria-hidden />
              <span>Security &amp; RBAC</span>
            </CardTitle>
            {isSuperAdmin && (
              <button
                type="button"
                onClick={() => onNavigateTab('security')}
                className="text-xs font-medium text-primary hover:underline cursor-pointer"
              >
                Configure
              </button>
            )}
          </CardHeader>
          <CardContent className="space-y-3 text-xs">
            <div className="flex items-center justify-between gap-2 text-muted-foreground">
              <span>2FA Admin Policy</span>
              <span className="font-medium text-foreground">
                {featureFlags.twoFactorAuth ? 'Enforced' : 'Optional'}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 text-muted-foreground">
              <span>Realtime Firestore Sync</span>
              <span className="font-medium text-foreground">
                {featureFlags.realtimeSync ? 'Enabled' : 'Paused'}
              </span>
            </div>
            <div className="space-y-1.5 pt-1">
              <div className="flex items-center justify-between text-muted-foreground">
                <span>Policy Coverage ({auditLogs.length} events)</span>
                <span className="font-mono font-medium text-foreground">
                  {featureFlags.twoFactorAuth ? '100%' : '50%'}
                </span>
              </div>
              <Progress
                value={featureFlags.twoFactorAuth ? 100 : 50}
                aria-label="Security policy coverage"
              />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 2. Two-column panel layout (app-1 lower grid: Feature Flags + Broadcast Feed) */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Left: Feature Flags Matrix */}
        <Card>
          <CardHeader className="flex flex-row items-start justify-between space-y-0">
            <div className="space-y-1">
              <CardTitle className="flex items-center gap-2">
                <Sliders className="size-4 text-primary" aria-hidden />
                <span>Enterprise Feature Flags</span>
              </CardTitle>
              <CardDescription>
                Toggle platform capabilities and canary rollouts in real-time
              </CardDescription>
            </div>
            <Badge variant="outline" className="shrink-0 text-[10px]">
              Dynamic Canary
            </Badge>
          </CardHeader>
          <CardContent className="flex flex-col gap-2.5">
            {Object.entries(featureFlags).map(([key, val]) => (
              <div
                key={key}
                className="flex items-center justify-between gap-3 rounded-lg border border-border bg-secondary/35 px-3.5 py-2.5 text-xs transition-colors hover:bg-secondary/60"
              >
                <div className="min-w-0">
                  <span className="block font-medium text-foreground capitalize">
                    {key.replace(/([A-Z])/g, ' $1')}
                  </span>
                  <span className="block text-[11px] text-muted-foreground">
                    {val ? 'Enabled across all active franchise terminals' : 'Disabled / Restricted'}
                  </span>
                </div>
                <button
                  id={`flag-toggle-${key}`}
                  type="button"
                  role="switch"
                  aria-checked={val}
                  onClick={() => toggleFlag(key as keyof typeof featureFlags)}
                  className={`flex h-6 w-11 shrink-0 items-center rounded-full p-1 transition-colors cursor-pointer ${
                    val ? 'justify-end bg-primary' : 'justify-start bg-muted-foreground/30'
                  }`}
                  title={val ? 'Click to disable' : 'Click to enable'}
                >
                  <span className="size-4 rounded-full bg-background shadow-sm" />
                </button>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Right: Broadcast Composer & Recent Broadcast Activity Feed */}
        <Card className="flex flex-col">
          <CardHeader className="flex flex-row items-start justify-between space-y-0">
            <div className="space-y-1">
              <CardTitle className="flex items-center gap-2">
                <Bell className="size-4 text-primary" aria-hidden />
                <span>Broadcast System Announcement</span>
              </CardTitle>
              <CardDescription>
                Instantly push critical alerts, tax compliance notices, or maintenance warnings
              </CardDescription>
            </div>
            <Badge variant="secondary" className="shrink-0 text-[10px]">
              POS &amp; Portals
            </Badge>
          </CardHeader>

          <CardContent className="flex flex-1 flex-col justify-between gap-5">
            <form onSubmit={handlePostAnnouncement} className="space-y-3 text-xs">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="block text-[11px] font-medium text-muted-foreground">
                    Target Audience
                  </label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(['all', 'retailers', 'wholesalers', 'staff'] as const).map(target => (
                      <button
                        key={target}
                        type="button"
                        onClick={() => setAnnouncementTarget(target)}
                        className={`rounded-md border px-2 py-1.5 text-[11px] font-medium capitalize transition-colors cursor-pointer ${
                          announcementTarget === target
                            ? 'border-primary bg-primary text-primary-foreground'
                            : 'border-border bg-secondary/40 text-muted-foreground hover:text-foreground'
                        }`}
                      >
                        {target}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[11px] font-medium text-muted-foreground">
                    Notice Priority
                  </label>
                  <div className="flex flex-col gap-1">
                    {(['info', 'urgent', 'tax_compliance'] as const).map(p => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setAnnouncementPriority(p)}
                        className={`w-full rounded-md border px-2.5 py-1 text-left text-[10px] font-semibold uppercase transition-colors cursor-pointer ${
                          announcementPriority === p
                            ? p === 'urgent'
                              ? 'border-destructive bg-destructive text-destructive-foreground'
                              : p === 'tax_compliance'
                              ? 'border-amber-500 bg-amber-500 text-slate-950'
                              : 'border-primary bg-primary text-primary-foreground'
                            : 'border-border bg-secondary/40 text-muted-foreground hover:text-foreground'
                        }`}
                      >
                        {p.replace('_', ' ')}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-[11px] font-medium text-muted-foreground">
                  Broadcast Message Body *
                </label>
                <textarea
                  value={announcement}
                  onChange={e => setAnnouncement(e.target.value)}
                  placeholder="e.g. GST E-Way Bill 2.0 portal maintenance scheduled at 11:00 PM tonight. Please sync pending invoices before 10:30 PM..."
                  rows={3}
                  className="w-full rounded-lg border border-input bg-background p-3 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>

              <Button type="submit" className="w-full">
                <Radio className="size-4" />
                <span>Dispatch Instant Broadcast</span>
              </Button>
            </form>

            {announcementPosted && (
              <div className="flex items-center gap-2 rounded-lg border border-primary/30 bg-primary/10 px-3 py-2.5 text-xs font-medium text-primary">
                <CheckCircle2 className="size-4 shrink-0" />
                <span>Broadcast dispatched successfully to active sessions and recorded in audit log.</span>
              </div>
            )}

            {/* Recent Broadcast Feed styled like app-1 Recent Activity */}
            <div className="border-t border-border pt-4">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-semibold text-foreground">
                  Recent Broadcast Feed
                </span>
                <Badge variant="outline" className="text-[10px]">
                  {broadcastHistory.length}
                </Badge>
              </div>
              <ol className="flex max-h-44 flex-col gap-3 overflow-y-auto pr-1">
                {broadcastHistory.map(b => {
                  const initials = b.author
                    .split(' ')
                    .map(word => word[0])
                    .join('')
                    .slice(0, 2)
                    .toUpperCase();
                  return (
                    <li key={b.id} className="flex items-start gap-3">
                      <Avatar className="size-8 shrink-0">
                        <AvatarFallback className="text-[10px] font-semibold">
                          {initials}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-xs font-medium text-foreground">{b.author}</span>
                          <Badge
                            variant={b.priority === 'urgent' ? 'destructive' : 'secondary'}
                            className="px-1.5 py-0 text-[9px] uppercase"
                          >
                            {b.priority}
                          </Badge>
                          <span className="text-[11px] text-muted-foreground">
                            · {b.target} · {b.timestamp}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs leading-snug text-muted-foreground">
                          {b.message}
                        </p>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="size-7 shrink-0 text-muted-foreground hover:text-destructive"
                        onClick={() => deleteBroadcast(b.id)}
                        title="Remove broadcast"
                        aria-label="Remove broadcast"
                      >
                        <X className="size-3.5" />
                      </Button>
                    </li>
                  );
                })}
              </ol>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
