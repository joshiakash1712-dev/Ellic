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
      className="py-14 sm:py-20 lg:py-24 scroll-mt-20 bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800/80 transition-colors duration-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 sm:space-y-12">
        {/* Section Heading */}
        <div className="max-w-3xl mx-auto text-center space-y-3">
          <div className="text-xs font-semibold tracking-wide text-blue-700 dark:text-sky-400">
            Unified Retail OS
          </div>
          <h2
            style={{ textWrap: 'balance' }}
            className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-slate-950 dark:text-white leading-tight"
          >
            Six tools unified into one calm platform.
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-2xl mx-auto leading-relaxed">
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
                className="website-card-hover rounded-2xl bg-[#F8FAFC] dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-500/40 dark:hover:border-sky-500/40 p-6 flex flex-col justify-between gap-5 transition-colors duration-150"
              >
                <div className="space-y-4">
                  {/* Top Row: Icon + Number */}
                  <div className="flex items-center justify-between gap-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/70 border border-blue-200 dark:border-sky-500/30 text-blue-700 dark:text-sky-300 flex items-center justify-center shrink-0">
                      <ModIcon aria-hidden="true" strokeWidth={1.75} className="w-5 h-5" />
                    </div>
                    <div className="flex items-center gap-2 text-xs font-mono">
                      <span className="font-semibold text-blue-700 dark:text-sky-400">
                        {mod.badge}
                      </span>
                      <span className="text-slate-400 dark:text-slate-500" aria-hidden="true">
                        /
                      </span>
                      <span className="font-bold text-slate-500 dark:text-slate-300 tabular-nums">
                        {mod.number}
                      </span>
                    </div>
                  </div>

                  {/* Title & Summary */}
                  <div>
                    <h3 className="text-lg font-bold tracking-tight text-slate-950 dark:text-white">
                      {mod.title}
                    </h3>
                    <p className="mt-1.5 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                      {mod.description}
                    </p>
                  </div>

                  {/* Feature Checklist */}
                  <ul className="space-y-2 pt-1">
                    {mod.points.map((point, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2 text-xs sm:text-sm text-slate-700 dark:text-slate-200"
                      >
                        <CheckCircle2
                          aria-hidden="true"
                          strokeWidth={1.75}
                          className="w-4 h-4 text-blue-600 dark:text-sky-400 shrink-0 mt-0.5"
                        />
                        <span className="leading-snug">{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Crisp Bottom Capability Footer */}
                <div className="pt-3.5 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 text-xs font-medium text-slate-600 dark:text-slate-300">
                  <span>{mod.capabilityNote}</span>
                  <span className="font-mono font-semibold text-blue-700 dark:text-sky-400 shrink-0">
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
