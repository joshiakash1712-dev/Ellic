import React, { useMemo, useState } from 'react';
import {
  Tag,
  Users,
  Receipt,
  CreditCard,
  Boxes,
  FileText,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Zap,
} from 'lucide-react';
import { UnifiedSpiralShowcase } from './UnifiedSpiralShowcase';
import type { SpiralDialItemDef } from './SpiralDialPanel';
import { useSafeTheme } from '../../context/ThemeContext';
import { getSpiralSimulatorPalette } from './spiralTheme';

interface WorkflowStage extends SpiralDialItemDef {
  id: string;
  number: string;
  name: string;
  title: string;
  icon: React.ElementType;
  tagline: string;
  description: string;
  summary: string;
  rippleEffect: string;
  mockupSnippet: {
    title: string;
    badge: string;
    lines: Array<{ label: string; value: string }>;
  };
}

const rawStages = [
  {
    id: 'products',
    number: '01',
    name: 'Products',
    icon: Tag,
    tagline: 'Catalog & Barcodes',
    summary: 'Add SKUs once with barcode, purchase price, selling price, and GST tax slab.',
    rippleEffect: 'Immediately ready for counter barcode scanners and stock tracking.',
    mockupSnippet: {
      title: 'Catalog Record',
      badge: 'Active SKU',
      lines: [
        { label: 'Item', value: 'Basmati Rice Superior 5kg' },
        { label: 'Barcode', value: '8901234567890 (EAN-13)' },
        { label: 'Retail Price', value: '₹480.00 (Margin: +26%)' },
      ],
    },
  },
  {
    id: 'customers',
    number: '02',
    name: 'Customers',
    icon: Users,
    tagline: 'Profiles & Khata',
    summary: 'Identify repeat buyers by phone number and manage customer credit limits.',
    rippleEffect: 'Links purchase history and credit balance to the customer’s profile.',
    mockupSnippet: {
      title: 'Customer Profile',
      badge: 'VIP Member',
      lines: [
        { label: 'Customer', value: 'Rahul Deshmukh (+91 98XXX XXXXX)' },
        { label: 'Khata Balance', value: '₹420.00 Outstanding' },
        { label: 'Credit Limit', value: '₹5,000 Safe Cap' },
      ],
    },
  },
  {
    id: 'billing',
    number: '03',
    name: 'Billing',
    icon: Receipt,
    tagline: 'Counter Scan-to-Bill',
    summary: 'Scan items in sub-seconds with optical laser or keyboard search.',
    rippleEffect: 'Generates instant GST-compliant thermal receipts or WhatsApp bills.',
    mockupSnippet: {
      title: 'POS Active Invoice',
      badge: 'INV-2026-0842',
      lines: [
        { label: 'Cart Items', value: '3 Line Items Scanned' },
        { label: 'Total', value: '₹880.00 (CGST + SGST included)' },
        { label: 'Speed', value: '< 0.2s per barcode scan' },
      ],
    },
  },
  {
    id: 'payments',
    number: '04',
    name: 'Payments',
    icon: CreditCard,
    tagline: 'Cash, UPI QR, Cards & Split',
    summary: 'Accept any tender: dynamic scan-and-pay UPI QR, cards, cash, or credit Khata.',
    rippleEffect: 'Settles payment instantly and flags any remaining credit balance.',
    mockupSnippet: {
      title: 'Payment Settlement',
      badge: 'Split Tender Ready',
      lines: [
        { label: 'Paid via UPI QR', value: '₹500.00 (Instant)' },
        { label: 'Added to Khata', value: '₹380.00 (Due Recorded)' },
        { label: 'Status', value: 'Verified & Closed' },
      ],
    },
  },
  {
    id: 'inventory',
    number: '05',
    name: 'Inventory',
    icon: Boxes,
    tagline: 'Live Stock Deduction',
    summary: 'Stock automatically deducts the instant a POS invoice is completed.',
    rippleEffect: 'Flags low-stock products when inventory hits minimum threshold so you can restock.',
    mockupSnippet: {
      title: 'Inventory Stock Engine',
      badge: 'Sample Stock View',
      lines: [
        { label: 'Rice 5kg Pool', value: '42 → 41 units remaining' },
        { label: 'Threshold Alert', value: 'Flags at min threshold' },
        { label: 'Batch & Expiry', value: 'Tracked per SKU' },
      ],
    },
  },
  {
    id: 'records',
    number: '06',
    name: 'Records',
    icon: FileText,
    tagline: 'Reports, GST & Audit Logs',
    summary: 'Sales records, payment breakdowns, and GSTR-1 tax slab summaries update automatically.',
    rippleEffect: 'Export financial, inventory, or executive audit summaries directly to CSV or PDF.',
    mockupSnippet: {
      title: 'Business Reports & GST',
      badge: 'Sample Record',
      lines: [
        { label: 'Sample Sales Total', value: '₹48,920 (84 Invoices)' },
        { label: 'Payment Breakdown', value: 'UPI / Cash / Card / Khata' },
        { label: 'GST & Audit Export', value: 'CSV & PDF Download' },
      ],
    },
  },
];

export interface ConnectedWorkflowProps {
  onLaunchDemo?: () => void;
}

export const ConnectedWorkflow: React.FC<ConnectedWorkflowProps> = ({ onLaunchDemo }) => {
  const theme = useSafeTheme();
  const isDark = theme === 'dark';
  const [activeStageIndex, setActiveStageIndex] = useState(0);

  const stageItems: WorkflowStage[] = useMemo(
    () =>
      rawStages.map((s) => ({
        ...s,
        title: s.name,
        description: s.summary,
      })),
    []
  );

  return (
    <UnifiedSpiralShowcase
      sectionId="workflow"
      eyebrow="Connected Store Engine"
      heading="How data flows through your store."
      description="Every barcode scan updates billing, inventory, Khata credit, and daily GST books simultaneously."
      items={stageItems}
      activeIndex={activeStageIndex}
      onActiveChange={setActiveStageIndex}
      dialLabel="Workflow '26"
      dialSublabel="Module Flow"
      prevLabel="Prev Stage"
      nextLabel="Next Stage"
      renderSimulator={(stage, { index, total, isActive, isInteractive, onPrev, onNext }) => {
        const pal = getSpiralSimulatorPalette(isDark, isActive);
        return (
          <div
            className="p-4 sm:p-5 rounded-2xl border flex flex-col justify-between h-full transition-colors duration-200"
            style={{
              backgroundColor: pal.cardBg,
              borderColor: pal.cardBorder,
              boxShadow: pal.cardShadow,
            }}
          >
            {/* Header */}
            <div
              className="flex items-center justify-between pb-2.5 mb-2.5 border-b gap-2 shrink-0"
              style={{ borderColor: pal.chromeBorder }}
            >
              <div className="flex items-center gap-2 min-w-0">
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-400/80" />
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-400/80" />
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/80" />
                </div>
                <span
                  className="ml-1 text-[11px] font-mono uppercase tracking-wider font-bold truncate"
                  style={{ color: pal.headerTitle }}
                >
                  Connected Module Preview
                </span>
              </div>
              <span
                className="text-[10px] font-medium shrink-0 italic"
                style={{ color: pal.mutedText }}
              >
                Illustrative sample data
              </span>
            </div>

            {/* Stage Telemetry & Mockup Body */}
            <div className="flex-1 space-y-3">
              <div>
                <div
                  className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider"
                  style={{ color: pal.accentStrong }}
                >
                  STAGE {stage.number} · {stage.tagline}
                </div>
                <h3
                  className="text-base sm:text-lg font-extrabold mt-0.5 flex items-center gap-2"
                  style={{ color: pal.headingText }}
                >
                  <span>{stage.name}</span>
                </h3>
                <p
                  className="mt-1 text-xs leading-relaxed"
                  style={{ color: pal.bodyText }}
                >
                  {stage.summary}
                </p>
              </div>

              {/* Stage Live Data Mockup */}
              <div
                className="p-3 rounded-xl border space-y-2 font-sans"
                style={{
                  backgroundColor: pal.insetBg,
                  borderColor: pal.insetBorder,
                }}
              >
                <div
                  className="flex items-center justify-between pb-1.5 border-b gap-2"
                  style={{ borderColor: pal.rowBorder }}
                >
                  <span
                    className="text-xs font-bold flex items-center gap-1.5 truncate"
                    style={{ color: pal.listText }}
                  >
                    <CheckCircle2
                      className="w-3.5 h-3.5 shrink-0"
                      style={{ color: pal.accentStrong }}
                    />
                    <span className="truncate">{stage.mockupSnippet.title}</span>
                  </span>
                  <span
                    className="text-[10px] font-mono px-2 py-0.5 rounded-md border shrink-0 font-bold"
                    style={{
                      backgroundColor: pal.badgeBg,
                      borderColor: pal.badgeBorder,
                      color: pal.badgeText,
                    }}
                  >
                    {stage.mockupSnippet.badge}
                  </span>
                </div>

                <div className="space-y-1.5 text-xs">
                  {stage.mockupSnippet.lines.map((l, i) => (
                    <div
                      key={i}
                      className="p-1.5 sm:p-2 rounded-lg border flex flex-col sm:flex-row sm:items-center sm:justify-between gap-0.5 sm:gap-2"
                      style={{
                        backgroundColor: pal.rowBg,
                        borderColor: pal.rowBorder,
                      }}
                    >
                      <span className="text-[11px]" style={{ color: pal.mutedText }}>
                        {l.label}
                      </span>
                      <span
                        className="font-mono font-semibold text-[11px]"
                        style={{ color: pal.headingText }}
                      >
                        {l.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Next Automated Action */}
              <div
                className="p-2.5 sm:p-3 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                style={{
                  backgroundColor: pal.calloutBg,
                  borderColor: pal.calloutBorder,
                }}
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-1.5 font-bold" style={{ color: pal.accentText }}>
                    <Zap className="w-3.5 h-3.5 shrink-0" style={{ color: pal.accentStrong }} />
                    <span className="text-[11px]">How Real Modules Update:</span>
                  </div>
                  <div className="text-xs leading-relaxed" style={{ color: pal.bodyText }}>
                    {stage.rippleEffect}
                  </div>
                </div>
                {onLaunchDemo && (
                  <button
                    id={`btn-workflow-launch-demo-${stage.id}`}
                    type="button"
                    tabIndex={isInteractive ? 0 : -1}
                    onClick={onLaunchDemo}
                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold border flex items-center justify-center gap-1 shrink-0 cursor-pointer transition-colors whitespace-nowrap ${
                      isDark
                        ? 'bg-[#070B14] hover:bg-[#0E1726] text-[#7DD3FC] hover:text-white border-[#38BDF8]/40'
                        : 'bg-white hover:bg-blue-50 text-blue-700 hover:text-blue-800 border-blue-300'
                    }`}
                  >
                    <span>Launch Live Demo</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                )}
              </div>
            </div>

            {/* Synchronized Panel Controls */}
            <div
              className="pt-2.5 mt-2.5 border-t flex items-center justify-between gap-2 text-xs shrink-0"
              style={{ borderColor: pal.chromeBorder }}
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
                <span>Prev Stage</span>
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
                <span>{index === total - 1 ? 'Next Section' : 'Next Stage'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        );
      }}
    />
  );
};
