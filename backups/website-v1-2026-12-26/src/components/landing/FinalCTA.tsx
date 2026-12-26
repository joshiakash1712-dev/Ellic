import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ShieldCheck,
  Check,
  Receipt,
  Minus,
  Info,
  HelpCircle,
  ChevronDown,
} from 'lucide-react';
import { VERIFIED_PRICING_TIERS } from '../../config/seoContent';
import type { LegalPageSlug } from '../../config/legal.config';

interface FinalCTAProps {
  onOpenGetStarted?: (planId?: string, billingCycle?: 'monthly' | 'annual') => void;
  onOpenContact?: (initialMessage?: string) => void;
  onOpenLegalPage?: (slug: LegalPageSlug) => void;
  onLaunchDemo?: () => void;
}

interface PlanUiMeta {
  kicker: string;
  popular: boolean;
  storesIncluded: string;
  countersIncluded: string;
  usersIncluded: string;
  limitation: string;
  ctaLabel: string;
  ctaType: 'onboarding' | 'quote';
}

const PLAN_UI_META: Record<string, PlanUiMeta> = {
  trial: {
    kicker: '01 · Evaluation',
    popular: false,
    storesIncluded: '1 Store',
    countersIncluded: '1 Counter',
    usersIncluded: 'Owner evaluation',
    limitation: '14-day evaluation period. Excludes multi-store branching & GSTR-1 pack.',
    ctaLabel: 'Start Free 14-Day Trial',
    ctaType: 'onboarding',
  },
  starter: {
    kicker: '02 · Single-Counter',
    popular: false,
    storesIncluded: '1 Store',
    countersIncluded: '1 Counter',
    usersIncluded: 'Owner-operated',
    limitation: 'Single register only. Excludes Crew RBAC, batch expiry alerts & GSTR-1 exports.',
    ctaLabel: 'Request Starter Trial',
    ctaType: 'onboarding',
  },
  growth: {
    kicker: '03 · Recommended',
    popular: true,
    storesIncluded: '1 Store',
    countersIncluded: 'Up to 3 Registers',
    usersIncluded: 'Owner + Crew RBAC*',
    limitation: 'Capped at 1 store & 3 registers. Extra branches/counters require quote.',
    ctaLabel: 'Request Growth Pro Trial',
    ctaType: 'onboarding',
  },
  enterprise: {
    kicker: '04 · Multi-Location',
    popular: false,
    storesIncluded: 'Up to 5 Stores*',
    countersIncluded: 'Multi-Counter*',
    usersIncluded: 'Owner + Crew + B2B*',
    limitation: 'No cross-branch consolidated P&L, stock transfer workflow, or direct GST portal filing.',
    ctaLabel: 'Request Custom Quote',
    ctaType: 'quote',
  },
};

const COMPARISON_ROWS: Array<{
  dimension: string;
  trial: string;
  starter: string;
  growth: string;
  enterprise: string;
}> = [
  {
    dimension: 'Monthly Rate',
    trial: '₹0 (14 days)',
    starter: '₹999/mo',
    growth: '₹2,499/mo',
    enterprise: '₹4,999/mo',
  },
  {
    dimension: 'Annual Rate',
    trial: 'N/A',
    starter: '₹749/mo (₹8,988/yr)',
    growth: '₹1,875/mo (₹22,500/yr)',
    enterprise: '₹3,749/mo (₹44,988/yr)',
  },
  {
    dimension: 'Best Store Fit',
    trial: 'Workflow test',
    starter: 'Solo retail shop',
    growth: 'Multi-counter floor',
    enterprise: 'Multi-branch & B2B',
  },
  {
    dimension: 'Stores Included',
    trial: '1 store',
    starter: '1 store',
    growth: '1 store',
    enterprise: 'Up to 5 (quote >5)',
  },
  {
    dimension: 'POS Counters',
    trial: '1 counter',
    starter: '1 counter',
    growth: 'Up to 3 registers',
    enterprise: 'Multi-counter (quote)',
  },
  {
    dimension: 'Staff Access (RBAC)',
    trial: 'Owner only',
    starter: 'Owner only',
    growth: 'Owner + Crew RBAC*',
    enterprise: 'Owner + Crew + B2B*',
  },
  {
    dimension: 'Batch & Expiry Alerts',
    trial: 'No',
    starter: 'No',
    growth: 'Included',
    enterprise: 'Included',
  },
  {
    dimension: 'GSTR-1 & Tally Exports',
    trial: 'No',
    starter: 'Bill totals only',
    growth: 'Included',
    enterprise: 'Included',
  },
  {
    dimension: 'Extra Stores / Counters',
    trial: 'N/A',
    starter: 'Upgrade / Quote',
    growth: 'Quote (>3 counters)',
    enterprise: 'Quote (>5 stores)',
  },
  {
    dimension: 'Setup & Import Fee',
    trial: '₹0 self-serve',
    starter: '₹0 + free import',
    growth: '₹0 + free import',
    enterprise: 'Quoted by scope',
  },
];

const ZERO_RISK_SWITCH_ITEMS = [
  {
    title: 'Free Excel/Tally Item Import',
    detail: 'Bring existing SKUs, HSN codes, and GST rates cleanly without manual counter re-entry.',
  },
  {
    title: 'Offline Counter Continuity',
    detail: 'Keep billing, scanning barcodes, and printing receipts even when internet drops.',
  },
  {
    title: 'Transparent Billing (No Hidden AMC or Hardware Lock-In)',
    detail: 'Clear INR rates using your existing 2"/3" thermal printers, scanners, and browser.',
  },
];

const BUSINESS_SIZE_GUIDE = [
  {
    size: 'Individual Retailers',
    example: 'Solo kirana, boutique or repair counter',
    recommended: '14-Day Trial to Retail Starter',
    mechanism: 'Fixed single-store, single-counter rate (₹749/mo annual or ₹999/mo monthly).',
  },
  {
    size: 'Small Businesses',
    example: 'Single shop with 1 owner + 1 to 2 staff helpers',
    recommended: 'Retail Starter or Growth Pro',
    mechanism: 'Starter for owner-only counters; upgrade to Growth Pro when Crew RBAC & GSTR-1 exports are needed.',
  },
  {
    size: 'Multi-Counter Stores',
    example: 'Supermarkets & marts with 2 to 3 checkout lanes',
    recommended: 'Supermarket & Growth Pro',
    mechanism: 'Supports up to 3 concurrent registers (₹1,875/mo annual or ₹2,499/mo monthly); >3 counters quoted.',
  },
  {
    size: 'Multi-Location Businesses',
    example: '2 to 5 retail outlets or B2B wholesale depots',
    recommended: 'Wholesaler & Multi-Store',
    mechanism: 'Sample config sets 5-store baseline (₹3,749/mo annual or ₹4,999/mo monthly) with branch switching.',
  },
  {
    size: 'Larger Retail Operations',
    example: '6+ branches, custom data migration or ERP needs',
    recommended: 'Custom Quote Required',
    mechanism: 'Additional branch fees, seat limits & consolidated P&L scope require direct commercial confirmation.',
  },
];

export const FinalCTA: React.FC<FinalCTAProps> = ({
  onOpenGetStarted,
  onOpenContact,
  onOpenLegalPage,
  onLaunchDemo,
}) => {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('annual');
  const [isTermsOpen, setIsTermsOpen] = useState(false);

  const plans = useMemo(
    () =>
      VERIFIED_PRICING_TIERS.map((tier) => ({
        ...tier,
        meta: PLAN_UI_META[tier.id] || PLAN_UI_META.starter,
      })),
    []
  );

  const handleOpenQuoteEnquiry = (contextLabel?: string) => {
    const prefill = contextLabel
      ? `Pricing & Quote Request (${contextLabel})\n- Business type: \n- Number of store locations: \n- Number of POS counters/registers needed: \n- Questions on GST or annual billing: `
      : 'Pricing Clarification & Quote Enquiry\n- Number of store locations: \n- Number of POS counters/registers: \n- Preferred billing cycle (Monthly / Annual): ';
    onOpenContact?.(prefill);
  };

  return (
    <section
      id="pricing"
      className="py-16 sm:py-20 md:py-28 bg-white dark:bg-[#070B14] border-b border-slate-200 dark:border-slate-800/80 transition-colors duration-200 scroll-mt-20"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12 sm:space-y-14">
        {/* ================= SECTION HEADER ================= */}
        <div className="max-w-3xl mx-auto text-center space-y-3.5">
          <div className="text-xs font-semibold tracking-wide text-blue-600 dark:text-sky-400">
            Transparent INR Licensing
          </div>
          <h2
            style={{ textWrap: 'balance' }}
            className="text-2xl sm:text-4xl lg:text-[2.65rem] font-bold tracking-tight text-slate-950 dark:text-white leading-tight"
          >
            Clear subscription pricing, scope, and limits upfront.
          </h2>

          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Compare monthly and annual rates, store and counter allowances, and unconfirmed commercial items before requesting onboarding. No upfront payment card is collected on sign-up.
          </p>

          {/* Segmented Billing Cycle Selector */}
          <div className="pt-3 flex justify-center select-none">
            <div className="inline-flex flex-wrap items-center justify-center gap-2 p-1.5 rounded-xl bg-slate-100/80 dark:bg-[#0E1726] border border-slate-200 dark:border-slate-800">
              <button
                id="btn-pricing-cycle-monthly"
                type="button"
                onClick={() => setBillingCycle('monthly')}
                className={`min-h-[40px] text-xs sm:text-sm font-semibold cursor-pointer rounded-lg px-3.5 py-1.5 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                  billingCycle === 'monthly'
                    ? 'bg-white text-slate-950 border border-slate-200 shadow-xs dark:bg-slate-800 dark:text-white dark:border-slate-700'
                    : 'border border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Monthly Billing
              </button>

              <button
                id="toggle-pricing-billing-cycle"
                type="button"
                role="switch"
                aria-checked={billingCycle === 'annual'}
                aria-label="Toggle annual or monthly billing"
                onClick={() => setBillingCycle((prev) => (prev === 'monthly' ? 'annual' : 'monthly'))}
                className="relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 bg-blue-600"
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                    billingCycle === 'annual' ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>

              <button
                id="btn-pricing-cycle-annual"
                type="button"
                onClick={() => setBillingCycle('annual')}
                className={`min-h-[40px] text-xs sm:text-sm font-semibold cursor-pointer rounded-lg px-3.5 py-1.5 flex items-center gap-2 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                  billingCycle === 'annual'
                    ? 'bg-white text-slate-950 border border-slate-200 shadow-xs dark:bg-slate-800 dark:text-white dark:border-slate-700'
                    : 'border border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <span>Annual Billing</span>
                <span className="font-mono text-[11px] font-bold tabular-nums text-blue-600 dark:text-sky-400">
                  25% lower rate
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* ================= PRICING CARDS GRID ================= */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5 items-stretch">
          {plans.map((plan) => {
            const isAnnual = billingCycle === 'annual';
            const displayMonthlyRate = isAnnual ? plan.annualMonthlyInr : plan.monthlyInr;
            const isZero = plan.monthlyInr === 0;

            return (
              <div
                key={plan.id}
                data-plan-card={plan.id}
                className={`rounded-2xl p-6 flex flex-col justify-between transition-colors duration-200 ${
                  plan.meta.popular
                    ? 'bg-white dark:bg-[#0E1726] border-2 border-blue-600 dark:border-sky-500 shadow-sm'
                    : 'bg-white dark:bg-[#0E1726] border border-slate-200 dark:border-slate-800'
                }`}
              >
                <div className="space-y-5">
                  {/* Kicker + Title */}
                  <div className="space-y-1.5">
                    <div
                      className={`font-mono text-xs font-semibold tabular-nums ${
                        plan.meta.popular
                          ? 'text-blue-700 dark:text-sky-400'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {plan.meta.kicker}
                    </div>
                    <h3 className="text-lg font-bold text-slate-950 dark:text-white leading-snug tracking-tight">
                      {plan.name}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed min-h-[2.75rem]">
                      {plan.tagline}
                    </p>
                  </div>

                  {/* Price & Exact Commitment (Fixed min-height prevents vertical jumping on Monthly/Annual toggle) */}
                  <div className="pb-4 border-b border-slate-200 dark:border-slate-800 space-y-1.5">
                    <div className="flex items-baseline gap-1.5">
                      <span
                        data-testid={`plan-price-${plan.id}`}
                        className="font-mono text-3xl font-bold text-slate-950 dark:text-white tabular-nums tracking-tight"
                      >
                        ₹{displayMonthlyRate.toLocaleString('en-IN')}
                      </span>
                      <span className="text-xs text-slate-600 dark:text-slate-300 font-medium">
                        {isZero ? 'for 14 days' : '/month'}
                      </span>
                    </div>

                    <div className="min-h-[4.25rem] flex flex-col justify-between gap-1">
                      {isZero ? (
                        <p className="text-xs text-slate-600 dark:text-slate-300 leading-snug">
                          Full trial access · No payment card collected
                        </p>
                      ) : isAnnual ? (
                        <p className="text-xs font-semibold text-blue-700 dark:text-sky-400 tabular-nums leading-snug">
                          ₹{plan.annualTotalInr.toLocaleString('en-IN')} billed upfront per year (vs ₹{plan.monthlyInr.toLocaleString('en-IN')}/mo)
                        </p>
                      ) : (
                        <p className="text-xs text-slate-600 dark:text-slate-300 tabular-nums leading-snug">
                          Month-to-month (or ₹{plan.annualMonthlyInr.toLocaleString('en-IN')}/mo billed yearly)
                        </p>
                      )}

                      <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug">
                        {isZero
                          ? 'Upgrade only if your counter team stays.'
                          : 'GST (18%) pending final tax registration confirmation'}
                      </p>
                    </div>
                  </div>

                  {/* Capacity Limits Ledger */}
                  <dl className="divide-y divide-slate-200 dark:divide-slate-800 text-xs tabular-nums border-y border-slate-200 dark:border-slate-800">
                    <div className="py-2 flex items-center justify-between gap-2">
                      <dt className="text-slate-600 dark:text-slate-300">Stores</dt>
                      <dd className="font-mono font-semibold text-slate-900 dark:text-slate-100 text-right">
                        {plan.meta.storesIncluded}
                      </dd>
                    </div>
                    <div className="py-2 flex items-center justify-between gap-2">
                      <dt className="text-slate-600 dark:text-slate-300">Counters</dt>
                      <dd className="font-mono font-semibold text-slate-900 dark:text-slate-100 text-right">
                        {plan.meta.countersIncluded}
                      </dd>
                    </div>
                    <div className="py-2 flex items-center justify-between gap-2">
                      <dt className="text-slate-600 dark:text-slate-300">Users / Roles</dt>
                      <dd className="font-mono font-semibold text-slate-900 dark:text-slate-100 text-right">
                        {plan.meta.usersIncluded}
                      </dd>
                    </div>
                  </dl>

                  {/* Included Capabilities */}
                  <div className="space-y-2">
                    <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                      Included Scope
                    </div>
                    <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-200">
                      {plan.features.map((feat, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <Check aria-hidden="true" strokeWidth={1.75} className="w-3.5 h-3.5 text-blue-600 dark:text-sky-400 shrink-0 mt-0.5" />
                          <span className="leading-snug">{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Explicit Plan Limitations */}
                  <div className="pt-2.5 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300 flex items-start gap-1.5 leading-snug">
                    <Minus aria-hidden="true" strokeWidth={1.75} className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-slate-800 dark:text-slate-100 font-semibold">Limit: </strong>
                      {plan.meta.limitation}
                    </span>
                  </div>
                </div>

                {/* Card CTA Area */}
                <div className="pt-6 space-y-2">
                  {plan.meta.ctaType === 'quote' ? (
                    <>
                      <button
                        id={`btn-plan-${plan.id}`}
                        type="button"
                        onClick={() =>
                          handleOpenQuoteEnquiry(`${plan.name} (${billingCycle === 'annual' ? 'Annual' : 'Monthly'})`)
                        }
                        className="w-full min-h-[44px] py-2.5 px-4 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 transition-colors flex items-center justify-center gap-1.5 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                      >
                        <span>{plan.meta.ctaLabel}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenGetStarted?.(plan.id, billingCycle)}
                        className="w-full min-h-[40px] py-2 rounded-lg text-xs font-semibold text-blue-700 dark:text-sky-400 hover:underline cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                      >
                        Or request standard onboarding
                      </button>
                    </>
                  ) : (
                    <button
                      id={`btn-plan-${plan.id}`}
                      type="button"
                      onClick={() => onOpenGetStarted?.(plan.id, billingCycle)}
                      className={`w-full min-h-[44px] py-2.5 px-4 rounded-xl text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                        plan.meta.popular
                          ? 'bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white'
                          : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      <span>{plan.meta.ctaLabel}</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* ================= ZERO-RISK SWITCH STRIP ================= */}
        <div
          data-testid="zero-risk-switch-block"
          className="rounded-2xl bg-slate-50/90 dark:bg-[#0E1726] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-4"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <ShieldCheck aria-hidden="true" strokeWidth={1.75} className="w-4 h-4 text-blue-600 dark:text-sky-400 shrink-0" />
              <h3 className="text-sm sm:text-base font-bold text-slate-950 dark:text-white tracking-tight">
                Zero-Risk Switch
              </h3>
            </div>
            <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
              Move from billing diaries or legacy desktop software without counter downtime
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:divide-x divide-slate-200 dark:divide-slate-800">
            {ZERO_RISK_SWITCH_ITEMS.map((item, idx) => (
              <div
                key={item.title}
                className={idx > 0 ? 'pt-3 md:pt-0 md:pl-5 space-y-1' : 'space-y-1'}
              >
                <div className="flex items-start gap-2">
                  <CheckCircle2 aria-hidden="true" strokeWidth={1.75} className="w-4 h-4 text-blue-600 dark:text-sky-400 shrink-0 mt-0.5" />
                  <div className="text-xs sm:text-sm font-bold text-slate-950 dark:text-white leading-snug">
                    {item.title}
                  </div>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed pl-6">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* ================= READABLE PLAN COMPARISON TABLE ================= */}
        <div className="rounded-2xl bg-white dark:bg-[#0E1726] border border-slate-200 dark:border-slate-800 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-slate-50/70 dark:bg-slate-950/60">
            <div>
              <h3 className="text-base font-bold text-slate-950 dark:text-white tracking-tight">
                Side-by-Side Plan &amp; Capacity Comparison
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                Compare store counts, register allowances, GST reports, and commercial confirmation points across tiers.
              </p>
            </div>
            <span className="font-mono text-xs text-slate-600 dark:text-slate-300 font-medium tabular-nums shrink-0">
              All rates in INR (₹) · * = Exact cap unconfirmed in software
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs tabular-nums min-w-[760px]">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 text-slate-800 dark:text-slate-200 font-semibold">
                  <th className="py-3 px-5 whitespace-nowrap">Dimension</th>
                  <th className="py-3 px-4 whitespace-nowrap">14-Day Free Trial</th>
                  <th className="py-3 px-4 whitespace-nowrap">Retail Starter</th>
                  <th className="py-3 px-4 whitespace-nowrap text-blue-700 dark:text-sky-400 bg-blue-50/50 dark:bg-sky-500/[0.06]">
                    Growth Pro
                  </th>
                  <th className="py-3 px-4 whitespace-nowrap">Wholesaler &amp; Multi-Store</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-slate-700 dark:text-slate-200">
                {COMPARISON_ROWS.map((row) => (
                  <tr
                    key={row.dimension}
                    className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition-colors"
                  >
                    <td className="py-3 px-5 font-semibold text-slate-950 dark:text-white whitespace-nowrap">
                      {row.dimension}
                    </td>
                    <td className="py-3 px-4 font-mono text-xs whitespace-nowrap">{row.trial}</td>
                    <td className="py-3 px-4 font-mono text-xs whitespace-nowrap">{row.starter}</td>
                    <td className="py-3 px-4 font-mono text-xs font-semibold text-slate-950 dark:text-white bg-blue-50/40 dark:bg-sky-500/[0.04] whitespace-nowrap">
                      {row.growth}
                    </td>
                    <td className="py-3 px-4 font-mono text-xs whitespace-nowrap">{row.enterprise}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* ================= BUSINESS SIZE SUITABILITY GUIDE ================= */}
        <div className="rounded-2xl bg-white dark:bg-[#0E1726] border border-slate-200 dark:border-slate-800 p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-4">
            <div>
              <h3 className="text-base font-bold text-slate-950 dark:text-white tracking-tight">
                How Pricing Applies by Business Size
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                Instead of hidden per-transaction markups, plans scale by store branches and concurrent POS registers.
              </p>
            </div>
            <button
              id="btn-pricing-clarify-size"
              type="button"
              onClick={() => handleOpenQuoteEnquiry('Business Size & Branch Assessment')}
              className="text-xs font-semibold text-blue-700 dark:text-sky-400 hover:underline inline-flex items-center gap-1 cursor-pointer shrink-0"
            >
              <HelpCircle aria-hidden="true" strokeWidth={1.75} className="w-3.5 h-3.5" />
              <span>Unsure which plan fits? Request assessment</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 dark:divide-slate-800">
            {BUSINESS_SIZE_GUIDE.map((item, idx) => (
              <div key={item.size} className={idx > 0 ? 'pt-3 sm:pt-0 sm:pl-4 space-y-1.5' : 'space-y-1.5'}>
                <div className="text-xs font-bold text-slate-950 dark:text-white">
                  {item.size}
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-300">
                  {item.example}
                </div>
                <div className="text-xs font-semibold text-blue-700 dark:text-sky-400 pt-1">
                  {item.recommended}
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {item.mechanism}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* ================= COMMERCIAL TERMS, ADDITIONAL CHARGES & CONFIRMATIONS (CLOSED-BY-DEFAULT ACCORDION) ================= */}
        <div
          id="pricing-commercial-disclosures"
          className="rounded-2xl bg-white dark:bg-[#0E1726] border border-slate-200 dark:border-slate-800 p-5 sm:p-6"
        >
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-slate-950 dark:text-white">
                <Info aria-hidden="true" strokeWidth={1.75} className="w-4 h-4 text-blue-600 dark:text-sky-400 shrink-0" />
                <span>Full Commercial Terms, Add-On Charges &amp; Refund Policy</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                Verified against elic’s application configuration, billing routes, and published legal policies.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                id="btn-toggle-commercial-terms"
                type="button"
                aria-expanded={isTermsOpen}
                aria-controls="pricing-commercial-disclosures-body"
                onClick={() => setIsTermsOpen((prev) => !prev)}
                className="min-h-[42px] px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-900 dark:text-white text-xs font-semibold border border-slate-200 dark:border-slate-700 transition-colors inline-flex items-center gap-1.5 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              >
                <span>{isTermsOpen ? 'Hide Commercial Terms' : 'View Commercial Terms & Refund Policy'}</span>
                <ChevronDown
                  aria-hidden="true"
                  strokeWidth={1.75}
                  className={`w-4 h-4 transition-transform duration-150 ${isTermsOpen ? 'rotate-180' : ''}`}
                />
              </button>
              <button
                id="btn-pricing-request-quote"
                type="button"
                onClick={() => handleOpenQuoteEnquiry('Commercial Terms & Custom Quote')}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition-colors inline-flex items-center gap-1.5 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              >
                <span>Clarify Pricing or Request Quote</span>
              </button>
              {onOpenLegalPage && (
                <button
                  id="btn-pricing-refund-policy"
                  type="button"
                  onClick={() => onOpenLegalPage('cancellation-refund-policy')}
                  className="min-h-[42px] px-2 text-xs font-semibold text-blue-700 dark:text-sky-400 hover:underline cursor-pointer rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                >
                  Cancellation &amp; Refund Policy
                </button>
              )}
            </div>
          </div>

          {isTermsOpen && (
            <div
              id="pricing-commercial-disclosures-body"
              className="mt-5 pt-5 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 md:grid-cols-2 gap-6 text-xs leading-relaxed text-slate-700 dark:text-slate-300"
            >
              <div className="space-y-1.5">
                <h4 className="font-bold text-slate-950 dark:text-white">
                  1. Additional Stores, Counters &amp; Staff Users
                </h4>
                <p>
                  Starter and Growth Pro include <strong className="text-slate-950 dark:text-white">1 store</strong> (up to 3 registers on Growth Pro). Sample multi-store configuration uses a <strong className="text-slate-950 dark:text-white">5-store baseline</strong> on Enterprise. Per-unit pricing for extra store locations, additional POS registers, or maximum user seats beyond plan scope is <strong className="text-amber-700 dark:text-amber-400 font-semibold">not yet published; requires business confirmation via quote</strong>.
                </p>
              </div>

              <div className="space-y-1.5">
                <h4 className="font-bold text-slate-950 dark:text-white">
                  2. Taxes (GST) &amp; Setup / Onboarding Charges
                </h4>
                <p>
                  Standard remote trial onboarding carries <strong className="text-slate-950 dark:text-white">₹0 setup fee</strong>; custom historical catalog migration or on-site hardware configuration charges, if applicable, are confirmed in your quote. <strong className="text-amber-700 dark:text-amber-400 font-semibold">GST tax status requires confirmation:</strong> elic’s GSTIN registration details remain pending legal/CA review, so whether published INR prices are inclusive or exclusive of 18% GST is confirmed prior to paid invoicing.
                </p>
              </div>

              <div className="space-y-1.5">
                <h4 className="font-bold text-slate-950 dark:text-white">
                  3. Subscription Checkout &amp; Shop Payment Processing
                </h4>
                <p>
                  Shopper checkouts use direct NPCI UPI QR codes encoded with your own VPA at <strong className="text-slate-950 dark:text-white">₹0 elic surcharge</strong> (external card/EDC fees depend on your bank). On the platform website, “Get Started” initiates an <strong className="text-slate-950 dark:text-white">assisted trial request with no card capture</strong>. Automated online multi-tier checkout is not active yet (the backend Razorpay route currently carries a legacy <strong className="text-slate-950 dark:text-white tabular-nums">₹1,499/mo</strong> server default pending live operator credentials).
                </p>
              </div>

              <div className="space-y-1.5">
                <h4 className="font-bold text-slate-950 dark:text-white">
                  4. Customer Support, Cancellation &amp; Refund Conditions
                </h4>
                <p>
                  Verified support runs via <strong className="text-slate-950 dark:text-white">support@ellic.com</strong>, in-app assistant, and Grievance Desk (24-hour acknowledgment / 15-day resolution target; phone SLA &amp; dedicated account manager scope require confirmation). Merchants may <strong className="text-slate-950 dark:text-white">cancel anytime</strong>, retain workspace access through the active cycle plus a <strong className="text-slate-950 dark:text-white">7-day grace period</strong> and <strong className="text-slate-950 dark:text-white">30-day CSV/PDF export window</strong>. Duplicate charges are 100% refunded in 5 to 7 business days; active partial cycles are generally non-refundable.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* ================= HARDWARE COMPATIBILITY CALLOUT ================= */}
        <div className="p-4 sm:p-5 rounded-2xl bg-slate-50/80 dark:bg-[#0E1726] border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-blue-50 dark:bg-blue-950/80 border border-blue-200 dark:border-sky-500/25 text-blue-700 dark:text-sky-300 flex items-center justify-center shrink-0">
              <Receipt aria-hidden="true" strokeWidth={1.75} className="w-4 h-4" />
            </div>
            <div>
              <span className="font-bold text-slate-950 dark:text-white block">
                Works with your existing thermal printers &amp; optical scanners
              </span>
              <span className="text-slate-600 dark:text-slate-300 block mt-0.5">
                No proprietary hardware purchase required. Runs in standard browsers with USB/Bluetooth 58mm/80mm thermal printers and barcode scanners.
              </span>
            </div>
          </div>
          <span className="text-blue-700 dark:text-sky-400 font-semibold whitespace-nowrap flex items-center gap-1.5 shrink-0">
            <CheckCircle2 aria-hidden="true" strokeWidth={1.75} className="w-4 h-4" /> Browser &amp; ESC/POS Ready
          </span>
        </div>

        {/* ================= FINAL HIGH-CONTRAST CONVERSION BANNER ================= */}
        <div className="relative rounded-2xl bg-white dark:bg-slate-950 text-slate-950 dark:text-white p-8 sm:p-12 lg:p-16 overflow-hidden border border-slate-200 dark:border-slate-800 transition-colors duration-200">
          <div className="relative max-w-3xl mx-auto text-center space-y-4 sm:space-y-6">
            <div className="text-xs font-semibold tracking-wide text-blue-700 dark:text-sky-400 select-none">
              elic Platform · Cloud &amp; Offline Ready
            </div>

            <h2
              style={{ textWrap: 'balance' }}
              className="text-2xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-slate-950 dark:text-white leading-tight"
            >
              A simpler way to run your business.
            </h2>

            <p className="text-sm sm:text-base md:text-lg text-slate-600 dark:text-slate-300 font-normal leading-relaxed max-w-2xl mx-auto">
              Test elic interactively with isolated sample store data first, or start a 14-day trial onboarding request tailored to your retail floor.
            </p>

            <div className="pt-2 sm:pt-4 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
              <button
                id="btn-final-cta-getstarted"
                type="button"
                onClick={() => onOpenGetStarted?.('trial', billingCycle)}
                className="w-full sm:w-auto min-h-[48px] px-7 sm:px-8 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white text-sm sm:text-base font-semibold flex items-center justify-center gap-2 cursor-pointer transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
              >
                <span>Start Free 14-Day Trial</span>
              </button>

              {onLaunchDemo && (
                <button
                  type="button"
                  onClick={onLaunchDemo}
                  className="w-full sm:w-auto min-h-[48px] px-6 py-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 text-sm font-semibold border border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 flex items-center justify-center gap-2 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
                >
                  <span>Launch Live Demo</span>
                </button>
              )}
            </div>

            <div className="pt-4 sm:pt-6 flex flex-wrap items-center justify-center gap-x-6 sm:gap-x-8 gap-y-2.5 text-[11px] sm:text-xs font-medium text-slate-600 dark:text-slate-400">
              <span className="flex items-center gap-1.5 sm:gap-2">
                <CheckCircle2 aria-hidden="true" strokeWidth={1.75} className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-blue-600 dark:text-sky-400 shrink-0" /> No credit card required
              </span>
              <span className="flex items-center gap-1.5 sm:gap-2">
                <CheckCircle2 aria-hidden="true" strokeWidth={1.75} className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-blue-600 dark:text-sky-400 shrink-0" /> 14-day evaluation access
              </span>
              <span className="flex items-center gap-1.5 sm:gap-2">
                <ShieldCheck aria-hidden="true" strokeWidth={1.75} className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-blue-600 dark:text-sky-400 shrink-0" /> 30-day data export post-cancellation
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
