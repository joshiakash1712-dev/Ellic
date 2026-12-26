import React from 'react';
import {
  Store,
  Receipt,
  TrendingUp,
  CheckCircle2,
  ArrowRight,
  Zap,
  WifiOff,
  FileSpreadsheet,
  ShieldCheck,
} from 'lucide-react';

interface OnboardingStep {
  id: string;
  step: string;
  title: string;
  phaseLabel: string;
  description: string;
  icon: React.ElementType;
  bullets: string[];
  outcome: string;
}

const ONBOARDING_STEPS: OnboardingStep[] = [
  {
    id: 'products',
    step: '01',
    title: 'Add your products',
    phaseLabel: 'Catalog Setup',
    description:
      'Import your catalog via CSV or scan items straight at the counter. Configure selling prices and GST slabs once.',
    icon: Store,
    bullets: [
      'Scan EAN or UPC barcodes at the counter',
      'Set purchase cost, MRP, and selling prices',
      'Assign 0%, 5%, 12%, 18%, or 28% GST slabs',
    ],
    outcome: 'Ready for instant laser barcode checkout',
  },
  {
    id: 'billing',
    step: '02',
    title: 'Bill directly at the counter',
    phaseLabel: 'Daily Checkout',
    description:
      'Cashiers scan items with any USB or Bluetooth scanner, generate dynamic UPI QRs, and print thermal receipts.',
    icon: Receipt,
    bullets: [
      'Plug-and-play USB and Bluetooth scanner input',
      'Dynamic exact-amount UPI QR code per bill',
      'Split tender across cash, card, UPI, and Khata',
    ],
    outcome: 'Keyboard shortcuts and 58mm/80mm receipt output',
  },
  {
    id: 'records',
    step: '03',
    title: 'Stay in sync automatically',
    phaseLabel: 'Always Reconciled',
    description:
      'Every sale deducts stock, updates customer Khata credit ledgers, and compiles your daily Z-report in real time.',
    icon: TrendingUp,
    bullets: [
      'Live stock count deducted across registers',
      'Digital customer Khata credit updated automatically',
      'End-of-shift drawer tally and GSTR-1 CSV export',
    ],
    outcome: 'Zero night-time manual tallies or spreadsheets',
  },
];

export const HowItWorks: React.FC = () => {
  return (
    <section
      id="how-it-works"
      className="py-14 sm:py-20 lg:py-24 scroll-mt-20 bg-[#F8FAFC] dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800/80 transition-colors duration-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 sm:space-y-12">
        {/* Section Heading */}
        <div className="max-w-3xl mx-auto text-center space-y-3">
          <div className="text-xs font-semibold tracking-wide text-blue-700 dark:text-sky-400">
            Rapid Store Onboarding
          </div>
          <h2
            style={{ textWrap: 'balance' }}
            className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-slate-950 dark:text-white leading-tight"
          >
            Up and running in minutes.
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Set up your catalog and counter register directly in the browser, with no IT specialist or local server installation required.
          </p>
        </div>

        {/* Horizontal 1 -> 2 -> 3 Stepper Track (Desktop) */}
        <div className="hidden lg:grid grid-cols-3 items-center max-w-5xl mx-auto px-12 pb-1">
          {ONBOARDING_STEPS.map((item, idx) => (
            <div key={item.id} className="flex items-center">
              <div className="flex items-center gap-3">
                <span className="w-9 h-9 rounded-full bg-blue-600 text-white font-mono text-sm font-bold flex items-center justify-center shrink-0 tabular-nums shadow-sm">
                  {item.step}
                </span>
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 whitespace-nowrap">
                  {item.phaseLabel}
                </span>
              </div>
              {idx < ONBOARDING_STEPS.length - 1 && (
                <div className="flex-1 flex items-center mx-4" aria-hidden="true">
                  <div className="h-px flex-1 bg-slate-300 dark:bg-slate-700" />
                  <ArrowRight className="w-4 h-4 text-blue-600 dark:text-sky-400 ml-1 shrink-0" />
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Horizontal 3-Step Cards Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
          {ONBOARDING_STEPS.map((item) => {
            const StepIcon = item.icon;
            return (
              <article
                key={item.id}
                data-onboarding-step={item.step}
                className="website-card-hover rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 flex flex-col justify-between gap-5 transition-colors duration-150"
              >
                <div className="space-y-4">
                  {/* Mobile / Tablet Step Header */}
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span className="lg:hidden w-8 h-8 rounded-full bg-blue-600 text-white font-mono text-xs font-bold flex items-center justify-center shrink-0 tabular-nums">
                        {item.step}
                      </span>
                      <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/70 border border-blue-200 dark:border-sky-500/30 text-blue-700 dark:text-sky-300 flex items-center justify-center shrink-0">
                        <StepIcon aria-hidden="true" strokeWidth={1.75} className="w-4.5 h-4.5" />
                      </div>
                      <span className="text-xs font-semibold text-blue-700 dark:text-sky-400">
                        Step {item.step} · {item.phaseLabel}
                      </span>
                    </div>
                  </div>

                  {/* Step Title & Copy */}
                  <div>
                    <h3 className="text-lg sm:text-xl font-bold tracking-tight text-slate-950 dark:text-white">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                      {item.description}
                    </p>
                  </div>

                  {/* Step Bullets */}
                  <ul className="space-y-2">
                    {item.bullets.map((bullet, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2 text-xs sm:text-sm text-slate-700 dark:text-slate-200"
                      >
                        <CheckCircle2
                          aria-hidden="true"
                          strokeWidth={1.75}
                          className="w-4 h-4 text-blue-600 dark:text-sky-400 shrink-0 mt-0.5"
                        />
                        <span className="leading-snug">{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Bottom Operational Outcome */}
                <div className="p-3.5 rounded-xl bg-[#F8FAFC] dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-slate-100">
                  <Zap
                    aria-hidden="true"
                    strokeWidth={1.75}
                    className="w-4 h-4 text-blue-600 dark:text-sky-400 shrink-0"
                  />
                  <span>{item.outcome}</span>
                </div>
              </article>
            );
          })}
        </div>

        {/* Offline-First & CA Handoff Proof Band */}
        <div
          data-testid="offline-ca-proof"
          className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-5"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-4 border-b border-slate-200 dark:border-slate-800">
            <div>
              <div className="text-xs font-semibold tracking-wide text-blue-700 dark:text-sky-400">
                Reliability &amp; Statutory Handoff
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-slate-950 dark:text-white tracking-tight mt-0.5">
                Offline-First Counter Continuity &amp; CA-Ready Exports
              </h3>
            </div>
            <span className="text-xs text-slate-600 dark:text-slate-300 font-medium">
              Keep billing through internet drops and hand your CA clean GST files at month-end
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 md:divide-x divide-slate-200 dark:divide-slate-800">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-950 dark:text-white">
                <WifiOff aria-hidden="true" strokeWidth={1.75} className="w-4 h-4 text-blue-600 dark:text-sky-400 shrink-0" />
                <span>True Offline-First Billing &amp; Auto-Sync</span>
              </div>
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                Continue scanning items, parking carts, and printing thermal receipts when shop broadband drops. Queued bills auto-sync when connectivity returns.
              </p>
            </div>

            <div className="pt-4 md:pt-0 md:pl-5 space-y-2">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-950 dark:text-white">
                <ShieldCheck aria-hidden="true" strokeWidth={1.75} className="w-4 h-4 text-blue-600 dark:text-sky-400 shrink-0" />
                <span>CGST / SGST / IGST + HSN/SAC Exports</span>
              </div>
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                Every invoice records itemized intra-state CGST+SGST or inter-state IGST tax splits with merchant-entered HSN/SAC codes across 0% to 28% slabs.
              </p>
            </div>

            <div className="pt-4 md:pt-0 md:pl-5 space-y-2">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-950 dark:text-white">
                <FileSpreadsheet aria-hidden="true" strokeWidth={1.75} className="w-4 h-4 text-blue-600 dark:text-sky-400 shrink-0" />
                <span>Tally-Friendly CA Handoffs</span>
              </div>
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                Export structured GSTR-1 sales registers, HSN tax tables, and CSV/PDF reports your Chartered Accountant can import into Tally without re-typing.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
