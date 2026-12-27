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
      className="py-14 sm:py-18 md:py-20 scroll-mt-20 bg-[#07080a] border-b border-white/[0.08]"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Clean Editorial Header */}
        <div className="max-w-3xl mx-auto text-center mb-8 sm:mb-12">
          <div className="text-xs font-semibold tracking-wide text-zinc-400 mb-2">
            Why Stores Switch
          </div>
          <h2
            style={{ textWrap: 'balance' }}
            className="text-2xl sm:text-3xl md:text-4xl font-bold text-[#FAFAFA] tracking-tight break-words"
          >
            Stop running your shop across 4 disconnected tools.
          </h2>
          <p
            style={{ textWrap: 'balance' }}
            className="mt-3 text-sm sm:text-base text-zinc-400 leading-relaxed"
          >
            Compare fragmented daily notebooks against one connected retail counter workflow.
          </p>
        </div>

        {/* High-Contrast Monochrome Side-by-Side Comparison Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
          {/* Before elic (Subdued Zinc Framing) */}
          <article className="rounded-2xl border border-white/[0.08] bg-[#0c0d0e] p-6 sm:p-7 flex flex-col justify-between gap-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/[0.05] border border-white/[0.08] text-zinc-400 flex items-center justify-center shrink-0">
                  <AlertTriangle aria-hidden="true" strokeWidth={2} className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                    Before elic
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold text-zinc-200 tracking-tight">
                    Manual registers &amp; split tools
                  </h3>
                </div>
              </div>

              <p className="text-sm font-medium text-zinc-400 leading-relaxed border-l border-white/[0.14] pl-3.5">
                Paper bills, handwritten udhar books, and separate stock sheets slow queues and create closing errors.
              </p>

              <ul className="space-y-3 pt-1">
                {BEFORE_BULLETS.map((point) => (
                  <li key={point} className="flex items-start gap-3 text-sm text-zinc-400">
                    <span className="w-5 h-5 rounded-md bg-white/[0.05] border border-white/[0.08] text-zinc-500 flex items-center justify-center shrink-0 mt-0.5">
                      <XCircle aria-hidden="true" strokeWidth={2} className="w-3.5 h-3.5" />
                    </span>
                    <span className="leading-snug">{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </article>

          {/* With elic (Crisp Platinum Framing) */}
          <article className="rounded-2xl border border-white/[0.18] bg-[#111113] p-6 sm:p-7 flex flex-col justify-between gap-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.09),0_20px_48px_-24px_rgba(255,255,255,0.06)]">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#e7e7e7] text-[#111113] flex items-center justify-center shrink-0">
                  <CheckCircle2 aria-hidden="true" strokeWidth={2} className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-zinc-300">
                    With elic
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold text-[#FAFAFA] tracking-tight">
                    One unified store workspace
                  </h3>
                </div>
              </div>

              <p className="text-sm font-medium text-zinc-300 leading-relaxed border-l border-white/40 pl-3.5">
                Every barcode scan updates GST billing, inventory quantities, Khata dues, and daily reports together.
              </p>

              <ul className="space-y-3 pt-1">
                {AFTER_BULLETS.map((point) => (
                  <li key={point} className="flex items-start gap-3 text-sm text-[#FAFAFA] font-medium">
                    <span className="w-5 h-5 rounded-md bg-white/[0.1] border border-white/[0.14] text-[#FAFAFA] flex items-center justify-center shrink-0 mt-0.5">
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
