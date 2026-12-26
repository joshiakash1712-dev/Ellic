import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useStore } from '../../context/StoreContext';
import { useAuth } from '../../context/AuthContext';
import { ActiveModule, normalizeCanonicalRole } from '../../types';
import { EllixConnectLogo } from '../branding/EllixConnectLogo';
import {
  LayoutDashboard,
  Receipt,
  Package,
  Users,
  BarChart3,
  ShieldCheck,
  Building2,
  Sliders,
  Zap,
  Palette,
  Menu,
  X,
  Store as StoreIcon,
  Truck,
  ShieldAlert,
  AlertTriangle,
  ChevronRight,
  Wifi,
  WifiOff,
  CheckCircle2,
  Sparkles,
  Settings,
  Moon,
  Sun,
  Database,
  Lock,
  Activity,
  Compass,
  LogIn,
  LogOut,
  Smartphone,
  Mail,
  KeyRound,
  Globe,
  Bot,
  LifeBuoy,
  ShoppingBag
} from 'lucide-react';

interface SidebarProps {
  activeView: string;
  onSelectView: (view: string) => void;
  isMobileDrawerOpen?: boolean;
  onCloseMobileDrawer?: () => void;
  onOpenMobileDrawer?: () => void;
  onNavigateToWebsite?: () => void;
}

interface NavItem {
  id: string;
  label: string;
  shortLabel?: string;
  icon: React.ReactNode;
  badge?: string;
  count?: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeView,
  onSelectView,
  isMobileDrawerOpen = false,
  onCloseMobileDrawer = () => {},
  onOpenMobileDrawer = () => {},
  onNavigateToWebsite
}) => {
  const {
    isDemoMode,
    activeModule,
    setActiveModule,
    activeStore,
    setActiveStore,
    stores,
    activeRole,
    currentUser: storeUser,
    products,
    invoices,
    suppliers,
    employees,
    restockOrders,
    wholesalerProducts,
    connections,
    businessApplications,
    setIsSettingsModalOpen
  } = useStore();

  const {
    currentUser: rawAuthUser,
    userProfile: rawUserProfile,
    openAuthModal
  } = useAuth();

  const authUser = isDemoMode ? null : rawAuthUser;
  const userProfile = isDemoMode ? null : rawUserProfile;

  const [showStorePickerInDrawer, setShowStorePickerInDrawer] = React.useState(false);

  const canonicalRole = normalizeCanonicalRole(activeRole);
  const isCrew = canonicalRole === 'crew';
  const isSuperAdmin =
    canonicalRole === 'super_admin' ||
    normalizeCanonicalRole(userProfile?.role) === 'super_admin';
  const isPlatformAdmin = isSuperAdmin || canonicalRole === 'ellix_admin' || normalizeCanonicalRole(userProfile?.role) === 'ellix_admin';
  const isWholesaler = canonicalRole === 'wholesaler_admin';

  const allowedStores = isCrew
    ? stores.filter(s => (storeUser?.assignedStoreIds || []).includes(s.id))
    : stores;

  const validInvoices = React.useMemo(
    () => invoices.filter(inv => inv.status !== 'voided'),
    [invoices]
  );

  const outOfStockCount = products.filter(p => p.stock === 0).length;
  const lowStockCount = products.filter(p => p.stock <= p.minThreshold).length;

  const checklistStorageKey = `ellic_setup_checklist_${activeStore?.id || 'default'}`;
  const reportsVisitedKey = `ellic_setup_reports_${activeStore?.id || 'default'}`;
  const [checklistDismissed, setChecklistDismissed] = React.useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return window.localStorage.getItem(`ellic_setup_checklist_${activeStore?.id || 'default'}`) === 'true';
    } catch {
      return false;
    }
  });
  const [hasVisitedReports, setHasVisitedReports] = React.useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return window.localStorage.getItem(`ellic_setup_reports_${activeStore?.id || 'default'}`) === 'true';
    } catch {
      return false;
    }
  });

  React.useEffect(() => {
    if (activeView === 'reports' && !hasVisitedReports) {
      setHasVisitedReports(true);
      try {
        window.localStorage.setItem(reportsVisitedKey, 'true');
      } catch {
        // ignore storage errors
      }
    }
  }, [activeView, hasVisitedReports, reportsVisitedKey]);

  const handleDismissChecklist = () => {
    setChecklistDismissed(true);
    try {
      window.localStorage.setItem(checklistStorageKey, 'true');
    } catch {
      // ignore storage errors
    }
  };

  const setupSteps = [
    {
      id: 'inventory',
      num: 1,
      title: 'Add your products',
      done: products.length > 0,
      targetView: 'inventory'
    },
    {
      id: 'pos',
      num: 2,
      title: 'Create your first bill',
      done: validInvoices.length > 0,
      targetView: 'pos'
    },
    {
      id: 'reports',
      num: 3,
      title: 'Print, PDF & track GST',
      done: validInvoices.length > 0 && hasVisitedReports,
      targetView: 'reports'
    }
  ];
  const completedStepsCount = setupSteps.filter(s => s.done).length;
  const setupProgressPct = Math.round((completedStepsCount / setupSteps.length) * 100);

  const retailerItems: NavItem[] = isCrew ? [
    { id: 'pos', label: 'POS Billing', shortLabel: 'POS', icon: <Receipt className="w-5 h-5" /> },
    { id: 'inventory', label: 'Inventory & Stock', shortLabel: 'Stock', icon: <Package className="w-5 h-5" />, count: products.length },
    { id: 'my_sales', label: 'My Sales', shortLabel: 'My Sales', icon: <Receipt className="w-5 h-5" /> }
  ] : [
    { id: 'dashboard', label: 'Dashboard', shortLabel: 'Home', icon: <LayoutDashboard className="w-5 h-5" /> },
    { id: 'pos', label: 'POS Billing', shortLabel: 'POS', icon: <Receipt className="w-5 h-5" /> },
    { id: 'inventory', label: 'Inventory & Stock', shortLabel: 'Stock', icon: <Package className="w-5 h-5" />, count: products.length },
    { id: 'crm', label: 'Customers & Khata', shortLabel: 'Customers', icon: <Users className="w-5 h-5" /> },
    { id: 'suppliers', label: 'Store Suppliers', shortLabel: 'Suppliers', icon: <Truck className="w-5 h-5" />, count: suppliers.length },
    { id: 'reports', label: 'Reports & GST', shortLabel: 'Reports', icon: <BarChart3 className="w-5 h-5" /> },
    { id: 'templates', label: 'Invoice Templates', shortLabel: 'Templates', icon: <Palette className="w-5 h-5" /> },
    { id: 'employees', label: 'Store Crew & Roles', shortLabel: 'Crew', icon: <ShieldCheck className="w-5 h-5" /> },
    { id: 'journey_map', label: 'Customer Journey Map', shortLabel: 'Journey', icon: <Compass className="w-5 h-5" /> }
  ];

  const wholesalerItems: NavItem[] = [
    { id: 'wholesaler_portal', label: 'Orders & Quotes', shortLabel: 'Orders', icon: <Zap className="w-5 h-5" />, count: restockOrders.length },
    { id: 'wholesaler_catalog', label: 'Bulk Catalog', shortLabel: 'Catalog', icon: <Package className="w-5 h-5" />, count: wholesalerProducts.length },
    { id: 'wholesaler_retailers', label: 'Connected Retailers', shortLabel: 'Retailers', icon: <Building2 className="w-5 h-5" />, count: connections.length },
    { id: 'wholesaler_sla', label: 'Performance SLA', shortLabel: 'SLA', icon: <Activity className="w-5 h-5" /> }
  ];

  const pendingAppsCount = businessApplications?.filter(a => a.status === 'pending').length || 0;

  const adminItems: NavItem[] = [
    { id: 'admin_overview', label: 'Platform Console', shortLabel: 'Console', icon: <Sliders className="w-5 h-5" /> },
    {
      id: 'admin_clients',
      label: 'Clients & Subscriptions',
      shortLabel: 'Clients',
      icon: <Building2 className="w-5 h-5" />,
      badge: pendingAppsCount > 0 ? `${pendingAppsCount} Pending` : undefined
    },
    { id: 'admin_stores', label: 'Stores & Franchises', shortLabel: 'Stores', icon: <StoreIcon className="w-5 h-5" />, count: stores.length },
    {
      id: 'admin_users',
      label: isSuperAdmin ? 'Crew & RBAC Governance' : 'Client & User Access',
      shortLabel: 'Users & RBAC',
      icon: <Users className="w-5 h-5" />,
      count: employees.length
    },
    { id: 'admin_wholesalers', label: 'Wholesale B2B Hub', shortLabel: 'Wholesale', icon: <Truck className="w-5 h-5" /> },
    ...(isSuperAdmin ? [
      { id: 'admin_database', label: 'Database & Sync', shortLabel: 'Database', icon: <Database className="w-5 h-5" /> },
      { id: 'admin_security', label: 'Security & 2FA Governance', shortLabel: 'Security', icon: <Lock className="w-5 h-5" /> }
    ] : []),
    { id: 'admin_audit', label: 'Compliance Audit Trail', shortLabel: 'Audit', icon: <Activity className="w-5 h-5" /> },
    { id: 'journey_map', label: 'Customer Journey Map', shortLabel: 'Journey', icon: <Compass className="w-5 h-5" /> }
  ];

  const customerItems: NavItem[] = [
    { id: 'customer_catalog', label: 'Product Catalog', shortLabel: 'Catalog', icon: <ShoppingBag className="w-5 h-5" />, count: products.length },
    { id: 'customer_stores', label: 'Nearby Stores', shortLabel: 'Stores', icon: <StoreIcon className="w-5 h-5" />, count: stores.length },
    { id: 'customer_orders', label: 'My Orders & QR', shortLabel: 'Orders', icon: <Receipt className="w-5 h-5" /> },
    { id: 'journey_map', label: 'Customer Journey Map', shortLabel: 'Journey', icon: <Compass className="w-5 h-5" /> }
  ];

  const items =
    activeModule === 'retailer'
      ? retailerItems
      : activeModule === 'wholesaler'
      ? wholesalerItems
      : activeModule === 'customer'
      ? customerItems
      : adminItems;

  // Primary mobile bottom navigation items
  const primaryBottomNavItems = items.slice(0, 4);

  const isEllixAdmin = canonicalRole === 'ellix_admin';
  const isCustomer = canonicalRole === 'customer';

  const modulesList: { id: ActiveModule; label: string; icon: React.ReactNode }[] = [
    ...(!isWholesaler && !isEllixAdmin && !isCustomer ? [{ id: 'retailer' as ActiveModule, label: 'Store', icon: <StoreIcon className="w-3.5 h-3.5" /> }] : []),
    ...(!isCrew && !isEllixAdmin && !isCustomer ? [{ id: 'wholesaler' as ActiveModule, label: 'Wholesale', icon: <Truck className="w-3.5 h-3.5" /> }] : []),
    ...((isDemoMode || isPlatformAdmin || isCustomer) ? [{ id: 'customer' as ActiveModule, label: 'Customer', icon: <ShoppingBag className="w-3.5 h-3.5" /> }] : []),
    ...((isDemoMode || isPlatformAdmin) ? [{ id: 'admin' as ActiveModule, label: 'Admin', icon: <ShieldAlert className="w-3.5 h-3.5" /> }] : [])
  ];

  // Close mobile drawer on Escape key
  React.useEffect(() => {
    if (!isMobileDrawerOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCloseMobileDrawer();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isMobileDrawerOpen, onCloseMobileDrawer]);

  // Arrow key navigation between sidebar items & leap to main workstage
  const handleNavKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    index: number,
    itemList: NavItem[]
  ) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      const nextIndex = (index + 1) % itemList.length;
      const nextEl = document.getElementById(`nav-desktop-${itemList[nextIndex].id}`);
      nextEl?.focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      const prevIndex = (index - 1 + itemList.length) % itemList.length;
      const prevEl = document.getElementById(`nav-desktop-${itemList[prevIndex].id}`);
      prevEl?.focus();
    } else if (e.key === 'Home') {
      e.preventDefault();
      const firstEl = document.getElementById(`nav-desktop-${itemList[0].id}`);
      firstEl?.focus();
    } else if (e.key === 'End') {
      e.preventDefault();
      const lastEl = document.getElementById(`nav-desktop-${itemList[itemList.length - 1].id}`);
      lastEl?.focus();
    } else if (e.key === 'ArrowRight') {
      // Leap into main workstage
      e.preventDefault();
      const workstage = document.getElementById('main-workstage');
      if (workstage) {
        const primary = workstage.querySelector<HTMLElement>(
          'input[type="text"]:not([disabled]), input[type="search"]:not([disabled]), button:not([disabled])'
        );
        if (primary) {
          primary.focus();
        } else {
          workstage.focus();
        }
      }
    }
  };

  return (
    <>
      {/* ------------------------------------------------------------- */}
      {/* 1. DESKTOP SIDEBAR (md:flex)                                  */}
      {/* ------------------------------------------------------------- */}
      <aside
        id="sidebar-nav"
        tabIndex={-1}
        role="navigation"
        aria-label="Sidebar Navigation"
        className="hidden md:flex w-[240px] shrink-0 h-[100dvh] max-h-[100dvh] bg-sidebar border-r border-sidebar-border text-sidebar-foreground p-2.5 flex-col min-h-0 relative overflow-hidden outline-none select-none z-30"
      >
        
        {/* ============================================================= */}
        {/* REGION 1: BRANDING & STORE SELECTOR (Fixed Header, shrink-0)   */}
        {/* ============================================================= */}
        <div className="shrink-0 flex flex-col space-y-1.5 pb-2 border-b border-sidebar-border">
          {/* Ellic Brand Wordmark Header (only shown once in desktop sidebar) */}
          <div className="flex items-center justify-between shrink-0 px-0.5 py-0.5">
            {onNavigateToWebsite ? (
              <button
                type="button"
                onClick={onNavigateToWebsite}
                className="flex items-center gap-2 cursor-pointer hover:opacity-90 transition-opacity"
                title={isDemoMode ? 'Exit Demo to Website' : 'Return to Website'}
              >
                <EllixConnectLogo size="sm" alt="Ellic" />
              </button>
            ) : (
              <EllixConnectLogo size="sm" alt="Ellic" />
            )}
            {isDemoMode && (
              <span className="text-[10px] font-mono text-emerald-500 bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">
                Demo
              </span>
            )}
          </div>

          {/* Active Store / Executive Admin Profile Pill */}
          {activeModule === 'admin' ? (
            <div className="flex items-center gap-2 p-1.5 rounded-xl bg-card border border-border shrink-0">
              <div className="w-7 h-7 rounded-lg bg-primary text-primary-foreground flex items-center justify-center font-black text-xs shrink-0">
                <ShieldAlert className="w-3.5 h-3.5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-bold text-foreground truncate">
                  {isSuperAdmin ? 'Superadmin Hub' : 'Platform Operations'}
                </div>
                <div className="text-[10px] text-muted-foreground font-semibold truncate flex items-center gap-1.5 mt-0.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                  <span>Root Governance · {stores.length} Outlets</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2 p-1.5 rounded-xl bg-card border border-border shrink-0">
              <div className="w-7 h-7 rounded-lg bg-primary text-primary-foreground flex items-center justify-center font-bold text-xs shrink-0">
                {activeStore?.name?.slice(0, 2).toUpperCase() || '--'}
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-bold text-foreground truncate">{activeStore?.name || 'No Store Assigned'}</div>
                <div className="text-[10px] text-muted-foreground font-semibold truncate flex items-center gap-1.5 mt-0.5">
                  <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${activeStore ? 'bg-emerald-500' : 'bg-muted-foreground'}`} />
                  <span>
                    {activeStore
                      ? `${isCrew ? 'Assigned Store' : 'Active Store'} · ${activeStore.city || 'India'}`
                      : 'No authorized store'}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Primary Workspace Switcher (Desktop Sidebar) */}
          {modulesList.length > 1 && (
            <div
              className="grid gap-1 p-0.5 rounded-lg bg-background border border-border shrink-0"
              style={{ gridTemplateColumns: `repeat(${Math.min(modulesList.length, 4)}, minmax(0, 1fr))` }}
            >
              {modulesList.map(mod => {
                const isActive = activeModule === mod.id;
                return (
                  <button
                    key={mod.id}
                    onClick={() => setActiveModule(mod.id)}
                    className={`min-h-[30px] flex items-center justify-center gap-1 py-1 px-1 rounded-md text-[10px] font-bold transition-all truncate ${
                      isActive
                        ? 'bg-primary text-primary-foreground shadow-sm'
                        : 'text-muted-foreground hover:text-foreground hover:bg-accent'
                    }`}
                  >
                    {mod.icon}
                    <span className="truncate">{mod.label}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* ============================================================= */}
        {/* REGION 2: INDEPENDENTLY SCROLLABLE NAVIGATION (flex-1 min-h-0) */}
        {/* ============================================================= */}
        <nav
          aria-label={`${activeModule} navigation links`}
          className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden py-1.5 space-y-0.5 pr-1 focus:outline-none [scrollbar-width:thin] [scrollbar-color:rgba(161,161,170,0.3)_transparent] hover:[scrollbar-color:rgba(161,161,170,0.5)_transparent]"
        >
          <div className="px-2 py-0.5 text-[10px] lg:text-[11px] uppercase font-bold tracking-wider text-muted-foreground sticky top-0 bg-sidebar/95 backdrop-blur-sm z-10">
            {activeModule.toUpperCase()} NAVIGATION
          </div>

          {items.map((item, index) => {
            const isActive =
              activeView === item.id ||
              (item.id === 'admin_overview' && (activeView === 'admin_dashboard' || activeView === 'overview' || activeView === 'admin_overview')) ||
              (item.id === `admin_${activeView}`);
            return (
              <button
                key={item.id}
                id={`nav-desktop-${item.id}`}
                onClick={() => onSelectView(item.id)}
                onKeyDown={(e) => handleNavKeyDown(e, index, items)}
                aria-current={isActive ? 'page' : undefined}
                aria-selected={isActive}
                className={`w-full min-h-[34px] flex items-center justify-between px-2.5 py-1.5 rounded-xl text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none ${
                  isActive
                    ? 'bg-primary text-primary-foreground shadow-xs font-bold'
                    : 'text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="shrink-0">{item.icon}</span>
                  <span className="truncate">{item.label}</span>
                </div>

                {item.badge && (
                  <span className={`text-[10px] font-black px-1.5 py-0.5 rounded-md border shrink-0 ${
                    isActive
                      ? 'bg-primary-foreground/15 text-primary-foreground border-primary-foreground/25'
                      : 'bg-secondary text-secondary-foreground border-border'
                  }`}>
                    {item.badge}
                  </span>
                )}
                {item.count !== undefined && (
                  <span className={`text-[11px] font-bold px-1.5 py-0.5 rounded-md tabular-nums shrink-0 ${
                    isActive ? 'bg-primary-foreground/20 text-primary-foreground' : 'bg-secondary text-muted-foreground'
                  }`}>
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* ============================================================= */}
        {/* REGION 3: STORE SETUP CHECKLIST & COMPACT UTILITY FOOTER      */}
        {/* ============================================================= */}
        <div className="shrink-0 pt-2 border-t border-sidebar-border space-y-2">
          {/* Honest Inventory Stock Status (Only shown when catalog has items) */}
          {activeModule === 'retailer' && products.length > 0 && (
            <button
              id="btn-sidebar-actions-required"
              onClick={() => onSelectView('inventory')}
              className={`w-full p-2 rounded-xl border text-left transition-all group flex items-center justify-between ${
                lowStockCount > 0
                  ? 'bg-amber-500/10 hover:bg-amber-500/15 border-amber-500/30 hover:border-amber-500/50'
                  : 'bg-card hover:bg-accent border-border'
              }`}
              title={lowStockCount > 0 ? 'View items requiring replenishment' : 'All catalog items stocked'}
            >
              <div className="flex items-center gap-2 min-w-0">
                <div
                  className={`p-1 rounded-md shrink-0 ${
                    lowStockCount > 0
                      ? 'bg-amber-500/20 text-amber-400'
                      : 'bg-emerald-500/15 text-emerald-500'
                  }`}
                >
                  {lowStockCount > 0 ? (
                    <AlertTriangle className="w-3.5 h-3.5" />
                  ) : (
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  )}
                </div>
                <div className="min-w-0">
                  <div
                    className={`text-[11px] font-bold truncate ${
                      lowStockCount > 0 ? 'text-amber-300' : 'text-foreground'
                    }`}
                  >
                    {lowStockCount > 0
                      ? `${lowStockCount} Need Restock`
                      : `${products.length} SKUs Stocked`}
                  </div>
                  <div className="text-[10px] text-muted-foreground truncate">
                    {lowStockCount > 0
                      ? outOfStockCount > 0
                        ? `${outOfStockCount} out of stock · review`
                        : 'Below safety threshold'
                      : 'All above min threshold'}
                  </div>
                </div>
              </div>
              <ChevronRight className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
            </button>
          )}

          {/* Store Setup To-Do Checklist (Bottom of Sidebar) */}
          {activeModule === 'retailer' && !isCrew && !checklistDismissed && (
            <div
              id="sidebar-store-setup-checklist"
              className="p-2.5 rounded-xl bg-card border border-border space-y-2"
            >
              <div className="flex items-center justify-between gap-1.5">
                <div className="text-[11px] font-bold text-foreground flex items-center gap-1.5 min-w-0">
                  <span className="truncate">Store Setup</span>
                  <span className="text-[10px] font-mono text-muted-foreground tabular-nums shrink-0">
                    {completedStepsCount}/3
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleDismissChecklist}
                  className="p-0.5 rounded text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
                  title="Dismiss setup checklist"
                  aria-label="Dismiss setup checklist"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="w-full h-1 rounded-full bg-secondary overflow-hidden">
                <div
                  className="h-full bg-primary transition-all duration-300"
                  style={{ width: `${setupProgressPct}%` }}
                />
              </div>

              <div className="space-y-1">
                {setupSteps.map((step) => {
                  const isCurrent = activeView === step.targetView;
                  return (
                    <button
                      key={step.id}
                      id={`btn-setup-step-${step.id}`}
                      type="button"
                      onClick={() => {
                        if (step.id === 'reports') {
                          setHasVisitedReports(true);
                          try {
                            window.localStorage.setItem(reportsVisitedKey, 'true');
                          } catch {
                            // ignore
                          }
                        }
                        onSelectView(step.targetView);
                      }}
                      className={`w-full flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg text-[11px] text-left transition-colors ${
                        isCurrent
                          ? 'bg-accent text-foreground font-semibold'
                          : 'text-muted-foreground hover:bg-accent hover:text-foreground'
                      }`}
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <span
                          className={`w-4 h-4 rounded-full text-[10px] font-bold flex items-center justify-center shrink-0 ${
                            step.done
                              ? 'bg-emerald-500/20 text-emerald-500 border border-emerald-500/40'
                              : 'bg-secondary text-muted-foreground border border-border'
                          }`}
                        >
                          {step.done ? <CheckCircle2 className="w-3 h-3" /> : step.num}
                        </span>
                        <span className={`truncate ${step.done ? 'line-through text-muted-foreground' : ''}`}>
                          {step.title}
                        </span>
                      </span>
                      <ChevronRight className="w-3 h-3 text-muted-foreground shrink-0" />
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Sign In button only when unauthenticated & not in demo */}
          {!authUser && !isDemoMode && (
            <button
              id="btn-sidebar-sign-in"
              onClick={() => openAuthModal('login')}
              className="w-full min-h-[34px] py-1.5 px-3 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-bold flex items-center justify-center gap-2 transition-all"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Sign In</span>
            </button>
          )}

          {/* Bottom Utility Row: Website / Exit Demo + Settings */}
          <div className="flex items-center gap-1.5">
            {onNavigateToWebsite && (
              <button
                id={isDemoMode ? 'btn-sidebar-exit-demo' : 'btn-sidebar-website'}
                onClick={onNavigateToWebsite}
                className={`flex-1 min-h-[34px] flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                  isDemoMode
                    ? 'bg-rose-600/15 hover:bg-rose-600 border-rose-500/30 text-rose-400 hover:text-white'
                    : 'bg-card hover:bg-accent border-border text-foreground'
                }`}
                title={isDemoMode ? 'Exit Demo' : 'Return to Website'}
              >
                {isDemoMode ? <LogOut className="w-3.5 h-3.5" /> : <Globe className="w-3.5 h-3.5 text-muted-foreground" />}
                <span>{isDemoMode ? 'Exit Demo' : 'Website'}</span>
              </button>
            )}

            <button
              id="btn-sidebar-settings"
              onClick={() => setIsSettingsModalOpen(true)}
              className="flex-1 min-h-[34px] flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold text-foreground bg-card hover:bg-accent border border-border transition-all"
              title="Open Settings (Profile, Language & Shortcuts)"
            >
              <Settings className="w-3.5 h-3.5 text-muted-foreground" />
              <span>Settings</span>
            </button>
          </div>
        </div>
      </aside>

      {/* ------------------------------------------------------------- */}
      {/* 2. ANDROID MATERIAL 3 COLLAPSIBLE NAVIGATION DRAWER (MOBILE)  */}
      {/* ------------------------------------------------------------- */}
      <AnimatePresence>
        {isMobileDrawerOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Mobile Navigation Menu"
            className="fixed inset-0 z-50 md:hidden flex"
          >
            
            {/* Scrim / Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={onCloseMobileDrawer}
              className="fixed inset-0 bg-black/70"
              aria-hidden="true"
            />

            {/* Navigation Drawer Surface with Touch Swipe-to-Dismiss */}
            <motion.div
              id="android-navigation-drawer"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 26, stiffness: 280 }}
              drag="x"
              dragConstraints={{ left: -310, right: 0 }}
              dragElastic={{ left: 0.15, right: 0 }}
              dragSnapToOrigin={false}
              onDragEnd={(_event, info) => {
                // If swiped left by 60px or with negative velocity, dismiss drawer
                if (info.offset.x < -60 || info.velocity.x < -200) {
                  onCloseMobileDrawer();
                }
              }}
              className="relative w-[310px] max-w-[85vw] bg-sidebar border-r border-sidebar-border text-sidebar-foreground shadow-2xl flex flex-col justify-between z-10 overflow-y-auto touch-pan-y"
            >
              {/* Swipe Left Handle Affordance on drawer edge */}
              <div className="absolute right-1.5 top-1/2 -translate-y-1/2 w-1 h-12 rounded-full bg-border pointer-events-none" />

              <div className="p-4 space-y-4">
                
                {/* Drawer Header */}
                <div className="flex items-center justify-between pb-3 border-b border-sidebar-border">
                  <div className="flex items-center gap-2">
                    <EllixConnectLogo size="sm" alt="Ellic Android Business OS" />
                  </div>

                  <button
                    id="btn-close-drawer"
                    onClick={onCloseMobileDrawer}
                    className="min-w-[48px] min-h-[48px] p-3 rounded-xl text-muted-foreground hover:text-foreground hover:bg-accent active:scale-95 transition-all flex items-center justify-center"
                    aria-label="Close navigation drawer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Active Store & Role Summary Card */}
                {activeModule === 'admin' ? (
                  <div className="p-3.5 rounded-xl bg-card border border-border space-y-2">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-lg bg-primary text-primary-foreground flex items-center justify-center font-black text-xs shrink-0">
                        <ShieldAlert className="w-5 h-5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold text-foreground truncate">
                          {isSuperAdmin ? 'Superadmin Control Hub' : 'Platform Operations'}
                        </div>
                        <div className="text-[10px] text-muted-foreground font-semibold truncate flex items-center gap-1 mt-0.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                          <span>Root Governance · {stores.length} Outlets</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="p-3 rounded-xl bg-card border border-border shadow-md space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 min-w-0">
                        <div className="w-8 h-8 rounded-lg bg-primary text-primary-foreground flex items-center justify-center font-extrabold text-xs shrink-0">
                          {activeStore?.name?.slice(0, 2).toUpperCase() || '--'}
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-foreground truncate">{activeStore?.name || 'No Store Assigned'}</div>
                          <div className="text-[10px] text-muted-foreground truncate">
                            {activeStore ? `${activeStore.city || 'India'} • ${activeRole.replace('_', ' ')}` : activeRole.replace('_', ' ')}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Switch Store Button if Retailer */}
                    {activeModule === 'retailer' && (
                      <div>
                        <button
                          onClick={() => setShowStorePickerInDrawer(!showStorePickerInDrawer)}
                          className="w-full min-h-[48px] mt-1 py-2.5 px-3 rounded-lg bg-secondary hover:bg-accent text-foreground text-[11px] font-semibold flex items-center justify-between border border-border"
                        >
                          <span className="flex items-center gap-1.5">
                            <Building2 className="w-3.5 h-3.5 text-muted-foreground" />
                            <span>Switch Active Store</span>
                          </span>
                          <ChevronRight className={`w-4 h-4 transition-transform ${showStorePickerInDrawer ? 'rotate-90' : ''}`} />
                        </button>

                        {showStorePickerInDrawer && (
                          <div className="mt-2 space-y-1.5 pt-1 border-t border-border">
                            {allowedStores.length === 0 ? (
                              <div className="px-3 py-2 text-[11px] text-muted-foreground">
                                No authorized stores available.
                              </div>
                            ) : (
                              allowedStores.map(st => (
                                <button
                                  key={st.id}
                                  onClick={() => {
                                    setActiveStore(st);
                                    setShowStorePickerInDrawer(false);
                                  }}
                                  className={`w-full min-h-[48px] text-left px-3 py-2.5 rounded-lg text-[11px] flex items-center justify-between transition-colors ${
                                    activeStore?.id === st.id
                                      ? 'bg-accent text-foreground font-bold border border-border'
                                      : 'text-muted-foreground hover:bg-accent hover:text-foreground'
                                  }`}
                                >
                                  <span className="truncate">{st.name}</span>
                                  {activeStore?.id === st.id && <CheckCircle2 className="w-4 h-4 text-foreground shrink-0" />}
                                </button>
                              ))
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* Module Switcher Tabs (Android Segmented Button) */}
                {!isCrew && modulesList.length > 1 && (
                  <div className="space-y-1.5">
                    <div className="text-[10px] uppercase font-bold tracking-wider text-muted-foreground px-1">
                      System Mode
                    </div>
                    <div
                      className="grid gap-1 bg-background p-1 rounded-xl border border-border"
                      style={{ gridTemplateColumns: `repeat(${modulesList.length}, minmax(0, 1fr))` }}
                    >
                      {modulesList.map(mod => (
                        <button
                          key={mod.id}
                          onClick={() => {
                            setActiveModule(mod.id);
                          }}
                          className={`min-h-[48px] min-w-[48px] flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-lg text-[11px] font-bold transition-all ${
                            activeModule === mod.id
                              ? 'bg-primary text-primary-foreground shadow-md'
                              : 'text-muted-foreground hover:text-foreground'
                          }`}
                        >
                          {mod.icon}
                          <span>{mod.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Main Drawer Links */}
                <div className="space-y-1.5 pt-2">
                  <div className="text-[10px] uppercase font-bold tracking-wider text-muted-foreground px-1">
                    {activeModule.toUpperCase()} VIEWS
                  </div>

                  {items.map(item => {
                    const isActive =
                      activeView === item.id ||
                      (item.id === 'admin_overview' && (activeView === 'admin_dashboard' || activeView === 'overview' || activeView === 'admin_overview')) ||
                      (item.id === `admin_${activeView}`);
                    return (
                      <button
                        key={item.id}
                        id={`drawer-nav-${item.id}`}
                        onClick={() => {
                          onSelectView(item.id);
                          onCloseMobileDrawer();
                        }}
                        className={`w-full min-h-[48px] flex items-center justify-between px-3.5 py-3 rounded-xl text-xs font-semibold transition-colors ${
                          isActive
                            ? 'bg-primary text-primary-foreground font-bold shadow-xs'
                            : 'text-sidebar-foreground/80 hover:bg-sidebar-accent active:bg-sidebar-accent'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-lg ${isActive ? 'bg-primary-foreground/15 text-primary-foreground' : 'bg-secondary text-muted-foreground'}`}>
                            {item.icon}
                          </div>
                          <span className="text-xs">{item.label}</span>
                        </div>

                        {item.count !== undefined && (
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            isActive ? 'bg-primary-foreground/20 text-primary-foreground' : 'bg-secondary text-muted-foreground'
                          }`}>
                            {item.count}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

              </div>

              {/* Drawer Bottom Utility & Store Setup Checklist */}
              <div className="p-4 border-t border-sidebar-border bg-background/60 space-y-3">
                {activeModule === 'retailer' && !isCrew && !checklistDismissed && (
                  <div className="p-3 rounded-xl bg-card border border-border space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-foreground">Store Setup · {completedStepsCount}/3</span>
                      <button
                        type="button"
                        onClick={handleDismissChecklist}
                        className="p-1 rounded text-muted-foreground hover:text-foreground"
                        aria-label="Dismiss setup checklist"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="space-y-1">
                      {setupSteps.map((step) => (
                        <button
                          key={step.id}
                          type="button"
                          onClick={() => {
                            if (step.id === 'reports') {
                              setHasVisitedReports(true);
                            }
                            onSelectView(step.targetView);
                            onCloseMobileDrawer();
                          }}
                          className="w-full min-h-[38px] flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs text-foreground hover:bg-accent transition-colors"
                        >
                          <span className="flex items-center gap-2 min-w-0">
                            <span
                              className={`w-4 h-4 rounded-full text-[10px] font-bold flex items-center justify-center shrink-0 ${
                                step.done
                                  ? 'bg-emerald-500/20 text-emerald-500'
                                  : 'bg-secondary text-muted-foreground'
                              }`}
                            >
                              {step.done ? <CheckCircle2 className="w-3 h-3" /> : step.num}
                            </span>
                            <span className={`truncate ${step.done ? 'line-through text-muted-foreground' : ''}`}>
                              {step.title}
                            </span>
                          </span>
                          <ChevronRight className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Mobile Drawer Settings Menu Button */}
                <button
                  id="btn-drawer-settings"
                  onClick={() => {
                    onCloseMobileDrawer();
                    setIsSettingsModalOpen(true);
                  }}
                  className="w-full min-h-[46px] py-2.5 px-3.5 rounded-xl bg-card border border-border text-xs font-semibold text-foreground flex items-center justify-between active:scale-[0.98] transition-all shadow-sm"
                >
                  <div className="flex items-center gap-2.5">
                    <Settings className="w-4 h-4 text-muted-foreground" />
                    <span>Settings (Profile &amp; Language)</span>
                  </div>
                </button>

                {/* Mobile Drawer Website / Exit Demo Return Button */}
                {onNavigateToWebsite && (
                  <button
                    id="btn-drawer-website"
                    onClick={() => {
                      onCloseMobileDrawer();
                      onNavigateToWebsite();
                    }}
                    className={`w-full min-h-[46px] py-2.5 px-3.5 rounded-xl border text-xs font-semibold flex items-center justify-between active:scale-[0.98] transition-all shadow-sm ${
                      isDemoMode
                        ? 'bg-rose-600 hover:bg-rose-500 border-rose-500 text-white font-bold'
                        : 'bg-card border-border text-foreground hover:bg-accent'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      {isDemoMode ? (
                        <LogOut className="w-4 h-4 text-white" />
                      ) : (
                        <Globe className="w-4 h-4 text-muted-foreground" />
                      )}
                      <span>{isDemoMode ? 'Exit Demo' : 'Website'}</span>
                    </div>
                    <span className={`text-[10px] font-semibold ${isDemoMode ? 'text-rose-100' : 'text-muted-foreground'}`}>
                      {isDemoMode ? 'Back →' : 'Open →'}
                    </span>
                  </button>
                )}

                <div className="text-[10px] font-mono text-muted-foreground flex items-center justify-between">
                  <span className="flex items-center gap-1">
                    <span>←</span> Swipe left to close
                  </span>
                  <span>v2.4.0</span>
                </div>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};
