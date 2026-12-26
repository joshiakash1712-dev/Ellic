import React from 'react';
import { AlertTriangle, CheckCircle2, XCircle, Check } from 'lucide-react';

const BEFORE_BULLETS = [
  'Paper Khata notebooks get lost and credit follow-ups depend on memory',
  'Counter sales stay disconnected from shelf stock and expiry dates',
  'Spreadsheets stall during busy hours or flicker out when Wi-Fi drops',
  'Night-time cash drawer, UPI, and GST slab totals take manual rework',
];

const AFTER_BULLETS = [
  'Digital Khata ledger updates on every sale with 1-click WhatsApp reminders',
  'Every completed POS invoice deducts SKU stock and alerts low inventory',
  'F1 to F4 shortcuts, optical barcode scan, and offline browser cache backup',
  'Automatic Cash, UPI QR, and GSTR-1 CSV/PDF slab breakdowns ready anytime',
];

export const ProblemSection: React.FC = () => {
  return (
    <section
      id="problem"
      className="py-14 sm:py-18 md:py-20 scroll-mt-20 bg-[#F8FAFC] dark:bg-[#070B14] border-b border-slate-200 dark:border-slate-800/80 transition-colors"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Clean Editorial Header */}
        <div className="max-w-3xl mx-auto text-center mb-8 sm:mb-12">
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
            className="mt-3 text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed"
          >
            Compare fragmented daily notebooks against one connected retail counter workflow.
          </p>
        </div>

        {/* High-Contrast Side-by-Side Red / Green Comparison Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
          {/* Before elic (Red / Rose Framing) */}
          <article className="rounded-2xl border border-rose-200 dark:border-rose-500/35 bg-white dark:bg-[#0E1726] p-6 sm:p-7 flex flex-col justify-between gap-5 shadow-xs">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-rose-600 text-white flex items-center justify-center shrink-0">
                  <AlertTriangle aria-hidden="true" strokeWidth={2} className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-rose-700 dark:text-rose-300">
                    Before elic
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold text-slate-950 dark:text-white tracking-tight">
                    Manual registers &amp; split tools
                  </h3>
                </div>
              </div>

              <p className="text-sm font-medium text-slate-700 dark:text-slate-200 leading-relaxed border-l-2 border-rose-500 pl-3.5">
                Paper bills, handwritten udhar books, and separate stock sheets slow queues and create closing errors.
              </p>

              <ul className="space-y-3 pt-1">
                {BEFORE_BULLETS.map((point) => (
                  <li key={point} className="flex items-start gap-3 text-sm text-slate-700 dark:text-slate-200">
                    <span className="w-5 h-5 rounded-md bg-rose-100 dark:bg-rose-500/20 text-rose-700 dark:text-rose-300 flex items-center justify-center shrink-0 mt-0.5">
                      <XCircle aria-hidden="true" strokeWidth={2} className="w-3.5 h-3.5" />
                    </span>
                    <span className="leading-snug">{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </article>

          {/* With elic (Green / Emerald Framing) */}
          <article className="rounded-2xl border border-emerald-200 dark:border-emerald-500/35 bg-white dark:bg-[#0E1726] p-6 sm:p-7 flex flex-col justify-between gap-5 shadow-xs">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                  <CheckCircle2 aria-hidden="true" strokeWidth={2} className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                    With elic
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold text-slate-950 dark:text-white tracking-tight">
                    One unified store workspace
                  </h3>
                </div>
              </div>

              <p className="text-sm font-medium text-slate-700 dark:text-slate-200 leading-relaxed border-l-2 border-emerald-500 pl-3.5">
                Every barcode scan updates GST billing, inventory quantities, Khata dues, and daily reports together.
              </p>

              <ul className="space-y-3 pt-1">
                {AFTER_BULLETS.map((point) => (
                  <li key={point} className="flex items-start gap-3 text-sm text-slate-900 dark:text-slate-100 font-medium">
                    <span className="w-5 h-5 rounded-md bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 flex items-center justify-center shrink-0 mt-0.5">
                      <Check aria-hidden="true" strokeWidth={2.25} className="w-3.5 h-3.5" />
                    </span>
                    <span className="leading-snug">{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
};
