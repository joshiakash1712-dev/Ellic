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
  Workflow,
  RefreshCw,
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
        { label: 'Retail Price', value: '₹480.00 (5% GST slab)' },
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
    summary: 'Scan items directly using optical laser scanners or keyboard shortcuts.',
    rippleEffect: 'Generates instant GST-compliant thermal receipts or WhatsApp bills.',
    mockupSnippet: {
      title: 'POS Active Invoice',
      badge: 'INV-2026-0842',
      lines: [
        { label: 'Cart Items', value: '3 Line Items Scanned' },
        { label: 'Total', value: '₹880.00 (CGST + SGST included)' },
        { label: 'Input Mode', value: 'USB / Bluetooth optical scanner' },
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
      dialLabel="Workflow Cycle"
      dialSublabel="Module Flow"
      prevLabel="Prev Stage"
      nextLabel="Next Stage"
      renderSimulator={(stage, { index, total, isActive, isInteractive, onPrev, onNext }) => {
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
            {/* Header Strip */}
            <div
              className="px-4 py-2.5 border-b flex flex-wrap items-center justify-between gap-x-2 gap-y-1 shrink-0"
              style={{
                backgroundColor: pal.chromeBg,
                borderColor: pal.chromeBorder,
              }}
            >
              <div className="flex items-center gap-2 min-w-0">
                <Workflow
                  aria-hidden="true"
                  strokeWidth={1.75}
                  className="w-3.5 h-3.5 shrink-0"
                  style={{ color: pal.accentStrong }}
                />
                <span
                  className="text-xs font-semibold leading-snug"
                  style={{ color: pal.headerTitle }}
                >
                  Connected Module Preview
                </span>
              </div>
              <span
                className="text-[11px] font-medium shrink-0"
                style={{ color: pal.mutedText }}
              >
                Illustrative sample data
              </span>
            </div>

            {/* Stage Telemetry & Mockup Body */}
            <div className="flex-1 p-4 sm:p-5 space-y-3.5">
              <div>
                <div
                  className="text-xs font-semibold tracking-wide"
                  style={{ color: pal.accentStrong }}
                >
                  Stage {stage.number} · {stage.tagline}
                </div>
                <h3
                  className="text-lg sm:text-xl font-bold mt-1 tracking-tight flex items-center gap-2"
                  style={{ color: pal.headingText }}
                >
                  <span>{stage.name}</span>
                </h3>
                <p
                  className="mt-1 text-xs sm:text-[13px] leading-relaxed"
                  style={{ color: pal.bodyText }}
                >
                  {stage.summary}
                </p>
              </div>

              {/* Stage Live Data Ledger */}
              <div
                className="p-3 sm:p-3.5 rounded-xl border font-sans"
                style={{
                  backgroundColor: pal.insetBg,
                  borderColor: pal.insetBorder,
                }}
              >
                <div
                  className="flex flex-wrap items-center justify-between pb-2 border-b gap-1.5"
                  style={{ borderColor: pal.rowBorder }}
                >
                  <span
                    className="text-xs font-semibold flex items-center gap-1.5 min-w-0"
                    style={{ color: pal.listText }}
                  >
                    <CheckCircle2
                      aria-hidden="true"
                      strokeWidth={1.75}
                      className="w-3.5 h-3.5 shrink-0"
                      style={{ color: pal.accentStrong }}
                    />
                    <span className="leading-snug">{stage.mockupSnippet.title}</span>
                  </span>
                  <span
                    className="text-[11px] font-mono px-2 py-0.5 rounded border shrink-0 font-semibold tabular-nums"
                    style={{
                      backgroundColor: pal.badgeBg,
                      borderColor: pal.badgeBorder,
                      color: pal.badgeText,
                    }}
                  >
                    {stage.mockupSnippet.badge}
                  </span>
                </div>

                <dl className="divide-y text-xs" style={{ borderColor: pal.rowBorder }}>
                  {stage.mockupSnippet.lines.map((l, i) => (
                    <div
                      key={i}
                      className="py-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-0.5 sm:gap-3"
                      style={{ borderColor: pal.rowBorder }}
                    >
                      <dt className="text-[11px]" style={{ color: pal.mutedText }}>
                        {l.label}
                      </dt>
                      <dd
                        className="font-mono font-medium text-[11px] break-words tabular-nums sm:text-right"
                        style={{ color: pal.headingText }}
                      >
                        {l.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>

              {/* Next Automated Action */}
              <div
                className="p-3 sm:p-3.5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                style={{
                  backgroundColor: pal.calloutBg,
                  borderColor: pal.calloutBorder,
                }}
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-1.5 font-semibold" style={{ color: pal.accentText }}>
                    <RefreshCw aria-hidden="true" strokeWidth={1.75} className="w-3.5 h-3.5 shrink-0" style={{ color: pal.accentStrong }} />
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
                    className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold border flex items-center justify-center shrink-0 cursor-pointer transition-colors whitespace-nowrap ${
                      isDark
                        ? 'bg-[#070B14] hover:bg-[#0E1726] text-[#7DD3FC] hover:text-white border-[#38BDF8]/40'
                        : 'bg-white hover:bg-blue-50 text-blue-700 hover:text-blue-800 border-blue-200'
                    }`}
                  >
                    <span>Launch Live Demo</span>
                  </button>
                )}
              </div>
            </div>

            {/* Synchronized Panel Controls */}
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
                className={`px-2.5 sm:px-3 py-1.5 rounded-lg border text-[11px] sm:text-xs font-semibold whitespace-nowrap disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer flex items-center gap-1 transition-colors ${
                  isDark ? 'hover:bg-slate-800/80' : 'hover:bg-slate-100'
                }`}
                style={{
                  backgroundColor: pal.secondaryBtnBg,
                  borderColor: pal.secondaryBtnBorder,
                  color: pal.secondaryBtnText,
                }}
              >
                <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
                <span>Prev Stage</span>
              </button>

              <div className="text-[11px] font-mono font-medium whitespace-nowrap tabular-nums" style={{ color: pal.mutedText }}>
                {index + 1} / {total}
              </div>

              <button
                type="button"
                tabIndex={isInteractive ? 0 : -1}
                onClick={onNext}
                className={`px-2.5 sm:px-3 py-1.5 rounded-lg bg-[#2563EB] hover:bg-[#3B82F6] text-white text-[11px] sm:text-xs font-semibold whitespace-nowrap flex items-center gap-1 cursor-pointer transition-colors border ${
                  isDark ? 'border-[#38BDF8]/50' : 'border-blue-600'
                }`}
              >
                <span>{index === total - 1 ? 'Next Section' : 'Next Stage'}</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" />
              </button>
            </div>
          </div>
        );
      }}
    />
  );
};
