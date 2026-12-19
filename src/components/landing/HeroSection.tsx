import React from 'react';
import {
  ArrowRight,
  Play,
  ScanBarcode,
  Boxes,
  Wallet,
  Receipt,
  ShieldCheck,
  MonitorSmartphone,
  Printer,
  MailCheck,
  Scale,
  QrCode,
  MessageSquareText,
  FileSpreadsheet,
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

const COUNTER_COMPATIBILITY = [
  {
    icon: Printer,
    label: 'Thermal Printers (2"/3")',
    note: '58mm, 80mm & A4',
  },
  {
    icon: ScanBarcode,
    label: 'Barcode Scanners',
    note: 'USB & Bluetooth',
  },
  {
    icon: Scale,
    label: 'Weighing Scales',
    note: 'Loose kg/gm weights',
  },
  {
    icon: QrCode,
    label: 'UPI QR Reconciliation',
    note: 'Exact-amount VPA QR',
  },
  {
    icon: MessageSquareText,
    label: 'WhatsApp PDF Bills & Khata Reminders',
    note: '1-tap shopper links',
  },
  {
    icon: FileSpreadsheet,
    label: '1-Click Tally/Excel Import',
    note: 'Bulk SKU & HSN sheet',
  },
];

const TRUST_SIGNALS = [
  {
    icon: MonitorSmartphone,
    label: 'Browser-ready on laptop & tablet',
    detail: 'No proprietary hardware lock-in',
  },
  {
    icon: Printer,
    label: 'GST slabs (0% to 28%) & GSTR-1 CSV',
    detail: '58/80mm thermal & A4 invoices',
  },
  {
    icon: ShieldCheck,
    label: 'Direct store UPI VPA & DPDPA aligned',
    detail: 'Offline browser cache resilience',
  },
  {
    icon: MailCheck,
    label: 'Direct support at support@ellic.com',
    detail: '14-day trial with no card upfront',
  },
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
      className="relative py-10 sm:py-14 lg:py-16 overflow-hidden bg-white dark:bg-[#070B14] border-b border-slate-200 dark:border-slate-800/80 transition-colors"
    >
      {/* Subtle Architectural Structural Grid */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] dark:bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_80%_70%_at_50%_40%,#000_40%,transparent_100%)] opacity-45 dark:opacity-25 pointer-events-none"
      />

      {/* Ambient electric blue glow focused behind POS product preview */}
      <div
        aria-hidden="true"
        className="hidden lg:block absolute right-0 top-1/2 -translate-y-1/2 w-[540px] h-[420px] rounded-full bg-blue-500/10 dark:bg-sky-500/12 blur-3xl pointer-events-none"
      />

      <div className="relative w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Column: Crisp Editorial Headline, Clarifying Subhead & Dual CTAs */}
          <div className="lg:col-span-6 flex flex-col items-center lg:items-start text-center lg:text-left">
            <motion.h1
              initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: smoothEase }}
              style={{ textWrap: 'balance' }}
              className="text-[clamp(2.15rem,3.6vw+0.8rem,3.75rem)] leading-[1.06] font-extrabold text-slate-950 dark:text-white tracking-[-0.035em] max-w-xl"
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
              className="mt-4 sm:mt-5 text-sm sm:text-base lg:text-[17px] text-slate-700 dark:text-slate-300 leading-relaxed max-w-xl font-medium"
            >
              GST billing, live stock sync, and Khata credit ledger directly in your browser for Indian retail stores and wholesalers.
            </motion.p>

            {/* Primary & Secondary CTA Row */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: smoothEase, delay: 0.1 }}
              className="mt-6 sm:mt-7 flex flex-col sm:flex-row items-stretch sm:items-center justify-center lg:justify-start gap-3 w-full sm:w-auto"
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

            {/* Quick Capability Anchors */}
            <ul className="mt-7 pt-6 border-t border-slate-200 dark:border-slate-800/90 grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5 w-full max-w-xl text-left">
              <li className="flex items-start gap-2.5">
                <ScanBarcode aria-hidden="true" strokeWidth={1.75} className="w-4 h-4 text-blue-600 dark:text-sky-400 shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs font-bold text-slate-950 dark:text-white">
                    Barcode &amp; 58/80mm Print
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                    Thermal &amp; A4 GST bills
                  </div>
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <Boxes aria-hidden="true" strokeWidth={1.75} className="w-4 h-4 text-blue-600 dark:text-sky-400 shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs font-bold text-slate-950 dark:text-white">
                    Live Stock Deduction
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                    Batch &amp; expiry alerts
                  </div>
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <Wallet aria-hidden="true" strokeWidth={1.75} className="w-4 h-4 text-blue-600 dark:text-sky-400 shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs font-bold text-slate-950 dark:text-white">
                    UPI QR &amp; Khata Book
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                    Split cash &amp; credit ledger
                  </div>
                </div>
              </li>
            </ul>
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
              <div className="p-4 sm:p-5 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5 items-stretch">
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

        {/* Works With Your Counter Compatibility Strip */}
        <div
          data-testid="works-with-counter-strip"
          className="mt-8 sm:mt-10 pt-5 border-t border-slate-200 dark:border-slate-800/80 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold tracking-wide text-slate-900 dark:text-slate-100">
              Works With Your Counter
            </span>
            <span className="text-xs text-slate-600 dark:text-slate-400">
              Standard shop hardware and Indian accounting workflows supported out of the box
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            {COUNTER_COMPATIBILITY.map((item) => {
              const ItemIcon = item.icon;
              return (
                <div
                  key={item.label}
                  className="flex items-start gap-2.5 rounded-xl px-3 py-2.5 bg-slate-50/95 dark:bg-[#0E1726] border border-slate-200 dark:border-slate-800"
                >
                  <ItemIcon
                    aria-hidden="true"
                    strokeWidth={1.75}
                    className="w-4 h-4 text-blue-600 dark:text-sky-400 shrink-0 mt-0.5"
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-slate-950 dark:text-white leading-snug">
                      {item.label}
                    </div>
                    <div className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5 leading-snug">
                      {item.note}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Compact, Honest Credibility & Readiness Strip */}
        <div className="mt-5 pt-5 border-t border-slate-200/80 dark:border-slate-800/70 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {TRUST_SIGNALS.map((signal) => {
            const SignalIcon = signal.icon;
            return (
              <div
                key={signal.label}
                className="flex items-start gap-3 rounded-xl px-3.5 py-2.5 bg-slate-50/90 dark:bg-[#0E1726]/80 border border-slate-200/80 dark:border-slate-800/80"
              >
                <div className="w-8 h-8 rounded-lg bg-blue-600/10 dark:bg-sky-500/15 text-blue-700 dark:text-sky-300 flex items-center justify-center shrink-0 mt-0.5">
                  <SignalIcon aria-hidden="true" strokeWidth={1.75} className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-slate-950 dark:text-white leading-snug">
                    {signal.label}
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 leading-snug">
                    {signal.detail}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
