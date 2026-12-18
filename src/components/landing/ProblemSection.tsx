import React from 'react';
import { AlertCircle, CheckCircle2 } from 'lucide-react';

const problems = [
  {
    index: '01',
    pain: 'Paper Khata & Missed Credit Follow-ups',
    before:
      'Handwritten udhar notebooks get misplaced, payment reminders rely on memory, and settling partial repayments leads to billing disputes.',
    after:
      'Digital Khata ledger linked to every POS sale, tracking partial repayments, balance history, and one-click WhatsApp reminder links.',
  },
  {
    index: '02',
    pain: 'Disconnected Counter & Stock Counts',
    before:
      'Billing registers operate separate from shelf counts, leaving fast-moving items stocked out during peak hours while excess SKUs sit idle.',
    after:
      'Every completed invoice deducts unit stock in real time, tracks batch expiry dates, and flags items hitting your minimum reorder threshold.',
  },
  {
    index: '03',
    pain: 'Slow Checkout Queues & Internet Drops',
    before:
      'Clunky spreadsheets or browser tabs stall when shoppers wait in line or lose unsaved bills if shop Wi-Fi flickers briefly.',
    after:
      'Keyboard shortcuts (F1 to F4), USB/Bluetooth optical scanner support, split Cash/UPI/Khata tenders, and browser local cache resilience.',
  },
  {
    index: '04',
    pain: 'Late-Night Cash & Tax Reconciliation',
    before:
      'Owners spend hours after closing manually sorting cash drawer tallies, UPI transfers, and GST slab totals across notebooks.',
    after:
      'Automatic payment-mode breakdowns, itemized CGST/SGST slab summaries, and one-click GSTR-1 CSV & PDF exports ready for your accountant.',
  },
];

export const ProblemSection: React.FC = () => {
  return (
    <section
      id="problem"
      className="py-16 sm:py-20 md:py-24 scroll-mt-20 bg-[#F8FAFC] dark:bg-[#070B14] border-y border-slate-200 dark:border-slate-800/80 transition-colors"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Clean Editorial Header */}
        <div className="max-w-3xl mx-auto text-center mb-10 sm:mb-14">
          <div className="text-xs font-semibold tracking-wide text-blue-600 dark:text-sky-400 mb-2">
            Why Stores Switch
          </div>
          <h2
            style={{ textWrap: 'balance' }}
            className="text-2xl sm:text-3xl md:text-4xl font-bold text-slate-950 dark:text-white tracking-tight break-words"
          >
            Stop running your shop across 4 disconnected tools.
          </h2>
          <p
            style={{ textWrap: 'balance' }}
            className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed"
          >
            Replace paper notebooks, standalone billers, and manual spreadsheets with one synchronized retail workflow.
          </p>
        </div>

        {/* Architectural 2x2 Hairline Matrix */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1726] overflow-hidden grid grid-cols-1 md:grid-cols-2">
          {problems.map((item, idx) => {
            const isLeftCol = idx % 2 === 0;
            const isTopRow = idx < 2;
            const isLastMobile = idx === problems.length - 1;

            return (
              <article
                key={item.pain}
                className={`p-6 sm:p-8 flex flex-col justify-between gap-6 transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-900/50 ${
                  !isLastMobile ? 'border-b md:border-b-0' : ''
                } ${isTopRow ? 'md:border-b' : ''} ${
                  isLeftCol ? 'md:border-r' : ''
                } border-slate-200 dark:border-slate-800`}
              >
                {/* Top: Before Ellic */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <div className="inline-flex items-center gap-2 text-xs font-semibold text-rose-600 dark:text-rose-400">
                      <AlertCircle aria-hidden="true" strokeWidth={1.75} className="w-3.5 h-3.5 shrink-0" />
                      <span>Before Ellic</span>
                    </div>
                    <span className="font-mono text-xs font-semibold text-slate-400 dark:text-slate-500 tabular-nums">
                      {item.index}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-base sm:text-lg font-bold text-slate-950 dark:text-white leading-snug tracking-tight">
                      {item.pain}
                    </h3>
                    <p className="mt-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {item.before}
                    </p>
                  </div>
                </div>

                {/* Hairline Transition Divider + With Ellic */}
                <div className="pt-5 border-t border-slate-200/80 dark:border-slate-800/80 space-y-2">
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-sky-400">
                    <CheckCircle2 aria-hidden="true" strokeWidth={1.75} className="w-3.5 h-3.5 shrink-0" />
                    <span>With Ellic</span>
                  </div>
                  <p className="text-xs sm:text-sm font-medium text-slate-900 dark:text-slate-100 leading-relaxed">
                    {item.after}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
