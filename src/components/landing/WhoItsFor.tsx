import React, { useState } from 'react';
import {
  ShoppingBag,
  Shirt,
  Wrench,
  Pill,
  Truck,
  CheckCircle2,
  ShieldCheck,
  Building2,
} from 'lucide-react';

interface RetailSector {
  id: string;
  number: string;
  name: string;
  shortLabel: string;
  icon: React.ElementType;
  tagline: string;
  summary: string;
  preset: string;
  keyFeatures: string[];
  counterHighlight: string;
}

const RETAIL_SECTORS: RetailSector[] = [
  {
    id: 'grocery',
    number: '01',
    name: 'Supermarkets & Grocery',
    shortLabel: 'Supermarket / Kirana',
    icon: ShoppingBag,
    tagline: 'Supermarket / Kirana · Loose Weights & Quick Queues',
    summary:
      'Bill loose staples alongside barcoded FMCG packs, sync counter weighing scale weights, and catch near-expiry stock early.',
    preset: 'Pre-configured kg/gm fractional units, scale weights & FIFO GST tax slabs',
    keyFeatures: [
      'Loose and fractional billing (kg/gm/ltr) with weighing scale sync support',
      'Fast optical barcode queue with F1 to F8 shortcuts and Hold/Park bill recall',
      'First-in-first-out (FIFO) batch tracking with automated expiry alerts',
      'Dynamic exact-amount UPI QR codes and split Cash/Khata checkout',
    ],
    counterHighlight: 'Kirana stores, marts & mini supermarkets',
  },
  {
    id: 'fashion',
    number: '02',
    name: 'Retail & Fashion',
    shortLabel: 'Fashion & Footwear',
    icon: Shirt,
    tagline: 'Fashion & Footwear · Size–Color Matrix & GST Slabs',
    summary:
      'Organize size and color variants under one master SKU, print thermal barcode tags, and apply value-based apparel/footwear GST slabs.',
    preset: 'Size–color variant matrix (S–XXL, footwear UK sizes) & barcode hang-tag labels',
    keyFeatures: [
      'Size–color variant matrix for apparel fits and footwear sizes under one SKU',
      'Built-in thermal barcode price tag and footwear box label printing',
      'GST slab awareness (5% up to ₹2,500/piece or pair, 18% above; verify HSN/slab rules with your CA)',
      'Seasonal markdown controls and repeat customer loyalty credits',
    ],
    counterHighlight: 'Garment shops, boutiques & footwear outlets',
  },
  {
    id: 'hardware',
    number: '03',
    name: 'Hardware & Electricals',
    shortLabel: 'Hardware',
    icon: Wrench,
    tagline: 'Multi-Unit & Contractor Khata',
    summary:
      'Handle loose metric measurements and manage contractor credit Khata accounts with automated WhatsApp payment reminders.',
    preset: 'Loose metric unit conversions & contractor credit limits',
    keyFeatures: [
      'Multi-unit selling across pieces, meters, kg, and boxes',
      'Digital contractor Khata ledger with WhatsApp payment reminders',
      'Serial number and warranty reference capture on electrical items',
    ],
    counterHighlight: 'Hardware suppliers, electrical & paint shops',
  },
  {
    id: 'pharmacy',
    number: '04',
    name: 'Pharmacies & Wellness',
    shortLabel: 'Pharmacy',
    icon: Pill,
    tagline: 'Pharmacy · Batch, Expiry & Supplier Schemes',
    summary:
      'Track medicine batches and near-expiry returns cleanly, handle distributor bonus schemes, and keep HSN-mapped GST schedules.',
    preset: 'Strict FIFO batch validation, near-expiry return flags & HSN tax layout',
    keyFeatures: [
      'Batch and expiry tracking with automated near-expiry return alerts',
      'Supplier scheme handling (free bonus quantities like 10+1 and trade margins)',
      'HSN code and GST tax slab mapping per strip, bottle, or unit pack',
      'Fast counter lookup by brand title, composition, or barcode',
    ],
    counterHighlight: 'Medical shops, wellness & nutrition stores',
  },
  {
    id: 'wholesale',
    number: '05',
    name: 'Wholesale & B2B Supply',
    shortLabel: 'Wholesale / B2B',
    icon: Truck,
    tagline: 'Wholesale / B2B · Trade Units, Godowns & Credit Aging',
    summary:
      'Run bulk distribution with box-to-piece conversion, B2B quotations, multi-godown stock visibility, and credit aging controls.',
    preset: 'Carton-to-piece conversion, trade rate cards & B2B credit aging',
    keyFeatures: [
      'Box-to-piece unit conversion (carton/case to loose units) and B2B trade quotations',
      'Multi-godown stock visibility with Distributor, Retailer, and Walk-in rate tiers',
      'Customer credit aging tracking (0–15d, 16–30d, 30d+) and credit cap alerts',
      'B2B GST tax schedules including e-invoicing readiness notes above the ₹5 crore turnover threshold',
    ],
    counterHighlight: 'FMCG distributors, agencies & cash-and-carry depots',
  },
];

export const WhoItsFor: React.FC = () => {
  const [selectedId, setSelectedId] = useState<string>(RETAIL_SECTORS[0].id);
  const activeSector = RETAIL_SECTORS.find((s) => s.id === selectedId) || RETAIL_SECTORS[0];
  const ActiveIcon = activeSector.icon;

  return (
    <section
      id="who-its-for"
      className="relative py-14 sm:py-20 lg:py-24 scroll-mt-20 bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800/80 transition-colors duration-200"
    >
      <span
        id="solutions"
        aria-hidden="true"
        className="absolute top-0 left-0 scroll-mt-20 pointer-events-none"
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-10">
        {/* Section Heading */}
        <div className="max-w-3xl mx-auto text-center space-y-3">
          <div className="text-xs font-semibold tracking-wide text-blue-700 dark:text-sky-400">
            Built For Every Store Format
          </div>
          <h2
            style={{ textWrap: 'balance' }}
            className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-slate-950 dark:text-white leading-tight"
          >
            Tailored for your specific retail floor.
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Pre-configured retail presets adjust units, variants, batch tracking, and billing shortcuts to match your trade.
          </p>
        </div>

        {/* Interactive Category Tabs */}
        <div
          role="tablist"
          aria-label="Select retail store category"
          className="flex flex-wrap items-center justify-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-4"
        >
          {RETAIL_SECTORS.map((sector) => {
            const TabIcon = sector.icon;
            const isSelected = sector.id === activeSector.id;
            return (
              <button
                key={sector.id}
                id={`tab-sector-${sector.id}`}
                type="button"
                role="tab"
                aria-selected={isSelected}
                aria-controls="panel-sector-detail"
                onClick={() => setSelectedId(sector.id)}
                className={`min-h-[42px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-colors duration-150 inline-flex items-center gap-2 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                  isSelected
                    ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                    : 'bg-[#F8FAFC] dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-800 hover:border-blue-500/40 dark:hover:border-sky-500/40 hover:text-slate-950 dark:hover:text-white'
                }`}
              >
                <TabIcon aria-hidden="true" strokeWidth={1.75} className="w-4 h-4 shrink-0" />
                <span>{sector.name}</span>
              </button>
            );
          })}
        </div>

        {/* Single Active Detail Panel */}
        <div
          id="panel-sector-detail"
          role="tabpanel"
          aria-labelledby={`tab-sector-${activeSector.id}`}
          className="rounded-2xl bg-[#F8FAFC] dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden"
        >
          {/* Chrome Strip */}
          <div className="px-5 py-3 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/60 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-slate-100">
              <Building2 aria-hidden="true" strokeWidth={1.75} className="w-4 h-4 text-blue-600 dark:text-sky-400 shrink-0" />
              <span>Active Industry Profile</span>
            </div>
            <span className="text-xs font-mono font-semibold text-blue-700 dark:text-sky-400 tabular-nums">
              Sector {activeSector.number} · {activeSector.counterHighlight}
            </span>
          </div>

          {/* Detail Body */}
          <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
            <div className="lg:col-span-6 space-y-4">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-blue-700 dark:text-sky-400">
                <ActiveIcon aria-hidden="true" strokeWidth={1.75} className="w-4 h-4 shrink-0" />
                <span>{activeSector.tagline}</span>
              </div>

              <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-950 dark:text-white">
                {activeSector.name}
              </h3>

              <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
                {activeSector.summary}
              </p>

              <div className="p-4 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
                  <ShieldCheck aria-hidden="true" strokeWidth={1.75} className="w-4 h-4 text-blue-600 dark:text-sky-400 shrink-0" />
                  <span>Pre-Configured Out of the Box</span>
                </div>
                <div className="text-sm font-semibold text-slate-950 dark:text-white">
                  {activeSector.preset}
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-4">
              <div className="text-xs font-semibold tracking-wide text-slate-600 dark:text-slate-300">
                Specialized Counter &amp; Stock Workflows
              </div>
              <ul className="space-y-3">
                {activeSector.keyFeatures.map((feat, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 text-sm text-slate-800 dark:text-slate-200"
                  >
                    <CheckCircle2
                      aria-hidden="true"
                      strokeWidth={1.75}
                      className="w-4.5 h-4.5 text-blue-600 dark:text-sky-400 shrink-0 mt-0.5"
                    />
                    <span className="leading-relaxed">{feat}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
