import { describe, it, expect } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { StockStatusBadge, SystemStatusBadge } from '../components/common/StockStatusBadge';

const readComponent = (relPath: string): string =>
  readFileSync(resolve(process.cwd(), relPath), 'utf-8');

describe('Mobile Table Card Wrapping & Overflow Safeguards', () => {
  it('renders StockStatusBadge and SystemStatusBadge with max-w-full, flex-wrap, and break-words', () => {
    const stockMarkup = renderToStaticMarkup(
      React.createElement(StockStatusBadge, {
        stock: 0,
        unit: 'Family-Pack-Kilograms',
        showQuantity: true,
        size: 'sm',
      })
    );
    expect(stockMarkup).toContain('max-w-full');
    expect(stockMarkup).toContain('flex-wrap');
    expect(stockMarkup).toContain('break-words');
    expect(stockMarkup).toContain('Out of Stock');

    const statusMarkup = renderToStaticMarkup(
      React.createElement(SystemStatusBadge, {
        status: 'low_stock',
        customLabel: 'Low Stock Threshold Breached',
      })
    );
    expect(statusMarkup).toContain('max-w-full');
    expect(statusMarkup).toContain('flex-wrap');
    expect(statusMarkup).toContain('break-words');
  });

  it('ensures InventoryManager mobile product cards wrap product details, stock count, price block, and action bar cleanly', () => {
    const src = readComponent('src/components/retailer/InventoryManager.tsx');

    // Mobile card wrapper & header wrapping
    expect(src).toContain('p-3.5 rounded-xl border bg-slate-950/80 space-y-3 min-w-0 overflow-hidden');
    expect(src).toContain('flex flex-wrap items-start justify-between gap-2.5');
    expect(src).toContain('min-w-0 flex-1');
    expect(src).toContain('text-right shrink-0 max-w-full tabular-nums');

    // Responsive 1-col (<360px) to 2-col (>=360px) inset stock/barcode block
    expect(src).toContain('grid grid-cols-1 min-[360px]:grid-cols-2 gap-2.5');

    // Wrapped bottom action bar
    expect(src).toContain('flex flex-wrap items-center justify-between pt-2 border-t border-slate-800/80 gap-2');
    expect(src).toContain('flex flex-wrap items-center gap-1.5 max-w-full');
  });

  it('ensures BillingPOS product catalog cards wrap price and stock badge on narrow screens', () => {
    const src = readComponent('src/components/retailer/BillingPOS.tsx');

    expect(src).toContain('grid-cols-[repeat(auto-fill,minmax(min(100%,140px),1fr))]');
    expect(src).toContain('mt-3 pt-2 border-t border-slate-800 flex flex-wrap items-center justify-between gap-1.5 tabular-nums min-w-0');
    expect(src).toContain('flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 tabular-nums min-w-0 overflow-hidden');
  });

  it('ensures RetailerDashboard low-stock product cards do not force 300px horizontal overflow', () => {
    const src = readComponent('src/components/retailer/RetailerDashboard.tsx');

    expect(src).not.toContain('minmax(300px,1fr)');
    expect(src).toContain('minmax(min(100%,260px),1fr)');
    expect(src).toContain('flex flex-wrap items-center justify-between gap-3 group min-w-0 overflow-hidden');
  });

  it('ensures StockThresholdAlertBanner and CriticalAlertsPanel cards wrap headers, SKUs, and stock badges cleanly', () => {
    const bannerSrc = readComponent('src/components/retailer/StockThresholdAlertBanner.tsx');
    expect(bannerSrc).toContain('flex flex-wrap items-start justify-between gap-2.5');
    expect(bannerSrc).toContain('flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-800/60');

    const alertsSrc = readComponent('src/components/retailer/CriticalAlertsPanel.tsx');
    expect(alertsSrc).toContain('flex flex-wrap items-start justify-between gap-3');
    expect(alertsSrc).toContain('inline-flex max-w-full flex-wrap items-center gap-1 tabular-nums');
  });

  it('ensures WholesalerPortal has mobile PO cards and wrapped catalog/shared-stock cards', () => {
    const src = readComponent('src/components/wholesaler/WholesalerPortal.tsx');

    expect(src).toContain('grid grid-cols-1 gap-3 md:hidden');
    expect(src).toContain('hidden md:block overflow-x-auto');
    expect(src).toContain('p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs flex flex-wrap justify-between items-center gap-2 min-w-0 tabular-nums');
    expect(src).toContain('p-3.5 rounded-xl bg-slate-800/70 border border-slate-700/80 flex flex-wrap items-center justify-between gap-2.5 min-w-0 overflow-hidden');
  });
});
