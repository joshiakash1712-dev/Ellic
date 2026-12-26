import React from 'react';
import {
  ArrowRight,
  Play,
  Receipt,
} from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';

interface HeroSectionProps {
  onOpenGetStarted?: () => void;
  onLaunchDemo?: () => void;
}

const HERO_PREVIEW_ITEMS = [
  { name: 'Basmati Rice 5kg', meta: '8901234567890 · 1 unit · GST 5%', amount: '₹480.00' },
  { name: 'Mustard Oil 1L', meta: '8909876543210 · 1 unit · GST 5%', amount: '₹160.00' },
  { name: 'Organic Turmeric 500g', meta: '8904567890123 · 2 units · GST 5%', amount: '₹240.00' },
];

export const HeroSection: React.FC<HeroSectionProps> = ({
  onOpenGetStarted,
  onLaunchDemo,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const smoothEase: [number, number, number, number] = [0.16, 1, 0.3, 1];

  const handleSecondaryAction = () => {
    if (onLaunchDemo) {
      onLaunchDemo();
      return;
    }
    const el = document.getElementById('product') || document.getElementById('workflow');
    if (el) {
      const top = el.getBoundingClientRect().top + window.pageYOffset - 80;
      window.scrollTo({ top, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    }
  };

  return (
    <section
      id="hero"
      className="relative min-h-[calc(100svh-4rem)] sm:min-h-[calc(100svh-5rem)] flex items-center py-12 sm:py-16 lg:py-20 overflow-hidden bg-white dark:bg-[#070B14] border-b border-slate-200 dark:border-slate-800/80 transition-colors"
    >
      {/* Subtle Architectural Structural Grid */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] dark:bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_80%_70%_at_50%_45%,#000_40%,transparent_100%)] opacity-45 dark:opacity-25 pointer-events-none"
      />

      {/* Ambient electric blue glow focused behind POS product preview */}
      <div
        aria-hidden="true"
        className="hidden lg:block absolute right-0 top-1/2 -translate-y-1/2 w-[620px] h-[500px] rounded-full bg-blue-500/10 dark:bg-sky-500/14 blur-3xl pointer-events-none"
      />

      <div className="relative w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Column: Crisp Editorial Headline, Clarifying Subhead & Dual CTAs */}
          <div className="lg:col-span-6 flex flex-col items-center lg:items-start text-center lg:text-left">
            <motion.h1
              initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: smoothEase }}
              style={{ textWrap: 'balance' }}
              className="text-[clamp(2.35rem,4.1vw+0.8rem,4.25rem)] leading-[1.05] font-extrabold text-slate-950 dark:text-white tracking-[-0.035em] max-w-xl"
            >
              <span className="block">Run your store operations.</span>
              <span className="block text-blue-600 dark:text-sky-400 mt-1.5">
                Without the complexity.
              </span>
            </motion.h1>

            <motion.p
              initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: smoothEase, delay: 0.05 }}
              style={{ textWrap: 'balance' }}
              className="mt-5 sm:mt-6 text-base sm:text-lg lg:text-[18px] text-slate-700 dark:text-slate-300 leading-relaxed max-w-xl font-medium"
            >
              GST billing, live stock sync, and Khata credit ledger directly in your browser for Indian retail stores and wholesalers.
            </motion.p>

            {/* Primary & Secondary CTA Row */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: smoothEase, delay: 0.1 }}
              className="mt-7 sm:mt-8 flex flex-col sm:flex-row items-stretch sm:items-center justify-center lg:justify-start gap-3.5 w-full sm:w-auto"
            >
              <button
                id="btn-hero-getstarted"
                type="button"
                onClick={onOpenGetStarted}
                className="w-full sm:w-auto min-h-[48px] px-7 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white text-sm sm:text-base font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
              >
                <span>Get Started</span>
                <ArrowRight aria-hidden="true" strokeWidth={1.75} className="w-4 h-4 text-sky-100" />
              </button>

              <button
                id="btn-hero-launch-demo"
                type="button"
                onClick={handleSecondaryAction}
                className="w-full sm:w-auto min-h-[48px] px-6 py-3 rounded-xl bg-slate-50 hover:bg-slate-100 dark:bg-[#0E1726] dark:hover:bg-slate-800 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 text-sm sm:text-base font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              >
                <Play aria-hidden="true" strokeWidth={1.75} className="w-4 h-4 text-blue-600 dark:text-sky-400" />
                <span>Launch Live Demo</span>
              </button>
            </motion.div>
          </div>

          {/* Right Column: Glowing POS Billing UI Preview Shown Above the Fold */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: smoothEase, delay: 0.08 }}
            className="lg:col-span-6 w-full"
          >
            <div
              data-testid="hero-pos-preview"
              className="relative rounded-2xl border border-slate-200 dark:border-sky-500/30 bg-white dark:bg-[#0E1726] shadow-lg dark:shadow-[0_18px_48px_-14px_rgba(37,99,235,0.28)] overflow-hidden lg:rotate-[0.75deg] transition-transform duration-300 hover:rotate-0"
            >
              {/* Browser & App Chrome */}
              <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#080F1D] flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <Receipt aria-hidden="true" strokeWidth={1.75} className="w-4 h-4 text-blue-600 dark:text-sky-400 shrink-0" />
                  <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
                    elic POS Billing Register
                  </span>
                </div>
                <span className="text-xs font-medium text-slate-600 dark:text-slate-300 shrink-0">
                  Illustrative UI preview
                </span>
              </div>

              {/* Active POS Line Items & Settlement Summary */}
              <div className="p-5 sm:p-6 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-stretch">
                  {/* Scanned Items Table */}
                  <div className="sm:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#070B14] p-3.5 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200">
                        <span>Active Cart (3 items)</span>
                        <span className="font-mono text-blue-700 dark:text-sky-400">F2 Scan</span>
                      </div>
                      <div className="divide-y divide-slate-200 dark:divide-slate-800">
                        {HERO_PREVIEW_ITEMS.map((item) => (
                          <div key={item.name} className="py-2 flex items-center justify-between gap-2 text-xs">
                            <div className="min-w-0">
                              <div className="font-semibold text-slate-950 dark:text-white truncate">
                                {item.name}
                              </div>
                              <div className="text-xs font-mono text-slate-600 dark:text-slate-300 truncate">
                                {item.meta}
                              </div>
                            </div>
                            <span className="font-mono font-bold text-slate-950 dark:text-white shrink-0 tabular-nums">
                              {item.amount}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="mt-2 pt-2 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-700 dark:text-slate-300">
                      <span>Stock sync on checkout</span>
                      <span className="font-semibold text-emerald-700 dark:text-emerald-400">Auto-deduct ready</span>
                    </div>
                  </div>

                  {/* GST & Multi-Tender Panel */}
                  <div className="sm:col-span-5 rounded-xl border border-blue-200 dark:border-sky-500/30 bg-blue-50/60 dark:bg-blue-950/25 p-3.5 flex flex-col justify-between space-y-3 tabular-nums">
                    <div className="space-y-1.5 text-xs">
                      <div className="font-bold text-blue-800 dark:text-sky-300">
                        Invoice Tax &amp; Tender
                      </div>
                      <div className="flex justify-between text-slate-700 dark:text-slate-300">
                        <span>Taxable Subtotal</span>
                        <span className="font-mono font-semibold text-slate-950 dark:text-white">₹838.10</span>
                      </div>
                      <div className="flex justify-between text-slate-700 dark:text-slate-300">
                        <span>CGST + SGST (5%)</span>
                        <span className="font-mono font-semibold text-slate-950 dark:text-white">₹41.90</span>
                      </div>
                      <div className="pt-2 border-t border-blue-200 dark:border-sky-500/30 flex justify-between items-baseline">
                        <span className="font-bold text-slate-950 dark:text-white">Grand Total</span>
                        <span className="font-mono text-lg font-extrabold text-blue-700 dark:text-sky-300">
                          ₹880.00
                        </span>
                      </div>
                    </div>

                    <div className="space-y-2 pt-2 border-t border-blue-200 dark:border-sky-500/30">
                      <div className="grid grid-cols-3 gap-1.5 text-xs font-semibold text-center">
                        <div className="py-1.5 px-1 rounded-lg bg-blue-600 text-white">UPI QR</div>
                        <div className="py-1.5 px-1 rounded-lg bg-white dark:bg-[#0E1726] text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700">
                          Cash
                        </div>
                        <div className="py-1.5 px-1 rounded-lg bg-white dark:bg-[#0E1726] text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700">
                          Khata
                        </div>
                      </div>
                      <div className="text-xs text-slate-700 dark:text-slate-300 text-center">
                        58/80mm Print · WhatsApp Share
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
