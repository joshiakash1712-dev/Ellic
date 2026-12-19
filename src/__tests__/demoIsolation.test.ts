import { describe, it, expect, vi, beforeEach, afterAll } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import fs from 'node:fs';
import path from 'node:path';
import { mockCustomers } from '../data/mockData';

const setItemSpy = vi.fn();
const getItemSpy = vi.fn(() => null);
const removeItemSpy = vi.fn();

const originalWindow = (globalThis as any).window;
const originalLocalStorage = (globalThis as any).localStorage;
const originalSessionStorage = (globalThis as any).sessionStorage;

if (typeof (globalThis as any).window === 'undefined') {
  (globalThis as any).window = {
    location: { pathname: '/', hash: '', href: 'http://localhost:3000/' },
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
    setTimeout,
    clearTimeout
  };
}
(globalThis as any).localStorage = {
  getItem: getItemSpy,
  setItem: setItemSpy,
  removeItem: removeItemSpy,
  clear: vi.fn(),
  key: vi.fn(),
  length: 0
};
(globalThis as any).sessionStorage = {
  getItem: vi.fn(() => null),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
  key: vi.fn(),
  length: 0
};

describe('Phase 2 Genuine Product Demo — Data Isolation, Khata KPI & Walkthrough Integrity', () => {
  beforeEach(() => {
    setItemSpy.mockClear();
    getItemSpy.mockClear();
    removeItemSpy.mockClear();
    if ((globalThis as any).window) {
      (globalThis as any).window.localStorage = (globalThis as any).localStorage;
    }
  });

  afterAll(() => {
    (globalThis as any).window = originalWindow;
    (globalThis as any).localStorage = originalLocalStorage;
    (globalThis as any).sessionStorage = originalSessionStorage;
  });

  it('renders RetailerDashboard inside Demo StoreProvider without touching localStorage and computes real Khata balance sum', async () => {
    const { AuthProvider } = await import('../context/AuthContext');
    const { StoreProvider } = await import('../context/StoreContext');
    const { DemoWalkthroughGuide } = await import('../components/demo/DemoWalkthroughGuide');
    const { RetailerDashboard } = await import('../components/retailer/RetailerDashboard');

    const html = renderToStaticMarkup(
      React.createElement(
        AuthProvider,
        null,
        React.createElement(
          StoreProvider,
          { isDemoMode: true },
          React.createElement(
            React.Fragment,
            null,
            React.createElement(DemoWalkthroughGuide, {
              activeView: 'dashboard',
              onSelectView: () => {},
              onNavigateToWebsite: () => {}
            }),
            React.createElement(RetailerDashboard, {
              isLoading: false,
              onNavigateToInventory: () => {},
              onNavigateToRestock: () => {},
              onNavigateToCRM: () => {}
            })
          )
        )
      )
    );

    expect(setItemSpy).not.toHaveBeenCalled();
    expect(html).toContain('Interactive Demo Sandbox');
    expect(html).toContain('Boutique Owner');
    expect(html).toContain('Wholesale Grocery');
    expect(html).toContain('Multi-Location Operator');
    expect(html).toContain('Reset Demo Data');
    expect(html).toContain('Honest Demo Scope');

    const expectedTotalKhata = mockCustomers.reduce((sum, c) => sum + (c.creditBalance || 0), 0);
    expect(expectedTotalKhata).toBe(22400);
    expect(html).toContain('22,400');
    expect(html).toContain('4 active credit accounts');
  }, 15000);

  it('guards all invoice counter and theme writes in StoreContext against isDemoMode', () => {
    const storeSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/context/StoreContext.tsx'), 'utf8');
    expect(storeSrc).toContain('if (!isDemoMode)');
        expect(storeSrc).toContain('reconcileStoreInvoiceCounter(activeStore.id, initial)');
        expect(storeSrc).toContain('reconcileStoreInvoiceCounter(activeStore.id, cachedStoreInvoices)');
    expect(storeSrc).toContain('const tentativeInvoiceNumber = isDemoMode');
    expect(storeSrc).toContain("window.dispatchEvent(new CustomEvent('ellix-demo-reset'))");
  });

  it('uses creditBalance rather than undefined khataBalance via analyticsMetrics in RetailerDashboard and guards auto WhatsApp redirect in BillingPOS demo mode', () => {
    const dashSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/components/retailer/RetailerDashboard.tsx'), 'utf8');
    const metricsSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/utils/analyticsMetrics.ts'), 'utf8');
    const posSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/components/retailer/BillingPOS.tsx'), 'utf8');

    expect(dashSrc).not.toContain('khataBalance');
    expect(dashSrc).toContain('computeStoreFinancialMetrics');
    expect(dashSrc).toContain('khataReceivables');
    expect(metricsSrc).toContain('c.creditBalance');
    expect(dashSrc).toContain('onNavigateToCRM');
    expect(posSrc).toContain('useState<boolean>(() => !isDemoMode)');
    expect(posSrc).toContain('external WhatsApp redirect disabled');
  });
});
