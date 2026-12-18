import React, { useState, useEffect } from 'react';
import { useStore } from '../../context/StoreContext';
import { useAuth } from '../../context/AuthContext';
import { normalizeCanonicalRole } from '../../types';
import { NotificationCenter } from './NotificationCenter';
import { SettingsModal } from './SettingsModal';
import { EllixConnectLogo } from '../branding/EllixConnectLogo';
import {
  Store as StoreIcon,
  ShieldAlert,
  Bell,
  ChevronDown,
  CheckCircle2,
  Menu,
  Settings,
  ShieldCheck,
  LogIn,
  LogOut,
  WifiOff,
  Globe
} from 'lucide-react';

interface NavbarProps {
  activeView?: string;
  onOpenMobileDrawer?: () => void;
  onOpenNotifications?: () => void;
  onNavigateToWebsite?: () => void;
  onOpenShortcuts?: () => void;
}

const VIEW_TITLES: Record<string, string> = {
  dashboard: 'Dashboard',
  pos: 'POS Billing',
  inventory: 'Inventory & Stock',
  crm: 'Customers & Khata',
  suppliers: 'Store Suppliers',
  reports: 'Reports & GST',
  templates: 'Invoice Templates',
  employees: 'Store Crew & Roles',
  my_sales: 'My Sales',
  journey_map: 'Customer Journey Map',
  wholesaler_portal: 'Orders & Quotes',
  wholesaler_catalog: 'Bulk Catalog',
  wholesaler_retailers: 'Connected Retailers',
  customer_catalog: 'Product Catalog',
  customer_stores: 'Nearby Stores',
  customer_orders: 'My Orders & QR',
  admin_overview: 'Platform Console',
  admin_dashboard: 'Platform Console',
  overview: 'Platform Console',
  admin_clients: 'Clients & Subscriptions',
  admin_stores: 'Stores & Franchises',
  admin_users: 'Crew & RBAC Governance',
  admin_wholesalers: 'Wholesale B2B Hub',
  admin_database: 'Database & Sync',
  admin_security: 'Security & 2FA Governance',
  admin_audit: 'Compliance Audit Trail'
};

export const Navbar: React.FC<NavbarProps> = ({
  activeView = 'dashboard',
  onOpenMobileDrawer,
  onOpenNotifications,
  onNavigateToWebsite,
  onOpenShortcuts
}) => {
  const {
    isDemoMode,
    activeModule,
    activeRole,
    activeStore,
    setActiveStore,
    stores,
    currentUser: storeUser,
    unreadCount,
    isSettingsModalOpen,
    setIsSettingsModalOpen,
    isNotificationModalOpen,
    setIsNotificationModalOpen
  } = useStore();

  const {
    currentUser: rawAuthUser,
    userProfile: rawUserProfile,
    openAuthModal
  } = useAuth();

  const authUser = isDemoMode ? null : rawAuthUser;
  const userProfile = isDemoMode ? null : rawUserProfile;

  const [showStoreDropdown, setShowStoreDropdown] = useState(false);
  const storeDropdownRef = React.useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (storeDropdownRef.current && !storeDropdownRef.current.contains(event.target as Node)) {
        setShowStoreDropdown(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setShowStoreDropdown(false);
      }
    };
    if (showStoreDropdown) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [showStoreDropdown]);

  // Connectivity detection using navigator.onLine API
  const [isOnline, setIsOnline] = useState<boolean>(() => {
    return typeof navigator !== 'undefined' && typeof navigator.onLine === 'boolean'
      ? navigator.onLine
      : true;
  });

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const canonicalRole = normalizeCanonicalRole(activeRole);
  const isSuperAdmin =
    canonicalRole === 'super_admin' ||
    normalizeCanonicalRole(userProfile?.role) === 'super_admin';
  const isPlatformAdmin = isSuperAdmin || canonicalRole === 'ellix_admin' || normalizeCanonicalRole(userProfile?.role) === 'ellix_admin';
  const isCrew = canonicalRole === 'crew' || userProfile?.role === 'crew';
  const allowedStores = isCrew
    ? stores.filter(s => (storeUser?.assignedStoreIds || []).includes(s.id))
    : stores;

  const currentViewTitle =
    VIEW_TITLES[activeView] ||
    (activeModule === 'wholesaler'
      ? 'Wholesale Portal'
      : activeModule === 'customer'
        ? 'Storefront'
        : activeModule === 'admin'
          ? 'Platform Console'
          : 'Dashboard');

  return (
    <header
      id="app-header"
      tabIndex={-1}
      role="banner"
      aria-label="Application Header"
      className="sticky top-0 z-40 glass-panel border-b border-slate-800 text-slate-100 shadow-xs w-full max-w-full outline-none"
    >
      <div className="w-full px-3 sm:px-5 lg:px-6">
        <div className="flex items-center justify-between h-14 sm:h-[56px] gap-2 flex-nowrap min-w-0">

          {/* Left: Mobile Drawer Trigger + Mobile Brand Mark (hidden on md+ to avoid duplicate sidebar logo) + Contextual View Title */}
          <div className="flex items-center gap-2 sm:gap-3 shrink min-w-0">
            <button
              id="btn-hamburger-menu"
              onClick={onOpenMobileDrawer}
              className="md:hidden min-w-[42px] min-h-[42px] p-2 -ml-1 rounded-xl text-slate-300 hover:text-white hover:bg-slate-800 active:scale-95 transition-colors flex items-center justify-center shrink-0"
              aria-label="Open Navigation Drawer"
              title="Open Navigation Menu"
            >
              <Menu className="w-5 h-5 text-slate-200" />
            </button>

            {/* Brand mark shown ONLY below md where the sidebar is collapsed */}
            <div className="md:hidden flex items-center gap-1.5 shrink-0">
              {onNavigateToWebsite ? (
                <button
                  type="button"
                  onClick={onNavigateToWebsite}
                  className="flex items-center gap-1.5 cursor-pointer hover:opacity-90 transition-opacity"
                  title="Return to Website"
                >
                  <EllixConnectLogo variant="symbol" size={24} alt="Ellic" />
                  <span className="text-sm font-bold tracking-tight text-white">Ellic</span>
                </button>
              ) : (
                <div className="flex items-center gap-1.5">
                  <EllixConnectLogo variant="symbol" size={24} alt="Ellic" />
                  <span className="text-sm font-bold tracking-tight text-white">Ellic</span>
                </div>
              )}
            </div>

            {/* Desktop Contextual Page Title */}
            <div className="hidden md:flex items-center gap-2.5 min-w-0">
              <h2 className="text-sm font-bold text-white tracking-tight truncate">
                {currentViewTitle}
              </h2>
              {isPlatformAdmin ? (
                <span
                  id={isSuperAdmin ? 'badge-navbar-admin-super' : 'badge-navbar-admin-platform'}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-800/80 border border-slate-700/80 text-[11px] font-semibold text-slate-300 shrink-0"
                >
                  {isSuperAdmin ? (
                    <ShieldAlert className="w-3 h-3 text-sky-400 shrink-0" />
                  ) : (
                    <ShieldCheck className="w-3 h-3 text-sky-400 shrink-0" />
                  )}
                  <span>{isSuperAdmin ? 'Super Admin' : 'Platform Admin'}</span>
                </span>
              ) : allowedStores.length > 1 ? (
                <>
                  <span className="text-slate-600 select-none">/</span>
                  <div ref={storeDropdownRef} className="relative shrink min-w-0">
                    <button
                      id="btn-navbar-store-select"
                      type="button"
                      onClick={() => setShowStoreDropdown(!showStoreDropdown)}
                      className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-800/70 hover:bg-slate-800 border border-slate-700/70 text-xs font-semibold text-slate-200 transition-colors max-w-[220px] min-w-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                      title={activeStore ? `Switch Store (${activeStore.name})` : 'Select Store'}
                    >
                      <StoreIcon className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                      <span className="truncate">
                        {activeStore ? `${activeStore.name}${activeStore.city ? ` · ${activeStore.city}` : ''}` : 'Select Store'}
                      </span>
                      <ChevronDown className="w-3 h-3 text-slate-400 shrink-0" />
                    </button>

                    {showStoreDropdown && (
                      <div className="absolute left-0 mt-2 w-64 max-w-[calc(100vw-24px)] rounded-xl bg-[#161D2C] border border-slate-700/80 shadow-2xl p-2 z-50">
                        <div className="text-[10px] uppercase tracking-wider font-bold text-slate-400 px-2 py-1 flex items-center justify-between">
                          <span>Switch Store</span>
                          {isCrew && <span className="text-amber-400 text-[9px] font-mono">Assigned</span>}
                        </div>
                        <div className="space-y-1 max-h-52 overflow-y-auto mt-1">
                          {allowedStores.map(store => (
                            <button
                              key={store.id}
                              onClick={() => {
                                setActiveStore(store);
                                setShowStoreDropdown(false);
                              }}
                              className={`w-full text-left px-2.5 py-2 rounded-lg text-xs flex items-center justify-between transition-colors ${
                                activeStore?.id === store.id
                                  ? 'bg-sky-500/10 text-sky-400 border border-sky-500/30 font-bold'
                                  : 'text-slate-300 hover:bg-slate-800/80'
                              }`}
                            >
                              <div className="truncate">
                                <div className="font-semibold text-slate-200 truncate">{store.name}</div>
                                <div className="text-[10px] text-slate-500 truncate">{store.address}</div>
                              </div>
                              {activeStore?.id === store.id && (
                                <CheckCircle2 className="w-3.5 h-3.5 text-sky-400 shrink-0 ml-1.5" />
                              )}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </>
              ) : null}
            </div>

            {/* Subtle Offline Warning Badge (only rendered when offline) */}
            {!isOnline && (
              <span
                id="badge-navbar-offline"
                className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-amber-500/15 text-amber-300 border border-amber-500/30 shrink-0"
                title="Internet connection lost. Offline-first local mode is active."
              >
                <WifiOff className="w-3 h-3 text-amber-400 shrink-0" />
                <span>Offline</span>
              </span>
            )}
          </div>

          {/* Right Action Controls (Minimal & Quiet) */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 flex-nowrap">

            {/* Notification Bell */}
            <button
              id="btn-nav-notifications"
              type="button"
              onClick={() => onOpenNotifications ? onOpenNotifications() : setIsNotificationModalOpen(true)}
              className="relative min-w-[38px] min-h-[38px] p-2 rounded-lg bg-slate-800/70 border border-slate-700/60 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors flex items-center justify-center shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              title="Notifications"
              aria-label="Open notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-sky-500 text-[10px] font-extrabold text-white flex items-center justify-center border-2 border-slate-900 tabular-nums">
                  {unreadCount}
                </span>
              )}
            </button>

            {/* Settings (Profile, Theme, Language, Shortcuts, Billing) */}
            <button
              id="btn-nav-settings"
              type="button"
              onClick={() => setIsSettingsModalOpen(true)}
              className="min-w-[38px] min-h-[38px] p-2 rounded-lg bg-slate-800/70 border border-slate-700/60 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors flex items-center justify-center shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              title="Settings (Profile, Theme, Language & Shortcuts)"
              aria-label="Open settings"
            >
              <Settings className="w-4 h-4" />
            </button>

            {/* Exit Demo or Website / Sign In */}
            {isDemoMode ? (
              onNavigateToWebsite && (
                <button
                  id="btn-nav-exit-demo"
                  type="button"
                  onClick={onNavigateToWebsite}
                  className="min-h-[38px] flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition-all shadow-sm border border-rose-400/30 shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
                  title="Exit Demo and return to Website"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden xs:inline">Exit Demo</span>
                </button>
              )
            ) : (
              <>
                {onNavigateToWebsite && authUser && (
                  <button
                    id="btn-nav-return-website"
                    type="button"
                    onClick={onNavigateToWebsite}
                    className="hidden sm:flex items-center gap-1.5 min-h-[38px] px-2.5 py-1.5 rounded-lg bg-slate-800/70 border border-slate-700/60 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-medium transition-all shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                    title="Return to Website"
                  >
                    <Globe className="w-3.5 h-3.5 text-sky-400" />
                    <span>Website</span>
                  </button>
                )}
                {!authUser && (
                  <button
                    id="btn-nav-sign-in"
                    type="button"
                    onClick={() => openAuthModal('login')}
                    className="min-h-[38px] flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-all shadow-sm shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                    title="Sign In"
                  >
                    <LogIn className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Sign In</span>
                  </button>
                )}
              </>
            )}

          </div>

        </div>
      </div>

      {/* Real-time Notification Center Modal */}
      <NotificationCenter
        isOpen={isNotificationModalOpen}
        onClose={() => setIsNotificationModalOpen(false)}
      />

      {/* System Settings Modal (Theme, Profile, Language, Shortcuts, Billing) */}
      <SettingsModal
        isOpen={isSettingsModalOpen}
        onClose={() => setIsSettingsModalOpen(false)}
        onNavigateToWebsite={onNavigateToWebsite}
        onOpenShortcuts={onOpenShortcuts}
      />

    </header>
  );
};
