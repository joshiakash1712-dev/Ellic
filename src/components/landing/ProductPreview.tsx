import React, { useState } from 'react';
import {
  Receipt,
  Boxes,
  Users,
  LayoutDashboard,
  BarChart3,
  ArrowRight,
  Lock,
  PauseCircle,
  RotateCcw,
  ShieldCheck,
  AlertTriangle,
  Wallet,
} from 'lucide-react';

type TabKey = 'pos' | 'inventory' | 'khata' | 'dashboard' | 'reports';
type PosPreviewMode = 'cashier' | 'owner';

interface ParkedCartSample {
  id: string;
  customer: string;
  itemsCount: number;
  total: string;
  items: { name: string; code: string; price: string }[];
  subtotal: string;
  tax: string;
}

const SAMPLE_ACTIVE_CART = {
  id: 'ACTIVE',
  customer: 'Walk-in Counter #1',
  items: [
    { name: 'Basmati Rice 5kg', code: '8901234567890 · 1 unit', price: '₹480.00' },
    { name: 'Organic Turmeric 500g', code: '8904567890123 · 2 units', price: '₹240.00' },
    { name: 'Mustard Oil 1L', code: '8909876543210 · 1 unit', price: '₹160.00' },
  ],
  subtotal: '₹838.10',
  tax: '₹41.90',
  total: '₹880.00',
};

const INITIAL_PARKED_CARTS: ParkedCartSample[] = [
  {
    id: 'PARK-104',
    customer: 'Meera Kirana Hold',
    itemsCount: 2,
    total: '₹620.00',
    subtotal: '₹590.48',
    tax: '₹29.52',
    items: [
      { name: 'Toor Dal 2kg Pack', code: '8901122334455 · 2 units', price: '₹340.00' },
      { name: 'Groundnut Oil 1L', code: '8906655443322 · 1 unit', price: '₹280.00' },
    ],
  },
];

const CASHIER_SHORTCUTS = [
  { key: 'F1', label: 'Cash' },
  { key: 'F2', label: 'Scan' },
  { key: 'F3', label: 'Khata' },
  { key: 'F4', label: 'UPI QR' },
  { key: 'F5', label: 'Hold' },
  { key: 'F6', label: 'Recall' },
  { key: 'F7', label: 'Disc' },
  { key: 'F8', label: 'Print' },
];

interface ProductModuleTab {
  id: TabKey;
  number: string;
  label: string;
  badge: string;
  icon: React.ElementType;
  headline: string;
  description: string;
}

const MODULE_TABS: ProductModuleTab[] = [
  {
    id: 'pos',
    number: '01',
    label: 'Billing POS',
    badge: 'POS Module',
    icon: Receipt,
    headline: 'Counter Billing & Owner Controls',
    description:
      'Switch between Cashier Mode (F1 to F8 keys, barcode scan, Hold/Park & Split Tenders) and Owner Mode (shift drawer tally, evening settlement, Khata aging & audit log).',
  },
  {
    id: 'inventory',
    number: '02',
    label: 'Inventory',
    badge: 'Stock Control',
    icon: Boxes,
    headline: 'Real-Time Stock & Batch Control',
    description:
      'Automatic stock deductions on every POS bill with low-stock threshold alerts and expiry date tracking.',
  },
  {
    id: 'khata',
    number: '03',
    label: 'Khata CRM',
    badge: 'Digital Khata',
    icon: Users,
    headline: 'Customer Credit & Loyalty Book',
    description:
      'Record customer Khata credit bills in POS, settle repayments in CRM, and inspect customer ledger history.',
  },
  {
    id: 'dashboard',
    number: '04',
    label: 'Dashboard',
    badge: 'Owner View',
    icon: LayoutDashboard,
    headline: 'Store Command Overview',
    description:
      'Monitor daily store revenue, completed invoices, pending Khata receivables, and low-stock reorder alerts.',
  },
  {
    id: 'reports',
    number: '05',
    label: 'Reports & GST',
    badge: 'CSV & PDF',
    icon: BarChart3,
    headline: 'GST GSTR-1 & Financial Exports',
    description:
      'Inspect GSTR-1 tax slab splits, payment channel breakdowns, and export clean CSV or PDF reports.',
  },
];

export interface ProductPreviewProps {
  onLaunchDemo?: () => void;
}

export const ProductPreview: React.FC<ProductPreviewProps> = ({ onLaunchDemo }) => {
  const [activeTabId, setActiveTabId] = useState<TabKey>('pos');
  const [posMode, setPosMode] = useState<PosPreviewMode>('cashier');
  const [loadedParkedId, setLoadedParkedId] = useState<string | null>(null);
  const [parkNotice, setParkNotice] = useState<string | null>(null);

  const activeTab = MODULE_TABS.find((t) => t.id === activeTabId) || MODULE_TABS[0];
  const ActiveIcon = activeTab.icon;

  const activeSampleCart = loadedParkedId
    ? INITIAL_PARKED_CARTS.find((c) => c.id === loadedParkedId) || SAMPLE_ACTIVE_CART
    : SAMPLE_ACTIVE_CART;

  const handleToggleRecall = (parkedId: string) => {
    if (loadedParkedId === parkedId) {
      setLoadedParkedId(null);
      setParkNotice('Returned to Active Cart #1');
    } else {
      setLoadedParkedId(parkedId);
      setParkNotice(`Recalled ${parkedId} into register`);
    }
  };

  return (
    <section
      id="product"
      className="py-14 sm:py-20 lg:py-24 scroll-mt-20 bg-[#07080a] border-b border-white/[0.08]"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-10">
        {/* Section Heading */}
        <div className="max-w-3xl mx-auto text-center space-y-3">
          <div className="text-xs font-semibold tracking-wide text-zinc-400">
            Product Module Preview
          </div>
          <h2
            style={{ textWrap: 'balance' }}
            className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-[#FAFAFA] leading-tight"
          >
            Designed for speed at the counter.
          </h2>
          <p className="text-sm sm:text-base text-zinc-400 max-w-2xl mx-auto leading-relaxed">
            Switch between Cashier and Owner workflows inside the POS preview, inspect inventory, Khata, and GST exports, then launch the interactive demo.
          </p>
        </div>

        {/* Interactive Module Switcher */}
        <div
          role="tablist"
          aria-label="Inspect elic application workspaces"
          className="flex flex-wrap items-center justify-center gap-2"
        >
          {MODULE_TABS.map((tab) => {
            const TabIcon = tab.icon;
            const isSelected = tab.id === activeTab.id;
            return (
              <button
                key={tab.id}
                id={`tab-product-${tab.id}`}
                type="button"
                role="tab"
                aria-selected={isSelected}
                aria-controls="panel-product-workspace"
                onClick={() => setActiveTabId(tab.id)}
                className={`min-h-[42px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-colors duration-150 inline-flex items-center gap-2 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white/40 ${
                  isSelected
                    ? 'bg-[#e7e7e7] text-[#111113] border-white shadow-[inset_0_1px_0_rgba(255,255,255,0.6)]'
                    : 'bg-[#0c0d0e] text-zinc-400 border-white/[0.08] hover:border-white/[0.18] hover:text-[#FAFAFA]'
                }`}
              >
                <TabIcon aria-hidden="true" strokeWidth={1.75} className="w-4 h-4 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Full-Width Browser / POS Workspace Frame */}
        <div
          id="panel-product-workspace"
          role="tabpanel"
          aria-labelledby={`tab-product-${activeTab.id}`}
          className="rounded-2xl bg-[#0c0d0e] border border-white/[0.08] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] overflow-hidden"
        >
          {/* Clean Browser Chrome Header */}
          <div className="px-4 sm:px-6 py-3 border-b border-white/[0.08] bg-[#111113] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <ActiveIcon
                aria-hidden="true"
                strokeWidth={1.75}
                className="w-4 h-4 text-zinc-200 shrink-0"
              />
              <span className="text-xs sm:text-sm font-mono font-bold text-[#FAFAFA] truncate">
                elic Enterprise · {activeTab.label}
              </span>
            </div>

            <div className="hidden md:flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#07080a] border border-white/[0.08] text-xs font-mono text-zinc-400">
              <Lock aria-hidden="true" strokeWidth={1.75} className="w-3 h-3 text-zinc-400 shrink-0" />
              <span>ellico.ai.studio/{activeTab.id}</span>
            </div>

            <div className="flex items-center gap-3 shrink-0 text-xs">
              <span className="text-zinc-500 font-medium">
                Illustrative sample data
              </span>
              <span className="font-mono font-semibold text-zinc-200">
                {activeTab.badge}
              </span>
            </div>
          </div>

          {/* Interactive Workspace Screen Body */}
          <div className="p-5 sm:p-7 space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div>
                <h3 className="text-lg sm:text-xl font-bold text-[#FAFAFA]">
                  {activeTab.headline}
                </h3>
                <p className="text-xs sm:text-sm text-zinc-400 mt-1 leading-relaxed">
                  {activeTab.description}
                </p>
              </div>

              {activeTab.id === 'pos' ? (
                <div
                  role="group"
                  aria-label="POS preview workflow mode"
                  className="inline-flex items-center p-1 rounded-xl bg-[#07080a] border border-white/[0.08] shrink-0 self-start"
                >
                  <button
                    id="toggle-pos-mode-cashier"
                    type="button"
                    aria-pressed={posMode === 'cashier'}
                    onClick={() => setPosMode('cashier')}
                    className={`min-h-[36px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-white/40 ${
                      posMode === 'cashier'
                        ? 'bg-[#e7e7e7] text-[#111113]'
                        : 'text-zinc-400 hover:text-[#FAFAFA]'
                    }`}
                  >
                    Cashier Mode
                  </button>
                  <button
                    id="toggle-pos-mode-owner"
                    type="button"
                    aria-pressed={posMode === 'owner'}
                    onClick={() => setPosMode('owner')}
                    className={`min-h-[36px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-white/40 ${
                      posMode === 'owner'
                        ? 'bg-[#e7e7e7] text-[#111113]'
                        : 'text-zinc-400 hover:text-[#FAFAFA]'
                    }`}
                  >
                    Owner Mode
                  </button>
                </div>
              ) : (
                <span className="font-mono text-xs font-semibold text-zinc-400 shrink-0 tabular-nums">
                  Module {activeTab.number} / 05
                </span>
              )}
            </div>

            {/* MODULE 1: POS BILLING SCREEN (CASHIER MODE vs OWNER MODE) */}
            {activeTab.id === 'pos' && posMode === 'cashier' && (
              <div data-testid="pos-cashier-mode-view" className="space-y-4">
                {/* F1-F8 Shortcuts + Hold/Park & Recall Bar */}
                <div className="p-3 rounded-xl bg-[#07080a] border border-white/[0.08] flex flex-wrap items-center justify-between gap-2.5 text-xs">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {CASHIER_SHORTCUTS.map((sc) => (
                      <span
                        key={sc.key}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-[#111113] border border-white/[0.08] text-[11px] font-medium text-zinc-300"
                      >
                        <kbd className="font-mono font-bold text-[#FAFAFA]">
                          {sc.key}
                        </kbd>
                        <span>{sc.label}</span>
                      </span>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleToggleRecall('PARK-104')}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-semibold cursor-pointer transition-colors ${
                        loadedParkedId === 'PARK-104'
                          ? 'bg-[#e7e7e7] text-[#111113] border-white'
                          : 'bg-[#111113] border-white/[0.14] text-zinc-200 hover:bg-white/[0.08] hover:border-white/[0.24]'
                      }`}
                    >
                      {loadedParkedId === 'PARK-104' ? (
                        <RotateCcw className="w-3.5 h-3.5" />
                      ) : (
                        <PauseCircle className="w-3.5 h-3.5" />
                      )}
                      <span>
                        {loadedParkedId === 'PARK-104'
                          ? 'Resume Active Cart'
                          : 'Recall Parked (PARK-104 · ₹620)'}
                      </span>
                    </button>
                  </div>
                </div>

                {parkNotice && (
                  <div className="px-3 py-1.5 rounded-lg bg-white/[0.05] border border-white/[0.12] text-xs font-medium text-zinc-200">
                    {parkNotice}
                  </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                  <div className="lg:col-span-7 p-4 sm:p-5 rounded-xl bg-[#07080a] border border-white/[0.08] flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between text-xs sm:text-sm font-semibold pb-3 border-b border-white/[0.08] text-[#FAFAFA]">
                        <span>
                          Scanned Items ({activeSampleCart.items.length}) · {activeSampleCart.customer}
                        </span>
                        <span className="font-mono text-xs text-zinc-400 tabular-nums">
                          Register #01
                        </span>
                      </div>
                      <div className="divide-y divide-white/[0.08] text-xs sm:text-sm">
                        {activeSampleCart.items.map((row) => (
                          <div key={row.code} className="py-3 flex justify-between items-center gap-3">
                            <div className="min-w-0">
                              <div className="font-semibold text-[#FAFAFA] truncate">
                                {row.name}
                              </div>
                              <div className="text-xs font-mono text-zinc-500 truncate tabular-nums">
                                {row.code}
                              </div>
                            </div>
                            <div className="font-mono font-bold text-[#FAFAFA] shrink-0 tabular-nums">
                              {row.price}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="pt-3 mt-2 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-400">
                      <span>Barcode Scan (F2) · Hold/Park Cart (F5) · Recall (F6)</span>
                      <span className="font-semibold text-zinc-200">
                        Offline Queue Ready
                      </span>
                    </div>
                  </div>

                  <div className="lg:col-span-5 p-4 sm:p-5 rounded-xl bg-[#111113] border border-white/[0.12] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] flex flex-col justify-between gap-4 tabular-nums">
                    <div className="space-y-2 text-xs sm:text-sm">
                      <div className="text-xs font-semibold text-zinc-400">
                        Split Tender &amp; Settlement
                      </div>
                      <div className="flex justify-between text-zinc-400">
                        <span>Subtotal</span>
                        <span className="font-mono font-semibold text-[#FAFAFA]">
                          {activeSampleCart.subtotal}
                        </span>
                      </div>
                      <div className="flex justify-between text-zinc-400">
                        <span>GST (5%)</span>
                        <span className="font-mono font-semibold text-[#FAFAFA]">
                          {activeSampleCart.tax}
                        </span>
                      </div>
                      <div className="flex justify-between text-base font-bold pt-2 border-t border-white/[0.1] text-[#FAFAFA]">
                        <span>Grand Total</span>
                        <span className="font-mono text-[#FAFAFA]">
                          {activeSampleCart.total}
                        </span>
                      </div>

                      {/* Split Payment Tender Example */}
                      <div className="p-2.5 rounded-lg bg-[#07080a] border border-white/[0.08] text-[11px] space-y-1">
                        <div className="font-semibold text-zinc-200">
                          Split Payment (Cash + UPI + Card + Khata)
                        </div>
                        <div className="font-mono text-zinc-400">
                          ₹400 Cash + ₹300 UPI + ₹180 Credit/Khata
                        </div>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-white/[0.1] space-y-2 text-xs">
                      <div className="font-medium text-zinc-400">
                        Supported Checkout Tenders
                      </div>
                      <div className="flex flex-wrap items-center gap-2 font-semibold text-[#FAFAFA]">
                        <span className="px-2.5 py-1 rounded-md bg-white/[0.08] border border-white/[0.18] text-[#FAFAFA]">
                          UPI QR
                        </span>
                        <span className="px-2.5 py-1 rounded-md bg-[#07080a] border border-white/[0.08] text-zinc-300">
                          Cash (F1)
                        </span>
                        <span className="px-2.5 py-1 rounded-md bg-[#07080a] border border-white/[0.08] text-zinc-300">
                          Khata (F3)
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab.id === 'pos' && posMode === 'owner' && (
              <div data-testid="pos-owner-mode-view" className="grid grid-cols-1 lg:grid-cols-12 gap-5 tabular-nums">
                {/* Shift Drawer Tally + Evening Cash vs UPI Settlement */}
                <div className="lg:col-span-6 p-4 sm:p-5 rounded-xl bg-[#07080a] border border-white/[0.08] space-y-4">
                  <div className="flex items-center justify-between pb-2.5 border-b border-white/[0.08]">
                    <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-[#FAFAFA]">
                      <Wallet className="w-4 h-4 text-zinc-300" />
                      <span>Shift Open / Close Drawer Tally</span>
                    </div>
                    <span className="text-xs font-mono font-semibold text-zinc-300">
                      Balanced (₹0 Variance)
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="p-3 rounded-lg bg-[#111113] border border-white/[0.08]">
                      <div className="text-zinc-500">Opening Float</div>
                      <div className="text-base font-mono font-bold text-[#FAFAFA] mt-0.5">
                        ₹2,500
                      </div>
                    </div>
                    <div className="p-3 rounded-lg bg-[#111113] border border-white/[0.08]">
                      <div className="text-zinc-500">Expected Drawer Cash</div>
                      <div className="text-base font-mono font-bold text-[#FAFAFA] mt-0.5">
                        ₹17,320
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2 text-xs">
                    <div className="font-semibold text-zinc-200">
                      Evening Cash vs. UPI Settlement
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono">
                      <div className="p-2.5 rounded-lg bg-[#111113] border border-white/[0.08]">
                        <div className="text-[11px] text-zinc-500">UPI QR</div>
                        <div className="font-bold text-[#FAFAFA] mt-0.5">₹28,450</div>
                      </div>
                      <div className="p-2.5 rounded-lg bg-[#111113] border border-white/[0.08]">
                        <div className="text-[11px] text-zinc-500">Cash Sales</div>
                        <div className="font-bold text-[#FAFAFA] mt-0.5">₹14,820</div>
                      </div>
                      <div className="p-2.5 rounded-lg bg-[#111113] border border-white/[0.08]">
                        <div className="text-[11px] text-zinc-500">Card</div>
                        <div className="font-bold text-[#FAFAFA] mt-0.5">₹3,400</div>
                      </div>
                      <div className="p-2.5 rounded-lg bg-[#111113] border border-white/[0.08]">
                        <div className="text-[11px] text-zinc-500">Khata</div>
                        <div className="font-bold text-zinc-300 mt-0.5">₹2,250</div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Khata Aging + Discount/Delete Audit Log + Low-Stock/Margin Alerts */}
                <div className="lg:col-span-6 p-4 sm:p-5 rounded-xl bg-[#07080a] border border-white/[0.08] space-y-4 text-xs">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[#FAFAFA]">
                        Khata Aging &amp; Overdue Dues
                      </span>
                      <span className="font-mono font-semibold text-zinc-200">
                        ₹22,400 Total Due
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2 font-mono">
                      <div className="p-2 rounded-lg bg-[#111113] border border-white/[0.08]">
                        <div className="text-[11px] text-zinc-500">0 to 15 days</div>
                        <div className="font-bold text-[#FAFAFA]">₹12,400</div>
                      </div>
                      <div className="p-2 rounded-lg bg-[#111113] border border-white/[0.08]">
                        <div className="text-[11px] text-zinc-500">16 to 30 days</div>
                        <div className="font-bold text-zinc-200">₹6,800</div>
                      </div>
                      <div className="p-2 rounded-lg bg-[#111113] border border-white/[0.14]">
                        <div className="text-[11px] text-zinc-500">30+ days</div>
                        <div className="font-bold text-[#FAFAFA]">₹3,200</div>
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-white/[0.08] space-y-2">
                    <div className="flex items-center gap-1.5 font-bold text-[#FAFAFA]">
                      <ShieldCheck className="w-3.5 h-3.5 text-zinc-300" />
                      <span>Discount &amp; Delete Audit Log</span>
                    </div>
                    <div className="p-2.5 rounded-lg bg-[#111113] border border-white/[0.08] font-mono text-[11px] text-zinc-300 space-y-1">
                      <div>18:14 · Bill #1042 · Owner override 5% discount (-₹62)</div>
                      <div>16:40 · Cart #098 · Cashier #2 deleted 1 line item (logged)</div>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 font-semibold text-zinc-200">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-zinc-300" />
                      <span>Low-Stock: Whole Wheat Atta 10kg (4 left)</span>
                    </span>
                    <span className="font-mono font-semibold text-zinc-300">
                      Avg Margin: 25.4%
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* MODULE 2: INVENTORY SCREEN */}
            {activeTab.id === 'inventory' && (
              <div className="p-4 sm:p-5 rounded-xl bg-[#07080a] border border-white/[0.08] space-y-3 tabular-nums">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm pb-2.5 border-b border-white/[0.08]">
                  <span className="font-semibold text-[#FAFAFA]">
                    Sample Catalog SKUs (Illustrative)
                  </span>
                  <span className="font-medium text-xs text-zinc-400">
                    Updates automatically on every POS sale
                  </span>
                </div>
                <div className="divide-y divide-white/[0.08] text-xs sm:text-sm">
                  <div className="py-3 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="font-semibold text-[#FAFAFA]">
                        Basmati Rice Superior 5kg
                      </div>
                      <div className="text-xs text-zinc-500">
                        Batch #BT-902 · Expiry Dec 2027
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-mono font-semibold text-zinc-200">
                        41 units
                      </span>
                      <span className="px-2.5 py-0.5 rounded-md text-xs font-semibold bg-white/[0.06] border border-white/[0.1] text-zinc-200">
                        In Stock
                      </span>
                    </div>
                  </div>
                  <div className="py-3 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="font-semibold text-[#FAFAFA]">
                        Whole Wheat Atta 10kg
                      </div>
                      <div className="text-xs text-zinc-500">
                        Batch #BT-881 · Expiry Nov 2026
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-mono font-semibold text-[#FAFAFA]">
                        4 units left
                      </span>
                      <span className="px-2.5 py-0.5 rounded-md text-xs font-semibold bg-[#e7e7e7] text-[#111113]">
                        Low Stock Alert
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* MODULE 3: KHATA CRM SCREEN */}
            {activeTab.id === 'khata' && (
              <div className="p-4 sm:p-5 rounded-xl bg-[#07080a] border border-white/[0.08] space-y-3 tabular-nums">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm pb-2.5 border-b border-white/[0.08]">
                  <span className="font-semibold text-[#FAFAFA]">
                    Customer Credit Book (Khata)
                  </span>
                  <span className="font-semibold text-xs text-zinc-400">
                    Ledger &amp; Repayments
                  </span>
                </div>
                <div className="py-2 flex flex-wrap items-center justify-between gap-4 text-xs sm:text-sm">
                  <div>
                    <div className="font-semibold text-[#FAFAFA]">
                      Rahul Deshmukh (Sample)
                    </div>
                    <div className="text-xs font-mono text-zinc-500">
                      +91 98XXX XXXXX · Credit Cap ₹5,000
                    </div>
                  </div>
                  <div className="sm:text-right">
                    <div className="font-bold font-mono text-[#FAFAFA]">
                      ₹1,250.00 Due
                    </div>
                    <div className="text-xs font-medium text-zinc-400">
                      Track &amp; Clear Credit in CRM
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* MODULE 4: DASHBOARD SCREEN */}
            {activeTab.id === 'dashboard' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs tabular-nums">
                {[
                  {
                    label: "Today's Gross Revenue",
                    value: '₹48,920',
                    note: 'Sample daily sales',
                  },
                  {
                    label: 'Invoices Completed',
                    value: '84 Bills',
                    note: 'Avg ₹582 / bill',
                  },
                  {
                    label: 'Gross Profit Margin',
                    value: '25.4%',
                    note: '₹12,425 sample margin',
                  },
                  {
                    label: 'Active Registers',
                    value: '2 Online',
                    note: 'Cash balanced',
                  },
                ].map((metric) => (
                  <div
                    key={metric.label}
                    className="p-4 rounded-xl bg-[#07080a] border border-white/[0.08] shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] space-y-1.5"
                  >
                    <div className="text-xs font-medium text-zinc-500">
                      {metric.label}
                    </div>
                    <div className="text-xl font-mono font-bold text-[#FAFAFA]">
                      {metric.value}
                    </div>
                    <div className="text-xs font-semibold text-zinc-400">
                      {metric.note}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* MODULE 5: REPORTS & GST SCREEN */}
            {activeTab.id === 'reports' && (
              <div className="p-4 sm:p-5 rounded-xl bg-[#07080a] border border-white/[0.08] space-y-3 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-sm text-[#FAFAFA]">
                    GST &amp; Sales Summaries (Sample)
                  </span>
                  <span className="font-semibold text-xs text-zinc-400">
                    GSTR-1 Slabs
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="p-3.5 rounded-lg bg-[#111113] border border-white/[0.08]">
                    <div className="text-xs text-zinc-500">
                      CGST + SGST
                    </div>
                    <div className="text-base font-mono font-bold mt-1 text-[#FAFAFA]">
                      ₹2,329.50
                    </div>
                  </div>
                  <div className="p-3.5 rounded-lg bg-[#111113] border border-white/[0.08]">
                    <div className="text-xs text-zinc-500">
                      Payment Split
                    </div>
                    <div className="text-base font-bold mt-1 text-[#FAFAFA]">
                      UPI / Cash / Khata
                    </div>
                  </div>
                  <div className="p-3.5 rounded-lg bg-[#111113] border border-white/[0.08]">
                    <div className="text-xs text-zinc-500">
                      Report Exports
                    </div>
                    <div className="text-base font-bold mt-1 text-[#FAFAFA]">
                      CSV &amp; PDF Files
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Live Sandbox Launch Banner */}
            {onLaunchDemo && (
              <div className="p-4 rounded-xl bg-white/[0.04] border border-white/[0.1] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-[#FAFAFA]">
                    Test With Full Sandbox Controls
                  </div>
                  <div className="text-xs sm:text-sm text-zinc-400 leading-snug mt-0.5">
                    Preview shows illustrative sample data. Open the live demo to run real billing, stock, and Khata actions.
                  </div>
                </div>
                <button
                  id={`btn-product-preview-launch-demo-${activeTab.id}`}
                  type="button"
                  onClick={onLaunchDemo}
                  className="min-h-[42px] px-4 py-2 rounded-xl bg-[#e7e7e7] hover:bg-white active:bg-zinc-200 text-[#111113] text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 shrink-0 cursor-pointer transition-colors whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
                >
                  <span>Launch Live Demo</span>
                  <ArrowRight aria-hidden="true" className="w-4 h-4 shrink-0" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
