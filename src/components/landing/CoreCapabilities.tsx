import React, { useMemo, useState } from 'react';
import {
  Receipt,
  Boxes,
  Users,
  CreditCard,
  ShieldCheck,
  BarChart3,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Layers,
} from 'lucide-react';
import { UnifiedSpiralShowcase } from './UnifiedSpiralShowcase';
import type { SpiralDialItemDef } from './SpiralDialPanel';
import { useSafeTheme } from '../../context/ThemeContext';
import { getSpiralSimulatorPalette } from './spiralTheme';

interface CapabilityCard extends SpiralDialItemDef {
  id: string;
  number: string;
  title: string;
  tagline: string;
  badge: string;
  icon: React.ElementType;
  description: string;
  points: string[];
  telemetry: {
    label: string;
    value: string;
    status: string;
  };
}

const rawCapabilities = [
  {
    id: 'billing',
    number: '01',
    title: 'Billing & POS',
    badge: 'Counter POS',
    icon: Receipt,
    description: 'Fast counter checkout with USB/Bluetooth optical barcode scanners and instant thermal printing.',
    points: [
      'Optical barcode scan & F-key checkout shortcuts',
      'Instant 58mm/80mm thermal receipts & PDF bills',
      'Direct WhatsApp digital bills sent to shoppers',
    ],
    telemetry: {
      label: 'Scanner Support',
      value: 'Barcode & F-key queue',
      status: 'Real-time USB & Bluetooth sync',
    },
  },
  {
    id: 'inventory',
    number: '02',
    title: 'Products & Inventory',
    badge: 'Real-Time Sync',
    icon: Boxes,
    description: 'Track stock across registers with automatic deductions on every sale and proactive restock alerts.',
    points: [
      'Automatic stock deduction on every sale',
      'Batch tracking with 30-day expiry warnings',
      'Built-in barcode generator & label printing',
    ],
    telemetry: {
      label: 'Stock Reconciliation',
      value: 'Instant FIFO Deduct',
      status: 'Multi-register ledger',
    },
  },
  {
    id: 'customers',
    number: '03',
    title: 'Customers & Khata',
    badge: 'Zero-Paper Ledger',
    icon: Users,
    description: 'Replace paper diaries with a digital Khata credit book and automated payment reminders.',
    points: [
      'Customer credit limits to prevent overdue exposure',
      '1-tap WhatsApp balance reminders with UPI payment links',
      'Full purchase history & loyalty points per buyer',
    ],
    telemetry: {
      label: 'Credit Safeguard',
      value: 'Dynamic Cap Enforcement',
      status: 'Auto WhatsApp UPI links',
    },
  },
  {
    id: 'payments',
    number: '04',
    title: 'Payments & Settlements',
    badge: 'Multi-Tender',
    icon: CreditCard,
    description: 'Accept any tender: dynamic exact-amount UPI QR codes, debit/credit cards, cash, and split bills.',
    points: [
      'Dynamic UPI QR generated per invoice for scan-and-pay',
      'Split payments (e.g. part cash + part UPI + part credit)',
      'Cash drawer reconciliation on shift handover',
    ],
    telemetry: {
      label: 'Tender Settlement',
      value: 'Dynamic Exact-Amount UPI',
      status: 'Instant verification',
    },
  },
  {
    id: 'team',
    number: '05',
    title: 'Team & Access Control',
    badge: '4-Digit PINs',
    icon: ShieldCheck,
    description: 'Keep your cash register secure with role-based access control and rapid cashier switching.',
    points: [
      'Quick 4-digit PIN login for counter cashiers',
      'Shift opening and closing drawer cash balancing',
      'Protect discount approval & wholesale buying prices',
    ],
    telemetry: {
      label: 'Security & Shifts',
      value: '4-Digit Fast PIN Switch',
      status: 'Blind drawer cash tallies',
    },
  },
  {
    id: 'reports',
    number: '06',
    title: 'Reports & Records',
    badge: 'Audit Ready',
    icon: BarChart3,
    description: 'Daily Z-reports, gross profit margins, and GST tax breakdowns generated without manual calculation.',
    points: [
      'End-of-day shift Z-reports & drawer reconciliation',
      'GSTR-1 sales schedules with HSN summary export',
      'Tamper-evident audit logs of every price override',
    ],
    telemetry: {
      label: 'Compliance Engine',
      value: 'GSTR-1 CSV Export',
      status: 'Automated tax reconciliation',
    },
  },
];

export const CoreCapabilities: React.FC = () => {
  const theme = useSafeTheme();
  const isDark = theme === 'dark';
  const [activeCapIndex, setActiveCapIndex] = useState(0);

  const capItems: CapabilityCard[] = useMemo(
    () =>
      rawCapabilities.map((c) => ({
        ...c,
        tagline: c.badge,
      })),
    []
  );

  return (
    <UnifiedSpiralShowcase
      sectionId="features"
      eyebrow="Unified Retail OS"
      heading="Six tools unified into one calm platform."
      description="Replace fragmented billing software, stock spreadsheets, and paper ledgers in one unified store workspace."
      items={capItems}
      activeIndex={activeCapIndex}
      onActiveChange={setActiveCapIndex}
      dialLabel="Core Modules"
      dialSublabel="Core Platform"
      prevLabel="Prev Tool"
      nextLabel="Next Tool"
      renderSimulator={(cap, { index, total, isActive, isInteractive, onPrev, onNext }) => {
        const CapIcon = cap.icon;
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
            {/* Header Chrome */}
            <div
              className="px-4 py-2.5 border-b flex flex-wrap items-center justify-between gap-x-2 gap-y-1 shrink-0"
              style={{
                backgroundColor: pal.chromeBg,
                borderColor: pal.chromeBorder,
              }}
            >
              <div className="flex items-center gap-2 min-w-0">
                <Layers
                  aria-hidden="true"
                  strokeWidth={1.75}
                  className="w-3.5 h-3.5 shrink-0"
                  style={{ color: pal.accentStrong }}
                />
                <span
                  className="text-xs font-semibold leading-snug"
                  style={{ color: pal.headerTitle }}
                >
                  Live Capability Monitor
                </span>
              </div>
              <span
                className="text-[11px] font-mono font-semibold shrink-0"
                style={{ color: pal.accentText }}
              >
                {cap.badge}
              </span>
            </div>

            {/* Capability Details */}
            <div className="flex-1 p-4 sm:p-5 space-y-3.5">
              <div>
                <div
                  className="inline-flex items-center gap-1.5 text-xs font-semibold tabular-nums"
                  style={{ color: pal.accentStrong }}
                >
                  <CapIcon aria-hidden="true" strokeWidth={1.75} className="w-3.5 h-3.5" />
                  <span>Tool {cap.number} · {cap.badge}</span>
                </div>
                <h3
                  className="text-lg sm:text-xl font-bold mt-1 tracking-tight"
                  style={{ color: pal.headingText }}
                >
                  {cap.title}
                </h3>
                <p
                  className="mt-1 text-xs sm:text-[13px] leading-relaxed"
                  style={{ color: pal.bodyText }}
                >
                  {cap.description}
                </p>
              </div>

              {/* Operational Telemetry Bar */}
              <div
                className="py-2.5 px-3 rounded-xl border"
                style={{
                  backgroundColor: pal.insetBg,
                  borderColor: pal.insetBorder,
                }}
              >
                <div className="flex flex-wrap items-center justify-between text-xs mb-1 gap-x-2 gap-y-0.5">
                  <span className="font-medium" style={{ color: pal.mutedText }}>
                    {cap.telemetry.label}
                  </span>
                  <span className="font-mono font-semibold tabular-nums" style={{ color: pal.accentStrong }}>
                    {cap.telemetry.value}
                  </span>
                </div>
                <div
                  className="text-[11px] flex items-center gap-1.5 font-medium"
                  style={{ color: pal.accentText }}
                >
                  <CheckCircle2
                    aria-hidden="true"
                    strokeWidth={1.75}
                    className="w-3.5 h-3.5 shrink-0"
                    style={{ color: pal.accentStrong }}
                  />
                  <span>{cap.telemetry.status}</span>
                </div>
              </div>

              {/* Feature Points Checklist */}
              <div className="pt-1 space-y-2">
                <div
                  className="text-xs font-semibold"
                  style={{ color: pal.mutedText }}
                >
                  Included in Store License
                </div>
                {cap.points.map((point, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-2 text-xs"
                    style={{ color: pal.listText }}
                  >
                    <CheckCircle2
                      aria-hidden="true"
                      strokeWidth={1.75}
                      className="w-3.5 h-3.5 shrink-0 mt-0.5"
                      style={{ color: pal.accentStrong }}
                    />
                    <span className="leading-snug">{point}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Bottom Controls */}
            <div
              className="px-4 py-2.5 border-t flex items-center justify-between gap-2 shrink-0"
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
                <span>Prev Tool</span>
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
                <span>{index === total - 1 ? 'Next Section' : 'Next Tool'}</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" />
              </button>
            </div>
          </div>
        );
      }}
    />
  );
};
