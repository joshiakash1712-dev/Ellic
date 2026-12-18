import React, { useMemo, useState } from 'react';
import {
  ShoppingBag,
  Shirt,
  Wrench,
  Pill,
  Truck,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  Building2,
} from 'lucide-react';
import { UnifiedSpiralShowcase } from './UnifiedSpiralShowcase';
import type { SpiralDialItemDef } from './SpiralDialPanel';
import { useSafeTheme } from '../../context/ThemeContext';
import { getSpiralSimulatorPalette } from './spiralTheme';

interface VerticalItem extends SpiralDialItemDef {
  id: string;
  number: string;
  name: string;
  title: string;
  icon: React.ElementType;
  tagline: string;
  description: string;
  summary: string;
  keyFeatures: string[];
  preset: string;
}

const rawVerticals = [
  {
    id: 'grocery',
    number: '01',
    name: 'Supermarkets & Grocery',
    icon: ShoppingBag,
    tagline: 'High Volume & Quick Queues',
    summary: 'Speed through evening counter rushes with optical scanning and automated batch expiry monitoring.',
    keyFeatures: [
      'Keyboard shortcuts & barcode scanning for busy counter queues',
      'First-in-first-out (FIFO) batch tracking with expiry alerts',
      'Dynamic UPI QR codes for instant contactless payments',
    ],
    preset: 'Pre-configured FMCG unit templates & statutory GST tax slabs',
  },
  {
    id: 'fashion',
    number: '02',
    name: 'Retail & Fashion',
    icon: Shirt,
    tagline: 'Apparel, Footwear & Variants',
    summary: 'Manage complex size, fit, and color variants without clutter. Print custom thermal barcode hang-tags.',
    keyFeatures: [
      'Parent-child variant matrix (Sizes & Colors under 1 master SKU)',
      'Built-in thermal barcode price tag & hang-tag generator',
      'Seasonal promotional discounts & customer loyalty points',
    ],
    preset: 'Pre-configured apparel size scales (S-XXL) & footwear sizing',
  },
  {
    id: 'hardware',
    number: '03',
    name: 'Hardware & Electricals',
    icon: Wrench,
    tagline: 'Tools, Multi-Unit & Contractor Khata',
    summary: 'Handle versatile measurement units and maintain flexible credit Khata accounts for local contractors.',
    keyFeatures: [
      'Multi-unit packaging (pieces, meters, kg, boxes)',
      'Digital contractor Khata with WhatsApp payment reminders',
      'Serial number & warranty tracking on appliances',
    ],
    preset: 'Supports loose metric conversions & contractor credit caps',
  },
  {
    id: 'pharmacy',
    number: '04',
    name: 'Pharmacies & Wellness',
    icon: Pill,
    tagline: 'Batch Numbers & Regulation',
    summary: 'Track medication batches, expiry alerts, and maintain HSN-mapped GST invoice records.',
    keyFeatures: [
      'Batch-wise stock tracking with automated 30-day expiry flags',
      'Accurate HSN codes and GST slab mapping',
      'Fast counter lookup by brand or generic molecule name',
    ],
    preset: 'Strict FIFO batch validation & compliant drug register format',
  },
  {
    id: 'wholesale',
    number: '05',
    name: 'Wholesale & B2B Supply',
    icon: Truck,
    tagline: 'Trade Invoices & Tiered Pricing',
    summary: 'Run bulk trade with merchant pricing tiers, credit limit enforcement, and GST e-invoices.',
    keyFeatures: [
      'Distributor vs Retailer vs Walk-in price tiers',
      'Credit limit safeguards that block billing over credit caps',
      'Full B2B tax invoice and delivery challan printing',
    ],
    preset: 'Tiered wholesale price levels & bulk packing carton counts',
  },
];

export const WhoItsFor: React.FC = () => {
  const theme = useSafeTheme();
  const isDark = theme === 'dark';
  const [activeVerticalIndex, setActiveVerticalIndex] = useState(0);

  const verticalItems: VerticalItem[] = useMemo(
    () =>
      rawVerticals.map((v) => ({
        ...v,
        title: v.name,
        description: v.summary,
      })),
    []
  );

  return (
    <UnifiedSpiralShowcase
      sectionId="who-its-for"
      anchorAliasId="solutions"
      eyebrow="Built For Every Store Format"
      heading="Tailored for your specific retail floor."
      description="Pre-configured retail presets adjust units, variants, batch tracking, and billing shortcuts to match your trade."
      items={verticalItems}
      activeIndex={activeVerticalIndex}
      onActiveChange={setActiveVerticalIndex}
      dialLabel="Retail Sectors"
      dialSublabel="Ready Presets"
      prevLabel="Prev Sector"
      nextLabel="Next Sector"
      renderSimulator={(vertical, { index, total, isActive, isInteractive, onPrev, onNext }) => {
        const VertIcon = vertical.icon;
        const pal = getSpiralSimulatorPalette(isDark, isActive);
        return (
          <div
            className="rounded-2xl border overflow-hidden flex flex-col justify-between h-full transition-colors duration-200"
            style={{
              backgroundColor: pal.cardBg,
              borderColor: pal.cardBorder,
              boxShadow: pal.cardShadow,
            }}
          >
            {/* Header Chrome */}
            <div
              className="px-4 py-2.5 border-b flex flex-wrap items-center justify-between gap-x-2 gap-y-1 shrink-0"
              style={{
                backgroundColor: pal.chromeBg,
                borderColor: pal.chromeBorder,
              }}
            >
              <div className="flex items-center gap-2 min-w-0">
                <Building2
                  aria-hidden="true"
                  strokeWidth={1.75}
                  className="w-3.5 h-3.5 shrink-0"
                  style={{ color: pal.accentStrong }}
                />
                <span
                  className="text-xs font-semibold leading-snug"
                  style={{ color: pal.headerTitle }}
                >
                  Live Industry Profile
                </span>
              </div>
              <span
                className="text-[11px] font-mono font-semibold shrink-0 tabular-nums"
                style={{ color: pal.accentText }}
              >
                Sector {vertical.number}
              </span>
            </div>

            {/* Vertical Details */}
            <div className="flex-1 p-4 sm:p-5 space-y-3.5">
              <div>
                <div
                  className="inline-flex items-center gap-1.5 text-xs font-semibold"
                  style={{ color: pal.accentStrong }}
                >
                  <VertIcon aria-hidden="true" strokeWidth={1.75} className="w-3.5 h-3.5" />
                  <span>{vertical.tagline}</span>
                </div>
                <h3
                  className="text-lg sm:text-xl font-bold mt-1 tracking-tight"
                  style={{ color: pal.headingText }}
                >
                  {vertical.name}
                </h3>
                <p
                  className="mt-1 text-xs sm:text-[13px] leading-relaxed"
                  style={{ color: pal.bodyText }}
                >
                  {vertical.summary}
                </p>
              </div>

              {/* Preset Block */}
              <div
                className="py-2.5 px-3 rounded-xl border"
                style={{
                  backgroundColor: pal.insetBg,
                  borderColor: pal.insetBorder,
                }}
              >
                <div
                  className="text-[11px] font-semibold mb-1 flex items-center gap-1.5"
                  style={{ color: pal.mutedText }}
                >
                  <ShieldCheck aria-hidden="true" strokeWidth={1.75} className="w-3.5 h-3.5" style={{ color: pal.accentStrong }} />
                  <span>Pre-Configured Out of the Box</span>
                </div>
                <div className="text-xs font-semibold" style={{ color: pal.headingText }}>
                  {vertical.preset}
                </div>
              </div>

              {/* Key Features Checklist */}
              <div className="pt-1 space-y-2">
                <div
                  className="text-xs font-semibold"
                  style={{ color: pal.mutedText }}
                >
                  Specialized Workflows
                </div>
                {vertical.keyFeatures.map((feat, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-2 text-xs"
                    style={{ color: pal.listText }}
                  >
                    <CheckCircle2
                      aria-hidden="true"
                      strokeWidth={1.75}
                      className="w-3.5 h-3.5 shrink-0 mt-0.5"
                      style={{ color: pal.accentStrong }}
                    />
                    <span className="leading-snug">{feat}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Bottom Controls */}
            <div
              className="px-4 py-2.5 border-t flex items-center justify-between gap-2 shrink-0"
              style={{
                backgroundColor: pal.chromeBg,
                borderColor: pal.chromeBorder,
              }}
            >
              <button
                type="button"
                tabIndex={isInteractive ? 0 : -1}
                disabled={index === 0}
                onClick={onPrev}
                className={`px-2.5 sm:px-3 py-1.5 rounded-lg border text-[11px] sm:text-xs font-semibold whitespace-nowrap disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer flex items-center gap-1 transition-colors ${
                  isDark ? 'hover:bg-slate-800/80' : 'hover:bg-slate-100'
                }`}
                style={{
                  backgroundColor: pal.secondaryBtnBg,
                  borderColor: pal.secondaryBtnBorder,
                  color: pal.secondaryBtnText,
                }}
              >
                <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
                <span>Prev Sector</span>
              </button>

              <div className="text-[11px] font-mono font-medium whitespace-nowrap tabular-nums" style={{ color: pal.mutedText }}>
                {index + 1} / {total}
              </div>

              <button
                type="button"
                tabIndex={isInteractive ? 0 : -1}
                onClick={onNext}
                className={`px-2.5 sm:px-3 py-1.5 rounded-lg bg-[#2563EB] hover:bg-[#3B82F6] text-white text-[11px] sm:text-xs font-semibold whitespace-nowrap flex items-center gap-1 cursor-pointer transition-colors border ${
                  isDark ? 'border-[#38BDF8]/50' : 'border-blue-600'
                }`}
              >
                <span>{index === total - 1 ? 'Next Section' : 'Next Sector'}</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" />
              </button>
            </div>
          </div>
        );
      }}
    />
  );
};
