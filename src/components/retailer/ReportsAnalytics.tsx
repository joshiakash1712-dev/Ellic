import React, { useState, useMemo } from 'react';
import { useStore } from '../../context/StoreContext';
import { StockStatusBadge } from '../common/StockStatusBadge';
import { ReportsSkeleton } from '../common/skeletons/ReportsSkeleton';
import {
  BarChart3,
  Download,
  Calendar,
  FileSpreadsheet,
  FileText,
  DollarSign,
  TrendingUp,
  Percent,
  CheckCircle2,
  Package,
  AlertTriangle,
  Layers,
  Search,
  Filter,
  ArrowUpRight,
  ShieldCheck,
  Building2,
  Printer,
  Sparkles,
  X,
  CreditCard,
  Wallet,
  QrCode,
  Tag,
  Receipt,
  Eye,
  Ban,
  RotateCcw
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  CartesianGrid,
  Legend
} from 'recharts';
import {
  exportFinancialCSV,
  exportInventoryCSV,
  exportFinancialPDF,
  exportInventoryPDF,
  exportExecutiveAuditPDF,
  exportSingleInvoicePDF
} from '../../utils/exportUtils';
import { GrowthGraphs } from './GrowthGraphs';
import { ScrollChartReveal } from '../common/ScrollChartReveal';
import {
  computeStoreFinancialMetrics,
  filterInvoicesByPeriod,
  getPeriodBounds,
  getValidInvoices
} from '../../utils/analyticsMetrics';
import { InvoiceModal } from '../common/InvoiceModal';
import { POSInvoice, normalizeCanonicalRole } from '../../types';

export type ReportDateFilter = 'today' | 'yesterday' | '7days' | 'this_week' | 'this_month' | 'last_month' | 'all' | 'custom';

export interface ReportsAnalyticsProps {
  onNavigateToPOS?: () => void;
}

export const ReportsAnalytics: React.FC<ReportsAnalyticsProps> = ({ onNavigateToPOS }) => {
  const {
    invoices,
    products,
    activeStore,
    addAuditLog,
    addNotification,
    isDataLoading,
    voidInvoice,
    activeRole,
    invoiceTemplates
  } = useStore();

  const canVoidInvoices = ['super_admin', 'ellix_admin', 'client'].includes(normalizeCanonicalRole(activeRole));

  const [activeTab, setActiveTab] = useState<'sales' | 'growth' | 'gst' | 'profit' | 'inventory'>('sales');
  const [selectedPeriod, setSelectedPeriod] = useState<ReportDateFilter>('all');
  const [customStartDate, setCustomStartDate] = useState<string>('');
  const [customEndDate, setCustomEndDate] = useState<string>('');
  const [inventoryCategoryFilter, setInventoryCategoryFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [invoiceSearchQuery, setInvoiceSearchQuery] = useState('');
  const [showVoidedInvoices, setShowVoidedInvoices] = useState(false);
  const [selectedInvoiceForModal, setSelectedInvoiceForModal] = useState<POSInvoice | null>(null);
  const [confirmVoidId, setConfirmVoidId] = useState<string | null>(null);
  const [isVoiding, setIsVoiding] = useState(false);
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  // Custom Export Modal State
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [exportModalScope, setExportModalScope] = useState<'financial' | 'inventory' | 'gst' | 'executive'>('financial');
  const [exportModalFormat, setExportModalFormat] = useState<'pdf' | 'csv'>('pdf');
  const [exportModalPeriod, setExportModalPeriod] = useState<string>('All Time');
  const [exportModalCategory, setExportModalCategory] = useState<string>('All Categories');
  const [isExporting, setIsExporting] = useState(false);

  // Categories list
  const categories = useMemo(() => {
    const set = new Set<string>();
    products.forEach(p => {
      if (p.category) set.add(p.category);
    });
    return ['All', ...Array.from(set)];
  }, [products]);

  // Calculate clean date boundaries via canonical period engine
  const { dateRangeText } = useMemo(() => {
    const bounds = getPeriodBounds(selectedPeriod, customStartDate, customEndDate);
    const formatShort = (d: Date) =>
      d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

    if (selectedPeriod === 'today' && bounds.start) {
      return { dateRangeText: `Today · ${formatShort(bounds.start)}` };
    }
    if (selectedPeriod === 'yesterday' && bounds.start) {
      return { dateRangeText: `Yesterday · ${formatShort(bounds.start)}` };
    }
    if (selectedPeriod === 'all') {
      return { dateRangeText: 'All Recorded History' };
    }
    if (bounds.start && bounds.end) {
      return { dateRangeText: `${formatShort(bounds.start)} – ${formatShort(bounds.end)}` };
    }
    return { dateRangeText: 'Custom Date Range' };
  }, [selectedPeriod, customStartDate, customEndDate]);

  // Filtered non-voided invoices based on period
  const filteredInvoices = useMemo(
    () => filterInvoicesByPeriod(getValidInvoices(invoices, activeStore?.id), selectedPeriod, customStartDate, customEndDate),
    [invoices, activeStore?.id, selectedPeriod, customStartDate, customEndDate]
  );

  // Single Source of Truth Financial & Inventory Metrics
  const reportMetrics = useMemo(
    () =>
      computeStoreFinancialMetrics({
        invoices: filteredInvoices,
        products,
        customers: [],
        employees: [],
        restockOrders: [],
        storeId: activeStore?.id
      }),
    [filteredInvoices, products, activeStore?.id]
  );

  const totalSalesRevenue = reportMetrics.totalRevenue;
  const totalSubtotal = reportMetrics.totalSubtotal;
  const netTaxableSales = reportMetrics.netTaxableSales;
  const totalTaxCollected = reportMetrics.totalTaxCollected;
  const totalDiscounts = reportMetrics.totalDiscounts;

  const totalCostValuation = reportMetrics.inventoryCostValuation;
  const totalRetailValuation = reportMetrics.inventoryRetailValuation;
  const totalStockUnits = reportMetrics.totalStockUnits;
  const lowStockProducts = reportMetrics.lowStockProducts;

  // Real COGS & Gross Profit calculated from product purchase prices
  const estimatedCOGS = reportMetrics.actualCOGS;
  const grossProfit = reportMetrics.grossProfit;
  const grossMarginPercentage = Math.round(reportMetrics.grossMarginPct);

  const gstSlabReport = useMemo(
    () =>
      reportMetrics.gstSlabReport.map(s => ({
        rate: parseFloat(s.slab) || 0,
        taxRate: `${s.slab} GST Slab`,
        taxable: s.taxableValue,
        cgst: s.cgst,
        sgst: s.sgst,
        igst: 0,
        totalTax: s.totalTax
      })),
    [reportMetrics.gstSlabReport]
  );

  const paymentMethodData = useMemo(() => {
    const colors: Record<string, string> = {
      cash: '#10b981',
      upi: '#6366f1',
      card: '#3b82f6',
      bank_transfer: '#8b5cf6',
      credit: '#f43f5e',
      split: '#f59e0b'
    };
    return reportMetrics.paymentChannelData.map(ch => ({
      name: ch.label,
      value: Math.round(ch.amount),
      color: colors[ch.method] || '#94a3b8'
    }));
  }, [reportMetrics.paymentChannelData]);

  const categoryDistribution = useMemo(() => {
    const colors = ['#10b981', '#3b82f6', '#14b8a6', '#f59e0b', '#8b5cf6', '#ec4899', '#64748b'];
    return reportMetrics.categoryDistribution.map((c, idx) => ({
      name: c.category,
      value: Math.round(c.costValuation),
      color: colors[idx % colors.length]
    }));
  }, [reportMetrics.categoryDistribution]);

  // Filtered products for Inventory tab
  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const matchCat = inventoryCategoryFilter === 'All' || p.category === inventoryCategoryFilter;
      const matchSearch =
        searchQuery === '' ||
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (p.barcode && p.barcode.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (p.brand && p.brand.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchCat && matchSearch;
    });
  }, [products, inventoryCategoryFilter, searchQuery]);

  // Invoices for ledger display (supports search + optional voided toggle)
  const displayedInvoices = useMemo(() => {
    const baseStoreInvoices = showVoidedInvoices
      ? filterInvoicesByPeriod(
          invoices.filter(inv => !activeStore?.id || !inv.storeId || inv.storeId === activeStore.id),
          selectedPeriod,
          customStartDate,
          customEndDate
        )
      : filteredInvoices;
    const q = invoiceSearchQuery.trim().toLowerCase();
    if (!q) return baseStoreInvoices;
    return baseStoreInvoices.filter(inv =>
      (inv.invoiceNumber || '').toLowerCase().includes(q) ||
      (inv.customerName || '').toLowerCase().includes(q) ||
      (inv.customerPhone || '').toLowerCase().includes(q) ||
      (inv.paymentMethod || '').toLowerCase().includes(q)
    );
  }, [filteredInvoices, invoices, activeStore?.id, showVoidedInvoices, selectedPeriod, customStartDate, customEndDate, invoiceSearchQuery]);

  const handleDownloadInvoicePDF = (inv: POSInvoice) => {
    const matchedTemplate =
      invoiceTemplates.find(t => t.id === inv.templateId) ||
      invoiceTemplates.find(t => t.isDefault) ||
      invoiceTemplates[0];
    exportSingleInvoicePDF(inv, activeStore, matchedTemplate);
    showNotice(`Downloaded PDF for Invoice #${inv.invoiceNumber}`);
  };

  const handleConfirmVoidInvoice = async (inv: POSInvoice) => {
    if (!canVoidInvoices || isVoiding) return;
    setIsVoiding(true);
    try {
      await voidInvoice(inv.id, true);
      setConfirmVoidId(null);
      showNotice(`Invoice #${inv.invoiceNumber} voided and stock restored.`);
    } catch (err: any) {
      showNotice(err?.message || 'Unable to void invoice.');
    } finally {
      setIsVoiding(false);
    }
  };

  // Handlers for Instant Quick Exports
  const handleQuickExportFinancialPDF = () => {
    if (!activeStore) {
      showNotice('Please select or create an active store before exporting.');
      return;
    }
    exportFinancialPDF(filteredInvoices, activeStore, selectedPeriod === 'all' ? 'All Time' : selectedPeriod.toUpperCase());
    addAuditLog('Financial Report Exported (PDF)', `Exported ${filteredInvoices.length} invoices financial ledger as PDF`);
    addNotification({
      title: 'Financial PDF Generated',
      message: `Downloaded comprehensive financial statement with GSTR-1 ledger for ${activeStore.name}.`,
      category: 'system',
      linkModule: 'retailer'
    });
    showNotice('Downloaded Financial Statement (PDF)');
  };

  const handleQuickExportFinancialCSV = () => {
    if (!activeStore) {
      showNotice('Please select or create an active store before exporting.');
      return;
    }
    exportFinancialCSV(filteredInvoices, activeStore, selectedPeriod === 'all' ? 'All Time' : selectedPeriod.toUpperCase());
    addAuditLog('Financial Report Exported (CSV)', `Exported ${filteredInvoices.length} invoices to Excel/CSV`);
    addNotification({
      title: 'Financial CSV Generated',
      message: `Downloaded Excel-compatible sales ledger CSV with ${filteredInvoices.length} records.`,
      category: 'system',
      linkModule: 'retailer'
    });
    showNotice('Exported Financial & Sales Ledger (CSV)');
  };

  const handleQuickExportInventoryPDF = () => {
    if (!activeStore) {
      showNotice('Please select or create an active store before exporting.');
      return;
    }
    exportInventoryPDF(filteredProducts, activeStore, { filterCategory: inventoryCategoryFilter });
    addAuditLog('Inventory Valuation Exported (PDF)', `Exported valuation ledger for ${filteredProducts.length} items as PDF`);
    addNotification({
      title: 'Inventory Valuation PDF Generated',
      message: `Downloaded inventory valuation audit statement (${filteredProducts.length} SKUs).`,
      category: 'system',
      linkModule: 'retailer'
    });
    showNotice('Downloaded Inventory Valuation Statement (PDF)');
  };

  const handleQuickExportInventoryCSV = () => {
    if (!activeStore) {
      showNotice('Please select or create an active store before exporting.');
      return;
    }
    exportInventoryCSV(filteredProducts, activeStore, inventoryCategoryFilter);
    addAuditLog('Inventory Valuation Exported (CSV)', `Exported ${filteredProducts.length} products stock ledger to CSV`);
    addNotification({
      title: 'Inventory CSV Generated',
      message: `Downloaded Excel-compatible stock valuation ledger CSV with ${filteredProducts.length} SKUs.`,
      category: 'system',
      linkModule: 'retailer'
    });
    showNotice('Exported Inventory Valuation Ledger (CSV)');
  };

  const handleQuickExportExecutivePDF = () => {
    if (!activeStore) {
      showNotice('Please select or create an active store before exporting.');
      return;
    }
    exportExecutiveAuditPDF(filteredInvoices, products, activeStore);
    addAuditLog('Executive Business Audit Exported (PDF)', `Downloaded combined financial & inventory audit for ${activeStore.name}`);
    addNotification({
      title: 'Executive Audit Generated',
      message: `Generated All-in-One Executive Financial and Inventory snapshot PDF.`,
      category: 'system',
      linkModule: 'retailer'
    });
    showNotice('Downloaded Executive Business Audit (PDF)');
  };

  // Custom Studio Export Handler
  const handleExecuteModalExport = () => {
    if (!activeStore) {
      showNotice('Please select or create an active store before exporting.');
      return;
    }
    setIsExporting(true);
    const modalPeriodKey =
      exportModalPeriod === 'Today'
        ? 'today'
        : exportModalPeriod === 'Last 7 Days'
        ? '7days'
        : exportModalPeriod === 'Current Month'
        ? 'this_month'
        : 'all';
    const exportInvoices = filterInvoicesByPeriod(
      getValidInvoices(invoices, activeStore?.id),
      modalPeriodKey
    );

    setTimeout(() => {
      if (exportModalScope === 'financial' || exportModalScope === 'gst') {
        if (exportModalFormat === 'pdf') {
          exportFinancialPDF(exportInvoices, activeStore, exportModalPeriod);
        } else {
          exportFinancialCSV(exportInvoices, activeStore, exportModalPeriod);
        }
        addAuditLog(
          `Custom Financial Export (${exportModalFormat.toUpperCase()})`,
          `Generated ${exportModalScope} statement in ${exportModalFormat.toUpperCase()} format`
        );
      } else if (exportModalScope === 'inventory') {
        const catFilter = exportModalCategory === 'All Categories' ? 'All' : exportModalCategory;
        if (exportModalFormat === 'pdf') {
          exportInventoryPDF(products, activeStore, { filterCategory: catFilter });
        } else {
          exportInventoryCSV(products, activeStore, catFilter);
        }
        addAuditLog(
          `Custom Inventory Export (${exportModalFormat.toUpperCase()})`,
          `Generated inventory valuation ledger in ${exportModalFormat.toUpperCase()} format`
        );
      } else if (exportModalScope === 'executive') {
        if (exportModalFormat === 'pdf') {
          exportExecutiveAuditPDF(exportInvoices, products, activeStore);
        } else {
          exportFinancialCSV(exportInvoices, activeStore, 'Executive Snapshot');
        }
        addAuditLog(
          `Executive Business Audit Export (${exportModalFormat.toUpperCase()})`,
          `Downloaded full enterprise summary`
        );
      }

      setIsExporting(false);
      setIsExportModalOpen(false);
      showNotice(`Successfully generated & downloaded ${exportModalScope.toUpperCase()} ${exportModalFormat.toUpperCase()} file`);
    }, 600);
  };

  const showNotice = (msg: string) => {
    setExportNotice(msg);
    setTimeout(() => setExportNotice(null), 4000);
  };

  if (isDataLoading) {
    return <ReportsSkeleton />;
  }

  return (
    <div key="reports-ready" className="space-y-6 ellix-fade-in">
      
      {/* Top Banner & Multi-Format Export Command Center */}
      <div className="p-5 sm:p-6 rounded-xl bg-[#121826] border border-slate-800 shadow-lg flex flex-col lg:flex-row items-start lg:items-center justify-between gap-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
              <BarChart3 className="w-5 h-5" />
            </span>
            <h2 className="text-xl font-black text-white tracking-tight">
              Reports & Business Intelligence
            </h2>
          </div>
          <p className="text-xs text-slate-400 max-w-2xl leading-relaxed">
            Generate and export verified financial statements, GSTR-1 compliant tax ledgers, profit & loss analytics, and inventory valuation ledgers for <span className="text-slate-200 font-semibold">{activeStore?.name || 'your store'}</span>.
          </p>
        </div>

        {/* Global Export Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto">
          {/* Quick PDF Dropdown / Button */}
          <div className="flex items-center rounded-lg bg-slate-800 border border-slate-700/80 p-1">
            <button
              id="export-financial-pdf-btn"
              onClick={handleQuickExportFinancialPDF}
              className="px-3 py-1.5 rounded-lg text-xs font-bold text-slate-200 hover:text-white hover:bg-slate-700/80 flex items-center gap-1.5 transition-all"
              title="Download formatted Financial & Sales PDF with GSTR-1 ledger"
            >
              <FileText className="w-3.5 h-3.5 text-emerald-400" />
              <span>Financial PDF</span>
            </button>
            <span className="w-px h-4 bg-slate-700" />
            <button
              id="export-inventory-pdf-btn"
              onClick={handleQuickExportInventoryPDF}
              className="px-3 py-1.5 rounded-lg text-xs font-bold text-slate-200 hover:text-white hover:bg-slate-700/80 flex items-center gap-1.5 transition-all"
              title="Download formatted Inventory Valuation & Stock Ledger PDF"
            >
              <Package className="w-3.5 h-3.5 text-blue-400" />
              <span>Inventory PDF</span>
            </button>
          </div>

          {/* Quick CSV Dropdown / Button */}
          <div className="flex items-center rounded-lg bg-slate-800 border border-slate-700/80 p-1">
            <button
              id="export-financial-csv-btn"
              onClick={handleQuickExportFinancialCSV}
              className="px-3 py-1.5 rounded-lg text-xs font-bold text-slate-200 hover:text-white hover:bg-slate-700/80 flex items-center gap-1.5 transition-all"
              title="Download Excel / CSV spreadsheet with invoice transactions"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
              <span>Sales CSV</span>
            </button>
            <span className="w-px h-4 bg-slate-700" />
            <button
              id="export-inventory-csv-btn"
              onClick={handleQuickExportInventoryCSV}
              className="px-3 py-1.5 rounded-lg text-xs font-bold text-slate-200 hover:text-white hover:bg-slate-700/80 flex items-center gap-1.5 transition-all"
              title="Download Excel / CSV spreadsheet with stock levels and cost basis"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-blue-400" />
              <span>Stock CSV</span>
            </button>
          </div>

          {/* Custom Export Studio Modal Button */}
          <button
            id="open-custom-export-studio-btn"
            onClick={() => setIsExportModalOpen(true)}
            className="px-4 py-2 rounded-lg bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-extrabold shadow-md shadow-emerald-600/20 flex items-center gap-2 transition-all shrink-0 active:scale-[0.98]"
          >
            <Download className="w-4 h-4" />
            <span>Export Studio</span>
          </button>
        </div>
      </div>

      {/* Dynamic Success Alert Banner */}
      {exportNotice && (
        <div className="bg-emerald-500/10 border border-emerald-500/30 p-3.5 rounded-xl text-xs text-emerald-400 font-bold flex items-center justify-between shadow-lg">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
            <span>{exportNotice}</span>
          </div>
          <span className="text-[10px] text-slate-400 font-mono">Ready in downloads</span>
        </div>
      )}

      {/* Period Filter & Navigation Tabs */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-[#121826] p-2 rounded-xl border border-slate-800 shadow-lg">
        
        {/* Sub-module View Tabs */}
        <div className="flex flex-wrap sm:flex-nowrap gap-1.5 flex-1">
          {[
            { id: 'sales', label: 'Sales & Revenue', icon: TrendingUp },
            { id: 'growth', label: 'Growth & Traction', icon: Sparkles },
            { id: 'gst', label: 'GST GSTR-1 Ledger', icon: Percent },
            { id: 'profit', label: 'Profit & Loss (P&L)', icon: DollarSign },
            { id: 'inventory', label: 'Inventory Valuation', icon: Package }
          ].map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`report-tab-${tab.id}`}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex-1 min-w-[120px] py-2.5 px-3 text-xs font-bold rounded-lg flex items-center justify-center gap-2 transition-all ${
                  isActive
                    ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/80'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Date Period Filter Pills */}
        <div className="flex flex-col gap-2 shrink-0">
          <div className="flex items-center gap-1 bg-[#0A0E1A] p-1 rounded-lg border border-slate-800 shrink-0 overflow-x-auto">
            {[
              { id: 'today', label: 'Today' },
              { id: 'yesterday', label: 'Yesterday' },
              { id: '7days', label: 'Last 7 Days' },
              { id: 'this_week', label: 'This Week' },
              { id: 'this_month', label: 'This Month' },
              { id: 'last_month', label: 'Last Month' },
              { id: 'all', label: 'All Time' },
              { id: 'custom', label: 'Custom' }
            ].map(p => (
              <button
                key={p.id}
                onClick={() => setSelectedPeriod(p.id as any)}
                className={`px-2.5 py-1 text-[11px] font-semibold rounded-lg transition-colors whitespace-nowrap ${
                  selectedPeriod === p.id
                    ? 'bg-slate-800 text-emerald-400 font-bold border border-slate-700'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          {/* Selected Date Boundaries Display & Custom Inputs */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs">
            <div className="flex items-center gap-1.5 text-slate-300 font-medium">
              <Calendar className="w-3.5 h-3.5 text-emerald-400" />
              <span>Showing: <strong className="text-white">{dateRangeText}</strong></span>
            </div>

            {selectedPeriod === 'custom' && (
              <div className="flex items-center gap-2">
                <input
                  type="date"
                  value={customStartDate}
                  onChange={e => setCustomStartDate(e.target.value)}
                  className="px-2 py-1 rounded-lg bg-[#0A0E1A] border border-slate-800 text-xs text-white focus:outline-none focus:border-emerald-500"
                />
                <span className="text-slate-500">to</span>
                <input
                  type="date"
                  value={customEndDate}
                  onChange={e => setCustomEndDate(e.target.value)}
                  className="px-2 py-1 rounded-lg bg-[#0A0E1A] border border-slate-800 text-xs text-white focus:outline-none focus:border-emerald-500"
                />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* High-Level Executive KPI Strip */}
      <div className="grid grid-cols-[repeat(auto-fit,minmax(210px,1fr))] gap-3.5 sm:gap-4 tabular-nums">
        
        {/* Total Billed Sales */}
        <div className="p-4 rounded-xl glass-panel glass-panel-interactive shadow-lg space-y-1 relative overflow-hidden group transition-all">
          <div className="absolute -top-10 -right-10 w-24 h-24 bg-emerald-500/10 rounded-full blur-xl pointer-events-none -z-10" />
          <div className="flex items-center justify-between text-slate-300 text-xs font-semibold">
            <span>Total Billed Sales</span>
            <DollarSign className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-black text-white">
            ₹{totalSalesRevenue.toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] text-emerald-400 font-medium flex items-center gap-1">
            <TrendingUp className="w-3 h-3" />
            <span>{filteredInvoices.length} bills in selected range</span>
          </div>
        </div>

        {/* GST Tax Collected */}
        <div className="p-4 rounded-xl glass-panel glass-panel-interactive shadow-lg space-y-1 relative overflow-hidden group transition-all">
          <div className="absolute -top-10 -right-10 w-24 h-24 bg-indigo-500/10 rounded-full blur-xl pointer-events-none -z-10" />
          <div className="flex items-center justify-between text-slate-300 text-xs font-semibold">
            <span>Total GST Collected</span>
            <Percent className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-2xl font-black text-indigo-300">
            ₹{totalTaxCollected.toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] text-slate-400">
            CGST + SGST tax liability
          </div>
        </div>

        {/* Estimated Profit */}
        <div className="p-4 rounded-xl glass-panel glass-panel-interactive shadow-lg space-y-1 relative overflow-hidden group transition-all">
          <div className="absolute -top-10 -right-10 w-24 h-24 bg-amber-500/10 rounded-full blur-xl pointer-events-none -z-10" />
          <div className="flex items-center justify-between text-slate-300 text-xs font-semibold">
            <span>Estimated Profit</span>
            <ArrowUpRight className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-black text-amber-400">
            ₹{Math.round(grossProfit).toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] text-slate-400 font-medium">
            ~{grossMarginPercentage}% estimated product margin
          </div>
        </div>

        {/* Product Cost Basis */}
        <div className="p-4 rounded-xl glass-panel glass-panel-interactive shadow-lg space-y-1 relative overflow-hidden group transition-all">
          <div className="absolute -top-10 -right-10 w-24 h-24 bg-blue-500/10 rounded-full blur-xl pointer-events-none -z-10" />
          <div className="flex items-center justify-between text-slate-300 text-xs font-semibold">
            <span>Product Cost Basis</span>
            <Package className="w-4 h-4 text-blue-400" />
          </div>
          <div className="text-2xl font-black text-blue-400">
            ₹{Math.round(totalCostValuation).toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] text-slate-400">
            {products.length} SKUs ({totalStockUnits.toLocaleString()} units)
          </div>
        </div>

      </div>

      {/* TAB 1: SALES & REVENUE */}
      {activeTab === 'sales' && (
        <div className="space-y-6">
          
          {/* Charts Row: Payment Methods & Category Revenue */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Payment Channel Breakdown */}
            <div className="lg:col-span-6 p-5 rounded-xl bg-[#121826] border border-slate-800 shadow-lg space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <Wallet className="w-4 h-4 text-emerald-400" />
                    <span>Payment Channel Distribution</span>
                  </h3>
                  <p className="text-[11px] text-slate-400">UPI, Card, Cash and Split settlement breakdown</p>
                </div>
                <button
                  onClick={handleQuickExportFinancialCSV}
                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs flex items-center gap-1 border border-slate-700"
                  title="Export Payment Ledger"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">CSV</span>
                </button>
              </div>

              {filteredInvoices.length === 0 ? (
                <div className="h-60 w-full rounded-xl bg-[#0A0E1A] border border-slate-800/80 flex flex-col items-center justify-center p-5 text-center space-y-2.5">
                  <Wallet className="w-7 h-7 text-slate-600" />
                  <div className="text-xs font-bold text-slate-200">No payment channel volume yet</div>
                  <p className="text-[11px] text-slate-400 max-w-xs">
                    UPI, Card, Cash, and Split totals appear automatically once counter bills are settled.
                  </p>
                </div>
              ) : (
                <ScrollChartReveal
                  className="h-60 w-full"
                  triggerKey={`sales-payment-${selectedPeriod}`}
                >
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={paymentMethodData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.4} />
                      <XAxis dataKey="name" stroke="#64748b" fontSize={11} tickLine={false} />
                      <YAxis stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} tickFormatter={v => `₹${v >= 1000 ? Math.round(v / 1000) + 'k' : v}`} />
                      <Tooltip
                        contentStyle={{ backgroundColor: '#121826', borderColor: '#334155', borderRadius: '12px', fontSize: '12px' }}
                        formatter={(val: any) => [`₹${Number(val).toLocaleString('en-IN')}`, 'Billed Volume']}
                      />
                      <Bar dataKey="value" fill="#10b981" radius={[8, 8, 0, 0]} isAnimationActive={false} />
                    </BarChart>
                  </ResponsiveContainer>
                </ScrollChartReveal>
              )}
            </div>

            {/* Inventory Category Value Share */}
            <div className="lg:col-span-6 p-5 rounded-xl bg-[#121826] border border-slate-800 shadow-lg space-y-4 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <Layers className="w-4 h-4 text-blue-400" />
                    <span>Inventory Capital Allocation</span>
                  </h3>
                  <p className="text-[11px] text-slate-400">Valuation share locked across product categories</p>
                </div>
                <button
                  onClick={handleQuickExportInventoryPDF}
                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs flex items-center gap-1 border border-slate-700"
                  title="Export Inventory PDF"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">PDF</span>
                </button>
              </div>

              {categoryDistribution.length === 0 ? (
                <div className="h-48 w-full rounded-xl bg-[#0A0E1A] border border-slate-800/80 flex flex-col items-center justify-center p-5 text-center space-y-2">
                  <Layers className="w-7 h-7 text-slate-600" />
                  <div className="text-xs font-bold text-slate-200">No inventory SKUs added yet</div>
                  <p className="text-[11px] text-slate-400 max-w-xs">
                    Add products to your inventory catalog to analyze capital allocation by category.
                  </p>
                </div>
              ) : (
                <ScrollChartReveal
                  className="h-48 w-full flex items-center justify-center"
                  triggerKey={`sales-category-${selectedPeriod}`}
                >
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={categoryDistribution}
                        cx="50%"
                        cy="50%"
                        innerRadius={45}
                        outerRadius={75}
                        paddingAngle={4}
                        dataKey="value"
                        isAnimationActive={false}
                      >
                        {categoryDistribution.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{ backgroundColor: '#121826', borderColor: '#334155', borderRadius: '12px', fontSize: '12px' }}
                        formatter={(val: any) => [`₹${Number(val).toLocaleString('en-IN')}`, 'Stock Valuation']}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </ScrollChartReveal>
              )}

              <div className="grid grid-cols-2 gap-2 text-[11px] pt-1 border-t border-slate-800 tabular-nums">
                {categoryDistribution.slice(0, 4).map((cat, i) => (
                  <div key={i} className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: cat.color }} />
                    <span className="text-slate-300 truncate">{cat.name}: <span className="font-bold text-white">₹{Math.round(cat.value/1000)}k</span></span>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* Detailed Billed Invoices Table */}
          <div className="p-4 sm:p-5 rounded-xl bg-[#121826] border border-slate-800 shadow-lg space-y-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <FileText className="w-4 h-4 text-emerald-400" />
                  <span>Recent POS Billing Invoices</span>
                </h3>
                <p className="text-xs text-slate-400">View, print, download PDF, or void bills with automatic stock restoration</p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={handleQuickExportFinancialCSV}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 flex items-center gap-1.5 transition-all"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Export Invoices CSV</span>
                </button>
                <button
                  onClick={handleQuickExportFinancialPDF}
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md shadow-emerald-600/20 flex items-center gap-1.5 transition-all"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Print Financial PDF</span>
                </button>
              </div>
            </div>

            {/* Search & Voided Toggle Bar */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 bg-[#0A0E1A] p-2.5 rounded-xl border border-slate-800">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="input-reports-invoice-search"
                  type="search"
                  value={invoiceSearchQuery}
                  onChange={e => setInvoiceSearchQuery(e.target.value)}
                  placeholder="Search invoices by bill number, customer name, or phone..."
                  className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#121826] border border-slate-800 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-500"
                />
              </div>
              <button
                type="button"
                onClick={() => setShowVoidedInvoices(prev => !prev)}
                className={`px-3 py-2 rounded-lg text-xs font-bold border transition-colors shrink-0 ${
                  showVoidedInvoices
                    ? 'bg-rose-500/15 border-rose-500/40 text-rose-300'
                    : 'bg-[#121826] border-slate-700 text-slate-300 hover:text-white'
                }`}
              >
                {showVoidedInvoices ? 'Hiding Voided: Off (Showing All)' : 'Show Voided Bills'}
              </button>
            </div>

            {/* Mobile Card Layout */}
            <div className="grid grid-cols-1 gap-3 md:hidden">
              {displayedInvoices.map(inv => {
                const totalTax = (inv.cgst || 0) + (inv.sgst || 0) + (inv.igst || 0);
                const isVoided = inv.status === 'voided';
                return (
                  <div
                    key={inv.id}
                    className={`p-3.5 rounded-xl border bg-[#0A0E1A] space-y-2.5 min-w-0 ${
                      isVoided ? 'border-rose-500/35 opacity-80' : 'border-slate-800'
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-mono font-bold text-white text-xs">{inv.invoiceNumber}</span>
                          {isVoided && (
                            <span className="px-1.5 py-0.5 rounded bg-rose-500/15 border border-rose-500/30 text-[10px] font-bold text-rose-300">
                              VOIDED
                            </span>
                          )}
                          {inv.isGSTInvoice === false && (
                            <span className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-[10px] font-semibold text-slate-300">
                              Non-GST
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-400 mt-0.5">{inv.date}</div>
                      </div>
                      <div className="text-right tabular-nums">
                        <div className={`text-sm font-black ${isVoided ? 'text-rose-400 line-through' : 'text-emerald-400'}`}>
                          ₹{inv.grandTotal.toLocaleString('en-IN')}
                        </div>
                        <div className="text-[10px] text-slate-400 uppercase font-bold">{inv.paymentMethod}</div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-300 pt-1 border-t border-slate-800/80">
                      <span className="font-semibold truncate">{inv.customerName || 'Walk-in Customer'}</span>
                      <span className="text-slate-400 tabular-nums">
                        {inv.items.length} items · Tax ₹{totalTax.toLocaleString('en-IN')}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      <button
                        type="button"
                        onClick={() => setSelectedInvoiceForModal(inv)}
                        className="flex-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-white flex items-center justify-center gap-1"
                      >
                        <Eye className="w-3.5 h-3.5 text-emerald-400" />
                        <span>View Bill</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDownloadInvoicePDF(inv)}
                        className="flex-1 px-2.5 py-1.5 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/30 text-xs font-bold text-emerald-300 flex items-center justify-center gap-1"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>PDF</span>
                      </button>
                      {canVoidInvoices && !isVoided && (
                        confirmVoidId === inv.id ? (
                          <div className="w-full flex items-center justify-between gap-2 p-2 rounded-lg bg-rose-500/10 border border-rose-500/30 text-[11px]">
                            <span className="text-rose-200 font-semibold">Void bill &amp; restore stock?</span>
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                disabled={isVoiding}
                                onClick={() => handleConfirmVoidInvoice(inv)}
                                className="px-2.5 py-1 rounded bg-rose-600 hover:bg-rose-500 text-white font-bold"
                              >
                                Confirm
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmVoidId(null)}
                                className="px-2 py-1 rounded bg-slate-800 text-slate-300 font-semibold"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmVoidId(inv.id)}
                            className="px-2.5 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-xs font-bold text-rose-300 flex items-center gap-1"
                          >
                            <Ban className="w-3.5 h-3.5" />
                            <span>Void</span>
                          </button>
                        )
                      )}
                    </div>
                  </div>
                );
              })}
              {displayedInvoices.length === 0 && (
                <div className="py-10 text-center space-y-3 bg-[#0A0E1A] rounded-xl border border-slate-800 p-4">
                  <Receipt className="w-8 h-8 text-emerald-400 mx-auto" />
                  <div className="text-sm font-bold text-white">
                    {invoiceSearchQuery ? 'No invoices match your search' : 'No sales yet'}
                  </div>
                  <p className="text-xs text-slate-400">
                    {invoiceSearchQuery
                      ? 'Clear your search query to view all recorded bills.'
                      : 'Your first bill will appear here as soon as you complete a sale in POS.'}
                  </p>
                  {invoiceSearchQuery ? (
                    <button
                      type="button"
                      onClick={() => setInvoiceSearchQuery('')}
                      className="px-3.5 py-2 rounded-lg bg-slate-800 text-slate-200 text-xs font-bold"
                    >
                      Clear Search
                    </button>
                  ) : onNavigateToPOS ? (
                    <button
                      type="button"
                      onClick={onNavigateToPOS}
                      className="px-4 py-2 rounded-lg bg-emerald-600 text-white text-xs font-bold"
                    >
                      Open POS Billing
                    </button>
                  ) : null}
                </div>
              )}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 font-bold uppercase text-[11px] tracking-wider">
                    <th className="pb-3">Invoice #</th>
                    <th className="pb-3">Date & Time</th>
                    <th className="pb-3">Customer</th>
                    <th className="pb-3">Payment</th>
                    <th className="pb-3">Items</th>
                    <th className="pb-3">Subtotal</th>
                    <th className="pb-3">GST Tax</th>
                    <th className="pb-3 text-right">Grand Total</th>
                    <th className="pb-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 tabular-nums">
                  {displayedInvoices.map((inv) => {
                    const totalTax = (inv.cgst || 0) + (inv.sgst || 0) + (inv.igst || 0);
                    const isVoided = inv.status === 'voided';
                    return (
                      <React.Fragment key={inv.id}>
                        <tr className={`hover:bg-slate-800/40 transition-colors ${isVoided ? 'opacity-65' : ''}`}>
                          <td className="py-3 font-mono font-bold text-white">
                            <div className="flex items-center gap-1.5">
                              <span>{inv.invoiceNumber}</span>
                              {isVoided && (
                                <span className="px-1.5 py-0.5 rounded bg-rose-500/15 border border-rose-500/30 text-[10px] font-sans text-rose-300">
                                  VOIDED
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="py-3 text-slate-400">{inv.date}</td>
                          <td className="py-3">
                            <span className="font-semibold text-slate-200">{inv.customerName || 'Walk-in Customer'}</span>
                            {inv.customerPhone && <span className="block text-[10px] text-slate-500">{inv.customerPhone}</span>}
                          </td>
                          <td className="py-3">
                            <span className="px-2 py-0.5 rounded-lg text-[10px] font-bold uppercase bg-slate-800 text-slate-300 border border-slate-700">
                              {inv.paymentMethod}
                            </span>
                          </td>
                          <td className="py-3 text-slate-300">{inv.items.length} items</td>
                          <td className="py-3 text-slate-300">₹{inv.subtotal.toLocaleString('en-IN')}</td>
                          <td className="py-3 text-slate-400">₹{totalTax.toLocaleString('en-IN')}</td>
                          <td className={`py-3 text-right font-black ${isVoided ? 'text-rose-400 line-through' : 'text-emerald-400'}`}>
                            ₹{inv.grandTotal.toLocaleString('en-IN')}
                          </td>
                          <td className="py-3 text-right whitespace-nowrap">
                            <div className="inline-flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => setSelectedInvoiceForModal(inv)}
                                className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-[11px] font-bold inline-flex items-center gap-1 transition-colors"
                                title="View, Print or Share Bill"
                              >
                                <Eye className="w-3 h-3 text-emerald-400" />
                                <span>View</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDownloadInvoicePDF(inv)}
                                className="px-2.5 py-1 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/30 text-[11px] font-bold inline-flex items-center gap-1 transition-colors"
                                title="Download Invoice PDF"
                              >
                                <Download className="w-3 h-3" />
                                <span>PDF</span>
                              </button>
                              {canVoidInvoices && !isVoided && (
                                <button
                                  type="button"
                                  onClick={() => setConfirmVoidId(confirmVoidId === inv.id ? null : inv.id)}
                                  className="px-2 py-1 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 text-[11px] font-bold inline-flex items-center gap-1 transition-colors"
                                  title="Void / Cancel Invoice & Restore Stock"
                                >
                                  <Ban className="w-3 h-3" />
                                  <span>Void</span>
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                        {canVoidInvoices && confirmVoidId === inv.id && (
                          <tr className="bg-rose-950/25">
                            <td colSpan={9} className="px-3 py-2.5">
                              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                                <span className="text-rose-200 font-semibold">
                                  Void invoice <strong>#{inv.invoiceNumber}</strong>? This restores sold stock quantities and reverses Khata / loyalty updates.
                                </span>
                                <div className="flex items-center gap-2">
                                  <button
                                    type="button"
                                    disabled={isVoiding}
                                    onClick={() => handleConfirmVoidInvoice(inv)}
                                    className="px-3 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white font-bold text-xs"
                                  >
                                    {isVoiding ? 'Voiding...' : 'Confirm Void & Restore Stock'}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setConfirmVoidId(null)}
                                    className="px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              </div>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    );
                  })}
                  {displayedInvoices.length === 0 && (
                    <tr>
                      <td colSpan={9} className="py-12 text-center">
                        <div className="max-w-xs mx-auto space-y-3">
                          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center mx-auto border border-emerald-500/20">
                            <Receipt className="w-6 h-6" />
                          </div>
                          <div>
                            <div className="text-sm font-bold text-white">
                              {invoiceSearchQuery ? 'No matching invoices' : 'No sales yet'}
                            </div>
                            <div className="text-xs text-slate-400 mt-1">
                              {invoiceSearchQuery
                                ? 'Clear your search query to show bills in this period.'
                                : 'Your first bill will appear here after a completed sale.'}
                            </div>
                          </div>
                          {invoiceSearchQuery ? (
                            <button
                              type="button"
                              onClick={() => setInvoiceSearchQuery('')}
                              className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold inline-flex items-center gap-1.5"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                              <span>Clear Search</span>
                            </button>
                          ) : onNavigateToPOS ? (
                            <button
                              onClick={onNavigateToPOS}
                              className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all shadow-md active:scale-95"
                            >
                              Open POS
                            </button>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      )}

      {/* TAB 2: GROWTH & TRACTION GRAPHS */}
      {activeTab === 'growth' && (
        <GrowthGraphs />
      )}

      {/* TAB 3: GST GSTR-1 SUMMARY */}
      {activeTab === 'gst' && (
        <div className="space-y-6">
          
          {/* Header Action & Summary info */}
          <div className="p-5 rounded-xl bg-[#121826] border border-slate-800 shadow-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
                <span>GSTR-1 Tax Return Compliance Statement</span>
              </h3>
              <p className="text-xs text-slate-400">
                GSTIN: <span className="font-mono text-slate-200 font-bold">{activeStore?.gstin || 'UNREGISTERED'}</span> • Ready for GST portal filing & CA audit
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleQuickExportFinancialCSV}
                className="px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-colors"
              >
                <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
                <span>Export GSTR-1 CSV</span>
              </button>
              <button
                onClick={handleQuickExportFinancialPDF}
                className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md shadow-emerald-600/20 flex items-center gap-1.5 transition-colors"
              >
                <Download className="w-4 h-4" />
                <span>Download GSTR-1 PDF</span>
              </button>
            </div>
          </div>

          {/* GST Slabs Table */}
          <div className="p-5 rounded-xl bg-[#121826] border border-slate-800 shadow-lg space-y-4">
            <h4 className="text-xs uppercase font-bold text-slate-400 tracking-wider">
              Output Tax Liability Breakdown by Slab
            </h4>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 font-bold uppercase text-[11px] tracking-wider">
                    <th className="pb-3">GST Tax Rate Slab</th>
                    <th className="pb-3">Taxable Turnover (₹)</th>
                    <th className="pb-3">CGST (₹)</th>
                    <th className="pb-3">SGST (₹)</th>
                    <th className="pb-3">IGST (₹)</th>
                    <th className="pb-3 text-right">Total Tax Liability (₹)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-mono tabular-nums">
                  {gstSlabReport.map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-800/30">
                      <td className="py-3 font-bold text-white font-sans">{row.taxRate}</td>
                      <td className="py-3">₹{row.taxable.toLocaleString('en-IN')}</td>
                      <td className="py-3">₹{row.cgst.toLocaleString('en-IN')}</td>
                      <td className="py-3">₹{row.sgst.toLocaleString('en-IN')}</td>
                      <td className="py-3 text-slate-500">₹{row.igst.toLocaleString('en-IN')}</td>
                      <td className="py-3 text-right font-bold text-emerald-400">₹{row.totalTax.toLocaleString('en-IN')}</td>
                    </tr>
                  ))}
                  {(() => {
                    const netTaxableTurnover = Number(
                      (gstSlabReport.length > 0
                        ? gstSlabReport.reduce((acc, row) => acc + row.taxable, 0)
                        : filteredInvoices.reduce(
                            (acc, inv) =>
                              acc +
                              Math.max(
                                0,
                                ((inv as any).taxableAmount ?? (inv.subtotal || 0) - (inv.discountTotal || 0))
                              ),
                            0
                          )
                      ).toFixed(2)
                    );
                    const invCgstTotal = Number(
                      filteredInvoices
                        .reduce((acc, inv) => acc + (inv.isGSTInvoice === false ? 0 : inv.cgst || 0), 0)
                        .toFixed(2)
                    );
                    const invSgstTotal = Number(
                      filteredInvoices
                        .reduce((acc, inv) => acc + (inv.isGSTInvoice === false ? 0 : inv.sgst || 0), 0)
                        .toFixed(2)
                    );
                    const invIgstTotal = Number(
                      filteredInvoices
                        .reduce((acc, inv) => acc + (inv.isGSTInvoice === false ? 0 : inv.igst || 0), 0)
                        .toFixed(2)
                    );
                    const slabCgstTotal = Number(
                      gstSlabReport.reduce((acc, row) => acc + row.cgst, 0).toFixed(2)
                    );
                    const slabSgstTotal = Number(
                      gstSlabReport.reduce((acc, row) => acc + row.sgst, 0).toFixed(2)
                    );
                    const slabIgstTotal = Number(
                      gstSlabReport.reduce((acc, row) => acc + row.igst, 0).toFixed(2)
                    );
                    const totalCgst = invCgstTotal > 0 || slabCgstTotal === 0 ? invCgstTotal : slabCgstTotal;
                    const totalSgst = invSgstTotal > 0 || slabSgstTotal === 0 ? invSgstTotal : slabSgstTotal;
                    const totalIgst = invIgstTotal > 0 || slabIgstTotal === 0 ? invIgstTotal : slabIgstTotal;
                    const totalGstLiability = Number((totalCgst + totalSgst + totalIgst).toFixed(2));

                    return (
                      <tr className="bg-[#0A0E1A]/60 font-bold text-white border-t-2 border-slate-700">
                        <td className="py-3.5 font-sans">TOTAL SUMMARY</td>
                        <td className="py-3.5">₹{netTaxableTurnover.toLocaleString('en-IN')}</td>
                        <td className="py-3.5">₹{totalCgst.toLocaleString('en-IN')}</td>
                        <td className="py-3.5">₹{totalSgst.toLocaleString('en-IN')}</td>
                        <td className="py-3.5 text-slate-500">₹{totalIgst.toLocaleString('en-IN')}</td>
                        <td className="py-3.5 text-right font-black text-emerald-400">
                          ₹{totalGstLiability.toLocaleString('en-IN')}
                        </td>
                      </tr>
                    );
                  })()}
                </tbody>
              </table>
            </div>
          </div>

          {/* Tax Slabs Chart */}
          <div className="p-5 rounded-xl bg-[#121826] border border-slate-800 shadow-lg space-y-4">
            <h4 className="text-xs uppercase font-bold text-slate-400 tracking-wider">
              Taxable Value Distribution vs Tax Liability
            </h4>
            <ScrollChartReveal
              className="h-64 w-full"
              triggerKey={`gst-slabs-${selectedPeriod}`}
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={gstSlabReport}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
                  <XAxis dataKey="taxRate" stroke="#64748b" fontSize={11} tickLine={false} />
                  <YAxis stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} tickFormatter={v => `₹${v/1000}k`} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#121826', borderColor: '#334155', borderRadius: '12px', fontSize: '12px' }}
                    formatter={(val: any) => [`₹${Number(val).toLocaleString('en-IN')}`, 'Value']}
                  />
                  <Legend />
                  <Bar dataKey="taxable" name="Taxable Value (₹)" fill="#3b82f6" radius={[6, 6, 0, 0]} isAnimationActive={false} />
                  <Bar dataKey="totalTax" name="Total GST (₹)" fill="#10b981" radius={[6, 6, 0, 0]} isAnimationActive={false} />
                </BarChart>
              </ResponsiveContainer>
            </ScrollChartReveal>
          </div>

        </div>
      )}

      {/* TAB 3: PROFIT & LOSS */}
      {activeTab === 'profit' && (
        <div className="space-y-6">
          
          <div className="p-5 rounded-xl bg-[#121826] border border-slate-800 shadow-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-amber-400" />
                <span>Profit & Loss Statement (P&L Estimation)</span>
              </h3>
              <p className="text-xs text-slate-400">
                Revenue vs Cost of Goods Sold (COGS) margin calculations
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleQuickExportFinancialCSV}
                className="px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-colors"
              >
                <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
                <span>Export P&L CSV</span>
              </button>
              <button
                onClick={handleQuickExportFinancialPDF}
                className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md shadow-emerald-600/20 flex items-center gap-1.5 transition-colors"
              >
                <Download className="w-4 h-4" />
                <span>Download P&L PDF</span>
              </button>
            </div>
          </div>

          {/* P&L Financial Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 tabular-nums">
            <div className="p-5 rounded-xl bg-[#121826] border border-slate-800 shadow-lg space-y-2">
              <span className="text-xs font-bold uppercase text-slate-400">1. Net Taxable Revenue</span>
              <div className="text-2xl font-black text-white">₹{Math.round(netTaxableSales).toLocaleString('en-IN')}</div>
              <p className="text-[11px] text-slate-400">Net billed sales after discounts, excluding GST</p>
            </div>

            <div className="p-5 rounded-xl bg-[#121826] border border-slate-800 shadow-lg space-y-2">
              <span className="text-xs font-bold uppercase text-slate-400">2. Cost of Goods Sold (COGS)</span>
              <div className="text-2xl font-black text-rose-400">₹{Math.round(estimatedCOGS).toLocaleString('en-IN')}</div>
              <p className="text-[11px] text-slate-400">Exact purchase cost basis of sold SKUs</p>
            </div>

            <div className="p-5 rounded-xl bg-[#121826] border border-slate-800 shadow-lg space-y-2">
              <span className="text-xs font-bold uppercase text-slate-400">3. Net Gross Profit</span>
              <div className="text-2xl font-black text-emerald-400">₹{Math.round(grossProfit).toLocaleString('en-IN')}</div>
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-400">
                <span className="px-2 py-0.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                  {grossMarginPercentage}% Gross Margin
                </span>
              </div>
            </div>
          </div>

          {/* P&L Ledger Breakdown */}
          <div className="p-5 rounded-xl bg-[#121826] border border-slate-800 shadow-lg space-y-4">
            <h4 className="text-xs uppercase font-bold text-slate-400 tracking-wider">
              Income & Expense Statement Ledger
            </h4>
            <div className="divide-y divide-slate-800/80 text-xs tabular-nums">
              <div className="py-3 flex items-center justify-between text-slate-300">
                <span className="font-semibold text-white">Gross Billed Merchandise Sales (Incl. GST)</span>
                <span className="font-mono font-bold text-white">₹{totalSalesRevenue.toLocaleString('en-IN')}</span>
              </div>
              <div className="py-3 flex items-center justify-between text-slate-400">
                <span>Promotional Discounts & Offers Applied</span>
                <span className="font-mono text-rose-400">- ₹{totalDiscounts.toLocaleString('en-IN')}</span>
              </div>
              <div className="py-3 flex items-center justify-between text-slate-400">
                <span>Less: GST Output Liability (Collected for Govt)</span>
                <span className="font-mono text-slate-400">- ₹{totalTaxCollected.toLocaleString('en-IN')}</span>
              </div>
              <div className="py-3 flex items-center justify-between text-slate-300 font-semibold bg-[#0A0E1A]/40 px-2 rounded-lg">
                <span className="text-slate-200">Net Operational Revenue (Subtotal ₹{totalSubtotal.toLocaleString('en-IN')} - Discounts)</span>
                <span className="font-mono text-white">₹{Math.round(netTaxableSales).toLocaleString('en-IN')}</span>
              </div>
              <div className="py-3 flex items-center justify-between text-slate-400">
                <span>Less: Cost of Wholesale Goods (COGS)</span>
                <span className="font-mono text-rose-400">- ₹{Math.round(estimatedCOGS).toLocaleString('en-IN')}</span>
              </div>
              <div className="py-3.5 flex items-center justify-between text-sm font-black bg-emerald-950/30 border border-emerald-500/20 px-3 rounded-xl">
                <span className="text-emerald-300">Net Gross Profit</span>
                <span className="font-mono text-emerald-400">₹{Math.round(grossProfit).toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>

        </div>
      )}

      {/* TAB 4: INVENTORY VALUATION */}
      {activeTab === 'inventory' && (
        <div className="space-y-6">
          
          {/* Inventory Valuation Header & Filter Controls */}
          <div className="p-5 rounded-xl bg-[#121826] border border-slate-800 shadow-lg flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Package className="w-5 h-5 text-blue-400" />
                <span>Inventory Valuation & Stock Health Ledger</span>
              </h3>
              <p className="text-xs text-slate-400 tabular-nums">
                Total Cost Valuation: <span className="font-bold text-white">₹{Math.round(totalCostValuation).toLocaleString('en-IN')}</span> • Potential Retail Realization: <span className="font-bold text-emerald-400">₹{Math.round(totalRetailValuation).toLocaleString('en-IN')}</span>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
              <button
                id="export-inventory-val-csv-btn"
                onClick={handleQuickExportInventoryCSV}
                className="px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-colors"
              >
                <FileSpreadsheet className="w-4 h-4 text-blue-400" />
                <span>Export Stock CSV</span>
              </button>
              <button
                id="export-inventory-val-pdf-btn"
                onClick={handleQuickExportInventoryPDF}
                className="px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow-md shadow-blue-600/20 flex items-center gap-1.5 transition-colors"
              >
                <Download className="w-4 h-4" />
                <span>Export Stock PDF</span>
              </button>
            </div>
          </div>

          {/* Search & Filter Bar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-[#121826] p-3 rounded-xl border border-slate-800 shadow-lg">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search products by name, brand, SKU or barcode..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#0A0E1A] border border-slate-800 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
              />
            </div>

            {/* Category Dropdown */}
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-slate-400 shrink-0" />
              <select
                value={inventoryCategoryFilter}
                onChange={e => setInventoryCategoryFilter(e.target.value)}
                className="px-3 py-2 rounded-lg bg-[#0A0E1A] border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-blue-500 font-semibold"
              >
                {categories.map(c => (
                  <option key={c} value={c}>{c === 'All' ? 'All Categories' : c}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Low Stock Warning Alert Strip if any */}
          {lowStockProducts.length > 0 && (
            <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />
                <div>
                  <h5 className="text-xs font-bold text-amber-300">
                    {lowStockProducts.length} Product(s) Below Minimum Threshold
                  </h5>
                  <p className="text-[11px] text-slate-300">
                    Restock orders recommended to prevent stock-outs during peak billing hours.
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  if (!activeStore) return;
                  setSearchQuery('');
                  setInventoryCategoryFilter('All');
                  exportInventoryPDF(lowStockProducts, activeStore, { onlyLowStock: true });
                }}
                className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-extrabold flex items-center gap-1 shrink-0"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export Low Stock List</span>
              </button>
            </div>
          )}

          {/* Inventory Valuation Ledger Table */}
          <div className="p-5 rounded-xl bg-[#121826] border border-slate-800 shadow-lg space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-xs uppercase font-bold text-slate-400 tracking-wider">
                Product Valuation & Unit Stock Ledger ({filteredProducts.length} Items)
              </h4>
              <span className="text-xs text-slate-400">
                Showing {filteredProducts.length} of {products.length} catalog items
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 font-bold uppercase text-[11px] tracking-wider">
                    <th className="pb-3">Product / SKU</th>
                    <th className="pb-3">Category</th>
                    <th className="pb-3">Stock Units</th>
                    <th className="pb-3">Unit Cost</th>
                    <th className="pb-3">Selling Price</th>
                    <th className="pb-3">Cost Valuation</th>
                    <th className="pb-3">Retail Valuation</th>
                    <th className="pb-3 text-right">Stock Health</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-mono tabular-nums">
                  {filteredProducts.map(p => {
                    const costVal = p.purchasePrice * p.stock;
                    const retailVal = p.sellingPrice * p.stock;

                    return (
                      <tr key={p.id} className="hover:bg-slate-800/30 font-sans">
                        <td className="py-3">
                          <div className="font-bold text-white">{p.name}</div>
                          <div className="text-[10px] text-slate-500 font-mono">
                            {p.barcode ? `SKU: ${p.barcode}` : `ID: ${p.id}`} {p.brand && `• ${p.brand}`}
                          </div>
                        </td>
                        <td className="py-3 text-slate-300">{p.category}</td>
                        <td className="py-3 font-mono font-semibold text-white">
                          {p.stock} <span className="text-[10px] text-slate-500 font-normal">{p.unit}</span>
                        </td>
                        <td className="py-3 font-mono text-slate-300">₹{p.purchasePrice.toFixed(2)}</td>
                        <td className="py-3 font-mono text-slate-300">₹{p.sellingPrice.toFixed(2)}</td>
                        <td className="py-3 font-mono font-semibold text-blue-400">
                          ₹{Math.round(costVal).toLocaleString('en-IN')}
                        </td>
                        <td className="py-3 font-mono font-semibold text-emerald-400">
                          ₹{Math.round(retailVal).toLocaleString('en-IN')}
                        </td>
                        <td className="py-3 text-right font-sans">
                          <StockStatusBadge stock={p.stock} size="sm" />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      )}

      {/* ========================================================================= */}
      {/* CUSTOM EXPORT STUDIO DIALOG MODAL */}
      {/* ========================================================================= */}
      {isExportModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#0A0E1A]/80 backdrop-blur-md">
          <div className="relative w-full max-w-xl rounded-2xl bg-[#161D2C] border border-slate-800 p-5 sm:p-6 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <span className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                  <Download className="w-5 h-5" />
                </span>
                <div>
                  <h3 className="text-base font-black text-white">
                    Export Studio & Document Generator
                  </h3>
                  <p className="text-xs text-slate-400">
                    Generate customized financial reports and inventory audit files
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsExportModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form Controls */}
            <div className="space-y-4 text-xs">
              
              {/* 1. Report Scope Selection */}
              <div className="space-y-1.5">
                <label className="font-bold text-slate-300 block">1. Select Report Dataset</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {[
                    { id: 'financial', label: 'Financial & POS Sales', desc: 'Itemized receipts & revenues' },
                    { id: 'gst', label: 'GST GSTR-1 Ledger', desc: 'Slab-wise tax liability breakdown' },
                    { id: 'inventory', label: 'Inventory Valuation', desc: 'Cost basis, retail price & stock' },
                    { id: 'executive', label: 'Executive Business Audit', desc: 'All-in-one financial & stock snapshot' }
                  ].map(scope => (
                    <button
                      key={scope.id}
                      type="button"
                      onClick={() => setExportModalScope(scope.id as any)}
                      className={`p-3 rounded-xl text-left border transition-all ${
                        exportModalScope === scope.id
                          ? 'bg-emerald-500/15 border-emerald-500/50 text-white shadow-sm'
                          : 'bg-[#0A0E1A]/60 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                      }`}
                    >
                      <div className="font-bold text-xs flex items-center justify-between">
                        <span>{scope.label}</span>
                        {exportModalScope === scope.id && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                      </div>
                      <div className="text-[10px] text-slate-400 mt-0.5">{scope.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* 2. File Format Selection */}
              <div className="space-y-1.5">
                <label className="font-bold text-slate-300 block">2. Output File Format</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setExportModalFormat('pdf')}
                    className={`p-3 rounded-xl border flex items-center gap-3 transition-all ${
                      exportModalFormat === 'pdf'
                        ? 'bg-emerald-500/15 border-emerald-500/50 text-white'
                        : 'bg-[#0A0E1A]/60 border-slate-800 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    <FileText className={`w-5 h-5 ${exportModalFormat === 'pdf' ? 'text-emerald-400' : 'text-slate-500'}`} />
                    <div className="text-left">
                      <div className="font-bold text-xs">PDF Document</div>
                      <div className="text-[10px] text-slate-400">Formal letterhead with metrics & tables</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setExportModalFormat('csv')}
                    className={`p-3 rounded-xl border flex items-center gap-3 transition-all ${
                      exportModalFormat === 'csv'
                        ? 'bg-emerald-500/15 border-emerald-500/50 text-white'
                        : 'bg-[#0A0E1A]/60 border-slate-800 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    <FileSpreadsheet className={`w-5 h-5 ${exportModalFormat === 'csv' ? 'text-emerald-400' : 'text-slate-500'}`} />
                    <div className="text-left">
                      <div className="font-bold text-xs">CSV / Excel File</div>
                      <div className="text-[10px] text-slate-400">Raw rows compatible with Excel & Tally</div>
                    </div>
                  </button>
                </div>
              </div>

              {/* 3. Scope Filters (Date or Category) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-400 text-[11px]">Time Range</label>
                  <select
                    value={exportModalPeriod}
                    onChange={e => setExportModalPeriod(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-[#0A0E1A] border border-slate-800 text-xs text-white focus:outline-none focus:border-emerald-500"
                  >
                    <option value="All Time">All Time Records</option>
                    <option value="Current Month">Current Month ({new Date().toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })})</option>
                    <option value="Last 7 Days">Last 7 Days</option>
                    <option value="Today">Today Only</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-400 text-[11px]">Category Scope</label>
                  <select
                    value={exportModalCategory}
                    onChange={e => setExportModalCategory(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-[#0A0E1A] border border-slate-800 text-xs text-white focus:outline-none focus:border-emerald-500"
                  >
                    <option value="All Categories">All Categories</option>
                    {categories.filter(c => c !== 'All').map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Target File Summary Card */}
              <div className="p-3 rounded-xl bg-[#0A0E1A] border border-slate-800 flex items-center justify-between text-xs tabular-nums">
                <div className="space-y-0.5">
                  <span className="text-[10px] uppercase font-bold text-slate-400">Store / Outlet</span>
                  <div className="font-bold text-white">{activeStore?.name || 'Store'} ({activeStore?.gstin || 'UNREGISTERED'})</div>
                </div>
                <div className="text-right space-y-0.5">
                  <span className="text-[10px] uppercase font-bold text-slate-400">Records to Compile</span>
                  <div className="font-mono font-bold text-emerald-400">
                    {exportModalScope === 'inventory' ? `${products.length} SKUs` : `${invoices.length} Invoices`}
                  </div>
                </div>
              </div>

            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setIsExportModalOpen(false)}
                className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs transition-colors"
              >
                Cancel
              </button>

              <button
                id="generate-and-download-export-btn"
                type="button"
                disabled={isExporting}
                onClick={handleExecuteModalExport}
                className="px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-extrabold text-xs shadow-md shadow-emerald-600/20 flex items-center gap-2 transition-all active:scale-[0.98]"
              >
                {isExporting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Compiling Report...</span>
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4" />
                    <span>Generate & Download</span>
                  </>
                )}
              </button>
            </div>

          </div>
        </div>
      )}

      <InvoiceModal
        invoice={selectedInvoiceForModal}
        isOpen={Boolean(selectedInvoiceForModal)}
        onClose={() => setSelectedInvoiceForModal(null)}
      />

    </div>
  );
};
