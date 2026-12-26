"use client";

import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import {
  AnimatePresence,
  animate,
  motion,
  useInView,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useTransform,
} from "motion/react";
import { cn } from "@/lib/utils";

/* -------------------------------------------------------------------------- */
/*  Types                                                                     */
/* -------------------------------------------------------------------------- */

export interface ReceiptItem {
  name: string;
  quantity?: number;
  /** Price of one */
  price: number;
}

export interface ReceiptPrinterProps {
  store?: string;
  address?: string;
  /** Printed as given */
  date?: string;
  orderNumber?: string;
  /** Label before order/invoice number, e.g. "Invoice" or "Order" */
  orderLabel?: string;
  /** Right of the order number */
  table?: string;
  /** Optional customer line */
  customerName?: string;
  /** Optional payment method line */
  paymentMethod?: string;
  /** Optional tax/invoice label, e.g. "GST" or "Tax" */
  taxLabel?: string;
  /** Last line, under the barcode */
  message?: string;
  items?: ReceiptItem[];
  /** 0.08 is 8% */
  taxRate?: number;
  /** Override computed subtotal when rendering finalized invoices */
  subtotalOverride?: number;
  /** Override computed tax when rendering finalized invoices */
  taxAmountOverride?: number;
  /** Optional flat discount deducted from total */
  discountAmount?: number;
  /** Override grand total directly (e.g. for exact rounded GST bills) */
  totalOverride?: number;
  /** Tip choices, 0.15 is 15% */
  tips?: number[];
  defaultTip?: number;
  /** Hide tip controls for finalized retail/GST invoices */
  showTipSelector?: boolean;
  currency?: string;
  /** Locale for currency formatting */
  locale?: string;
  /** Print once as soon as the printer mounts/scrolls into view */
  autoPrint?: boolean;
  /** Label shown when torn off and ready for next action */
  resetLabel?: string;
  onPrint?: (total: number) => void;
  onTear?: () => void;
  onReset?: () => void;
  className?: string;
}

const DEFAULT_ITEMS: ReceiptItem[] = [
  { name: "Flat white", quantity: 2, price: 4.5 },
  { name: "Fig & ricotta toast", price: 11 },
  { name: "Soft eggs, rye", price: 9.5 },
  { name: "Almond croissant", price: 4.75 },
];

type Phase = "idle" | "printing" | "printed" | "torn" | "leaving";

const TEAR = 74; // px of pulling before the paper gives
const HOLD = 0.24; // how much it follows until then
const REST = { y: 24, r: -1.8 };
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

const TEETH_DOWN = "conic-gradient(from -45deg at bottom,#0000,#000 1deg 89deg,#0000 90deg)";
const TEETH_UP = "conic-gradient(from 135deg at top,#0000,#000 1deg 89deg,#0000 90deg)";

/** The motor: one line, a breath, the next line. Longer breaths where the layout changes. */
const LINES = 21;
const feed = (() => {
  const at = [0];
  const times = [0];
  const weight = Array.from(
    { length: LINES },
    (_, i) => 1 + ((i * 7) % 5) * 0.13 + (i === 4 || i === 11 || i === 16 ? 0.9 : 0)
  );
  const sum = weight.reduce((a, b) => a + b, 0);
  let t = 0;
  weight.forEach((w, i) => {
    at.push((i + 1) / LINES, (i + 1) / LINES);
    times.push((t + Math.min(0.62, w * 0.6)) / sum, i === LINES - 1 ? 1 : (t + w) / sum);
    t += w;
  });
  return { at, times };
})();

/* -------------------------------------------------------------------------- */
/*  Component                                                                 */
/* -------------------------------------------------------------------------- */

export function ReceiptPrinter({
  store = "elic Store",
  address = "Main Market Road",
  date = "Sat 26 Dec 2026, 10:42",
  orderNumber = "0417",
  orderLabel = "Order",
  table = "Counter 1",
  customerName,
  paymentMethod,
  taxLabel = "Tax",
  message = "Thank you for shopping with us",
  items = DEFAULT_ITEMS,
  taxRate = 0.18,
  subtotalOverride,
  taxAmountOverride,
  discountAmount = 0,
  totalOverride,
  tips = [0, 0.1, 0.15, 0.2],
  defaultTip = 0,
  showTipSelector = true,
  currency = "INR",
  locale = "en-IN",
  autoPrint = true,
  resetLabel = "Reprint receipt",
  onPrint,
  onTear,
  onReset,
  className,
}: ReceiptPrinterProps) {
  const reduce = useReducedMotion();
  const root = useRef<HTMLDivElement>(null);
  const seen = useInView(root, { once: true, amount: 0.25 });
  const [phase, setPhase] = useState<Phase>("idle");
  const now = useRef<Phase>("idle");
  const [tip, setTip] = useState(defaultTip);
  const go = (p: Phase) => {
    now.current = p;
    setPhase(p);
  };

  const money = (v: number) => {
    try {
      return new Intl.NumberFormat(locale, {
        style: "currency",
        currency,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(v);
    } catch {
      return `${currency} ${v.toFixed(2)}`;
    }
  };
  const plain = (v: number) => v.toFixed(2);
  const seed = [...orderNumber].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 9973, 7);

  const computedSubtotal = items.reduce((s, i) => s + i.price * (i.quantity ?? 1), 0);
  const subtotal = typeof subtotalOverride === "number" ? subtotalOverride : computedSubtotal;
  const tax =
    typeof taxAmountOverride === "number"
      ? taxAmountOverride
      : Math.round(subtotal * taxRate * 100) / 100;
  const tipValue = showTipSelector ? Math.round(subtotal * tip * 100) / 100 : 0;
  const computedTotal = Math.max(0, subtotal - discountAmount + tax + tipValue);
  const total = typeof totalOverride === "number" ? totalOverride : computedTotal;

  const amount = useMotionValue(total);
  const amountText = useTransform(amount, (v) => money(v));
  useEffect(() => {
    if (reduce) {
      amount.set(total);
      return;
    }
    const a = animate(amount, total, { duration: 0.35, ease: [0.23, 1, 0.32, 1] });
    return () => a.stop();
  }, [total, amount, reduce]);

  /* ---- Paper ---- */
  const fed = useMotionValue(0); // 0 inside the printer, 1 fully out
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const r = useMotionValue(0);
  const fade = useMotionValue(1);
  const grip = useMotionValue(0); // 1 while the teeth still hold, 0 once the hand has it
  const paper = useTransform(
    [fed, x, y, r],
    ([f, dx, dy, deg]: number[]) =>
      `translate(${dx.toFixed(2)}px, calc(${((f - 1) * 100).toFixed(2)}% + ${dy.toFixed(2)}px)) rotate(${deg.toFixed(2)}deg)`
  );

  const print = useCallback(() => {
    if (now.current !== "idle") return;
    onPrint?.(total);
    if (reduce) {
      fed.set(1);
      go("printed");
      return;
    }
    go("printing");
    animate(fed, feed.at, {
      duration: 2.0,
      times: feed.times,
      ease: "linear",
      onComplete: () => go("printed"),
    });
  }, [fed, onPrint, reduce, total]);

  const started = useRef(false);
  useEffect(() => {
    if (!autoPrint || !seen || started.current) return;
    const id = window.setTimeout(() => {
      started.current = true;
      print();
    }, 220);
    return () => window.clearTimeout(id);
  }, [autoPrint, seen, print]);

  const settle = (vx = 0, vy = 0) => {
    const s = reduce
      ? { duration: 0 }
      : { type: "spring" as const, duration: 0.55, bounce: 0.24 };
    animate(y, REST.y, { ...s, velocity: vy });
    animate(x, 0, { ...s, velocity: vx });
    animate(r, REST.r, s);
  };

  const tear = () => {
    go("torn");
    if (typeof navigator !== "undefined" && "vibrate" in navigator) {
      navigator.vibrate?.([8, 14, 12]);
    }
    onTear?.();
  };

  const next = () => {
    if (onReset) {
      onReset();
    }
    go("leaving");
    const outAnim = {
      duration: reduce ? 0.12 : 0.22,
      ease: [0.4, 0, 0.8, 0.6] as [number, number, number, number],
    };
    if (!reduce) animate(y, REST.y + 80, outAnim);
    animate(fade, 0, {
      ...outAnim,
      onComplete: () => {
        fed.set(0);
        x.set(0);
        y.set(0);
        r.set(0);
        fade.set(1);
        go("idle");
      },
    });
  };

  /* ---- Pull ---- */
  const drag = useRef<{
    id: number;
    sx: number;
    sy: number;
    bx: number;
    by: number;
    dx: number;
    dy: number;
    free: boolean;
    held: number;
  } | null>(null);

  const follow = () => {
    const d = drag.current;
    if (!d) return;
    if (!d.free) {
      const pull = d.dy < 0 ? d.dy * 0.06 : d.dy * HOLD;
      y.set(pull);
      x.set(d.dx * 0.03);
      r.set(clamp(-d.dx * 0.014 * clamp(d.dy / TEAR, 0, 1), -2.4, 2.4));
    } else {
      const g = grip.get();
      y.set(d.by + d.dy - g * d.held);
      x.set(d.bx + d.dx * (1 - g * 0.97));
      r.set(clamp(d.dx * 0.035, -9, 9) * (1 - g) + r.get() * g);
    }
  };
  useMotionValueEvent(grip, "change", follow);

  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (
      (phase !== "printed" && phase !== "torn") ||
      drag.current ||
      (e.pointerType === "mouse" && e.button !== 0)
    ) {
      return;
    }
    e.currentTarget.setPointerCapture(e.pointerId);
    [x, y, r].forEach((m) => m.stop());
    grip.stop();
    grip.set(0);
    drag.current = {
      id: e.pointerId,
      sx: e.clientX,
      sy: e.clientY,
      bx: x.get(),
      by: phase === "torn" ? y.get() : 0,
      dx: 0,
      dy: 0,
      free: phase === "torn",
      held: 0,
    };
  };

  const move = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    d.dx = e.clientX - d.sx;
    d.dy = e.clientY - d.sy;
    if (!d.free && d.dy > TEAR) {
      d.held = d.dy * (1 - HOLD);
      d.free = true;
      grip.set(1);
      if (reduce) grip.set(0);
      else animate(grip, 0, { type: "spring", duration: 0.32, bounce: 0.2 });
      tear();
    }
    follow();
  };

  const up = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    grip.stop();
    if (d.free) return settle(x.getVelocity(), y.getVelocity());
    const s = { type: "spring" as const, duration: 0.4, bounce: 0.3 };
    animate(y, 0, s);
    animate(x, 0, s);
    animate(r, 0, s);
  };

  const action = {
    idle: "Print receipt",
    printing: "Printing",
    printed: "Tear off",
    torn: resetLabel,
    leaving: resetLabel,
  }[phase];

  const press = () => {
    if (phase === "idle") print();
    else if (phase === "printed") {
      tear();
      settle(0, 260);
    } else if (phase === "torn") next();
  };

  const status = {
    idle: "Ready",
    printing: "Printing",
    printed: "Pull to tear",
    torn: "Completed",
    leaving: "Ready",
  }[phase];

  const out = phase === "printed" || phase === "torn";
  const cut = phase === "torn" || phase === "leaving";
  const rule = "my-2.5 border-t border-dashed border-zinc-400/70";
  const line = "flex justify-between gap-4";

  return (
    <div ref={root} className={cn("relative w-full max-w-[340px] select-none pb-10 mx-auto", className)}>
      {/* ------------------------------ Printer Body (Monochrome Obsidian) ------------------------------ */}
      <motion.div
        className="relative rounded-[26px] border border-zinc-700/80 bg-[linear-gradient(180deg,#27272a,#18181b_52%,#111113)] p-4 pb-9 text-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.14),inset_0_-3px_8px_rgba(0,0,0,0.55),0_26px_48px_-22px_rgba(0,0,0,0.9)]"
        animate={{ y: phase === "printing" && !reduce ? [0, 0.7, 0, 0.5, 0] : 0 }}
        transition={
          phase === "printing"
            ? { duration: 0.22, repeat: Infinity, ease: "linear" }
            : { duration: 0.1 }
        }
      >
        {/* LCD Readout */}
        <div className="flex h-[74px] items-center justify-between rounded-[16px] border border-zinc-800 bg-[#09090b] px-4 shadow-[inset_0_2px_8px_rgba(0,0,0,0.95),0_1px_0_rgba(255,255,255,0.08)]">
          <div className="min-w-0">
            <p className="text-[11px] uppercase tracking-wider font-medium text-zinc-400">Total</p>
            <motion.p className="text-[24px] font-semibold leading-8 tracking-[-0.03em] tabular-nums text-zinc-50 truncate">
              {amountText}
            </motion.p>
          </div>
          <p role="status" className="flex items-center gap-2 text-[12px] text-zinc-400 shrink-0">
            <span>{status}</span>
            <span
              aria-hidden
              className={cn(
                "size-2 rounded-full transition-[background-color,box-shadow] duration-200",
                phase === "printing"
                  ? "animate-pulse bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.8)]"
                  : "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.75)]"
              )}
            />
          </p>
        </div>

        {/* Optional Tip Selector */}
        {showTipSelector && (
          <div className="mt-3 flex items-center gap-2">
            <div role="radiogroup" aria-label="Tip" className="flex flex-1 gap-1.5">
              {tips.map((t) => (
                <button
                  key={t}
                  type="button"
                  role="radio"
                  aria-checked={tip === t}
                  aria-label={t ? `${Math.round(t * 100)}% tip` : "No tip"}
                  disabled={phase !== "idle"}
                  onClick={() => setTip(t)}
                  className={cn(
                    "h-10 flex-1 rounded-[10px] text-[12.5px] font-semibold tabular-nums outline-none transition-[background-color,color,transform,box-shadow,opacity] duration-100 focus-visible:ring-2 focus-visible:ring-zinc-300 enabled:active:translate-y-[1px] cursor-pointer disabled:cursor-default",
                    tip === t
                      ? "translate-y-[1px] bg-zinc-950 text-zinc-50 border border-zinc-600 shadow-[inset_0_2px_4px_rgba(0,0,0,0.7)]"
                      : "bg-zinc-800 text-zinc-200 border border-zinc-700 hover:bg-zinc-700",
                    phase !== "idle" && tip !== t && "opacity-45"
                  )}
                >
                  {t ? `${Math.round(t * 100)}%` : "None"}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Primary Hardware Action Button */}
        <button
          type="button"
          onClick={press}
          aria-disabled={phase === "printing" || phase === "leaving"}
          className={cn(
            "relative mt-3 h-[46px] w-full overflow-hidden rounded-[12px] bg-[#fafafa] text-[14px] font-semibold tracking-[-0.015em] text-[#18181b] shadow-[inset_0_1px_0_#fff,0_3px_0_#09090b,0_10px_18px_-6px_rgba(0,0,0,0.65)] outline-none transition-[transform,box-shadow,background-color] duration-100 hover:bg-zinc-200 active:translate-y-[2px] active:shadow-[inset_0_1px_0_#fff,0_1px_0_#09090b] focus-visible:ring-2 focus-visible:ring-zinc-300 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-900 cursor-pointer",
            phase === "printing" && "cursor-default"
          )}
        >
          <AnimatePresence initial={false}>
            <motion.span
              key={action}
              className={cn(
                "absolute inset-0 grid place-items-center",
                phase === "printing" && "text-zinc-600"
              )}
              initial={{ opacity: 0, y: reduce ? 0 : 10, filter: "blur(3px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: reduce ? 0 : -10, filter: "blur(3px)" }}
              transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
            >
              {action}
            </motion.span>
          </AnimatePresence>
        </button>

        {/* Slot & Torn Paper Stub */}
        <div
          aria-hidden
          className="absolute inset-x-6 bottom-[13px] h-[11px] rounded-full bg-[#050506] shadow-[inset_0_2px_5px_#000,0_1px_0_rgba(255,255,255,0.12)]"
        >
          {cut && (
            <span
              className="absolute inset-x-[15px] top-[5px] h-[8px] bg-zinc-200"
              style={{
                mask: `${TEETH_DOWN} 50%/9px 100%`,
                WebkitMask: `${TEETH_DOWN} 50%/9px 100%`,
              }}
            />
          )}
        </div>
      </motion.div>

      {/* ------------------------------- Thermal Paper ------------------------------- */}
      <div className="relative -mt-[19px] px-[34px]" style={{ clipPath: "inset(0 -80px -260px -80px)" }}>
        <motion.div
          role="group"
          aria-label={`Receipt from ${store}`}
          aria-hidden={!out}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
          style={{ transform: paper, opacity: fade, transformOrigin: "50% 0%" }}
          className={cn(
            "will-change-transform",
            out && "cursor-grab active:cursor-grabbing",
            phase === "printed" ? "touch-none" : "touch-pan-y"
          )}
        >
          <div className="[filter:drop-shadow(0_1px_1px_rgba(0,0,0,0.35))_drop-shadow(0_18px_24px_rgba(0,0,0,0.55))]">
            {!cut && <span aria-hidden className="absolute inset-x-0 -top-12 h-[49px] bg-zinc-100" />}
            <div
              className="relative bg-[linear-gradient(180deg,#f4f4f5,#ffffff_38%,#f4f4f5)] px-5 pb-8 pt-6 font-mono text-[11.5px] leading-[18px] text-zinc-900"
              style={
                cut
                  ? {
                      mask: `${TEETH_UP} top/9px 51% repeat-x,${TEETH_DOWN} bottom/9px 51% repeat-x`,
                      WebkitMask: `${TEETH_UP} top/9px 51% repeat-x,${TEETH_DOWN} bottom/9px 51% repeat-x`,
                    }
                  : {
                      mask: `${TEETH_DOWN} 50%/9px 100%`,
                      WebkitMask: `${TEETH_DOWN} 50%/9px 100%`,
                    }
              }
            >
              <p className="text-center font-sans text-[17px] font-bold leading-6 tracking-[-0.025em] text-zinc-950">
                {store}
              </p>
              {address && (
                <p className="mt-0.5 text-center text-[10.5px] text-zinc-600">{address}</p>
              )}
              <div className={rule} />
              <p className={line}>
                <span className="font-semibold">
                  {orderLabel} #{orderNumber}
                </span>
                <span className="text-zinc-600">{table}</span>
              </p>
              <p className="text-[10.5px] text-zinc-600">{date}</p>
              {(customerName || paymentMethod) && (
                <p className={cn(line, "mt-0.5 text-[10.5px] text-zinc-700")}>
                  <span className="truncate">{customerName || "Walk-in Customer"}</span>
                  {paymentMethod && <span className="uppercase shrink-0">{paymentMethod}</span>}
                </p>
              )}
              <div className={rule} />
              <div className="space-y-0.5">
                {items.map((item, idx) => (
                  <p key={`${item.name}-${idx}`} className={line}>
                    <span className="truncate">
                      {item.quantity ?? 1}x {item.name}
                    </span>
                    <span className="tabular-nums shrink-0">
                      {plain(item.price * (item.quantity ?? 1))}
                    </span>
                  </p>
                ))}
              </div>
              <div className={rule} />
              <p className={line}>
                <span>Subtotal</span>
                <span className="tabular-nums">{plain(subtotal)}</span>
              </p>
              {discountAmount > 0 && (
                <p className={line}>
                  <span>Discount</span>
                  <span className="tabular-nums">-{plain(discountAmount)}</span>
                </p>
              )}
              {tax > 0 && (
                <p className={line}>
                  <span>
                    {taxLabel} {taxRate > 0 ? `${+(taxRate * 100).toFixed(2)}%` : ""}
                  </span>
                  <span className="tabular-nums">{plain(tax)}</span>
                </p>
              )}
              {showTipSelector && tip > 0 && (
                <p className={line}>
                  <span>Tip {Math.round(tip * 100)}%</span>
                  <span className="tabular-nums">{plain(tipValue)}</span>
                </p>
              )}
              <p className={cn(line, "mt-1.5 pt-1 border-t border-zinc-300 text-[15px] font-bold leading-6 text-zinc-950")}>
                <span>Total</span>
                <span className="tabular-nums tracking-[-0.02em]">{money(total)}</span>
              </p>
              <svg
                viewBox="0 0 220 34"
                preserveAspectRatio="none"
                className="mt-4 h-[32px] w-full"
                aria-hidden
              >
                {Array.from({ length: 55 }, (_, i) => (
                  <rect
                    key={i}
                    x={i * 4}
                    width={[1.3, 2.6, 1.3, 3.2, 0, 2][(i * 13 + seed + ((i * i) % 7)) % 6]}
                    height={34}
                    fill="#18181b"
                  />
                ))}
              </svg>
              <p className="mt-2 text-center text-[10.5px] text-zinc-600">{message}</p>
            </div>
          </div>
        </motion.div>
        <span
          aria-hidden
          className={cn(
            "pointer-events-none absolute inset-x-[34px] top-0 h-[18px] bg-[linear-gradient(180deg,rgba(0,0,0,0.45),rgba(0,0,0,0))] transition-opacity duration-150",
            (phase === "idle" || cut) && "opacity-0"
          )}
        />
      </div>
    </div>
  );
}

export default ReceiptPrinter;
