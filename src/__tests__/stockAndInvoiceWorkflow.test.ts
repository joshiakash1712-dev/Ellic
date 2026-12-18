import fs from 'node:fs';
import path from 'node:path';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, it, expect, vi, beforeEach } from 'vitest';

const pdfSaveSpy = vi.fn();
const pdfTextSpy = vi.fn();
const autoTableSpy = vi.fn((doc: any, _opts?: any) => {
  doc.lastAutoTable = { finalY: 135 };
});

vi.mock('jspdf', () => {
  class MockJsPDF {
    internal = {
      pageSize: {
        getWidth: () => 210,
        getHeight: () => 297
      }
    };
    lastAutoTable = { finalY: 135 };
    setFillColor = vi.fn();
    setDrawColor = vi.fn();
    rect = vi.fn();
    roundedRect = vi.fn();
    setFont = vi.fn();
    setFontSize = vi.fn();
    setTextColor = vi.fn();
    text = pdfTextSpy;
    save = pdfSaveSpy;
  }
  return { jsPDF: MockJsPDF };
});

vi.mock('jspdf-autotable', () => ({
  default: (doc: any, opts: any) => autoTableSpy(doc, opts)
}));

import { InvoiceRenderer } from '../components/retailer/InvoiceRenderer';
import { exportSingleInvoicePDF } from '../utils/exportUtils';
import { calculateLineItemAndBillTotals, round2 } from '../utils/analyticsMetrics';
import { mockInvoiceTemplates, mockProducts, mockStores } from '../data/mockData';
import type { InvoiceTemplate, POSInvoice, Store } from '../types';

const customStore: Store = {
  ...mockStores[0],
  id: 'store-jalna-01',
  name: 'Ganesh Kirana & Supermart',
  ownerName: 'Ganesh Deshmukh',
  phone: '+91 98230 11223',
  email: 'billing@ganeshkirana.in',
  address: 'Shop 4, Main Station Road',
  city: 'Jalna',
  gstin: '27AAACGG1234K1Z9'
};

const baseInvoice: POSInvoice = {
  id: 'inv-workflow-01',
  invoiceNumber: 'INV-2026-1042',
  storeId: customStore.id,
  storeName: customStore.name,
  storeGSTIN: customStore.gstin,
  storeAddress: `${customStore.address}, ${customStore.city}`,
  customerId: 'cust-1',
  customerName: 'Prakash Kulkarni',
  customerPhone: '+91 99887 76655',
  cashierName: 'Aarav Joshi',
  date: '2026-12-15 14:30:00',
  isGSTInvoice: true,
  items: [
    {
      productId: mockProducts[0].id,
      productName: 'Premium Basmati Rice 5kg',
      quantity: 2,
      unitPrice: 500,
      discount: 0,
      taxRate: 12,
      taxAmount: 120,
      total: 1120
    }
  ],
  subtotal: 1000,
  discountTotal: 0,
  cgst: 60,
  sgst: 60,
  igst: 0,
  grandTotal: 1120,
  total: 1120,
  totalTax: 120,
  status: 'paid',
  paymentMethod: 'card',
  paymentStatus: 'paid',
  loyaltyPointsEarned: 11,
  loyaltyPointsRedeemed: 0
};

describe('Core Stock & Invoicing Workflow Verification', () => {
  beforeEach(() => {
    pdfSaveSpy.mockClear();
    pdfTextSpy.mockClear();
    autoTableSpy.mockClear();
  });

  it('1. Calculates accurate GST and Non-GST invoice totals with discounts and loyalty credits', () => {
    const prod = mockProducts[0];
    const gstResult = calculateLineItemAndBillTotals({
      items: [{ product: prod, quantity: 2, discountPercentage: 0, discountFlat: 20 }],
      billDiscountPercent: 5,
      flatDiscountAmount: 10,
      loyaltyPointsToRedeem: 15,
      isGSTInvoice: true,
      isCrew: false
    });

    const expectedTaxable = round2(gstResult.subtotal - gstResult.discountTotal);
    expect(gstResult.totalTax).toBe(round2(gstResult.cgst + gstResult.sgst));
    expect(gstResult.grandTotal).toBe(round2(expectedTaxable + gstResult.totalTax));

    const nonGstResult = calculateLineItemAndBillTotals({
      items: [{ product: prod, quantity: 2, discountPercentage: 0, discountFlat: 20 }],
      billDiscountPercent: 5,
      flatDiscountAmount: 10,
      loyaltyPointsToRedeem: 15,
      isGSTInvoice: false,
      isCrew: false
    });
    expect(nonGstResult.cgst).toBe(0);
    expect(nonGstResult.sgst).toBe(0);
    expect(nonGstResult.totalTax).toBe(0);
    expect(nonGstResult.grandTotal).toBe(round2(nonGstResult.subtotal - nonGstResult.discountTotal));
  });

  it('2. Renders InvoiceRenderer with real store identity (no hardcoded Chennai/Indore/Delhi defaults) across all 5 templates', () => {
    const templatesToTest: InvoiceTemplate[] = [
      ...mockInvoiceTemplates,
      {
        ...mockInvoiceTemplates[0],
        id: 'tpl-hw-test',
        templateStyle: 'a5_hardware_transport',
        paperSize: 'a5'
      }
    ];

    for (const tpl of templatesToTest) {
      const html = renderToStaticMarkup(
        React.createElement(InvoiceRenderer, {
          template: tpl,
          invoice: {
            ...baseInvoice,
            storeName: '',
            storeAddress: '',
            storeGSTIN: ''
          },
          store: customStore
        })
      );

      expect(html).toContain('Ganesh Kirana &amp; Supermart');
      expect(html).not.toContain('Chennai');
      expect(html).not.toContain('Indore');
      expect(html).not.toContain('New Delhi');
      expect(html).not.toContain('SK Trading');
      expect(html).not.toContain('Rohit Prasad');
      // Paid CARD invoice should show received grandTotal and Rs. 1120.00 lineTotal (not 1000.00 ex-tax)
      expect(html).toContain('1120.00');
    }
  });

  it('3. Renders Non-GST BILL OF SUPPLY, pending Khata Balance Due, and VOIDED INVOICE banner cleanly', () => {
    const tpl = mockInvoiceTemplates[0];

    const nonGstHtml = renderToStaticMarkup(
      React.createElement(InvoiceRenderer, {
        template: tpl,
        invoice: {
          ...baseInvoice,
          isGSTInvoice: false,
          cgst: 0,
          sgst: 0,
          igst: 0,
          totalTax: 0,
          grandTotal: 1000,
          total: 1000,
          items: [{ ...baseInvoice.items[0], taxRate: 0, taxAmount: 0, total: 1000 }]
        },
        store: customStore
      })
    );
    expect(nonGstHtml).toContain('BILL OF SUPPLY');
    expect(nonGstHtml).not.toContain('Tax Breakdown');

    const creditHtml = renderToStaticMarkup(
      React.createElement(InvoiceRenderer, {
        template: tpl,
        invoice: {
          ...baseInvoice,
          paymentMethod: 'credit',
          paymentStatus: 'pending'
        },
        store: customStore
      })
    );
    expect(creditHtml).toContain('Balance Due');
    expect(creditHtml).toContain('1120.00');
    expect(creditHtml).toContain('₹0.00');

    const voidHtml = renderToStaticMarkup(
      React.createElement(InvoiceRenderer, {
        template: tpl,
        invoice: {
          ...baseInvoice,
          status: 'voided'
        },
        store: customStore
      })
    );
    expect(voidHtml).toContain('VOIDED INVOICE');
  });

  it('4. Exports single customer PDF cleanly for GST, Non-GST, and Voided bills', () => {
    exportSingleInvoicePDF(baseInvoice, customStore, mockInvoiceTemplates[0]);
    expect(autoTableSpy).toHaveBeenCalledTimes(1);
    expect(pdfSaveSpy).toHaveBeenCalledWith('Invoice_INV-2026-1042.pdf');
    expect(pdfTextSpy).toHaveBeenCalledWith('TAX INVOICE', expect.any(Number), expect.any(Number), expect.any(Object));

    pdfSaveSpy.mockClear();
    pdfTextSpy.mockClear();
    exportSingleInvoicePDF(
      { ...baseInvoice, invoiceNumber: 'BOS-2026-09', isGSTInvoice: false, cgst: 0, sgst: 0 },
      customStore,
      null
    );
    expect(pdfSaveSpy).toHaveBeenCalledWith('Invoice_BOS-2026-09.pdf');
    expect(pdfTextSpy).toHaveBeenCalledWith('BILL OF SUPPLY', expect.any(Number), expect.any(Number), expect.any(Object));

    pdfSaveSpy.mockClear();
    pdfTextSpy.mockClear();
    exportSingleInvoicePDF({ ...baseInvoice, status: 'voided' }, customStore, null);
    expect(pdfTextSpy).toHaveBeenCalledWith('VOIDED INVOICE', expect.any(Number), expect.any(Number), expect.any(Object));
  });

  it('5. Enforces safety, UX onboarding, and zero anti-pattern regressions across core workflow files', () => {
    const read = (rel: string) => fs.readFileSync(path.resolve(process.cwd(), rel), 'utf8');

    const billingPos = read('src/components/retailer/BillingPOS.tsx');
    expect(billingPos).not.toMatch(/window\.open|window\.alert|https:\/\/ellic\.com/);
    expect(billingPos).toContain('1. Pick or Scan Products');
    expect(billingPos).toContain('2. Customer (Optional)');
    expect(billingPos).toContain('3. Choose Payment Method');
    expect(billingPos).toContain('Add Products in Inventory');

    const inventoryManager = read('src/components/retailer/InventoryManager.tsx');
    expect(inventoryManager).not.toContain("activeStore.clientId || 'client-001'");
    expect(inventoryManager).toContain('Add First Product');

    const quickAdd = read('src/components/retailer/QuickAddModal.tsx');
    expect(quickAdd).toContain('await createInvoice(');
    expect(quickAdd).toContain('View &amp; Print Bill');
    expect(quickAdd).not.toContain('27AABCE1234F1Z5');

    const dashboard = read('src/components/retailer/RetailerDashboard.tsx');
    expect(dashboard).not.toContain('Getting Started in 3 Simple Steps');
    expect(dashboard).not.toContain('Live Store Sync');
    expect(dashboard).not.toContain('Live POS Stream');
    expect(dashboard).not.toContain('Live Feed');
    expect(dashboard).not.toContain('0 Inactive');
    expect(dashboard).toContain('No products in catalog yet');

    const sidebar = read('src/components/common/Sidebar.tsx');
    expect(sidebar).toContain('Store Setup');
    expect(sidebar).toContain('Add your products');
    expect(sidebar).toContain('Create your first bill');
    expect(sidebar).toContain('Print, PDF & track GST');
    expect(sidebar).not.toContain("badge: 'UX'");
    expect(sidebar).not.toContain('Inventory Healthy');
    expect(sidebar).not.toContain('Verified Identity');

    const navbar = read('src/components/common/Navbar.tsx');
    expect(navbar).not.toContain('Support 24/7');
    expect(navbar).not.toContain('Subscription · Active');
    expect(navbar).not.toContain('LanguageSwitcher');
    expect(navbar).toContain('md:hidden flex items-center gap-1.5');

    const settingsModal = read('src/components/common/SettingsModal.tsx');
    expect(settingsModal).toContain('Theme & Language');
    expect(settingsModal).toContain('Profile & Account');
    expect(settingsModal).toContain('Keyboard Shortcuts');
    expect(settingsModal).toContain('LanguageSwitcher');
    expect(settingsModal).not.toContain('24/7 cloud sync');

    const reports = read('src/components/retailer/ReportsAnalytics.tsx');
    expect(reports).toContain('voidInvoice');
    expect(reports).not.toMatch(/window\.confirm|window\.alert|window\.open/);

    const barcodeModal = read('src/components/common/BarcodeScannerModal.tsx');
    expect(barcodeModal).toContain('inputMode="text"');
    expect(barcodeModal).not.toContain('pattern="[0-9]*"');

    const invoiceModal = read('src/components/common/InvoiceModal.tsx');
    expect(invoiceModal).toContain('exportSingleInvoicePDF');
    expect(invoiceModal).not.toMatch(/window\.open|https:\/\/ellic\.com/);

    const indexCss = read('src/index.css');
    expect(indexCss).toContain('#invoice-print-area');
    expect(indexCss).toContain('#barcode-print-area');
    expect(indexCss).toContain('.bg-\\[\\#0E1726\\],');
    expect(indexCss).toContain('.bg-\\[\\#070B14\\],');
    expect(indexCss).toContain('#keyboard-shortcuts-modal-overlay');
  });
});
