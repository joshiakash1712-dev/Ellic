import React from 'react';
import {
  Receipt,
  Boxes,
  Users,
  CreditCard,
  ShieldCheck,
  BarChart3,
  CheckCircle2,
} from 'lucide-react';

interface CapabilityModule {
  id: string;
  number: string;
  title: string;
  badge: string;
  icon: React.ElementType;
  description: string;
  points: string[];
  capabilityNote: string;
}

const CAPABILITY_MODULES: CapabilityModule[] = [
  {
    id: 'billing',
    number: '01',
    title: 'Billing & POS',
    badge: 'Counter POS',
    icon: Receipt,
    description:
      'Fast counter checkout with USB or Bluetooth optical barcode scanners and instant thermal printing.',
    points: [
      'Barcode scan and F-key checkout shortcuts',
      '58mm/80mm thermal receipts and PDF bills',
      'WhatsApp digital bills sent to shoppers',
    ],
    capabilityNote: 'Supports USB and Bluetooth scanners',
  },
  {
    id: 'inventory',
    number: '02',
    title: 'Products & Inventory',
    badge: 'Real-Time Sync',
    icon: Boxes,
    description:
      'Track stock across registers with automatic deductions on every sale and proactive restock alerts.',
    points: [
      'Automatic stock deduction on every bill',
      'Batch tracking with 30-day expiry warnings',
      'Built-in barcode generator and label print',
    ],
    capabilityNote: 'Multi-register FIFO stock ledger',
  },
  {
    id: 'customers',
    number: '03',
    title: 'Customers & Khata',
    badge: 'Digital Ledger',
    icon: Users,
    description:
      'Replace paper diaries with a digital Khata credit book and one-tap payment reminders.',
    points: [
      'Customer credit limits to cap overdue risk',
      'WhatsApp balance reminders with UPI links',
      'Full purchase history and loyalty tracking',
    ],
    capabilityNote: 'Phone-linked credit limit safeguards',
  },
  {
    id: 'payments',
    number: '04',
    title: 'Payments & Settlements',
    badge: 'Multi-Tender',
    icon: CreditCard,
    description:
      'Accept dynamic exact-amount UPI QR codes, cards, cash, or split tender on a single bill.',
    points: [
      'Dynamic UPI QR generated per invoice total',
      'Split cash, UPI, card, and Khata settlements',
      'End-of-shift cash drawer reconciliation',
    ],
    capabilityNote: 'Direct merchant VPA UPI QR codes',
  },
  {
    id: 'team',
    number: '05',
    title: 'Team & Access Control',
    badge: '4-Digit PINs',
    icon: ShieldCheck,
    description:
      'Protect cash drawers and buying margins with role-based access and fast cashier switching.',
    points: [
      'Quick 4-digit PIN switch between cashiers',
      'Opening and closing drawer cash balancing',
      'Restrict discount overrides and cost visibility',
    ],
    capabilityNote: 'Role-scoped counter permissions',
  },
  {
    id: 'reports',
    number: '06',
    title: 'Reports & Records',
    badge: 'Audit Ready',
    icon: BarChart3,
    description:
      'Daily Z-reports, gross profit margins, and GST tax slab breakdowns generated automatically.',
    points: [
      'End-of-day shift Z-reports and tender splits',
      'GSTR-1 sales schedules with HSN export',
      'Audit logs for every discount or override',
    ],
    capabilityNote: 'One-click CSV and PDF tax exports',
  },
];

export const CoreCapabilities: React.FC = () => {
  return (
    <section
      id="features"
      className="py-14 sm:py-20 lg:py-24 scroll-mt-20 bg-[#07080a] border-b border-white/[0.08]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 sm:space-y-12">
        {/* Section Heading */}
        <div className="max-w-3xl mx-auto text-center space-y-3">
          <div className="text-xs font-semibold tracking-wide text-zinc-400">
            Unified Retail OS
          </div>
          <h2
            style={{ textWrap: 'balance' }}
            className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-[#FAFAFA] leading-tight"
          >
            Six tools unified into one calm platform.
          </h2>
          <p className="text-sm sm:text-base text-zinc-400 max-w-2xl mx-auto leading-relaxed">
            Replace fragmented billing software, stock spreadsheets, and paper ledgers in one unified store workspace.
          </p>
        </div>

        {/* 3x2 Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {CAPABILITY_MODULES.map((mod) => {
            const ModIcon = mod.icon;
            return (
              <article
                key={mod.id}
                data-capability-card={mod.id}
                className="website-card-hover rounded-2xl bg-[#0c0d0e] border border-white/[0.08] hover:border-white/[0.18] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] p-6 flex flex-col justify-between gap-5 transition-colors duration-150"
              >
                <div className="space-y-4">
                  {/* Top Row: Icon + Number */}
                  <div className="flex items-center justify-between gap-3">
                    <div className="w-10 h-10 rounded-xl bg-white/[0.05] border border-white/[0.08] text-zinc-200 flex items-center justify-center shrink-0">
                      <ModIcon aria-hidden="true" strokeWidth={1.75} className="w-5 h-5" />
                    </div>
                    <div className="flex items-center gap-2 text-xs font-mono">
                      <span className="font-semibold text-zinc-300">
                        {mod.badge}
                      </span>
                      <span className="text-zinc-600" aria-hidden="true">
                        /
                      </span>
                      <span className="font-bold text-zinc-500 tabular-nums">
                        {mod.number}
                      </span>
                    </div>
                  </div>

                  {/* Title & Summary */}
                  <div>
                    <h3 className="text-lg font-bold tracking-tight text-[#FAFAFA]">
                      {mod.title}
                    </h3>
                    <p className="mt-1.5 text-sm text-zinc-400 leading-relaxed">
                      {mod.description}
                    </p>
                  </div>

                  {/* Feature Checklist */}
                  <ul className="space-y-2 pt-1">
                    {mod.points.map((point, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2 text-xs sm:text-sm text-zinc-300"
                      >
                        <CheckCircle2
                          aria-hidden="true"
                          strokeWidth={1.75}
                          className="w-4 h-4 text-zinc-400 shrink-0 mt-0.5"
                        />
                        <span className="leading-snug">{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Crisp Bottom Capability Footer */}
                <div className="pt-3.5 border-t border-white/[0.08] flex items-center justify-between gap-2 text-xs font-medium text-zinc-400">
                  <span>{mod.capabilityNote}</span>
                  <span className="font-mono font-semibold text-zinc-200 shrink-0">
                    Included
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
