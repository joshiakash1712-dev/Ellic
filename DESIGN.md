# Ellic — Design System Specification (`DESIGN.md`)

> Synthesized for **Ellic** (Retail POS, Inventory, Customer Khata & GST Operations OS) using dual-polarity precision principles inspired by Linear, Stripe, and Mercury.

---

## 1. Visual Philosophy & Polarity Architecture

Ellic serves Indian store owners, counter cashiers, and B2B wholesalers who spend hours looking at billing, stock, and ledger data. Every surface follows a **high-clarity, zero-noise** engineering philosophy:

- **Strict Dual-Polarity Isolation**:
  - **Light Mode (Daylight Retail Counter)**: Crisp `#FFFFFF` elevated panels on a `#F8FAFC` / `#F1F5F9` neutral slate canvas with `#0F172A` high-contrast ink and `#CBD5E1` / `#E2E8F0` hairline borders. Zero dark-theme surface leaks.
  - **Dark Mode (Obsidian Command)**: Deep `#070B14` midnight canvas with `#0E1726` primary card surfaces, `#09111E` inset strips, `#F8FAFC` primary ink, `#CBD5E1` secondary ink, and `rgba(148, 163, 184, 0.18)` hairlines. Zero stark white pills or harsh glare.
- **60 / 30 / 10 Color Discipline**:
  - **60% Dominant Neutral Canvas** (`#FFFFFF` / `#F8FAFC` light; `#070B14` dark).
  - **30% Structural Surfaces & Hairlines** (`#F1F5F9` / `#E2E8F0` light; `#0E1726` / `#1E293B` dark).
  - **10% Focused Sapphire Accent** (`#2563EB` primary actions in light/dark; `#38BDF8` ice-cyan accents strictly in dark mode headlines and active data strokes).

---

## 2. Color Tokens

| Token | Light Mode | Dark Mode | Role |
| --- | --- | --- | --- |
| `--ellix-bg-canvas` | `#FFFFFF` / `#F8FAFC` | `#070B14` | Primary page canvas & alternating band |
| `--ellix-surface-1` | `#FFFFFF` | `#0E1726` | Cards, simulator panels, pricing tiers |
| `--ellix-surface-2` | `#F1F5F9` | `#09111E` | Section chrome headers, nested strips |
| `--ellix-border-hairline` | `#E2E8F0` | `rgba(148,163,184,0.16)` | Inner table/accordion/card dividers |
| `--ellix-border-default` | `#CBD5E1` | `rgba(148,163,184,0.26)` | Outer interactive card & control borders |
| `--ellix-ink-primary` | `#0F172A` | `#F8FAFC` | Headlines, prices, primary labels |
| `--ellix-ink-secondary` | `#475569` | `#CBD5E1` | Descriptions, body prose |
| `--ellix-ink-muted` | `#64748B` | `#94A3B8` | Metadata, footnotes, units |
| `--ellix-accent` | `#2563EB` | `#2563EB` / `#38BDF8` | Primary buttons, focus rings, active accents |
| `--ellix-semantic-ok` | `#047857` | `#34D399` | Healthy stock & confirmed states (paired with text/icon) |
| `--ellix-semantic-warn` | `#B45309` | `#FBBF24` | Reorder & confirmation notices |
| `--ellix-semantic-danger` | `#BE123C` | `#FB7185` | Friction / overdue / before-state callouts |

---

## 3. Typography & Tabular Hierarchy (2+1 Rule)

- **Display & UI Sans**: `Plus Jakarta Sans`
  - Hero Headline (`h1`): `clamp(2.25rem, 4.4vw, 4.25rem)`, weight `800`, line-height `1.06`, tracking `-0.03em`, `text-wrap: balance`.
  - Section Headings (`h2`): `clamp(1.75rem, 2.8vw, 2.75rem)`, weight `700`/`800`, tracking `-0.025em`.
  - Body Copy: `14px–16px`, line-height `1.6`, max measure `65ch`.
- **Technical & Ledger Mono**: `JetBrains Mono`
  - Used for barcodes (`EAN-13`), invoice IDs (`INV-2026-...`), currency amounts (`₹`), GST slabs, and stage indices (`01 / 06`) with `font-variant-numeric: tabular-nums`.

---

## 4. Layout Rhythm & Anti-Slop Rules

1. **Three-Zone Header Contract**: Clean brand wordmark (left), 5 concise single-line links (`whitespace-nowrap` without pill enclosures, center), and utility/auth CTA controls (right).
2. **Zero Decorative Clutter**:
   - No decorative green/pulsing dots next to headings or static text.
   - No pseudo-technical slashes (`// 01`) or fabricated `'26` year tags.
   - No cards nested inside thick-bordered cards — use `1px` hairline dividers and whitespace instead.
   - No thick `border-l-4` accent stripes on cards.
3. **Interactive Accessibility**:
   - Minimum `40px–48px` touch targets on buttons, tabs, and accordion triggers.
   - Visible `2px` focus rings (`focus-visible`).
   - Full `prefers-reduced-motion` support and zero horizontal overflow at `375px` mobile and `1440px` desktop.
