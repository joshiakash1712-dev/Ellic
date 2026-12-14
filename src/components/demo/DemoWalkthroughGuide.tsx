import React, { useEffect, useState } from 'react';
import {
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
  Store,
  Receipt,
  Boxes,
  Users,
  BarChart3,
  LayoutDashboard,
  ChevronRight,
  LogOut,
  Info,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import type { ActiveModule, UserRole } from '../../types';

interface DemoWalkthroughGuideProps {
  activeView: string;
  onSelectView: (viewId: string) => void;
  onNavigateToWebsite?: () => void;
}

interface ScenarioPreset {
  id: 'boutique' | 'wholesale' | 'multi';
  label: string;
  subtitle: string;
  module: ActiveModule;
  role: UserRole;
  targetView: string;
  storeIndex: number;
}

const DEMO_PRESETS: ScenarioPreset[] = [
  {
    id: 'boutique',
    label: 'Boutique Owner',
    subtitle: 'Single-store POS, stock & Khata',
    module: 'retailer',
    role: 'client',
    targetView: 'dashboard',
    storeIndex: 0,
  },
  {
    id: 'wholesale',
    label: 'Wholesale Grocery',
    subtitle: 'Bulk B2B stock & dealer POs',
    module: 'wholesaler',
    role: 'wholesaler_admin',
    targetView: 'wholesaler',
    storeIndex: 0,
  },
  {
    id: 'multi',
    label: 'Multi-Location Operator',
    subtitle: 'Cross-branch oversight & reports',
    module: 'retailer',
    role: 'client',
    targetView: 'reports',
    storeIndex: 1,
  },
];

const WALKTHROUGH_STEPS = [
  { id: 'dashboard', label: '1. Command Dashboard', icon: LayoutDashboard },
  { id: 'pos', label: '2. POS Billing', icon: Receipt },
  { id: 'inventory', label: '3. Inventory Sync', icon: Boxes },
  { id: 'crm', label: '4. Customer Khata', icon: Users },
  { id: 'reports', label: '5. Reports & GST', icon: BarChart3 },
];

export const DemoWalkthroughGuide: React.FC<DemoWalkthroughGuideProps> = ({
  activeView,
  onSelectView,
  onNavigateToWebsite,
}) => {
  const {
    isDemoMode,
    stores,
    activeStore,
    setActiveStore,
    setActiveModule,
    setActiveRole,
    resetToDefaultData,
  } = useStore();

  const [selectedPresetId, setSelectedPresetId] = useState<ScenarioPreset['id']>('boutique');
  const [showScopeDetails, setShowScopeDetails] = useState<boolean>(false);

  useEffect(() => {
    const handleDemoReset = () => {
      setSelectedPresetId('boutique');
    };
    window.addEventListener('ellix-demo-reset', handleDemoReset);
    return () => window.removeEventListener('ellix-demo-reset', handleDemoReset);
  }, []);

  if (!isDemoMode) return null;

  const handleApplyPreset = (preset: ScenarioPreset) => {
    setSelectedPresetId(preset.id);
    setActiveRole(preset.role);
    setActiveModule(preset.module);
    if (stores[preset.storeIndex]) {
      setActiveStore(stores[preset.storeIndex]);
    }
    onSelectView(preset.targetView);
  };

  return (
    <div
      id="demo-walkthrough-guide"
      className="mb-4 rounded-2xl border border-slate-700/80 bg-slate-900/95 text-slate-100 shadow-sm p-3.5 sm:p-4 space-y-3"
    >
      {/* Top Banner Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-start sm:items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-blue-600/20 border border-sky-400/40 text-sky-400 flex items-center justify-center shrink-0">
            <SlidersHorizontal className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs sm:text-sm font-bold text-white">
                Interactive Demo Sandbox
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-500/30 text-[10px] font-semibold text-emerald-300">
                <ShieldCheck className="w-3 h-3" />
                Isolated Sample Data
              </span>
              {activeStore && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-800 border border-slate-700 text-[10px] font-medium text-slate-300 truncate max-w-[220px]">
                  <Store className="w-3 h-3 text-sky-400 shrink-0" />
                  <span className="truncate">{activeStore.name}</span>
                </span>
              )}
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Test POS billing, stock deduction, Khata balances, and GST analytics freely with zero impact on live accounts.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowScopeDetails((prev) => !prev)}
            className="min-h-[40px] sm:min-h-[34px] px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <Info className="w-3.5 h-3.5 text-sky-400" />
            <span>Honest Demo Scope</span>
          </button>

          <button
            type="button"
            onClick={() => resetToDefaultData()}
            className="min-h-[40px] sm:min-h-[34px] px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-300 text-xs font-semibold border border-amber-500/30 flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Demo Data</span>
          </button>

          {onNavigateToWebsite && (
            <button
              type="button"
              onClick={onNavigateToWebsite}
              className="min-h-[40px] sm:min-h-[34px] px-3 py-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 text-xs font-semibold border border-rose-500/30 flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Exit Demo</span>
            </button>
          )}
        </div>
      </div>

      {/* Honest Demo Scope Callout */}
      {showScopeDetails && (
        <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 text-[11px] text-slate-300 leading-relaxed">
          <strong className="text-sky-300">Honest Demo Scope:</strong> All products, customers, Khata balances, and invoices shown here are preloaded sample data held strictly in memory. Cloud Firestore writes, browser localStorage persistence, and external WhatsApp redirects are disabled in this sandbox.
        </div>
      )}

      {/* Scenario Presets + Step Navigation */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-2.5 pt-2 border-t border-slate-800/80">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mr-1">
            Perspective:
          </span>
          {DEMO_PRESETS.map((preset) => {
            const isSelected = selectedPresetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleApplyPreset(preset)}
                title={preset.subtitle}
                className={`min-h-[38px] sm:min-h-[30px] px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-blue-600/25 border-sky-400/60 text-white'
                    : 'bg-slate-800/70 border-slate-700/80 text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mr-1">
            Walkthrough:
          </span>
          {WALKTHROUGH_STEPS.map((step) => {
            const Icon = step.icon;
            const isCurrent = activeView === step.id;
            return (
              <button
                key={step.id}
                type="button"
                onClick={() => {
                  setActiveModule('retailer');
                  onSelectView(step.id);
                }}
                className={`min-h-[38px] sm:min-h-[30px] px-2.5 py-1 rounded-lg text-[11px] font-semibold border flex items-center gap-1 transition-colors cursor-pointer ${
                  isCurrent
                    ? 'bg-sky-500/20 border-sky-400/60 text-sky-300'
                    : 'bg-slate-800/60 border-slate-700/70 text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Icon className="w-3 h-3" />
                <span>{step.label}</span>
                <ChevronRight className="w-3 h-3 opacity-60" />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
