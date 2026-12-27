import React from 'react';
import {
  ArrowRight,
  Play,
  Receipt,
} from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import Background from '../../sections/hero-and-download/Background';
import '../../sections/hero-and-download/style.css';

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
      className="hero-and-download-root relative min-h-[calc(100svh-4rem)] sm:min-h-[calc(100svh-5rem)] flex items-center py-12 sm:py-16 lg:py-20 overflow-hidden bg-[#07080a] border-b border-white/[0.08]"
    >
      {/* Procedural Monochrome WebGL Glass-Band Backdrop */}
      <div className="ray-hero-bg" aria-hidden="true">
        <Background />
        <div className="ray-hero-fade" />
      </div>

      {/* Subtle vignette for editorial text legibility */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(ellipse_75%_65%_at_50%_40%,transparent_0%,rgba(7,8,10,0.55)_75%,#07080a_100%)] pointer-events-none"
      />

      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Column: Crisp Editorial Headline, Clarifying Subhead & Dual CTAs */}
          <div className="lg:col-span-6 flex flex-col items-center lg:items-start text-center lg:text-left">
            <motion.h1
              initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: smoothEase }}
              style={{ textWrap: 'balance' }}
              className="text-[clamp(2.35rem,4.1vw+0.8rem,4.25rem)] leading-[1.05] font-extrabold text-[#FAFAFA] tracking-[-0.035em] max-w-xl"
            >
              <span className="block">Run your store operations.</span>
              <span className="block text-zinc-400 mt-1.5">
                Without the complexity.
              </span>
            </motion.h1>

            <motion.p
              initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: smoothEase, delay: 0.05 }}
              style={{ textWrap: 'balance' }}
              className="mt-5 sm:mt-6 text-base sm:text-lg lg:text-[18px] text-zinc-400 leading-relaxed max-w-xl font-medium"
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
                className="w-full sm:w-auto min-h-[48px] px-7 py-3 rounded-xl bg-[#e7e7e7] hover:bg-white active:bg-zinc-200 text-[#111113] text-sm sm:text-base font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shadow-[0_1px_0_rgba(255,255,255,0.4)_inset,0_12px_32px_-12px_rgba(255,255,255,0.22)] focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#07080a]"
              >
                <span>Get Started</span>
                <ArrowRight aria-hidden="true" strokeWidth={1.75} className="w-4 h-4 text-[#111113]" />
              </button>

              <button
                id="btn-hero-launch-demo"
                type="button"
                onClick={handleSecondaryAction}
                className="w-full sm:w-auto min-h-[48px] px-6 py-3 rounded-xl bg-white/[0.05] hover:bg-white/[0.09] text-[#FAFAFA] border border-white/[0.12] hover:border-white/[0.2] backdrop-blur-md text-sm sm:text-base font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
              >
                <Play aria-hidden="true" strokeWidth={1.75} className="w-4 h-4 text-zinc-200" />
                <span>Launch Live Demo</span>
              </button>
            </motion.div>
          </div>

          {/* Right Column: Obsidian POS Billing UI Preview Shown Above the Fold */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: smoothEase, delay: 0.08 }}
            className="lg:col-span-6 w-full"
          >
            <div
              data-testid="hero-pos-preview"
              className="relative rounded-2xl border border-white/[0.1] bg-[#0c0d0e]/95 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_28px_72px_-24px_rgba(0,0,0,0.85)] overflow-hidden lg:rotate-[0.75deg] transition-transform duration-300 hover:rotate-0"
            >
              {/* Browser & App Chrome */}
              <div className="px-4 py-2.5 border-b border-white/[0.08] bg-[#111113]/90 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <Receipt aria-hidden="true" strokeWidth={1.75} className="w-4 h-4 text-zinc-200 shrink-0" />
                  <span className="text-xs font-bold text-[#FAFAFA] truncate">
                    elic POS Billing Register
                  </span>
                </div>
                <span className="text-xs font-medium text-zinc-500 shrink-0">
                  Illustrative UI preview
                </span>
              </div>

              {/* Active POS Line Items & Settlement Summary */}
              <div className="p-5 sm:p-6 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-stretch">
                  {/* Scanned Items Table */}
                  <div className="sm:col-span-7 rounded-xl border border-white/[0.08] bg-[#07080a]/90 p-3.5 flex flex-col justify-between shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
                    <div>
                      <div className="flex items-center justify-between pb-2 border-b border-white/[0.08] text-xs font-semibold text-zinc-300">
                        <span>Active Cart (3 items)</span>
                        <span className="font-mono text-zinc-200">F2 Scan</span>
                      </div>
                      <div className="divide-y divide-white/[0.06]">
                        {HERO_PREVIEW_ITEMS.map((item) => (
                          <div key={item.name} className="py-2 flex items-center justify-between gap-2 text-xs">
                            <div className="min-w-0">
                              <div className="font-semibold text-[#FAFAFA] truncate">
                                {item.name}
                              </div>
                              <div className="text-xs font-mono text-zinc-500 truncate">
                                {item.meta}
                              </div>
                            </div>
                            <span className="font-mono font-bold text-[#FAFAFA] shrink-0 tabular-nums">
                              {item.amount}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="mt-2 pt-2 border-t border-white/[0.08] flex items-center justify-between text-xs text-zinc-400">
                      <span>Stock sync on checkout</span>
                      <span className="font-semibold text-zinc-200">Auto-deduct ready</span>
                    </div>
                  </div>

                  {/* GST & Multi-Tender Panel */}
                  <div className="sm:col-span-5 rounded-xl border border-white/[0.12] bg-white/[0.04] p-3.5 flex flex-col justify-between space-y-3 tabular-nums shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
                    <div className="space-y-1.5 text-xs">
                      <div className="font-bold text-[#FAFAFA]">
                        Invoice Tax &amp; Tender
                      </div>
                      <div className="flex justify-between text-zinc-400">
                        <span>Taxable Subtotal</span>
                        <span className="font-mono font-semibold text-[#FAFAFA]">₹838.10</span>
                      </div>
                      <div className="flex justify-between text-zinc-400">
                        <span>CGST + SGST (5%)</span>
                        <span className="font-mono font-semibold text-[#FAFAFA]">₹41.90</span>
                      </div>
                      <div className="pt-2 border-t border-white/[0.1] flex justify-between items-baseline">
                        <span className="font-bold text-[#FAFAFA]">Grand Total</span>
                        <span className="font-mono text-lg font-extrabold text-[#FAFAFA]">
                          ₹880.00
                        </span>
                      </div>
                    </div>

                    <div className="space-y-2 pt-2 border-t border-white/[0.1]">
                      <div className="grid grid-cols-3 gap-1.5 text-xs font-semibold text-center">
                        <div className="py-1.5 px-1 rounded-lg bg-[#e7e7e7] text-[#111113]">UPI QR</div>
                        <div className="py-1.5 px-1 rounded-lg bg-[#111113] text-zinc-300 border border-white/[0.1]">
                          Cash
                        </div>
                        <div className="py-1.5 px-1 rounded-lg bg-[#111113] text-zinc-300 border border-white/[0.1]">
                          Khata
                        </div>
                      </div>
                      <div className="text-xs text-zinc-400 text-center">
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
