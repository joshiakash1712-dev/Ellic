"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Check, Minus, Star } from "lucide-react";
import confetti from "canvas-confetti";
import NumberFlow from "@number-flow/react";
import { cn } from "@/lib/utils";

/* -------------------------------------------------------------------------- */
/*  Local SSR-safe media query hook                                           */
/* -------------------------------------------------------------------------- */

function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return;
    }
    const mql = window.matchMedia(query);
    const onChange = (event: MediaQueryListEvent) => setMatches(event.matches);

    setMatches(mql.matches);
    if (typeof mql.addEventListener === "function") {
      mql.addEventListener("change", onChange);
      return () => mql.removeEventListener("change", onChange);
    }
    mql.addListener(onChange);
    return () => mql.removeListener(onChange);
  }, [query]);

  return matches;
}

/* -------------------------------------------------------------------------- */
/*  Types                                                                     */
/* -------------------------------------------------------------------------- */

export interface PricingCapacityRow {
  label: string;
  value: string;
}

export interface PricingPlan {
  id?: string;
  kicker?: string;
  name: string;
  price: number | string;
  yearlyPrice: number | string;
  period: string;
  yearlyPeriod?: string;
  features: string[];
  description: string;
  buttonText: string;
  buttonId?: string;
  disabled?: boolean;
  href?: string;
  onAction?: () => void;
  secondaryButtonText?: string;
  onSecondaryAction?: () => void;
  isPopular: boolean;
  popularLabel?: string;
  priceTestId?: string;
  zeroLabel?: string;
  monthlyNote?: string;
  yearlyNote?: string;
  taxNote?: string;
  capacity?: PricingCapacityRow[];
  limitation?: string;
  featuresHeading?: string;
}

export interface PricingProps {
  plans: PricingPlan[];
  eyebrow?: string;
  title?: string;
  description?: string;
  currency?: string;
  locale?: string;
  billingCycle?: "monthly" | "annual";
  defaultBillingCycle?: "monthly" | "annual";
  onBillingCycleChange?: (cycle: "monthly" | "annual") => void;
  monthlyLabel?: string;
  annualLabel?: string;
  annualSavingsLabel?: string;
  enableConfetti?: boolean;
  idPrefix?: string;
  className?: string;
}

/* -------------------------------------------------------------------------- */
/*  Helper                                                                    */
/* -------------------------------------------------------------------------- */

function formatCurrencyValue(value: number, currency: string, locale: string): string {
  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  } catch {
    return `${currency === "INR" ? "₹" : "$"}${value.toLocaleString(locale)}`;
  }
}

/* -------------------------------------------------------------------------- */
/*  Component                                                                 */
/* -------------------------------------------------------------------------- */

export function Pricing({
  plans,
  eyebrow,
  title = "Simple, Transparent Pricing",
  description = "Choose the plan that works for you.",
  currency = "INR",
  locale = "en-IN",
  billingCycle,
  defaultBillingCycle = "annual",
  onBillingCycleChange,
  monthlyLabel = "Monthly Billing",
  annualLabel = "Annual Billing",
  annualSavingsLabel = "25% lower rate",
  enableConfetti = true,
  idPrefix = "",
  className,
}: PricingProps) {
  const withPrefix = (id: string) => (idPrefix ? `${idPrefix}-${id}` : id);
  const [internalCycle, setInternalCycle] = useState<"monthly" | "annual">(defaultBillingCycle);
  const currentCycle = billingCycle ?? internalCycle;
  const isAnnual = currentCycle === "annual";
  const isDesktop = useMediaQuery("(min-width: 1280px)");
  const prefersReducedMotion = useReducedMotion();
  const switchRef = useRef<HTMLButtonElement>(null);

  const fireMonochromeConfetti = () => {
    if (!enableConfetti || prefersReducedMotion || typeof window === "undefined") {
      return;
    }
    const rect = switchRef.current?.getBoundingClientRect();
    if (!rect || window.innerWidth === 0 || window.innerHeight === 0) {
      return;
    }
    try {
      confetti({
        particleCount: 44,
        spread: 58,
        origin: {
          x: (rect.left + rect.width / 2) / window.innerWidth,
          y: (rect.top + rect.height / 2) / window.innerHeight,
        },
        colors: ["#fafafa", "#e4e4e7", "#a1a1aa", "#52525b"],
        ticks: 180,
        gravity: 1.2,
        decay: 0.94,
        startVelocity: 28,
        shapes: ["circle"],
        disableForReducedMotion: true,
      });
    } catch {
      // Ignore canvas/confetti failures in headless environments
    }
  };

  const handleSetCycle = (next: "monthly" | "annual") => {
    const switchingToAnnual = next === "annual" && currentCycle !== "annual";
    if (billingCycle === undefined) {
      setInternalCycle(next);
    }
    onBillingCycleChange?.(next);
    if (switchingToAnnual) {
      fireMonochromeConfetti();
    }
  };

  const isThreeCol = plans.length === 3;
  const gridColsClass = isThreeCol
    ? "grid-cols-1 md:grid-cols-3 gap-5 lg:gap-6"
    : "grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5";

  return (
    <div className={cn("space-y-10 sm:space-y-12", className)}>
      {/* Header & Billing Switch */}
      <div className="max-w-3xl mx-auto text-center space-y-3.5">
        {eyebrow && (
          <div className="text-xs font-semibold tracking-wide text-zinc-400">
            {eyebrow}
          </div>
        )}
        <h2
          style={{ textWrap: "balance" }}
          className="text-2xl sm:text-4xl lg:text-[2.65rem] font-bold tracking-tight text-[#FAFAFA] leading-tight"
        >
          {title}
        </h2>
        <p className="text-sm sm:text-base text-zinc-400 max-w-2xl mx-auto leading-relaxed whitespace-pre-line">
          {description}
        </p>

        {/* Segmented Billing Cycle Selector with Animated Switch */}
        <div className="pt-3 flex justify-center select-none">
          <div className="inline-flex flex-wrap items-center justify-center gap-2 p-1.5 rounded-xl bg-[#0c0d0e] border border-white/[0.08] shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]">
            <button
              id={withPrefix("btn-pricing-cycle-monthly")}
              type="button"
              onClick={() => handleSetCycle("monthly")}
              className={cn(
                "min-h-[40px] text-xs sm:text-sm font-semibold cursor-pointer rounded-lg px-3.5 py-1.5 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white/40",
                !isAnnual
                  ? "bg-[#e7e7e7] text-[#111113] border border-white shadow-xs"
                  : "border border-transparent text-zinc-400 hover:text-[#FAFAFA]"
              )}
            >
              {monthlyLabel}
            </button>

            <button
              ref={switchRef}
              id={withPrefix("toggle-pricing-billing-cycle")}
              type="button"
              role="switch"
              aria-checked={isAnnual}
              aria-label="Toggle annual or monthly billing"
              onClick={() => handleSetCycle(isAnnual ? "monthly" : "annual")}
              className={cn(
                "relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition-colors duration-200 ease-in-out focus:outline-none focus-visible:ring-2 focus-visible:ring-white/40 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0c0d0e]",
                isAnnual
                  ? "border-white/30 bg-white/[0.2]"
                  : "border-white/[0.15] bg-white/[0.08]"
              )}
            >
              <motion.span
                initial={false}
                animate={{ x: isAnnual ? 22 : 2 }}
                transition={
                  prefersReducedMotion
                    ? { duration: 0 }
                    : { type: "spring", stiffness: 520, damping: 32 }
                }
                className="pointer-events-none inline-block h-[18px] w-[18px] rounded-full bg-[#FAFAFA] shadow-sm"
              />
            </button>

            <button
              id={withPrefix("btn-pricing-cycle-annual")}
              type="button"
              onClick={() => handleSetCycle("annual")}
              className={cn(
                "min-h-[40px] text-xs sm:text-sm font-semibold cursor-pointer rounded-lg px-3.5 py-1.5 flex items-center gap-2 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white/40",
                isAnnual
                  ? "bg-[#e7e7e7] text-[#111113] border border-white shadow-xs"
                  : "border border-transparent text-zinc-400 hover:text-[#FAFAFA]"
              )}
            >
              <span>{annualLabel}</span>
              {annualSavingsLabel && (
                <span
                  className={cn(
                    "font-mono text-[11px] font-bold tabular-nums",
                    isAnnual ? "text-zinc-700" : "text-zinc-300"
                  )}
                >
                  {annualSavingsLabel}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Pricing Cards Grid (Codehagen spring lift & elevated popular tier, refined for obsidian dark) */}
      <div
        className={cn("grid items-stretch", gridColsClass)}
        style={isDesktop && !prefersReducedMotion ? { perspective: 1200 } : undefined}
      >
        {plans.map((plan, index) => {
          const numericPrice = Number(isAnnual ? plan.yearlyPrice : plan.price);
          const isZero = numericPrice === 0;
          const isEdgeLeft = index === 0;
          const isEdgeRight = index === plans.length - 1;
          const formattedStaticPrice = formatCurrencyValue(numericPrice, currency, locale);

          const desktopAnimate =
            isDesktop && !prefersReducedMotion
              ? {
                  y: plan.isPopular ? -14 : 0,
                  scale: plan.isPopular ? 1.02 : isThreeCol && (isEdgeLeft || isEdgeRight) ? 0.965 : 1,
                  rotateY: isThreeCol ? (isEdgeLeft ? 4 : isEdgeRight ? -4 : 0) : 0,
                  opacity: 1,
                }
              : { y: 0, scale: 1, rotateY: 0, opacity: 1 };

          return (
            <motion.div
              key={plan.id ?? plan.name}
              data-plan-card={plan.id}
              initial={
                prefersReducedMotion
                  ? false
                  : { y: 28, opacity: 0.92 }
              }
              whileInView={desktopAnimate}
              viewport={{ once: true, amount: 0.15 }}
              whileHover={
                !prefersReducedMotion && isDesktop
                  ? {
                      y: plan.isPopular ? -20 : -6,
                      transition: { type: "spring", stiffness: 320, damping: 26 },
                    }
                  : undefined
              }
              transition={{
                type: "spring",
                stiffness: 130,
                damping: 26,
                mass: 0.9,
                delay: prefersReducedMotion ? 0 : Math.min(index * 0.06, 0.24),
              }}
              className={cn(
                "relative rounded-2xl p-6 flex flex-col justify-between transition-colors duration-200 will-change-transform",
                plan.isPopular
                  ? "z-10 bg-[#111113] border border-white/35 shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_20px_50px_-20px_rgba(255,255,255,0.12)]"
                  : "z-0 bg-[#0c0d0e] border border-white/[0.08] hover:border-white/[0.18] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]",
                isThreeCol && isEdgeLeft && "origin-right",
                isThreeCol && isEdgeRight && "origin-left"
              )}
            >
              {/* Popular Corner Badge */}
              {plan.isPopular && (
                <div className="absolute -top-px -right-px bg-[#e7e7e7] text-[#111113] py-1 px-2.5 rounded-bl-xl rounded-tr-[15px] flex items-center gap-1 shadow-xs">
                  <Star aria-hidden="true" className="h-3 w-3 fill-current shrink-0" />
                  <span className="text-[11px] font-bold tracking-tight leading-none">
                    {plan.popularLabel ?? "Popular"}
                  </span>
                </div>
              )}

              <div className="space-y-5">
                {/* Kicker + Title */}
                <div className={cn("space-y-1.5", plan.isPopular && "pr-16")}>
                  {plan.kicker && (
                    <div
                      className={cn(
                        "font-mono text-xs font-semibold tabular-nums",
                        plan.isPopular ? "text-[#FAFAFA]" : "text-zinc-500"
                      )}
                    >
                      {plan.kicker}
                    </div>
                  )}
                  <h3 className="text-lg font-bold text-[#FAFAFA] leading-snug tracking-tight">
                    {plan.name}
                  </h3>
                  <p className="text-xs text-zinc-400 leading-relaxed min-h-[2.75rem]">
                    {plan.description}
                  </p>
                </div>

                {/* Animated Price Block */}
                <div className="pb-4 border-b border-white/[0.08] space-y-1.5">
                  <div className="flex items-baseline gap-1.5">
                    <span
                      data-testid={plan.priceTestId}
                      className="font-mono text-3xl sm:text-[2.1rem] font-bold text-[#FAFAFA] tabular-nums tracking-tight inline-flex items-baseline"
                    >
                      <span className="sr-only">{formattedStaticPrice}</span>
                      <NumberFlow
                        aria-hidden="true"
                        value={numericPrice}
                        locales={locale}
                        format={{
                          style: "currency",
                          currency,
                          minimumFractionDigits: 0,
                          maximumFractionDigits: 0,
                        }}
                        transformTiming={{
                          duration: prefersReducedMotion ? 0 : 480,
                          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
                        }}
                        willChange
                        className="tabular-nums"
                      />
                    </span>
                    <span className="text-xs text-zinc-400 font-medium">
                      {isZero
                        ? plan.zeroLabel ?? "for 14 days"
                        : isAnnual
                          ? plan.yearlyPeriod ?? plan.period
                          : plan.period}
                    </span>
                  </div>

                  <div className="min-h-[4.25rem] flex flex-col justify-between gap-1">
                    {isZero ? (
                      <p className="text-xs text-zinc-400 leading-snug">
                        {plan.monthlyNote ?? "Full trial access · No payment card collected"}
                      </p>
                    ) : isAnnual ? (
                      <p className="text-xs font-semibold text-zinc-200 tabular-nums leading-snug">
                        {plan.yearlyNote ?? "billed annually"}
                      </p>
                    ) : (
                      <p className="text-xs text-zinc-400 tabular-nums leading-snug">
                        {plan.monthlyNote ?? "billed monthly"}
                      </p>
                    )}

                    {plan.taxNote && (
                      <p className="text-[11px] text-zinc-500 leading-snug">
                        {plan.taxNote}
                      </p>
                    )}
                  </div>
                </div>

                {/* Optional Capacity Limits Ledger */}
                {plan.capacity && plan.capacity.length > 0 && (
                  <dl className="divide-y divide-white/[0.08] text-xs tabular-nums border-y border-white/[0.08]">
                    {plan.capacity.map((row) => (
                      <div key={row.label} className="py-2 flex items-center justify-between gap-2">
                        <dt className="text-zinc-500">{row.label}</dt>
                        <dd className="font-mono font-semibold text-[#FAFAFA] text-right">
                          {row.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                )}

                {/* Included Capabilities */}
                <div className="space-y-2">
                  {plan.featuresHeading && (
                    <div className="text-xs font-semibold text-zinc-400">
                      {plan.featuresHeading}
                    </div>
                  )}
                  <ul className="space-y-2 text-xs text-zinc-300">
                    {plan.features.map((feat, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <Check
                          aria-hidden="true"
                          strokeWidth={1.75}
                          className={cn(
                            "w-3.5 h-3.5 shrink-0 mt-0.5",
                            plan.isPopular ? "text-[#FAFAFA]" : "text-zinc-300"
                          )}
                        />
                        <span className="leading-snug">{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Optional Plan Limitation */}
                {plan.limitation && (
                  <div className="pt-2.5 border-t border-white/[0.08] text-xs text-zinc-400 flex items-start gap-1.5 leading-snug">
                    <Minus
                      aria-hidden="true"
                      strokeWidth={1.75}
                      className="w-3.5 h-3.5 text-zinc-500 shrink-0 mt-0.5"
                    />
                    <span>
                      <strong className="text-zinc-200 font-semibold">Limit: </strong>
                      {plan.limitation}
                    </span>
                  </div>
                )}
              </div>

              {/* Card CTA Area */}
              <div className="pt-6 space-y-2">
                {plan.onAction || !plan.href ? (
                  <button
                    id={plan.buttonId}
                    type="button"
                    disabled={plan.disabled}
                    onClick={plan.onAction}
                    className={cn(
                      "w-full min-h-[44px] py-2.5 px-4 rounded-xl text-xs font-semibold tracking-tight transition-all duration-200 ease-out flex items-center justify-center gap-1.5 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white/40 hover:ring-2 hover:ring-white/25 hover:ring-offset-1 hover:ring-offset-[#0c0d0e] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:ring-0",
                      plan.isPopular
                        ? "bg-[#e7e7e7] hover:bg-white active:bg-zinc-200 text-[#111113] shadow-xs"
                        : "bg-white/[0.05] hover:bg-[#e7e7e7] hover:text-[#111113] text-[#FAFAFA] border border-white/[0.1]"
                    )}
                  >
                    <span>{plan.buttonText}</span>
                  </button>
                ) : (
                  <a
                    id={plan.buttonId}
                    href={plan.href}
                    className={cn(
                      "w-full min-h-[44px] py-2.5 px-4 rounded-xl text-xs font-semibold tracking-tight transition-all duration-200 ease-out flex items-center justify-center gap-1.5 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white/40 hover:ring-2 hover:ring-white/25 hover:ring-offset-1 hover:ring-offset-[#0c0d0e]",
                      plan.isPopular
                        ? "bg-[#e7e7e7] hover:bg-white active:bg-zinc-200 text-[#111113] shadow-xs"
                        : "bg-white/[0.05] hover:bg-[#e7e7e7] hover:text-[#111113] text-[#FAFAFA] border border-white/[0.1]"
                    )}
                  >
                    <span>{plan.buttonText}</span>
                  </a>
                )}

                {plan.secondaryButtonText && plan.onSecondaryAction && (
                  <button
                    type="button"
                    onClick={plan.onSecondaryAction}
                    className="w-full min-h-[40px] py-2 rounded-lg text-xs font-semibold text-zinc-300 hover:text-white hover:underline cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
                  >
                    {plan.secondaryButtonText}
                  </button>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
