import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Circle,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  Store as StoreIcon,
  Receipt,
  Boxes,
  Users,
  BarChart3,
  Info,
  Sparkles,
  LogOut,
  ArrowRight,
  AlertTriangle
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { mockInvoices } from '../../data/mockData';

type DemoPersona = 'boutique' | 'wholesale' | 'multistore';

interface DemoWalkthroughGuideProps {
  activeView: string;
  onSelectView: (viewId: string) => void;
  onNavigateToWebsite?: () => void;
}

const PERSONA_DETAILS: Record<
  DemoPersona,
  {
    label: string;
    roleTitle: string;
    focusSummary: string;
    recommendedViews: Array<{ label: string; viewId: string }>;
  }
> = {
  boutique: {
    label: 'Boutique Owner',
    roleTitle: 'Boutique & Specialty Retail',
    focusSummary:
      'Focus on fast counter billing, item discounts, customer loyalty points, and clean GST invoice formatting.',
    recommendedViews: [
      { label: 'Run POS Bill', viewId: 'pos' },
      { label: 'Invoice Templates', viewId: 'templates' },
      { label: 'Customer Loyalty', viewId: 'crm' }
    ]
  },
  wholesale: {
    label: 'Wholesale Grocery',
    roleTitle: 'Wholesale & Kirana Grocery',
    focusSummary:
      'Test batch inventory stock deductions, low-stock threshold alerts, Digital Khata credit sales, repayments, and GSTR-1 exports.',
    recommendedViews: [
      { label: 'Inventory & Low Stock', viewId: 'inventory' },
      { label: 'Digital Khata', viewId: 'crm' },
      { label: 'GST & CSV/PDF Reports', viewId: 'reports' }
    ]
  },
  multistore: {
    label: 'Multi-Location Operator',
    roleTitle: 'Multi-Branch Store Operator',
    focusSummary:
      'Switch between Downtown Flagship (Store A), Westside Express (Store B), and Phoenix Mall (Store C paused license) to inspect branch isolation.',
    recommendedViews: [
      { label: 'Dashboard Overview', viewId: 'dashboard' },
      { label: 'Branch Reports', viewId: 'reports' },
      { label: 'Store POS', viewId: 'pos' }
    ]
  }
};

export const DemoWalkthroughGuide: React.FC<DemoWalkthroughGuideProps> = ({
  activeView,
  onSelectView,
  onNavigateToWebsite
}) => {
  const {
    isDemoMode,
    products,
    invoices,
    customers,
    auditLogs,
    activeStore,
    setActiveStore,
    stores,
    activeModule,
    setActiveModule,
    setActiveRole,
    resetToDefaultData
  } = useStore();

  const [isGuideExpanded, setIsGuideExpanded] = useState<boolean>(true);
  const [selectedPersona, setSelectedPersona] = useState<DemoPersona>('wholesale');
  const [visitedViews, setVisitedViews] = useState<Set<string>>(() => new Set(['dashboard']));
  const [visitedStores, setVisitedStores] = useState<Set<string>>(() => new Set([activeStore.id]));
  const [resetNotice, setResetNotice] = useState<string | null>(null);

  useEffect(() => {
    setVisitedViews(prev => {
      if (prev.has(activeView)) return prev;
      const next = new Set(prev);
      next.add(activeView);
      return next;
    });
  }, [activeView]);

  useEffect(() => {
    setVisitedStores(prev => {
      if (prev.has(activeStore.id)) return prev;
      const next = new Set(prev);
      next.add(activeStore.id);
      return next;
    });
  }, [activeStore.id]);

  useEffect(() => {
    const handleDemoReset = () => {
      setVisitedViews(new Set(['dashboard']));
      setVisitedStores(new Set([stores[0]?.id || 'store-1']));
      setResetNotice('Sample store data reset cleanly to initial state.');
      setTimeout(() => setResetNotice(null), 3500);
    };
    window.addEventListener('ellix-demo-reset', handleDemoReset);
    return () => window.removeEventListener('ellix-demo-reset', handleDemoReset);
  }, [stores]);

  const navigateToRetailerView = (viewId: string) => {
    if (activeModule !== 'retailer') {
      setActiveRole('client');
      setActiveModule('retailer');
    }
    onSelectView(viewId);
  };

  // Reactive real-state completion tracking (never synthetic)
  const baselineInvoiceCount = useMemo(
    () => mockInvoices.filter(inv => !inv.storeId || inv.storeId === activeStore.id).length,
    [activeStore.id]
  );

  const hasCreatedPosSale = useMemo(
    () =>
      invoices.some(inv => !inv.id.startsWith('inv-10')) ||
      invoices.length > baselineInvoiceCount,
    [invoices, baselineInvoiceCount]
  );

  const hasVerifiedInventory = useMemo(
    () =>
      visitedViews.has('inventory') ||
      auditLogs.some(
        log =>
          log.action.includes('Product') ||
          log.action.includes('Restock') ||
          log.action.includes('Stock')
      ),
    [visitedViews, auditLogs]
  );

  const hasTestedKhata = useMemo(
    () =>
      invoices.some(inv => inv.paymentMethod === 'credit' && !inv.id.startsWith('inv-10')) ||
      auditLogs.some(log => log.action === 'Credit Payment Received'),
    [invoices, auditLogs]
  );

  const hasVisitedReports = useMemo(
    () =>
      visitedViews.has('reports') ||
      auditLogs.some(log => log.action.toLowerCase().includes('export')),
    [visitedViews, auditLogs]
  );

  const hasSwitchedBranch = visitedStores.size > 1;

  const lowStockCount = useMemo(
    () => products.filter(p => p.stock <= p.minThreshold).length,
    [products]
  );

  const totalKhataDue = useMemo(
    () => customers.reduce((sum, c) => sum + (Number(c.creditBalance) || 0), 0),
    [customers]
  );

  const completedStepsCount = [
    hasCreatedPosSale,
    hasVerifiedInventory,
    hasTestedKhata,
    hasVisitedReports,
    hasSwitchedBranch
  ].filter(Boolean).length;

  if (!isDemoMode) return null;

  const personaConfig = PERSONA_DETAILS[selectedPersona];

  const steps = [
    {
      id: 'pos',
      title: '1. Complete a POS Sale',
      summary: 'Search SKUs, adjust qty/discounts, check CGST+SGST, and generate an invoice.',
      done: hasCreatedPosSale,
      viewId: 'pos',
      cta: 'Open Billing POS',
      icon: Receipt
    },
    {
      id: 'inventory',
      title: '2. Verify Auto Stock Deduction',
      summary: `Confirm live inventory updates and inspect ${lowStockCount} low-stock alert(s).`,
      done: hasVerifiedInventory && hasCreatedPosSale ? true : hasVerifiedInventory,
      viewId: 'inventory',
      cta: 'Open Inventory',
      icon: Boxes
    },
    {
      id: 'crm',
      title: '3. Test Digital Khata',
      summary: `Current sample Khata dues: ₹${totalKhataDue.toLocaleString()}. Bill on Credit or Clear Payment.`,
      done: hasTestedKhata,
      viewId: 'crm',
      cta: 'Open Khata CRM',
      icon: Users
    },
    {
      id: 'reports',
      title: '4. Audit GST & Exports',
      summary: 'Review sales breakdown, GSTR-1 tax slabs, and test real CSV / PDF exports.',
      done: hasVisitedReports,
      viewId: 'reports',
      cta: 'Open Reports',
      icon: BarChart3
    }
  ];

  return (
    <div id="demo-sandbox-guide-root" className="mb-4 sm:mb-5 space-y-2.5">
      {/* Compact Sandbox Status Bar */}
      <div className="rounded-xl bg-[#0D1526] border border-sky-500/30 px-3 sm:px-4 py-2.5 flex flex-wrap items-center justify-between gap-2.5 shadow-md">
        <div className="flex items-center gap-2.5 min-w-0 flex-wrap">
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-sky-500/15 border border-sky-400/35 text-sky-300 text-[11px] font-bold shrink-0">
            <Sparkles className="w-3 h-3 text-sky-400" />
            <span>Interactive Demo Sandbox</span>
          </span>
          <span className="text-xs text-slate-300 font-medium">
            Isolated sample store data · No login required · Zero cloud or production storage writes
          </span>
        </div>

        <div className="flex items-center gap-2 flex-wrap shrink-0">
          <button
            id="btn-demo-guide-toggle"
            type="button"
            onClick={() => setIsGuideExpanded(prev => !prev)}
            className="px-2.5 py-1.5 rounded-lg bg-slate-800/90 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <span className="tabular-nums">Walkthrough ({completedStepsCount}/5)</span>
            {isGuideExpanded ? (
              <ChevronUp className="w-3.5 h-3.5 text-slate-400" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            )}
          </button>

          <button
            id="btn-demo-reset"
            type="button"
            onClick={() => {
              resetToDefaultData();
              onSelectView('dashboard');
            }}
            className="px-2.5 py-1.5 rounded-lg bg-slate-800/90 hover:bg-amber-500/15 text-amber-300 border border-amber-500/30 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
            title="Restore all sample products, invoices, and Khata balances to initial defaults"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Demo Data</span>
          </button>

          {onNavigateToWebsite && (
            <button
              id="btn-demo-guide-exit"
              type="button"
              onClick={onNavigateToWebsite}
              className="px-2.5 py-1.5 rounded-lg bg-rose-600/90 hover:bg-rose-500 text-white border border-rose-400/30 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Exit Demo</span>
            </button>
          )}
        </div>
      </div>

      {resetNotice && (
        <div
          id="demo-reset-notice"
          className="rounded-lg bg-emerald-500/15 border border-emerald-500/35 px-3 py-2 text-xs text-emerald-300 font-semibold flex items-center gap-2"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{resetNotice}</span>
        </div>
      )}

      {/* Expandable Walkthrough & Persona Guide */}
      {isGuideExpanded && (
        <div
          id="demo-walkthrough-panel"
          className="rounded-xl bg-[#0B1220] border border-slate-800 p-3.5 sm:p-4 space-y-3.5 shadow-lg"
        >
          {/* Header + Persona Scenario Switcher */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 border-b border-slate-800/80">
            <div className="min-w-0">
              <div className="text-xs font-bold text-white flex items-center gap-2">
                <span>Guided Product Tour — {personaConfig.roleTitle}</span>
                <span className="text-[11px] font-mono text-sky-400 tabular-nums">
                  {invoices.length} Invoices · {products.length} SKUs
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                {personaConfig.focusSummary}
              </p>
            </div>

            <div className="flex items-center gap-1.5 flex-wrap shrink-0" role="group" aria-label="Business perspective">
              {(Object.keys(PERSONA_DETAILS) as DemoPersona[]).map(key => {
                const active = selectedPersona === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setSelectedPersona(key)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
                      active
                        ? 'bg-blue-600/25 border-sky-400/50 text-sky-300'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                    }`}
                  >
                    {PERSONA_DETAILS[key].label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4 Core Workflow Steps */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2.5">
            {steps.map(step => {
              const Icon = step.icon;
              const isCurrent = activeView === step.viewId;
              return (
                <div
                  key={step.id}
                  className={`p-3 rounded-xl border flex flex-col justify-between gap-2.5 transition-colors ${
                    step.done
                      ? 'bg-emerald-500/5 border-emerald-500/30'
                      : isCurrent
                        ? 'bg-blue-600/10 border-sky-500/40'
                        : 'bg-slate-900/70 border-slate-800'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-1.5 text-xs font-bold text-white">
                        <Icon className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                        <span>{step.title}</span>
                      </span>
                      {step.done ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" aria-label="Completed" />
                      ) : (
                        <Circle className="w-4 h-4 text-slate-600 shrink-0" aria-label="Pending" />
                      )}
                    </div>
                    <p className="text-[11px] text-slate-400 leading-snug">
                      {step.summary}
                    </p>
                  </div>

                  <button
                    id={`btn-demo-step-${step.id}`}
                    type="button"
                    onClick={() => navigateToRetailerView(step.viewId)}
                    className={`w-full py-1.5 px-2.5 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 transition-colors cursor-pointer border ${
                      isCurrent
                        ? 'bg-sky-500/20 border-sky-400/50 text-sky-200'
                        : 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-200'
                    }`}
                  >
                    <span>{isCurrent ? 'Currently Viewing' : step.cta}</span>
                    {!isCurrent && <ArrowRight className="w-3 h-3" />}
                  </button>
                </div>
              );
            })}
          </div>

          {/* Step 5: Multi-Store Branch Switcher & Honest Scope Disclosure */}
          <div className="p-3 rounded-xl bg-slate-900/75 border border-slate-800 flex flex-col xl:flex-row xl:items-center justify-between gap-3">
            <div className="space-y-1 min-w-0">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-200 flex-wrap">
                <StoreIcon className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                <span>5. Multi-Store Switching &amp; Honest Demo Scope</span>
                {hasSwitchedBranch && (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                )}
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed flex items-start gap-1.5">
                <Info className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                <span>
                  Switching branches demonstrates store-scoped product/invoice views and license pause enforcement (Store C). Sample Store B ships empty to show unseeded branch isolation. In-memory edits made in Store A reset when switching branches, and cross-branch consolidated P&amp;L or stock transfers are not available in this demo.
                </span>
              </p>
            </div>

            <div className="flex items-center gap-1.5 flex-wrap shrink-0">
              {stores.map(store => {
                const isSelected = activeStore.id === store.id;
                const isPaused = store.status === 'paused' || store.subscriptionStatus === 'unpaid';
                return (
                  <button
                    key={store.id}
                    id={`btn-demo-store-${store.id}`}
                    type="button"
                    onClick={() => {
                      setActiveStore(store);
                      if (activeModule !== 'retailer') {
                        setActiveModule('retailer');
                      }
                    }}
                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border flex items-center gap-1.5 transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-blue-600/25 border-sky-400/60 text-white'
                        : isPaused
                          ? 'bg-amber-950/30 border-amber-500/35 text-amber-300 hover:bg-amber-950/50'
                          : 'bg-slate-800/80 border-slate-700 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    {isPaused && <AlertTriangle className="w-3 h-3 text-amber-400 shrink-0" />}
                    <span>
                      {store.id === 'store-1'
                        ? 'Store A (Downtown)'
                        : store.id === 'store-2'
                          ? 'Store B (Empty Branch)'
                          : 'Store C (Paused License)'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
