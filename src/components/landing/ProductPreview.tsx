import React, { useMemo, useState } from 'react';
import {
  Receipt,
  Boxes,
  Users,
  LayoutDashboard,
  BarChart3,
  ArrowRight,
  ArrowLeft,
} from 'lucide-react';
import { UnifiedSpiralShowcase } from './UnifiedSpiralShowcase';
import type { SpiralDialItemDef } from './SpiralDialPanel';
import { useSafeTheme } from '../../context/ThemeContext';
import { getSpiralSimulatorPalette } from './spiralTheme';

type TabKey = 'pos' | 'inventory' | 'khata' | 'dashboard' | 'reports';

interface ProductModuleItem extends SpiralDialItemDef {
  id: TabKey;
  number: string;
  label: string;
  title: string;
  tagline: string;
  badge: string;
  icon: React.ElementType;
  headline: string;
  description: string;
}

const rawTabs = [
  {
    id: 'pos' as const,
    number: '01',
    label: 'Billing POS',
    badge: 'POS Module',
    icon: Receipt,
    headline: 'Counter Billing & GST Invoicing',
    description: 'Barcode search & scanner input, line/bill discounts, multi-tender checkout, and printable GST invoices.',
  },
  {
    id: 'inventory' as const,
    number: '02',
    label: 'Inventory',
    badge: 'Stock Control',
    icon: Boxes,
    headline: 'Real-Time Stock & Batch Control',
    description: 'Automatic stock deductions on every POS bill with low-stock threshold alerts and expiry date tracking.',
  },
  {
    id: 'khata' as const,
    number: '03',
    label: 'Khata CRM',
    badge: 'Digital Khata',
    icon: Users,
    headline: 'Customer Credit & Loyalty Book',
    description: 'Record customer Khata credit bills in POS, settle repayments in CRM, and inspect customer ledger history.',
  },
  {
    id: 'dashboard' as const,
    number: '04',
    label: 'Dashboard',
    badge: 'Owner View',
    icon: LayoutDashboard,
    headline: 'Store Command Overview',
    description: 'Monitor store revenue, completed invoices, pending Khata receivables, and low-stock reorder alerts.',
  },
  {
    id: 'reports' as const,
    number: '05',
    label: 'Reports & GST',
    badge: 'CSV & PDF',
    icon: BarChart3,
    headline: 'GST GSTR-1 & Financial Exports',
    description: 'Inspect GSTR-1 tax slab splits, payment channel breakdowns, and export CSV or PDF reports.',
  },
];

export interface ProductPreviewProps {
  onLaunchDemo?: () => void;
}

export const ProductPreview: React.FC<ProductPreviewProps> = ({ onLaunchDemo }) => {
  const theme = useSafeTheme();
  const isDark = theme === 'dark';
  const [activeTabIndex, setActiveTabIndex] = useState(0);

  const tabItems: ProductModuleItem[] = useMemo(
    () =>
      rawTabs.map((t) => ({
        ...t,
        title: t.label,
        tagline: t.badge,
      })),
    []
  );

  return (
    <UnifiedSpiralShowcase
      sectionId="product"
      eyebrow="Product Module Preview"
      heading="Designed for speed at the counter."
      description="Inspect sample screens for POS, inventory, customer Khata, dashboard, and GST export, then launch the interactive demo."
      items={tabItems}
      activeIndex={activeTabIndex}
      onActiveChange={setActiveTabIndex}
      dialLabel="Product '26"
      dialSublabel="POS Modules"
      prevLabel="Prev"
      nextLabel="Next"
      renderSimulator={(tab, { index, total, isActive, isInteractive, onPrev, onNext }) => {
        const pal = getSpiralSimulatorPalette(isDark, isActive);
        return (
          <div
            className="rounded-2xl border overflow-hidden flex flex-col justify-between h-full transition-colors duration-200"
            style={{
              backgroundColor: pal.cardBg,
              borderColor: pal.cardBorder,
              boxShadow: pal.cardShadow,
            }}
          >
            {/* Window Header */}
            <div
              className="px-3.5 sm:px-4 py-2.5 border-b flex flex-wrap items-center justify-between gap-2 shrink-0"
              style={{
                backgroundColor: pal.chromeBg,
                borderColor: pal.chromeBorder,
              }}
            >
              <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-400/80 shrink-0" />
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400/80 shrink-0" />
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/80 shrink-0" />
                <span
                  className="ml-1 text-[11px] sm:text-xs font-mono font-bold truncate"
                  style={{ color: pal.headerTitle }}
                >
                  Ellic Enterprise · {tab.label}
                </span>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <span className="text-[10px] font-medium italic" style={{ color: pal.mutedText }}>
                  Illustrative sample data
                </span>
                <span
                  className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-md border shrink-0 whitespace-nowrap"
                  style={{
                    backgroundColor: pal.badgeBg,
                    borderColor: pal.badgeBorder,
                    color: pal.badgeText,
                  }}
                >
                  {tab.badge}
                </span>
              </div>
            </div>

            {/* Interactive Screen Simulation Body */}
            <div className="flex-1 p-3.5 sm:p-4 space-y-3">
              <div>
                <h3 className="text-base sm:text-lg font-extrabold" style={{ color: pal.headingText }}>
                  {tab.headline}
                </h3>
                <p className="text-xs mt-0.5 leading-relaxed" style={{ color: pal.bodyText }}>
                  {tab.description}
                </p>
              </div>

              {/* MODULE 1: POS BILLING SCREEN */}
              {tab.id === 'pos' && (
                <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
                  <div
                    className="md:col-span-7 p-3 rounded-xl border space-y-2"
                    style={{
                      backgroundColor: pal.insetBg,
                      borderColor: pal.insetBorder,
                    }}
                  >
                    <div
                      className="flex items-center justify-between text-xs font-bold pb-1.5 border-b"
                      style={{ borderColor: pal.rowBorder, color: pal.listText }}
                    >
                      <span>Scanned Items (3)</span>
                      <span className="font-mono text-[11px]" style={{ color: pal.accentStrong }}>
                        Register #01
                      </span>
                    </div>
                    <div className="space-y-1.5 text-xs">
                      {[
                        { name: 'Basmati Rice 5kg', code: '8901234567890 • 1 unit', price: '₹480.00' },
                        { name: 'Organic Turmeric 500g', code: '8904567890123 • 2 units', price: '₹240.00' },
                        { name: 'Mustard Oil 1L', code: '8909876543210 • 1 unit', price: '₹160.00' },
                      ].map((row) => (
                        <div
                          key={row.code}
                          className="p-2 rounded-lg border flex justify-between items-center gap-2"
                          style={{
                            backgroundColor: pal.rowBg,
                            borderColor: pal.rowBorder,
                          }}
                        >
                          <div className="min-w-0">
                            <div className="font-bold truncate" style={{ color: pal.headingText }}>
                              {row.name}
                            </div>
                            <div
                              className="text-[10px] font-mono truncate"
                              style={{ color: pal.mutedText }}
                            >
                              {row.code}
                            </div>
                          </div>
                          <div
                            className="font-mono font-bold shrink-0"
                            style={{ color: pal.headingText }}
                          >
                            {row.price}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div
                    className="md:col-span-5 p-3 rounded-xl border flex flex-col justify-between space-y-2.5"
                    style={{
                      backgroundColor: pal.calloutBg,
                      borderColor: pal.calloutBorder,
                    }}
                  >
                    <div className="space-y-1 text-xs">
                      <div
                        className="text-[10px] font-bold uppercase tracking-wider"
                        style={{ color: pal.accentStrong }}
                      >
                        Payment Settlement
                      </div>
                      <div className="flex justify-between text-[11px]" style={{ color: pal.mutedText }}>
                        <span>Subtotal</span>
                        <span className="font-mono font-semibold" style={{ color: pal.listText }}>
                          ₹838.10
                        </span>
                      </div>
                      <div className="flex justify-between text-[11px]" style={{ color: pal.mutedText }}>
                        <span>GST (5%)</span>
                        <span className="font-mono font-semibold" style={{ color: pal.listText }}>
                          ₹41.90
                        </span>
                      </div>
                      <div
                        className="flex justify-between text-sm font-bold pt-1.5 border-t"
                        style={{ borderColor: pal.insetBorder, color: pal.headingText }}
                      >
                        <span>Grand Total</span>
                        <span className="font-mono" style={{ color: pal.accentText }}>
                          ₹880.00
                        </span>
                      </div>
                    </div>

                    <div
                      className="p-2 rounded-lg border space-y-1 text-[10px]"
                      style={{ backgroundColor: pal.insetBg, borderColor: pal.insetBorder }}
                    >
                      <div
                        className="font-mono uppercase tracking-wider"
                        style={{ color: pal.mutedText }}
                      >
                        Supported Checkout Tenders
                      </div>
                      <div
                        className="flex flex-wrap items-center gap-1.5 font-semibold"
                        style={{ color: pal.listText }}
                      >
                        <span
                          className="px-1.5 py-0.5 rounded border"
                          style={{
                            backgroundColor: pal.rowBg,
                            borderColor: pal.badgeBorder,
                            color: pal.accentText,
                          }}
                        >
                          UPI QR
                        </span>
                        <span
                          className="px-1.5 py-0.5 rounded border"
                          style={{ backgroundColor: pal.rowBg, borderColor: pal.rowBorder }}
                        >
                          Cash (F1)
                        </span>
                        <span
                          className="px-1.5 py-0.5 rounded border"
                          style={{ backgroundColor: pal.rowBg, borderColor: pal.rowBorder }}
                        >
                          Khata (F3)
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* MODULE 2: INVENTORY SCREEN */}
              {tab.id === 'inventory' && (
                <div
                  className="p-3.5 rounded-xl border space-y-2.5"
                  style={{ backgroundColor: pal.insetBg, borderColor: pal.insetBorder }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-bold" style={{ color: pal.listText }}>
                      Sample Catalog SKUs (Illustrative)
                    </span>
                    <span className="font-semibold text-[11px]" style={{ color: pal.accentStrong }}>
                      Updates on every POS sale
                    </span>
                  </div>
                  <div className="space-y-2 text-xs">
                    <div
                      className="p-2.5 rounded-lg border flex flex-wrap items-center justify-between gap-2"
                      style={{ backgroundColor: pal.rowBg, borderColor: pal.rowBorder }}
                    >
                      <div>
                        <div className="font-bold" style={{ color: pal.headingText }}>
                          Basmati Rice Superior 5kg
                        </div>
                        <div className="text-[10px]" style={{ color: pal.mutedText }}>
                          Batch #BT-902 · Expiry Dec 2027
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-semibold" style={{ color: pal.listText }}>
                          41 units
                        </span>
                        <span
                          className="px-2 py-0.5 rounded-md text-[10px] font-bold border"
                          style={{
                            backgroundColor: pal.emeraldBg,
                            borderColor: pal.emeraldBorder,
                            color: pal.emeraldText,
                          }}
                        >
                          In Stock
                        </span>
                      </div>
                    </div>
                    <div
                      className="p-2.5 rounded-lg border flex flex-wrap items-center justify-between gap-2"
                      style={{ backgroundColor: pal.rowBg, borderColor: pal.rowBorder }}
                    >
                      <div>
                        <div className="font-bold" style={{ color: pal.headingText }}>
                          Whole Wheat Atta 10kg
                        </div>
                        <div className="text-[10px]" style={{ color: pal.mutedText }}>
                          Batch #BT-881 · Expiry Nov 2026
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold" style={{ color: pal.amberText }}>
                          4 units left
                        </span>
                        <span
                          className="px-2 py-0.5 rounded-md text-[10px] font-bold border"
                          style={{
                            backgroundColor: pal.amberBg,
                            borderColor: pal.amberBorder,
                            color: pal.amberText,
                          }}
                        >
                          Low Stock Alert
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* MODULE 3: KHATA CRM SCREEN */}
              {tab.id === 'khata' && (
                <div
                  className="p-3.5 rounded-xl border space-y-2.5"
                  style={{ backgroundColor: pal.insetBg, borderColor: pal.insetBorder }}
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold" style={{ color: pal.listText }}>
                      Customer Credit Book (Khata)
                    </span>
                    <span className="font-bold text-[11px]" style={{ color: pal.emeraldText }}>
                      Ledger &amp; Repayments
                    </span>
                  </div>
                  <div
                    className="p-3 rounded-lg border flex flex-wrap items-center justify-between gap-3 text-xs"
                    style={{ backgroundColor: pal.rowBg, borderColor: pal.rowBorder }}
                  >
                    <div>
                      <div className="font-bold" style={{ color: pal.headingText }}>
                        Rahul Deshmukh (Sample)
                      </div>
                      <div className="text-[10px] font-mono" style={{ color: pal.mutedText }}>
                        +91 98XXX XXXXX · VIP / Corporate
                      </div>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <div className="text-right">
                        <div className="font-bold" style={{ color: pal.roseText }}>
                          ₹1,250.00 Due
                        </div>
                        <div className="text-[10px] font-medium" style={{ color: pal.mutedText }}>
                          Track &amp; Clear Credit in CRM
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* MODULE 4: DASHBOARD SCREEN */}
              {tab.id === 'dashboard' && (
                <div className="grid grid-cols-2 gap-2.5 text-xs">
                  {[
                    {
                      label: "Today's Gross Revenue",
                      value: '₹48,920',
                      note: '+18.4% vs yday',
                      tone: pal.emeraldText,
                    },
                    {
                      label: 'Invoices Completed',
                      value: '84 Bills',
                      note: 'Avg ₹582 / bill',
                      tone: pal.accentStrong,
                    },
                    {
                      label: 'Gross Profit Margin',
                      value: '25.4%',
                      note: '₹12,425 profit',
                      tone: pal.emeraldText,
                    },
                    {
                      label: 'Active Registers',
                      value: '2 Online',
                      note: 'Cash balanced',
                      tone: pal.accentText,
                    },
                  ].map((metric) => (
                    <div
                      key={metric.label}
                      className="p-3 rounded-xl border space-y-1"
                      style={{ backgroundColor: pal.insetBg, borderColor: pal.insetBorder }}
                    >
                      <div className="text-[10px] font-medium" style={{ color: pal.mutedText }}>
                        {metric.label}
                      </div>
                      <div
                        className="text-base sm:text-lg font-mono font-bold"
                        style={{ color: pal.headingText }}
                      >
                        {metric.value}
                      </div>
                      <div className="text-[10px] font-semibold" style={{ color: metric.tone }}>
                        {metric.note}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* MODULE 5: REPORTS & GST SCREEN */}
              {tab.id === 'reports' && (
                <div
                  className="p-3.5 rounded-xl border space-y-2.5 text-xs"
                  style={{ backgroundColor: pal.insetBg, borderColor: pal.insetBorder }}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold" style={{ color: pal.listText }}>
                      GST &amp; Sales Summaries (Sample)
                    </span>
                    <span className="font-semibold text-[11px]" style={{ color: pal.accentStrong }}>
                      GSTR-1 Slabs
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <div
                      className="p-2.5 rounded-lg border"
                      style={{ backgroundColor: pal.rowBg, borderColor: pal.rowBorder }}
                    >
                      <div className="text-[10px]" style={{ color: pal.mutedText }}>
                        CGST + SGST
                      </div>
                      <div
                        className="text-sm font-mono font-bold mt-0.5"
                        style={{ color: pal.headingText }}
                      >
                        ₹2,329.50
                      </div>
                    </div>
                    <div
                      className="p-2.5 rounded-lg border"
                      style={{ backgroundColor: pal.rowBg, borderColor: pal.rowBorder }}
                    >
                      <div className="text-[10px]" style={{ color: pal.mutedText }}>
                        Payment Split
                      </div>
                      <div
                        className="text-sm font-bold mt-0.5"
                        style={{ color: pal.emeraldText }}
                      >
                        UPI / Cash / Khata
                      </div>
                    </div>
                    <div
                      className="p-2.5 rounded-lg border"
                      style={{ backgroundColor: pal.rowBg, borderColor: pal.rowBorder }}
                    >
                      <div className="text-[10px]" style={{ color: pal.mutedText }}>
                        Report Exports
                      </div>
                      <div
                        className="text-sm font-bold mt-0.5"
                        style={{ color: pal.accentStrong }}
                      >
                        CSV &amp; PDF Files
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Live Sandbox Launch Banner */}
              {onLaunchDemo && (
                <div
                  className="p-2.5 sm:p-3 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                  style={{
                    backgroundColor: pal.calloutBg,
                    borderColor: pal.calloutBorder,
                  }}
                >
                  <div className="min-w-0">
                    <div className="text-[11px] font-bold" style={{ color: pal.accentText }}>
                      Test With Full Sandbox Controls
                    </div>
                    <div className="text-[10px] sm:text-[11px] leading-snug" style={{ color: pal.bodyText }}>
                      Preview shows illustrative sample data. Open the live demo to run real billing, stock, and Khata actions.
                    </div>
                  </div>
                  <button
                    id={`btn-product-preview-launch-demo-${tab.id}`}
                    type="button"
                    tabIndex={isInteractive ? 0 : -1}
                    onClick={onLaunchDemo}
                    className={`px-3 py-1.5 rounded-lg bg-[#2563EB] hover:bg-[#3B82F6] text-white text-xs font-bold flex items-center justify-center gap-1.5 shrink-0 cursor-pointer transition-colors border whitespace-nowrap ${
                      isDark ? 'border-[#38BDF8]/50' : 'border-blue-600'
                    }`}
                  >
                    <span>Launch Live Demo</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>

            {/* Footer Navigation Controls */}
            <div
              className="px-4 py-2.5 border-t flex items-center justify-between gap-2 text-xs shrink-0"
              style={{
                backgroundColor: pal.chromeBg,
                borderColor: pal.chromeBorder,
              }}
            >
              <button
                type="button"
                tabIndex={isInteractive ? 0 : -1}
                disabled={index === 0}
                onClick={onPrev}
                className={`px-3 py-1.5 rounded-lg border text-xs font-semibold disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer flex items-center gap-1 transition-colors ${
                  isDark ? 'hover:bg-slate-800/80' : 'hover:bg-slate-100'
                }`}
                style={{
                  backgroundColor: pal.secondaryBtnBg,
                  borderColor: pal.secondaryBtnBorder,
                  color: pal.secondaryBtnText,
                }}
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Prev</span>
              </button>

              <div className="text-[11px] font-mono font-medium" style={{ color: pal.mutedText }}>
                {index + 1} / {total}
              </div>

              <button
                type="button"
                tabIndex={isInteractive ? 0 : -1}
                onClick={onNext}
                className={`px-3 py-1.5 rounded-lg bg-[#2563EB] hover:bg-[#3B82F6] text-white text-xs font-semibold flex items-center gap-1 cursor-pointer transition-colors border ${
                  isDark ? 'border-[#38BDF8]/50' : 'border-blue-600'
                }`}
              >
                <span>{index === total - 1 ? 'Next Section' : 'Next'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        );
      }}
    />
  );
};
