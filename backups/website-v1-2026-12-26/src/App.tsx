import React, { Component, useState, Suspense, lazy } from 'react';
import { EllixLandingPage } from './components/landing/EllixLandingPage';
import { LEGAL_PAGE_ROUTES, getLegalSlugFromLocation } from './config/legal.config';
import { ThemeProvider } from './context/ThemeContext';
import { LanguageProvider } from './context/LanguageContext';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { StoreProvider, useStore } from './context/StoreContext';
import { AuthProvider, AuthLoadingScreen, useAuth } from './context/AuthContext';
import { auth } from './lib/firebase';
import { Navbar } from './components/common/Navbar';
import { Sidebar } from './components/common/Sidebar';
import { BottomNavigation } from './components/common/BottomNavigation';
import { SkipLinks } from './components/common/SkipLinks';
import { KeyboardShortcutsModal } from './components/common/KeyboardShortcutsModal';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import { AuthModal } from './components/auth/AuthModal';
import { SaveStatusToast } from './components/common/SaveStatusToast';
import { ShieldCheck, Mail, AlertCircle, X, Zap, Users, Store as StoreIcon, PlusCircle, LogOut } from 'lucide-react';
import { normalizeCanonicalRole } from './types';
import {
  DashboardSkeleton,
  POSSkeleton,
  InventorySkeleton,
  CRMSkeleton,
  SuppliersSkeleton,
  ReportsSkeleton,
  EmployeesSkeleton,
  TemplatesSkeleton,
  CrewSalesSkeleton,
  WholesalerSkeleton,
  CustomerPortalSkeleton,
  AdminPanelSkeleton,
  JourneyMapSkeleton
} from './components/common/skeletons';

const CHUNK_RELOAD_GUARD_KEY = 'ellic_chunk_reload_ts';

function isChunkLoadError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err || '');
  return (
    msg.includes('Failed to fetch dynamically imported module') ||
    msg.includes('Importing a module script failed') ||
    msg.includes('Loading chunk') ||
    msg.includes('Outdated Optimize Dep')
  );
}

function lazyWithRetry<T extends React.ComponentType<any>>(
  loader: () => Promise<{ default: T }>
): React.LazyExoticComponent<T> {
  return lazy(async () => {
    try {
      return await loader();
    } catch (firstErr) {
      await new Promise((resolve) => setTimeout(resolve, 250));
      try {
        return await loader();
      } catch (secondErr) {
        if (typeof window !== 'undefined' && isChunkLoadError(secondErr)) {
          try {
            const lastReload = Number(window.sessionStorage.getItem(CHUNK_RELOAD_GUARD_KEY) || '0');
            if (Date.now() - lastReload > 15000) {
              window.sessionStorage.setItem(CHUNK_RELOAD_GUARD_KEY, String(Date.now()));
              window.location.reload();
              return new Promise<{ default: T }>(() => {});
            }
          } catch {
            // ignore storage/reload restrictions
          }
        }
        throw secondErr;
      }
    }
  });
}

interface RouteErrorBoundaryProps {
  onRetry: () => void;
  children: React.ReactNode;
}

interface RouteErrorBoundaryState {
  hasError: boolean;
  message: string;
}

class RouteErrorBoundary extends Component<RouteErrorBoundaryProps, RouteErrorBoundaryState> {
  declare readonly props: Readonly<RouteErrorBoundaryProps>;
  state: RouteErrorBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): RouteErrorBoundaryState {
    return { hasError: true, message: error?.message || 'Unable to load this section.' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-6 sm:p-8 rounded-2xl bg-card border border-border text-center space-y-3 max-w-lg mx-auto my-8">
          <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-400 flex items-center justify-center mx-auto">
            <AlertCircle className="w-5 h-5" />
          </div>
          <h2 className="text-base font-bold text-foreground">Unable to load view</h2>
          <p className="text-xs text-muted-foreground leading-relaxed">
            {this.state.message}
          </p>
          <div className="flex items-center justify-center gap-2 pt-2">
            <button
              type="button"
              onClick={this.props.onRetry}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-bold transition-colors cursor-pointer"
            >
              Retry View
            </button>
            <button
              type="button"
              onClick={() => typeof window !== 'undefined' && window.location.reload()}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-secondary hover:bg-accent border border-border text-foreground text-xs font-semibold transition-colors cursor-pointer"
            >
              Reload App
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

// Lazy-loaded application views & heavy widgets to keep initial website bundle fast
const RetailerDashboard = lazyWithRetry(() =>
  import('./components/retailer/RetailerDashboard').then((m) => ({ default: m.RetailerDashboard }))
);
const BillingPOS = lazyWithRetry(() =>
  import('./components/retailer/BillingPOS').then((m) => ({ default: m.BillingPOS }))
);
const InventoryManager = lazyWithRetry(() =>
  import('./components/retailer/InventoryManager').then((m) => ({ default: m.InventoryManager }))
);
const CustomerCRM = lazyWithRetry(() =>
  import('./components/retailer/CustomerCRM').then((m) => ({ default: m.CustomerCRM }))
);
const ReportsAnalytics = lazyWithRetry(() =>
  import('./components/retailer/ReportsAnalytics').then((m) => ({ default: m.ReportsAnalytics }))
);
const EmployeeRoles = lazyWithRetry(() =>
  import('./components/retailer/EmployeeRoles').then((m) => ({ default: m.EmployeeRoles }))
);
const InvoiceTemplates = lazyWithRetry(() =>
  import('./components/retailer/InvoiceTemplates').then((m) => ({ default: m.InvoiceTemplates }))
);
const CrewSales = lazyWithRetry(() =>
  import('./components/retailer/CrewSales').then((m) => ({ default: m.CrewSales }))
);
const SupplierManager = lazyWithRetry(() =>
  import('./components/retailer/SupplierManager').then((m) => ({ default: m.SupplierManager }))
);
const SubscriptionPaywall = lazyWithRetry(() =>
  import('./components/subscription/SubscriptionPaywall').then((m) => ({ default: m.SubscriptionPaywall }))
);
const WholesalerPortal = lazyWithRetry(() =>
  import('./components/wholesaler/WholesalerPortal').then((m) => ({ default: m.WholesalerPortal }))
);
const CustomerPortal = lazyWithRetry(() =>
  import('./components/customer/CustomerPortal').then((m) => ({ default: m.CustomerPortal }))
);
const AdminPanel = lazyWithRetry(() =>
  import('./components/admin/AdminPanel').then((m) => ({ default: m.AdminPanel }))
);
const DemoWalkthroughGuide = lazyWithRetry(() =>
  import('./components/demo/DemoWalkthroughGuide').then((m) => ({ default: m.DemoWalkthroughGuide }))
);
const CustomerJourneyMap = lazyWithRetry(() =>
  import('./components/research/CustomerJourneyMap').then((m) => ({ default: m.CustomerJourneyMap }))
);
const AccountSyncHubModal = lazyWithRetry(() =>
  import('./components/auth/AccountSyncHubModal').then((m) => ({ default: m.AccountSyncHubModal }))
);
const SupportChatbot = lazyWithRetry(() =>
  import('./components/common/SupportChatbot').then((m) => ({ default: m.SupportChatbot }))
);

// Staggered entrance sequence for MainLayout containers (opacity 0 -> 1, translateY 12px -> 0)
const mainLayoutContainerVariants = {
  initial: {
    opacity: 0,
  },
  animate: {
    opacity: 1,
    transition: {
      duration: 0.25,
      ease: [0.16, 1, 0.3, 1],
      staggerChildren: 0.08,
      delayChildren: 0.03,
    },
  },
};

const mainLayoutItemVariants = {
  initial: {
    opacity: 0,
    y: 12,
  },
  animate: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.45,
      ease: [0.16, 1, 0.3, 1],
    },
  },
};

const clearTransformWhenIdle = (
  transform: { y?: number | string },
  generatedTransform: string
) => {
  if (transform.y === 0 || transform.y === '0px') {
    return 'none';
  }
  return generatedTransform;
};

// Material motion transition preset (Shared Axis with subtle scale & fade)
const pageMotionVariants = {
  initial: {
    opacity: 0,
    y: 16,
    scale: 0.985,
  },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.28,
      ease: [0.22, 1, 0.36, 1],
    },
  },
  exit: {
    opacity: 0,
    y: -12,
    scale: 0.985,
    transition: {
      duration: 0.18,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

interface MainLayoutProps {
  onNavigateToWebsite?: () => void;
}

const MainLayout: React.FC<MainLayoutProps> = ({ onNavigateToWebsite }) => {
  const {
    isDemoMode,
    activeModule,
    setActiveModule,
    subscription,
    activeRole,
    activeStore,
    stores,
    addStore,
    setIsSettingsModalOpen
  } = useStore();
  const { userProfile: rawUserProfile, currentUser: rawAuthUser, logout } = useAuth();
  const authUser = isDemoMode ? null : rawAuthUser;
  const userProfile = isDemoMode ? null : rawUserProfile;
  const [activeView, setActiveView] = useState<string>('dashboard');
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState<boolean>(false);
  const [isShortcutsModalOpen, setIsShortcutsModalOpen] = useState<boolean>(false);
  const [liveAnnouncement, setLiveAnnouncement] = useState<string>('');
  const prefersReducedMotion = useReducedMotion();

  const canonicalRole = normalizeCanonicalRole(activeRole);
  const isSuperAdmin =
    canonicalRole === 'super_admin' ||
    normalizeCanonicalRole(userProfile?.role) === 'super_admin';
  const isPlatformAdmin = isSuperAdmin || canonicalRole === 'ellix_admin' || normalizeCanonicalRole(userProfile?.role) === 'ellix_admin';
  const isCrew = canonicalRole === 'crew';
  const isWholesaler = canonicalRole === 'wholesaler_admin';

  // Ensure Admin and Wholesaler default to their primary views when switching modules
  React.useEffect(() => {
    if (activeModule === 'admin' && activeView === 'dashboard') {
      setActiveView('admin_overview');
    } else if (
      activeModule === 'wholesaler' &&
      !['wholesaler_portal', 'wholesaler_catalog', 'wholesaler_retailers', 'wholesaler_sla', 'journey_map'].includes(activeView)
    ) {
      setActiveView('wholesaler_portal');
    }
  }, [activeModule, activeView]);

  // Ensure Crew defaults to 'pos' when activeView is an owner-only view
  React.useEffect(() => {
    if (isCrew && !['pos', 'inventory', 'my_sales', 'journey_map'].includes(activeView)) {
      setActiveView('pos');
    }
  }, [isCrew, activeView]);

  // Reset active view to dashboard when demo data is reset
  React.useEffect(() => {
    if (!isDemoMode) return;
    const handleReset = () => {
      setActiveView('dashboard');
    };
    window.addEventListener('ellix-demo-reset', handleReset);
    return () => window.removeEventListener('ellix-demo-reset', handleReset);
  }, [isDemoMode]);

  const handleSelectView = React.useCallback((viewId: string) => {
    const target = (isCrew && !['pos', 'inventory', 'my_sales', 'journey_map'].includes(viewId))
      ? 'pos'
      : viewId;
    setActiveView(target);

    const viewNames: Record<string, string> = {
      dashboard: 'Retailer Dashboard',
      pos: 'POS Billing Counter',
      inventory: 'Inventory & Stock Manager',
      crm: 'Customer CRM & Digital Khata',
      suppliers: 'Store Suppliers',
      reports: 'Reports & GST Analytics',
      templates: 'Invoice Templates',
      employees: 'Store Crew & Roles',
      journey_map: 'Customer Journey Map',
      wholesaler: 'Wholesaler Portal',
      wholesaler_portal: 'Orders & Quotes',
      wholesaler_catalog: 'Bulk Catalog',
      wholesaler_retailers: 'Connected Retailers',
      wholesaler_sla: 'Performance SLA',
      customer_catalog: 'Customer Product Catalog',
      customer_stores: 'Nearby elic Stores',
      customer_orders: 'Customer Orders & Pickup QR',
      admin_overview: 'Admin Control Hub',
    };
    setLiveAnnouncement(`Navigated to ${viewNames[target] || target}`);
  }, [isCrew]);

  // Comprehensive application-wide keyboard navigation & shortcuts
  useKeyboardShortcuts({
    onSelectView: handleSelectView,
    onToggleShortcutsModal: () => setIsShortcutsModalOpen((prev) => !prev),
    onCloseModals: () => {
      setIsShortcutsModalOpen(false);
      setIsMobileDrawerOpen(false);
    },
  });

  const getSectionSuspenseFallback = () => {
    if (activeView === 'journey_map') return <JourneyMapSkeleton />;
    if (canonicalRole === 'customer' || activeModule === 'customer') return <CustomerPortalSkeleton />;
    if (activeModule === 'admin' || canonicalRole === 'ellix_admin') return <AdminPanelSkeleton />;
    if (activeModule === 'wholesaler' || isWholesaler) return <WholesalerSkeleton />;
    if (isCrew) {
      if (activeView === 'inventory') return <InventorySkeleton />;
      if (activeView === 'my_sales') return <CrewSalesSkeleton />;
      return <POSSkeleton />;
    }
    switch (activeView) {
      case 'pos':
        return <POSSkeleton />;
      case 'inventory':
        return <InventorySkeleton />;
      case 'suppliers':
        return <SuppliersSkeleton />;
      case 'crm':
        return <CRMSkeleton />;
      case 'reports':
        return <ReportsSkeleton />;
      case 'templates':
        return <TemplatesSkeleton />;
      case 'employees':
        return <EmployeesSkeleton />;
      case 'my_sales':
        return <CrewSalesSkeleton />;
      case 'dashboard':
      default:
        return <DashboardSkeleton />;
    }
  };

  const renderActiveView = () => {
    if (!isDemoMode && canonicalRole === 'unauthorized') {
      return (
        <div className="min-h-[420px] flex flex-col items-center justify-center text-center p-8 bg-slate-900/60 border border-rose-500/30 rounded-2xl ellix-fade-in">
          <AlertCircle className="w-12 h-12 text-rose-400 mb-3" />
          <h2 className="text-xl font-bold text-white mb-2">Access Restricted</h2>
          <p className="text-sm text-slate-400 max-w-md">
            Your account is currently deactivated, suspended, or has an unrecognized role. Please contact your store administrator or elic support.
          </p>
        </div>
      );
    }

    // Universal journey map view accessible from any module
    if (activeView === 'journey_map') {
      return <CustomerJourneyMap />;
    }

    // Authoritative Subscription Paywall: Restrict core retail operations if blocked, cancelled, or store is paused/unpaid
    const isClient = canonicalRole === 'client' || normalizeCanonicalRole(userProfile?.role) === 'client';
    const isStorePaused = activeStore?.status === 'paused' || activeStore?.subscriptionStatus === 'unpaid';
    const isSubscriptionBlocked =
      (subscription && (subscription.status === 'blocked' || subscription.status === 'cancelled')) ||
      isStorePaused;

    if ((isClient || isCrew) && isSubscriptionBlocked) {
      return <SubscriptionPaywall />;
    }

    // Customer Website / Customer Account View
    if (canonicalRole === 'customer' || activeModule === 'customer') {
      const customerInitialTab =
        activeView === 'customer_stores'
          ? 'stores'
          : activeView === 'customer_orders'
            ? 'my_orders'
            : 'products';
      return (
        <div className="space-y-4">
          {canonicalRole === 'customer' && (
            <div className="p-3.5 rounded-2xl bg-card border border-border flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs text-muted-foreground">
                Signed in as <strong className="text-foreground">{userProfile?.email || 'Customer'}</strong> · Role:{' '}
                <span className="font-semibold text-emerald-500">Customer</span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => handleSelectView('journey_map')}
                  className="px-3 py-1.5 rounded-lg bg-primary hover:bg-primary/90 text-primary-foreground font-bold text-xs transition-all"
                >
                  Explore Platform
                </button>
                <button
                  onClick={() => setIsSettingsModalOpen(true)}
                  className="px-3 py-1.5 rounded-lg bg-secondary hover:bg-accent text-foreground font-bold text-xs border border-border transition-all"
                >
                  Profile Settings
                </button>
              </div>
            </div>
          )}
          <CustomerPortal initialTab={customerInitialTab} />
        </div>
      );
    }

    // Admin Views (Strictly Super Admin & Ellix Admin only)
    if (activeModule === 'admin') {
      if (!isPlatformAdmin) {
        return isCrew ? <BillingPOS onNavigateToInventory={() => handleSelectView('inventory')} /> : isWholesaler ? <WholesalerPortal /> : (
          <RetailerDashboard
            onNavigateToInventory={() => handleSelectView('inventory')}
            onNavigateToRestock={() => handleSelectView('inventory')}
          />
        );
      }
      if (activeView === 'journey_map') {
        return <CustomerJourneyMap />;
      }

      const mapActiveViewToAdminTab = (v: string): any => {
        if (v === 'admin_clients' || v === 'clients') return 'clients';
        if (v === 'admin_stores' || v === 'stores') return 'stores';
        if (v === 'admin_users' || v === 'users') return 'users';
        if (v === 'admin_wholesalers' || v === 'wholesalers') return 'wholesalers';
        if (v === 'admin_database' || v === 'database') return 'database';
        if (v === 'admin_security' || v === 'security') return 'security';
        if (v === 'admin_audit' || v === 'audit') return 'audit';
        return 'overview';
      };

      return (
        <AdminPanel
          initialTab={mapActiveViewToAdminTab(activeView)}
          onTabChange={(tab) => handleSelectView(`admin_${tab}`)}
        />
      );
    }

    // Wholesaler Views (Blocked for Crew)
    if (activeModule === 'wholesaler' || isWholesaler) {
      if (isCrew) {
        return <BillingPOS onNavigateToInventory={() => handleSelectView('inventory')} />;
      }
      const mapActiveViewToWholesalerTab = (v: string): 'quotations' | 'performance' | 'products' | 'retailers' => {
        if (v === 'wholesaler_catalog') return 'products';
        if (v === 'wholesaler_retailers') return 'retailers';
        if (v === 'wholesaler_sla') return 'performance';
        return 'quotations';
      };
      const mapWholesalerTabToView = (tab: 'quotations' | 'performance' | 'products' | 'retailers'): string => {
        if (tab === 'products') return 'wholesaler_catalog';
        if (tab === 'retailers') return 'wholesaler_retailers';
        if (tab === 'performance') return 'wholesaler_sla';
        return 'wholesaler_portal';
      };
      return (
        <WholesalerPortal
          initialTab={mapActiveViewToWholesalerTab(activeView)}
          onTabChange={(tab) => handleSelectView(mapWholesalerTabToView(tab))}
        />
      );
    }

    // Retailer Views
    if (activeModule === 'retailer') {
      if (canonicalRole === 'ellix_admin') {
        return <AdminPanel />;
      }

      if (!isDemoMode && !activeStore) {
        return (
          <NoStoreAssignedPanel
            isCrew={isCrew}
            isClient={isClient}
            userEmail={authUser?.email || userProfile?.email || ''}
            displayName={authUser?.displayName || userProfile?.displayName || ''}
            phoneNumber={authUser?.phoneNumber || userProfile?.phoneNumber || ''}
            onCreateStore={(payload) => addStore(payload)}
            onSignOut={() => void logout()}
          />
        );
      }

      if (isCrew) {
        switch (activeView) {
          case 'inventory':
            return <InventoryManager />;
          case 'my_sales':
            return <CrewSales />;
          case 'pos':
          default:
            return <BillingPOS onNavigateToInventory={() => handleSelectView('inventory')} />;
        }
      }

      switch (activeView) {
        case 'journey_map':
          return <CustomerJourneyMap />;
        case 'pos':
          return <BillingPOS onNavigateToInventory={() => handleSelectView('inventory')} />;
        case 'inventory':
          return <InventoryManager />;
        case 'suppliers':
          return <SupplierManager />;
        case 'crm':
          return <CustomerCRM />;
        case 'my_sales':
          return <CrewSales />;
        case 'templates':
          return <InvoiceTemplates />;
        case 'reports':
          return <ReportsAnalytics onNavigateToPOS={() => handleSelectView('pos')} />;
        case 'employees':
          return <EmployeeRoles />;
        case 'dashboard':
        default:
          return (
            <RetailerDashboard
              onNavigateToInventory={() => handleSelectView('inventory')}
              onNavigateToRestock={() => handleSelectView('inventory')}
              onNavigateToPOS={() => handleSelectView('pos')}
              onNavigateToWholesale={() => setActiveModule('wholesaler')}
              onNavigateToReports={() => handleSelectView('reports')}
              onNavigateToCRM={() => handleSelectView('crm')}
              onNavigateToJourneyMap={() => handleSelectView('journey_map')}
            />
          );
      }
    }

    if (!isDemoMode && !activeStore) {
      return (
        <NoStoreAssignedPanel
          isCrew={isCrew}
          isClient={isClient}
          userEmail={authUser?.email || userProfile?.email || ''}
          displayName={authUser?.displayName || userProfile?.displayName || ''}
          phoneNumber={authUser?.phoneNumber || userProfile?.phoneNumber || ''}
          onCreateStore={(payload) => addStore(payload)}
          onSignOut={() => void logout()}
        />
      );
    }

    return isCrew ? (
      <BillingPOS onNavigateToInventory={() => handleSelectView('inventory')} />
    ) : (
      <RetailerDashboard
        onNavigateToInventory={() => handleSelectView('inventory')}
        onNavigateToRestock={() => handleSelectView('inventory')}
      />
    );
  };

  const {
    isTotpEnrolled,
    setIsSyncHubOpen,
    resendVerificationEmail
  } = useAuth();
  const [dismissEmailBanner, setDismissEmailBanner] = useState(false);
  const [dismissTotpBanner, setDismissTotpBanner] = useState(false);
  const [resendStatus, setResendStatus] = useState<string | null>(null);
  const [viewRetryNonce, setViewRetryNonce] = useState(0);

  const viewKey = `${activeModule}-${activeView}`;

  const securityRole = canonicalRole;
  const isHighSecurityTargetRole = securityRole === 'client' || securityRole === 'super_admin';

  const showTotpAdvisory = Boolean(
    !isDemoMode &&
    authUser &&
    isHighSecurityTargetRole &&
    !isTotpEnrolled &&
    !dismissTotpBanner
  );

  const hasUnverifiedEmail = Boolean(
    !isDemoMode &&
    authUser &&
    authUser.email &&
    !authUser.emailVerified &&
    !authUser.providerData.some(p => p.providerId === 'google.com') &&
    !dismissEmailBanner
  );

  // Enforce zero browser window scrollbar while inside the application shell
  React.useEffect(() => {
    document.documentElement.classList.add('app-fixed-shell');
    document.body.classList.add('app-fixed-shell');
    return () => {
      document.documentElement.classList.remove('app-fixed-shell');
      document.body.classList.remove('app-fixed-shell');
    };
  }, []);

  return (
    <div
      className="ellix-app-shell w-full h-[100dvh] max-h-[100dvh] bg-background text-foreground flex flex-row overflow-hidden font-sans selection:bg-primary selection:text-primary-foreground transition-colors duration-200"
    >
      {/* Accessible Skip Navigation Links for Keyboard Focus */}
      <SkipLinks onOpenShortcuts={() => setIsShortcutsModalOpen(true)} />

      {/* Screen Reader Live Announcement Landmark */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {liveAnnouncement}
      </div>

      {/* 1. Fixed Sidebar: flex-shrink: 0, height: 100dvh, overflow: hidden */}
      <Sidebar
        activeView={activeView}
        onSelectView={handleSelectView}
        isMobileDrawerOpen={isMobileDrawerOpen}
        onCloseMobileDrawer={() => setIsMobileDrawerOpen(false)}
        onOpenMobileDrawer={() => setIsMobileDrawerOpen(true)}
        onNavigateToWebsite={onNavigateToWebsite}
      />

      {/* 2. Main Application Wrapper: flex: 1, min-width: 0, min-height: 0, height: 100dvh */}
      <div className="flex-1 min-w-0 min-h-0 h-[100dvh] max-h-[100dvh] flex flex-col overflow-hidden relative">
        
        {/* Top Main Navigation (Header pinned at top of workspace) */}
        <div className="shrink-0 z-30 w-full">
          <Navbar
            activeView={activeView}
            onOpenMobileDrawer={() => setIsMobileDrawerOpen(true)}
            onNavigateToWebsite={onNavigateToWebsite}
            onOpenShortcuts={() => setIsShortcutsModalOpen(true)}
          />
        </div>

        {/* Unverified Email Security Banner */}
        {hasUnverifiedEmail && (
          <div className="shrink-0 bg-amber-500/15 border-b border-amber-500/30 px-4 py-2 flex items-center justify-between text-xs text-amber-200">
            <div className="flex items-center gap-2 flex-wrap">
              <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
              <span>
                <strong>Verify Email:</strong> Please verify <strong>{authUser?.email}</strong> for full permissions and account recovery.
              </span>
              <button
                onClick={async () => {
                  try {
                    await resendVerificationEmail();
                    setResendStatus('Verification link sent!');
                  } catch {
                    setResendStatus('Failed to send link.');
                  }
                }}
                className="underline font-bold hover:text-white transition-colors ml-1"
              >
                {resendStatus || 'Resend verification link'}
              </button>
              <span className="text-amber-400/60">•</span>
              <button
                onClick={() => setIsSyncHubOpen(true)}
                className="text-amber-300 font-semibold hover:underline flex items-center gap-1"
              >
                <Zap className="w-3 h-3" />
                <span>Manage Account</span>
              </button>
            </div>
            <button
              onClick={() => setDismissEmailBanner(true)}
              className="p-1 text-amber-300 hover:text-white"
              title="Dismiss banner"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Client & Super Admin TOTP 2FA Security Advisory Banner */}
        {showTotpAdvisory && (
          <div className="shrink-0 bg-secondary border-b border-border px-4 py-2 flex items-center justify-between text-xs text-foreground">
            <div className="flex items-center gap-2 flex-wrap">
              <ShieldCheck className="w-4 h-4 text-muted-foreground shrink-0" />
              <span>
                <strong>High-Security Account ({securityRole === 'super_admin' ? 'Super Admin' : 'Store Owner / Client'}):</strong> TOTP Two-Factor Authentication is recommended to protect administrative operations.
              </span>
              <button
                onClick={() => setIsSyncHubOpen(true)}
                className="underline font-bold text-foreground hover:text-muted-foreground transition-colors ml-1 flex items-center gap-1"
              >
                <Zap className="w-3 h-3" />
                <span>Enable 2FA in Sync Hub</span>
              </button>
            </div>
            <button
              onClick={() => setDismissTotpBanner(true)}
              className="p-1 text-muted-foreground hover:text-foreground"
              title="Dismiss security advisory"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* 3. Main Content Scroll Container: flex: 1, min-height: 0, overflow-y: auto, overflow-x: hidden */}
        <motion.main
          id="main-workstage"
          tabIndex={-1}
          role="main"
          aria-label="Main Workstage"
          variants={mainLayoutItemVariants}
          transformTemplate={clearTransformWhenIdle}
          className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden p-3 sm:p-5 lg:p-6 pb-20 md:pb-6 outline-none"
        >
          <div className="w-full max-w-[1720px] mx-auto min-w-0 flex flex-col">
            {isDemoMode && (
              <Suspense fallback={null}>
                <DemoWalkthroughGuide
                  activeView={activeView}
                  onSelectView={handleSelectView}
                  onNavigateToWebsite={onNavigateToWebsite}
                />
              </Suspense>
            )}
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                id={`view-stage-${viewKey}`}
                key={viewKey}
                variants={pageMotionVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                className="w-full min-w-0 overflow-x-hidden"
              >
                <RouteErrorBoundary
                  key={`${viewKey}-${viewRetryNonce}`}
                  onRetry={() => setViewRetryNonce((n) => n + 1)}
                >
                  <Suspense
                    fallback={getSectionSuspenseFallback()}
                  >
                    {renderActiveView()}
                  </Suspense>
                </RouteErrorBoundary>
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.main>
      </div>

      {/* Persistent Native Android-style Bottom Navigation for Mobile Critical Actions */}
      <BottomNavigation
        activeView={activeView}
        onSelectView={handleSelectView}
        onOpenMenu={() => setIsMobileDrawerOpen(true)}
        isMenuOpen={isMobileDrawerOpen}
      />

      {/* Application-wide Keyboard Shortcuts Guide Modal */}
      <KeyboardShortcutsModal
        isOpen={isShortcutsModalOpen}
        onClose={() => setIsShortcutsModalOpen(false)}
      />

    </div>
  );
};

interface NoStoreAssignedPanelProps {
  isCrew: boolean;
  isClient: boolean;
  userEmail: string;
  displayName: string;
  phoneNumber: string;
  onCreateStore: (store: {
    name: string;
    ownerName: string;
    phone: string;
    email: string;
    address: string;
    city: string;
    gstin: string;
    timings: string;
    image: string;
    latitude: number;
    longitude: number;
    isOnline: boolean;
  }) => void;
  onSignOut: () => void;
}

const NoStoreAssignedPanel: React.FC<NoStoreAssignedPanelProps> = ({
  isCrew,
  isClient,
  userEmail,
  displayName,
  phoneNumber,
  onCreateStore,
  onSignOut
}) => {
  const [storeName, setStoreName] = useState('');
  const [city, setCity] = useState('');
  const [phone, setPhone] = useState(phoneNumber || '');
  const [address, setAddress] = useState('');
  const [gstin, setGstin] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (isCrew || !isClient) {
    return (
      <div className="min-h-[420px] flex flex-col items-center justify-center text-center p-8 bg-slate-900/60 border border-slate-700/60 rounded-2xl">
        <AlertCircle className="w-12 h-12 text-amber-400 mb-3" />
        <h2 className="text-xl font-bold text-white mb-2">No Authorized Store Assigned</h2>
        <p className="text-sm text-slate-400 max-w-md mb-5">
          {isCrew
            ? 'Your staff account has not been assigned to any active store outlet yet. Ask your store owner to grant access under Store Crew & Roles.'
            : 'Your account currently has no active store outlets authorized for your tenant or role. Contact your store owner or platform administrator to assign store access.'}
        </p>
        <button
          type="button"
          onClick={onSignOut}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-semibold transition-colors"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out / Switch Account</span>
        </button>
      </div>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!storeName.trim()) {
      setErrorMsg('Please enter your store or business name.');
      return;
    }
    if (!city.trim()) {
      setErrorMsg('Please enter your city.');
      return;
    }
    setErrorMsg(null);
    onCreateStore({
      name: storeName.trim(),
      ownerName: displayName || (userEmail ? userEmail.split('@')[0] : 'Store Owner'),
      phone: phone.trim() || '+91 98000 00000',
      email: userEmail || 'store@ellic.in',
      address: address.trim() || `${city.trim()} Main Market`,
      city: city.trim(),
      gstin: gstin.trim().toUpperCase() || 'UNREGISTERED',
      timings: '09:00 AM - 09:00 PM',
      image: '',
      latitude: 19.076,
      longitude: 72.8777,
      isOnline: true
    });
  };

  return (
    <div className="min-h-[440px] flex items-center justify-center p-4 sm:p-8 bg-card border border-border rounded-2xl ellix-fade-in">
      <div className="w-full max-w-lg">
        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-secondary border border-border flex items-center justify-center mb-3">
            <StoreIcon className="w-6 h-6 text-foreground" />
          </div>
          <h2 className="text-xl font-bold text-foreground mb-1.5">Set Up Your First Store Outlet</h2>
          <p className="text-sm text-muted-foreground max-w-md">
            Your Store Owner workspace is ready. Create your first store outlet below to unlock POS billing, inventory tracking, and digital Khata.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5 text-left">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="first-store-name" className="block text-xs font-semibold text-foreground mb-1">
                Store / Shop Name *
              </label>
              <input
                id="first-store-name"
                type="text"
                value={storeName}
                onChange={(e) => setStoreName(e.target.value)}
                placeholder="e.g. Bharat Mart Retail"
                className="w-full px-3 py-2 rounded-xl bg-background border border-input text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
            <div>
              <label htmlFor="first-store-city" className="block text-xs font-semibold text-foreground mb-1">
                City *
              </label>
              <input
                id="first-store-city"
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="e.g. Mumbai"
                className="w-full px-3 py-2 rounded-xl bg-background border border-input text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="first-store-phone" className="block text-xs font-semibold text-foreground mb-1">
                Business Phone
              </label>
              <input
                id="first-store-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
                className="w-full px-3 py-2 rounded-xl bg-background border border-input text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
            <div>
              <label htmlFor="first-store-gstin" className="block text-xs font-semibold text-foreground mb-1">
                GSTIN (Optional)
              </label>
              <input
                id="first-store-gstin"
                type="text"
                value={gstin}
                onChange={(e) => setGstin(e.target.value)}
                placeholder="27AAAAA0000A1Z5"
                className="w-full px-3 py-2 rounded-xl bg-background border border-input text-sm text-foreground placeholder:text-muted-foreground uppercase focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
          </div>

          <div>
            <label htmlFor="first-store-address" className="block text-xs font-semibold text-foreground mb-1">
              Store Address (Optional)
            </label>
            <input
              id="first-store-address"
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Shop No. 12, Market Road"
              className="w-full px-3 py-2 rounded-xl bg-background border border-input text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>

          {errorMsg && (
            <div className="text-xs text-rose-400 font-medium px-3 py-2 rounded-lg bg-rose-500/10 border border-rose-500/20">
              {errorMsg}
            </div>
          )}

          <div className="pt-1 flex flex-wrap items-center justify-between gap-3">
            <button
              type="submit"
              className="flex-1 min-w-[200px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground text-sm font-bold transition-colors"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Create Store & Open Workspace</span>
            </button>
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-secondary hover:bg-accent border border-border text-foreground text-xs font-semibold transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Switch Account</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Dedicated Website Page (Route: /)
const WebsitePage: React.FC<{ onNavigateToApp: () => void; onLaunchDemo: () => void }> = ({
  onNavigateToApp,
  onLaunchDemo,
}) => {
  return (
    <>
      <EllixLandingPage onLaunchApp={onNavigateToApp} onLaunchDemo={onLaunchDemo} />
      <AuthModal />
    </>
  );
};

// App Demo Mode — Renders the actual application with isolated fake/mock data, without login or real user data
const DemoApplicationPage: React.FC<{ onExitDemo: () => void }> = ({ onExitDemo }) => {
  return (
    <StoreProvider isDemoMode={true}>
      <MainLayout onNavigateToWebsite={onExitDemo} />
    </StoreProvider>
  );
};

// Dedicated Real Client Application Page (Route: /app — Protected against direct reach)
const ApplicationPage: React.FC<{ onNavigateToWebsite: () => void }> = ({ onNavigateToWebsite }) => {
  return (
    <>
      <MainLayout onNavigateToWebsite={onNavigateToWebsite} />
      {/* Application Auth, Sync Hub & Save Status Modals */}
      <AuthModal />
      <Suspense fallback={null}>
        <AccountSyncHubModal />
      </Suspense>
      <SaveStatusToast />
    </>
  );
};

function isAppUrlPath(): boolean {
  if (typeof window === 'undefined') return false;
  const pathname = window.location.pathname.replace(/\/+$/, '').toLowerCase() || '/';
  const hash = window.location.hash.toLowerCase();
  return (
    pathname === '/app' ||
    pathname.startsWith('/app/') ||
    pathname === '/admin' ||
    pathname.startsWith('/admin/') ||
    pathname === '/demo' ||
    pathname.startsWith('/demo/') ||
    hash === '#app' ||
    hash === '#admin' ||
    hash === '#demo'
  );
}

const AppContent: React.FC = () => {
  const { currentUser, loading: isAuthLoading, openAuthModal } = useAuth();
  // Prevent direct URL reach to /app: only allow entry when explicitly launched from an authenticated session
  const hasAuthorizedAppEntryRef = React.useRef<boolean>(false);
  const [currentPage, setCurrentPage] = useState<'website' | 'demo' | 'app'>('website');

  // Block any direct reach to /app or /#app on initial load or unauthenticated state
  React.useEffect(() => {
    if (typeof window === 'undefined') return;

    const enforceRouteProtection = () => {
      if (isAppUrlPath()) {
        if (!hasAuthorizedAppEntryRef.current || (!isAuthLoading && !currentUser)) {
          try {
            window.history.replaceState({}, '', '/');
          } catch {
            // ignore history errors
          }
          setCurrentPage('website');
          return;
        }
        setCurrentPage('app');
      } else {
        setCurrentPage(prev => (prev === 'demo' ? 'demo' : 'website'));
      }
    };

    enforceRouteProtection();

    window.addEventListener('popstate', enforceRouteProtection);
    window.addEventListener('hashchange', enforceRouteProtection);
    return () => {
      window.removeEventListener('popstate', enforceRouteProtection);
      window.removeEventListener('hashchange', enforceRouteProtection);
    };
  }, [currentUser, isAuthLoading]);

  // Automatically return to Website page (/) if user signs out while inside ApplicationPage (/app)
  React.useEffect(() => {
    if (!isAuthLoading && !currentUser && currentPage === 'app') {
      hasAuthorizedAppEntryRef.current = false;
      try {
        window.history.replaceState({}, '', '/');
      } catch {
        // ignore
      }
      setCurrentPage('website');
    }
  }, [currentUser, isAuthLoading, currentPage]);

  // Log visitor session telemetry for platform analytics
  React.useEffect(() => {
    try {
      let sessionId = sessionStorage.getItem('ellic_session_id');
      if (!sessionId) {
        sessionId = `sess_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
        sessionStorage.setItem('ellic_session_id', sessionId);
      }
      fetch('/api/telemetry/visit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId })
      }).catch(() => {});
    } catch {
      // ignore
    }
  }, []);

  React.useEffect(() => {
    if (typeof document !== 'undefined') {
      const isPublicWebsite = currentPage === 'website';
      const currentPathname = typeof window !== 'undefined' ? window.location.pathname : '/';
      const legalSlug = isPublicWebsite ? getLegalSlugFromLocation() : null;
      const legalRoute = legalSlug ? LEGAL_PAGE_ROUTES[legalSlug] : null;
      if (!isPublicWebsite) {
        document.title =
          currentPage === 'app'
            ? 'elic OS: Retail & POS Application'
            : 'elic OS: Interactive App Demo';
      } else if (legalRoute) {
        document.title = `${legalRoute.title} | elic`;
      } else if (currentPathname === '/' || !currentPathname) {
        document.title = 'elic — Business Management, Billing & Inventory';
      }

      const robotsValue = isPublicWebsite
        ? 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
        : 'noindex, nofollow';
      const googlebotValue = isPublicWebsite
        ? 'index, follow, max-snippet:-1, max-image-preview:large'
        : 'noindex, nofollow';

      const robotsMeta = document.querySelector('meta[name="robots"]');
      if (robotsMeta) {
        robotsMeta.setAttribute('content', robotsValue);
      }
      const googlebotMeta = document.querySelector('meta[name="googlebot"]');
      if (googlebotMeta) {
        googlebotMeta.setAttribute('content', googlebotValue);
      }
      if (!isPublicWebsite) {
        const canonicalLink = document.querySelector('link[rel="canonical"]');
        if (canonicalLink) {
          canonicalLink.setAttribute('href', 'https://ellico.ai.studio/');
        }
        const ogUrlMeta = document.querySelector('meta[property="og:url"]');
        if (ogUrlMeta) {
          ogUrlMeta.setAttribute('content', 'https://ellico.ai.studio/');
        }
      }
    }
  }, [currentPage]);

  const navigateToPage = (targetPage: 'website' | 'demo' | 'app') => {
    if (targetPage === 'app') {
      // Prevent direct reach if not authenticated
      if (!authUserIsSignedIn(currentUser)) {
        openAuthModal('login');
        return;
      }
      hasAuthorizedAppEntryRef.current = true;
      try {
        if (window.location.pathname !== '/app' || window.location.hash === '#app') {
          window.history.pushState({}, '', '/app');
        }
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
      } catch {
        // ignore
      }
      setCurrentPage('app');
    } else if (targetPage === 'demo') {
      hasAuthorizedAppEntryRef.current = false;
      try {
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
      } catch {
        // ignore
      }
      setCurrentPage('demo');
    } else {
      hasAuthorizedAppEntryRef.current = false;
      try {
        if (window.location.pathname !== '/' || window.location.hash === '#app') {
          window.history.pushState({}, '', '/');
        }
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
      } catch {
        // ignore
      }
      setCurrentPage('website');
    }
  };

  return (
    <>
      {currentPage === 'app' && isAuthLoading && hasAuthorizedAppEntryRef.current ? (
        <AuthLoadingScreen label="Restoring workspace session..." />
      ) : currentPage === 'app' && hasAuthorizedAppEntryRef.current && authUserIsSignedIn(currentUser) ? (
        <ApplicationPage onNavigateToWebsite={() => navigateToPage('website')} />
      ) : currentPage === 'demo' ? (
        <DemoApplicationPage onExitDemo={() => navigateToPage('website')} />
      ) : (
        <WebsitePage
          onNavigateToApp={() => navigateToPage('app')}
          onLaunchDemo={() => navigateToPage('demo')}
        />
      )}
      {/* 24/7 Customer Support Chatbot - accessible from headers across the platform */}
      <Suspense fallback={null}>
        <SupportChatbot />
      </Suspense>
    </>
  );
};

function authUserIsSignedIn(currentUser: unknown): boolean {
  return Boolean(currentUser || auth.currentUser);
}

export function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <AuthProvider>
          <StoreProvider>
            <AppContent />
          </StoreProvider>
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}

export default App;

