import React, { useRef } from 'react';
import {
  ArrowRight,
  ScanBarcode,
  Boxes,
  Wallet,
} from 'lucide-react';
import { motion, useScroll, useTransform, useReducedMotion } from 'motion/react';

interface HeroSectionProps {
  onOpenGetStarted?: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ onOpenGetStarted }) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  const gridY = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? ['0%', '0%'] : ['0%', '14%']
  );

  const smoothEase: [number, number, number, number] = [0.16, 1, 0.3, 1];

  const scrollToProduct = () => {
    const el = document.getElementById('product') || document.getElementById('workflow');
    if (el) {
      const top = el.getBoundingClientRect().top + window.pageYOffset - 80;
      window.scrollTo({ top, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    }
  };

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative min-h-[calc(100dvh-4rem)] sm:min-h-[calc(100dvh-5rem)] flex flex-col justify-center py-14 sm:py-20 lg:py-24 overflow-hidden bg-white dark:bg-[#070B14] border-b border-slate-200 dark:border-slate-800/80 transition-colors"
    >
      {/* Subtle Architectural Structural Grid */}
      <motion.div
        style={{ y: gridY }}
        aria-hidden="true"
        className="absolute inset-0 bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] dark:bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_75%_65%_at_50%_42%,#000_40%,transparent_100%)] opacity-45 dark:opacity-25 pointer-events-none will-change-transform"
      />

      <div className="relative w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center text-center">
          <motion.h1
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.48, ease: smoothEase, delay: 0.04 }}
            style={{ textWrap: 'balance' }}
            className="text-[clamp(2.25rem,4.4vw+0.85rem,4.25rem)] leading-[1.06] font-extrabold text-slate-950 dark:text-white tracking-[-0.035em] max-w-4xl"
          >
            <span className="block">Run your store operations.</span>
            <span className="block text-blue-600 dark:text-sky-400 mt-1.5 sm:mt-2">
              Without the complexity.
            </span>
          </motion.h1>

          {/* Primary CTA Row */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.44, ease: smoothEase, delay: 0.12 }}
            className="mt-9 sm:mt-10 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 w-full sm:w-auto"
          >
            <button
              id="btn-hero-getstarted"
              type="button"
              onClick={onOpenGetStarted}
              className="w-full sm:w-auto min-h-[48px] px-7 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white text-sm sm:text-base font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
            >
              <span>Get Started</span>
              <ArrowRight aria-hidden="true" strokeWidth={1.75} className="w-4 h-4 text-sky-100" />
            </button>

            <button
              type="button"
              onClick={scrollToProduct}
              className="w-full sm:w-auto min-h-[48px] px-6 py-3.5 rounded-xl bg-slate-50 hover:bg-slate-100 dark:bg-[#0E1726] dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700 text-sm font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              <span>Inspect Counter Modules</span>
            </button>
          </motion.div>

          {/* Hairline Architectural Hardware & Operations Anchors */}
          <motion.ul
            initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.42, ease: smoothEase, delay: 0.18 }}
            className="mt-12 pt-8 border-t border-slate-200 dark:border-slate-800/90 grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 dark:divide-slate-800/90 w-full max-w-3xl text-left"
          >
            <li className="flex items-start gap-3 py-3 sm:py-0 sm:px-5 first:pt-0 sm:first:pl-0">
              <ScanBarcode aria-hidden="true" strokeWidth={1.75} className="w-4 h-4 text-blue-600 dark:text-sky-400 shrink-0 mt-0.5" />
              <div>
                <div className="text-xs font-bold text-slate-950 dark:text-white tracking-tight">
                  Barcode &amp; 58/80mm Print
                </div>
                <div className="text-[11.5px] text-slate-500 dark:text-slate-400 mt-0.5">
                  Thermal &amp; A4 GST bills
                </div>
              </div>
            </li>
            <li className="flex items-start gap-3 py-3 sm:py-0 sm:px-5">
              <Boxes aria-hidden="true" strokeWidth={1.75} className="w-4 h-4 text-blue-600 dark:text-sky-400 shrink-0 mt-0.5" />
              <div>
                <div className="text-xs font-bold text-slate-950 dark:text-white tracking-tight">
                  Live Stock Deduction
                </div>
                <div className="text-[11.5px] text-slate-500 dark:text-slate-400 mt-0.5">
                  Batch &amp; expiry alerts
                </div>
              </div>
            </li>
            <li className="flex items-start gap-3 py-3 sm:py-0 sm:px-5 last:pb-0 sm:last:pr-0">
              <Wallet aria-hidden="true" strokeWidth={1.75} className="w-4 h-4 text-blue-600 dark:text-sky-400 shrink-0 mt-0.5" />
              <div>
                <div className="text-xs font-bold text-slate-950 dark:text-white tracking-tight">
                  UPI QR &amp; Khata Book
                </div>
                <div className="text-[11.5px] text-slate-500 dark:text-slate-400 mt-0.5">
                  Split cash &amp; credit ledger
                </div>
              </div>
            </li>
          </motion.ul>
        </div>
      </div>
    </section>
  );
};
