import React, { useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { useAuth } from '../../context/AuthContext';
import { Product, normalizeCanonicalRole } from '../../types';
import { BarcodeGeneratorModal } from '../common/BarcodeGeneratorModal';
import { RestockModal } from './RestockModal';
import { InventorySkeleton } from '../common/skeletons/InventorySkeleton';
import { StockStatusBadge } from '../common/StockStatusBadge';
import {
  Package,
  Plus,
  Search,
  Filter,
  QrCode,
  Share2,
  AlertTriangle,
  Edit2,
  Trash2,
  X,
  Zap,
  Building,
  Calendar,
  Layers,
  ArrowDownRight,
  ArrowUpRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Download,
  FileSpreadsheet,
  FileDown,
  AlertCircle
} from 'lucide-react';

export interface InventoryManagerProps {
  isLoading?: boolean;
}

export const InventoryManager: React.FC<InventoryManagerProps> = ({ isLoading }) => {
  const {
    isDemoMode,
    products,
    wholesalers,
    addProduct,
    updateProduct,
    deleteProduct,
    toggleProductSharing,
    sendRestockRequest,
    activeStore,
    currentUser,
    isDataLoading
  } = useStore();
  const { userProfile, currentUser: authUser } = useAuth();

  const isActuallyLoading = isLoading ?? isDataLoading;
  const canonicalRole = normalizeCanonicalRole(currentUser?.role || userProfile?.role);
  const isCrew = canonicalRole === 'crew';
  const isOwnerOrAdmin = canonicalRole === 'super_admin' || canonicalRole === 'ellix_admin' || canonicalRole === 'client';

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [stockFilter, setStockFilter] = useState<'all' | 'low' | 'out'>('all');

  // CSV Export State
  const [exportFeedback, setExportFeedback] = useState<string | null>(null);
  const [showExportMenu, setShowExportMenu] = useState<boolean>(false);

  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [barcodeTarget, setBarcodeTarget] = useState<Product | null>(null);
  const [restockTargetProduct, setRestockTargetProduct] = useState<Product | null>(null);

  // Form State
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [formData, setFormData] = useState({
    name: '',
    category: 'Dairy & Eggs',
    brand: '',
    unit: 'pcs',
    purchasePrice: 0,
    sellingPrice: 0,
    mrp: 0,
    stock: 50,
    minThreshold: 10,
    barcode: '',
    qrCode: '',
    expiryDate: '',
    batchNumber: '',
    warehouseLocation: 'Shelf A-01',
    taxRate: 5,
    sharedWithWholesalers: true,
    description: ''
  });

  const categories = ['All', ...Array.from(new Set(products.map(p => p.category)))];

  const filteredProducts = products.filter(p => {
    const matchesCat = selectedCategory === 'All' || p.category === selectedCategory;
    const matchesSearch =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.barcode.includes(searchQuery) ||
      p.brand.toLowerCase().includes(searchQuery.toLowerCase());

    let matchesStock = true;
    if (stockFilter === 'low') matchesStock = p.stock > 0 && p.stock <= p.minThreshold;
    if (stockFilter === 'out') matchesStock = p.stock === 0;

    return matchesCat && matchesSearch && matchesStock;
  });

  const exportToCSV = (onlyFiltered: boolean = false) => {
    setShowExportMenu(false);
    const listToExport = onlyFiltered ? filteredProducts : products;
    if (listToExport.length === 0) {
      setExportFeedback('No products match current filters to export.');
      setTimeout(() => setExportFeedback(null), 3000);
      return;
    }

    const headers = [
      'Product ID',
      'Product Name',
      'Barcode / SKU',
      'Brand',
      'Category',
      'Stock Quantity',
      'Unit',
      'Min Reorder Threshold',
      'Purchase Price (INR)',
      'Selling Price (INR)',
      'MRP (INR)',
      'GST Tax Rate (%)',
      'Batch Number',
      'Expiry Date',
      'Warehouse Location',
      'Stock Status',
      'Total Valuation (INR)',
      'Shared with Wholesalers'
    ];

    const escapeCsvField = (field: string | number | boolean | undefined | null): string => {
      if (field === undefined || field === null) return '""';
      const str = String(field);
      const escaped = str.replace(/"/g, '""');
      return `"${escaped}"`;
    };

    const rows = listToExport.map(p => {
      const stockStatus = p.stock === 0 ? 'Out of Stock' : p.stock <= p.minThreshold ? 'Low Stock' : 'In Stock';
      const valuation = (p.stock * p.purchasePrice).toFixed(2);
      return [
        escapeCsvField(p.id),
        escapeCsvField(p.name),
        escapeCsvField(p.barcode),
        escapeCsvField(p.brand),
        escapeCsvField(p.category),
        p.stock,
        escapeCsvField(p.unit),
        p.minThreshold,
        p.purchasePrice,
        p.sellingPrice,
        p.mrp,
        p.taxRate,
        escapeCsvField(p.batchNumber),
        escapeCsvField(p.expiryDate),
        escapeCsvField(p.warehouseLocation),
        escapeCsvField(stockStatus),
        valuation,
        escapeCsvField(p.sharedWithWholesalers ? 'Yes' : 'No')
      ].join(',');
    });

    // Prepend UTF-8 BOM so Excel and spreadsheet applications open with proper encoding
    const csvContent = '\uFEFF' + [headers.join(','), ...rows].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const dateStr = new Date().toISOString().split('T')[0];
    const sanitizedStore = (activeStore?.name || 'Store').replace(/[^a-zA-Z0-9_-]/g, '_');
    const filterTag = onlyFiltered && filteredProducts.length !== products.length ? '-filtered' : '';
    link.setAttribute('href', url);
    link.setAttribute('download', `inventory-${sanitizedStore}${filterTag}-${dateStr}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setExportFeedback(`Exported ${listToExport.length} products to CSV for offline retail management.`);
    setTimeout(() => setExportFeedback(null), 4000);
  };

  const handleOpenAddModal = () => {
    setFormData({
      name: '',
      category: 'Dairy & Eggs',
      brand: '',
      unit: 'pcs',
      purchasePrice: 100,
      sellingPrice: 140,
      mrp: 150,
      stock: 40,
      minThreshold: 10,
      barcode: `890${Math.floor(1000000000 + Math.random() * 9000000000)}`,
      qrCode: `ELLIC-P-${Math.floor(100 + Math.random() * 900)}`,
      expiryDate: '2027-12-31',
      batchNumber: `BT-${Math.floor(1000 + Math.random() * 9000)}`,
      warehouseLocation: 'Shelf A-02',
      taxRate: 12,
      sharedWithWholesalers: true,
      description: ''
    });
    setEditingProduct(null);
    setFormErrors({});
    setIsAddModalOpen(true);
  };

  const handleEditProduct = (prod: Product) => {
    setEditingProduct(prod);
    setFormErrors({});
    setFormData({
      name: prod.name,
      category: prod.category,
      brand: prod.brand,
      unit: prod.unit,
      purchasePrice: prod.purchasePrice,
      sellingPrice: prod.sellingPrice,
      mrp: prod.mrp,
      stock: prod.stock,
      minThreshold: prod.minThreshold,
      barcode: prod.barcode,
      qrCode: prod.qrCode,
      expiryDate: prod.expiryDate || '',
      batchNumber: prod.batchNumber || '',
      warehouseLocation: prod.warehouseLocation || '',
      taxRate: prod.taxRate,
      sharedWithWholesalers: prod.sharedWithWholesalers,
      description: prod.description || ''
    });
    setIsAddModalOpen(true);
  };

  const validateInventoryForm = () => {
    const errs: Record<string, string> = {};
    if (!formData.name.trim()) {
      errs.name = 'Enter a product name.';
    }
    const numSelling = Number(formData.sellingPrice);
    if (isNaN(numSelling) || numSelling <= 0) {
      errs.sellingPrice = 'Selling price must be greater than 0.';
    }
    const numPurchase = Number(formData.purchasePrice);
    if (isNaN(numPurchase) || numPurchase < 0) {
      errs.purchasePrice = 'Purchase price cannot be negative.';
    }
    const numMrp = Number(formData.mrp);
    if (isNaN(numMrp) || numMrp < 0) {
      errs.mrp = 'MRP cannot be negative.';
    }
    const numStock = Number(formData.stock);
    if (isNaN(numStock) || numStock < 0) {
      errs.stock = 'Stock cannot be negative.';
    }
    const numThreshold = Number(formData.minThreshold);
    if (isNaN(numThreshold) || numThreshold < 0) {
      errs.minThreshold = 'Threshold cannot be negative.';
    }
    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeStore) {
      setFormErrors({ name: 'No active store selected. Create or select a store first.' });
      return;
    }
    if (!validateInventoryForm()) return;
    const resolvedClientId = activeStore.clientId || (isDemoMode ? 'client-001' : undefined);
    if (editingProduct) {
      updateProduct(editingProduct.id, {
        ...formData,
        storeId: activeStore.id,
        ...(resolvedClientId ? { clientId: resolvedClientId } : {})
      });
    } else {
      addProduct({
        ...formData,
        storeId: activeStore.id,
        ...(resolvedClientId ? { clientId: resolvedClientId } : {}),
        createdBy: userProfile?.name || currentUser?.name || authUser?.displayName || 'Store Staff',
        createdById: authUser?.uid || currentUser?.id || 'staff'
      });
    }
    setIsAddModalOpen(false);
  };

  if (isActuallyLoading) {
    return <InventorySkeleton />;
  }

  return (
    <div key="inventory-ready" className="space-y-6 ellix-fade-in">
      
      {/* Header & Controls Bar */}
      <div className="p-4 sm:p-5 rounded-xl bg-card border border-border shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="min-w-0 w-full sm:w-auto">
          <h2 className="text-lg font-black text-foreground flex flex-wrap items-center gap-2">
            <Package className="w-5 h-5 text-foreground shrink-0" />
            <span className="min-w-0 break-words">Enterprise Inventory Engine</span>
            <span className="text-xs px-2 py-0.5 rounded-lg bg-primary/20 text-primary-foreground border border-border font-mono font-bold tabular-nums shrink-0">
              {products.length} Products
            </span>
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5 break-words">
            Warehouse location tracking, batch numbers, barcode labels & wholesaler auto-restock triggers.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* CSV Export Button & Menu for Offline Retail Management */}
          <div className="relative">
            <div className="flex items-center rounded-lg bg-secondary border border-border shadow-sm overflow-hidden">
              <button
                id="btn-export-inventory-csv"
                onClick={() => exportToCSV(false)}
                className="px-3.5 py-2 text-xs font-bold text-foreground hover:text-foreground hover:bg-accent flex items-center gap-2 transition-all"
                title="Export entire inventory as CSV for offline retail management"
              >
                <FileSpreadsheet className="w-4 h-4 text-foreground" />
                <span>Export CSV</span>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-background text-foreground font-mono tabular-nums">
                  {products.length}
                </span>
              </button>
              
              {filteredProducts.length !== products.length && (
                <button
                  id="btn-export-csv-options"
                  onClick={() => setShowExportMenu(!showExportMenu)}
                  className="px-2 py-2 border-l border-border text-xs font-semibold text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
                  title="Export options (All vs Filtered)"
                >
                  <ArrowDownRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Dropdown Menu for Filtered vs All */}
            {showExportMenu && (
              <div className="absolute right-0 top-full mt-1.5 w-60 rounded-xl bg-card border border-border shadow-2xl py-1.5 z-30 space-y-1">
                <button
                  onClick={() => exportToCSV(false)}
                  className="w-full text-left px-3.5 py-2 text-xs font-semibold text-foreground hover:bg-secondary flex items-center justify-between"
                >
                  <span className="flex items-center gap-2">
                    <Download className="w-3.5 h-3.5 text-foreground" />
                    <span>All Products</span>
                  </span>
                  <span className="text-[10px] font-mono text-muted-foreground tabular-nums">{products.length} items</span>
                </button>
                <button
                  onClick={() => exportToCSV(true)}
                  className="w-full text-left px-3.5 py-2 text-xs font-semibold text-foreground hover:bg-secondary flex items-center justify-between"
                >
                  <span className="flex items-center gap-2">
                    <FileDown className="w-3.5 h-3.5 text-foreground" />
                    <span>Current Filtered View</span>
                  </span>
                  <span className="text-[10px] font-mono text-foreground font-bold tabular-nums">{filteredProducts.length} items</span>
                </button>
              </div>
            )}
          </div>

          <button
            onClick={handleOpenAddModal}
            className="px-4 py-2 rounded-lg bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-bold shadow-md flex items-center gap-2 transition-all shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Product</span>
          </button>
        </div>
      </div>

      {/* Export Confirmation Feedback */}
      {exportFeedback && (
        <div className="p-3.5 rounded-xl bg-primary/15 border border-border text-primary-foreground text-xs flex items-center justify-between animate-fadeIn">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-foreground shrink-0" />
            <span className="font-semibold">{exportFeedback}</span>
          </div>
          <span className="text-[10px] font-mono text-primary-foreground bg-primary/20 px-2 py-0.5 rounded-lg">
            UTF-8 Excel / POS Ready
          </span>
        </div>
      )}

      {/* Filter Toolbar */}
      <div className="p-4 rounded-xl bg-card border border-border shadow-md flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Filter by Product Name, SKU Barcode, or Brand..."
            className="w-full bg-background border border-border rounded-lg pl-9 pr-4 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-border transition-colors"
          />
        </div>

        <div className="flex items-center gap-1.5 w-full md:w-auto overflow-x-auto pb-1 md:pb-0 scrollbar-none">
          <button
            onClick={() => setStockFilter('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all shrink-0 border ${
 stockFilter === 'all'
 ? 'bg-primary text-primary-foreground border-border shadow-sm'
 : 'bg-secondary text-muted-foreground border-border hover:bg-accent'
 }`}
          >
            All Products
          </button>

          <button
            onClick={() => setStockFilter('low')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all shrink-0 border ${
 stockFilter === 'low'
 ? 'bg-amber-500 text-foreground border-amber-400 shadow-sm'
 : 'bg-secondary text-muted-foreground border-border hover:bg-accent'
 }`}
          >
            Low Stock
          </button>

          <button
            onClick={() => setStockFilter('out')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all shrink-0 border ${
 stockFilter === 'out'
 ? 'bg-rose-600 text-white border-rose-500 shadow-sm'
 : 'bg-secondary text-muted-foreground border-border hover:bg-accent'
 }`}
          >
            Out of Stock
          </button>

          <select
            value={selectedCategory}
            onChange={e => setSelectedCategory(e.target.value)}
            className="bg-secondary border border-border text-xs text-foreground rounded-lg px-3 py-1.5 font-bold focus:outline-none focus:border-border shrink-0"
          >
            {categories.map(c => (
              <option key={c} value={c}>
                {c === 'All' ? 'All Categories' : c}
              </option>
            ))}
          </select>

          {filteredProducts.length !== products.length && (
            <button
              id="btn-export-filtered-csv-chip"
              onClick={() => exportToCSV(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-primary/15 hover:bg-primary/25 text-primary-foreground border border-border transition-all shrink-0"
              title="Export only these filtered items as CSV"
            >
              <FileDown className="w-3.5 h-3.5" />
              <span>Export Filtered ({filteredProducts.length})</span>
            </button>
          )}
        </div>
      </div>

      {/* Inventory Display Section */}
      <div className="p-3 sm:p-5 rounded-xl bg-card border border-border shadow-sm overflow-hidden">
        
        {/* Mobile Product Card Layout (Visible on small screens) */}
        <div className="grid grid-cols-1 gap-3 md:hidden">
          {filteredProducts.length === 0 && (
            <div className="p-6 rounded-xl bg-background border border-border text-center space-y-3">
              <Package className="w-8 h-8 text-muted-foreground mx-auto" />
              {products.length === 0 ? (
                <>
                  <div className="text-sm font-bold text-foreground">Your inventory is empty</div>
                  <p className="text-xs text-muted-foreground">
                    Add your first product to track stock levels and start generating bills in POS.
                  </p>
                  <button
                    type="button"
                    onClick={handleOpenAddModal}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-bold"
                  >
                    <Plus className="w-4 h-4" />
                    <span>+ Add First Product</span>
                  </button>
                </>
              ) : (
                <>
                  <div className="text-sm font-bold text-foreground">No products match your search/filter</div>
                  <p className="text-xs text-muted-foreground">
                    Try clearing the search box or switching filters back to All Products.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedCategory('All');
                      setStockFilter('all');
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-secondary hover:bg-accent border border-border text-foreground text-xs font-bold"
                  >
                    <span>Reset Filters</span>
                  </button>
                </>
              )}
            </div>
          )}
          {filteredProducts.map(prod => {
            const isLowStock = prod.stock <= prod.minThreshold;

            return (
              <div
                key={prod.id}
                className={`p-3.5 rounded-xl border bg-background space-y-3 min-w-0 overflow-hidden ${
 isLowStock ? 'border-amber-500/40' : 'border-border'
 }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-2.5">
                  <div className="min-w-0 flex-1">
                    <div className="font-bold text-foreground text-sm flex flex-wrap items-center gap-1.5 min-w-0">
                      <span className="min-w-0 break-words">{prod.name}</span>
                      {prod.stock <= 10 && (
                        <StockStatusBadge stock={prod.stock} />
                      )}
                    </div>
                    <div className="text-[11px] text-muted-foreground mt-0.5 break-words">
                      {prod.category} • <span className="text-muted-foreground font-semibold">{prod.brand}</span>
                    </div>
                    <div className="text-[10px] text-muted-foreground mt-0.5 break-words">
                      Batch: {prod.batchNumber || 'N/A'} | Tax: {prod.taxRate}%
                    </div>
                  </div>
                  <div className="text-right shrink-0 max-w-full tabular-nums">
                    <div className="font-extrabold text-foreground text-sm break-words">₹{prod.sellingPrice}</div>
                    <div className="text-[10px] text-muted-foreground break-words">MRP: ₹{prod.mrp}</div>
                  </div>
                </div>

                <div className="grid grid-cols-1 min-[360px]:grid-cols-2 gap-2.5 text-xs bg-card p-2.5 rounded-lg border border-border min-w-0">
                  <div className="min-w-0 space-y-1">
                    <span className="text-[10px] text-muted-foreground block uppercase font-mono">Stock Level</span>
                    <div className="font-black text-foreground tabular-nums break-words">
                      {prod.stock} {prod.unit}
                    </div>
                    <div className="flex flex-wrap items-center gap-1">
                      <StockStatusBadge stock={prod.stock} />
                    </div>
                    <span className="text-[10px] text-muted-foreground block tabular-nums">Min: {prod.minThreshold} {prod.unit}</span>
                  </div>
                  <div className="min-w-0 space-y-1">
                    <span className="text-[10px] text-muted-foreground block uppercase font-mono">Barcode &amp; Shelf</span>
                    <span className="font-mono text-foreground font-bold block break-all">{prod.barcode}</span>
                    <span className="text-[10px] text-muted-foreground flex flex-wrap items-center gap-1 min-w-0">
                      <Building className="w-2.5 h-2.5 shrink-0" />
                      <span className="min-w-0 break-words">{prod.warehouseLocation || 'Shelf A'}</span>
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between pt-2 border-t border-border gap-2">
                  <button
                    onClick={() => isOwnerOrAdmin && toggleProductSharing(prod.id)}
                    disabled={!isOwnerOrAdmin}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border flex items-center gap-1.5 transition-colors shrink-0 ${
 prod.sharedWithWholesalers
 ? 'bg-primary/20 text-primary-foreground border-border'
 : 'bg-secondary text-muted-foreground border-border'
 } ${!isOwnerOrAdmin ? 'opacity-60 cursor-not-allowed' : ''}`}
                  >
                    {prod.sharedWithWholesalers ? <Eye className="w-3.5 h-3.5 text-foreground shrink-0" /> : <EyeOff className="w-3.5 h-3.5 text-muted-foreground shrink-0" />}
                    <span>{prod.sharedWithWholesalers ? 'Shared' : 'Private'}</span>
                  </button>

                  <div className="flex flex-wrap items-center gap-1.5 max-w-full">
                    <button
                      onClick={() => setRestockTargetProduct(prod)}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-extrabold flex items-center gap-1 transition-all shrink-0 ${
 isLowStock
 ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30 hover:bg-amber-500/30'
 : 'bg-primary/10 text-primary-foreground border border-border hover:bg-primary/20'
 }`}
                      title="Restock Product & Log Intake"
                    >
                      <Zap className="w-3.5 h-3.5 shrink-0" />
                      <span>Restock</span>
                    </button>

                    <button
                      onClick={() => setBarcodeTarget(prod)}
                      className="p-2 rounded-lg bg-secondary text-muted-foreground active:scale-95 shrink-0"
                      title="Print / View Barcode"
                    >
                      <QrCode className="w-4 h-4" />
                    </button>

                    {isOwnerOrAdmin && (
                      <>
                        <button
                          onClick={() => handleEditProduct(prod)}
                          className="p-2 rounded-lg bg-secondary text-muted-foreground active:scale-95 shrink-0"
                          title="Edit Product"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => deleteProduct(prod.id)}
                          className="p-2 rounded-lg bg-secondary text-rose-400 hover:bg-rose-500/20 active:scale-95 shrink-0"
                          title="Delete Product"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Desktop Table View (Hidden on mobile) */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-xs text-muted-foreground">
            <thead>
              <tr className="border-b border-border text-muted-foreground font-bold uppercase text-[10px]">
                <th className="pb-3">Product Name</th>
                <th className="pb-3">Category & Brand</th>
                <th className="pb-3">Barcode / Location</th>
                <th className="pb-3">Stock & Threshold</th>
                <th className="pb-3">Buy / Sell Price</th>
                <th className="pb-3">Wholesaler Sync</th>
                <th className="pb-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredProducts.map(prod => {
                const isLowStock = prod.stock <= prod.minThreshold;

                return (
                  <tr key={prod.id} className="hover:bg-secondary transition-colors">
                    <td className="py-3">
                      <div className="font-bold text-foreground flex flex-wrap items-center gap-1.5">
                        <span>{prod.name}</span>
                        {prod.stock <= 10 && (
                          <StockStatusBadge stock={prod.stock} />
                        )}
                      </div>
                      <div className="text-[10px] text-muted-foreground">Batch: {prod.batchNumber || 'N/A'} | Tax: {prod.taxRate}%</div>
                    </td>

                    <td className="py-3">
                      <span className="font-semibold text-foreground">{prod.category}</span>
                      <div className="text-[10px] text-muted-foreground">{prod.brand}</div>
                    </td>

                    <td className="py-3">
                      <div className="font-mono text-foreground font-semibold">{prod.barcode}</div>
                      <div className="text-[10px] text-muted-foreground flex items-center gap-1">
                        <Building className="w-2.5 h-2.5" />
                        <span>{prod.warehouseLocation || 'Shelf A'}</span>
                      </div>
                    </td>

                    <td className="py-3 tabular-nums">
                      <div className="flex flex-col gap-1 items-start">
                        <div className="font-black text-sm text-foreground">
                          {prod.stock} {prod.unit}
                        </div>
                        <StockStatusBadge stock={prod.stock} />
                        <div className="text-[10px] text-muted-foreground">Min: {prod.minThreshold} {prod.unit}</div>
                      </div>
                    </td>

                    <td className="py-3 tabular-nums">
                      <div className="font-bold text-foreground">₹{prod.sellingPrice}</div>
                      <div className="text-[10px] text-muted-foreground">Cost: ₹{prod.purchasePrice}</div>
                    </td>

                    <td className="py-3">
                      <button
                        onClick={() => isOwnerOrAdmin && toggleProductSharing(prod.id)}
                        disabled={!isOwnerOrAdmin}
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border flex items-center gap-1 transition-colors ${
 prod.sharedWithWholesalers
 ? 'bg-primary/15 text-primary-foreground border-border'
 : 'bg-secondary text-muted-foreground border-border'
 } ${!isOwnerOrAdmin ? 'opacity-60 cursor-not-allowed' : ''}`}
                        title={isOwnerOrAdmin ? 'Click to toggle sharing stock visibility with connected Wholesalers' : 'Only store owner can change wholesaler sharing'}
                      >
                        {prod.sharedWithWholesalers ? <Eye className="w-3 h-3 text-foreground" /> : <EyeOff className="w-3 h-3 text-muted-foreground" />}
                        <span>{prod.sharedWithWholesalers ? 'Shared' : 'Private'}</span>
                      </button>
                    </td>

                    <td className="py-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => setRestockTargetProduct(prod)}
                          className={`px-3 py-1.5 rounded-lg text-[11px] font-bold inline-flex items-center gap-1.5 transition-colors shadow-sm ${
 isLowStock
 ? 'bg-amber-500 hover:bg-amber-400 text-foreground border border-amber-400'
 : 'bg-primary hover:bg-primary text-primary-foreground border border-border'
 }`}
                          title="Restock Product Inventory"
                        >
                          <Zap className="w-3.5 h-3.5" />
                          <span>Restock</span>
                        </button>

                        <button
                          onClick={() => setBarcodeTarget(prod)}
                          className="p-1.5 rounded-lg bg-secondary hover:bg-accent text-muted-foreground border border-border transition-colors"
                          title="Print / View Barcode"
                        >
                          <QrCode className="w-3.5 h-3.5" />
                        </button>

                        {isOwnerOrAdmin && (
                          <>
                            <button
                              onClick={() => handleEditProduct(prod)}
                              className="p-1.5 rounded-lg bg-secondary hover:bg-accent text-muted-foreground border border-border transition-colors"
                              title="Edit Product"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>

                            <button
                              onClick={() => deleteProduct(prod.id)}
                              className="p-1.5 rounded-lg bg-secondary hover:bg-rose-500/20 text-muted-foreground hover:text-rose-400 border border-border transition-colors"
                              title="Delete Product"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filteredProducts.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-12 text-center">
                    <div className="max-w-sm mx-auto space-y-3">
                      <div className="w-12 h-12 rounded-xl bg-primary/10 border border-border text-primary-foreground flex items-center justify-center mx-auto">
                        <Package className="w-6 h-6" />
                      </div>
                      {products.length === 0 ? (
                        <>
                          <div className="text-sm font-bold text-foreground">Your inventory is empty</div>
                          <p className="text-xs text-muted-foreground">
                            Add your first product to track stock counts, set low-stock alerts, and unlock fast POS billing.
                          </p>
                          <button
                            type="button"
                            onClick={handleOpenAddModal}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary hover:bg-primary text-primary-foreground text-xs font-bold transition-colors"
                          >
                            <Plus className="w-4 h-4" />
                            <span>+ Add First Product</span>
                          </button>
                        </>
                      ) : (
                        <>
                          <div className="text-sm font-bold text-foreground">No products match your search/filter</div>
                          <p className="text-xs text-muted-foreground">
                            No items matched &ldquo;{searchQuery || selectedCategory}&rdquo;. Clear filters to see all {products.length} products.
                          </p>
                          <button
                            type="button"
                            onClick={() => {
                              setSearchQuery('');
                              setSelectedCategory('All');
                              setStockFilter('all');
                            }}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-secondary hover:bg-accent border border-border text-foreground text-xs font-bold transition-colors"
                          >
                            <span>Reset Filters</span>
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Product Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-md flex items-center justify-center p-3 sm:p-4">
          <div className="bg-card border border-border text-foreground rounded-2xl w-full max-w-xl max-h-[88vh] flex flex-col overflow-hidden shadow-2xl animate-in zoom-in-95 duration-150">
            
            <div className="p-4 sm:p-5 border-b border-border flex items-center justify-between bg-card shrink-0">
              <h3 className="text-base font-bold text-foreground">
                {editingProduct ? 'Edit Product Details' : 'Add Product to Inventory'}
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitForm} className="p-5 sm:p-6 space-y-4 text-xs overflow-y-auto flex-1">
              
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-muted-foreground font-semibold block mb-1">Product Name *</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={e => {
                      setFormData({ ...formData, name: e.target.value });
                      if (formErrors.name) setFormErrors(prev => { const n = { ...prev }; delete n.name; return n; });
                    }}
                    className={`w-full bg-secondary border rounded-lg p-2 text-foreground transition-colors ${
 formErrors.name
 ? 'border-rose-500 focus:border-rose-500 ring-1 ring-rose-500/20'
 : 'border-border focus:border-border'
 }`}
                  />
                  {formErrors.name && (
                    <p className="text-[10px] text-rose-400 mt-1 font-medium flex items-center gap-1">
                      <AlertCircle className="w-3 h-3 shrink-0" />
                      <span>{formErrors.name}</span>
                    </p>
                  )}
                </div>

                <div>
                  <label className="text-muted-foreground font-semibold block mb-1">Category</label>
                  <select
                    value={formData.category}
                    onChange={e => setFormData({ ...formData, category: e.target.value })}
                    className="w-full bg-secondary border border-border rounded-lg p-2 text-foreground"
                  >
                    <option value="Dairy & Eggs">Dairy & Eggs</option>
                    <option value="Grains & Pulses">Grains & Pulses</option>
                    <option value="Oils & Spices">Oils & Spices</option>
                    <option value="Beverages">Beverages</option>
                    <option value="Electronics">Electronics</option>
                    <option value="Snacks & Nuts">Snacks & Nuts</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-muted-foreground font-semibold block mb-1">Brand</label>
                  <input
                    type="text"
                    value={formData.brand}
                    onChange={e => setFormData({ ...formData, brand: e.target.value })}
                    className="w-full bg-secondary border border-border rounded-lg p-2 text-foreground"
                  />
                </div>
                <div>
                  <label className="text-muted-foreground font-semibold block mb-1">Unit</label>
                  <input
                    type="text"
                    value={formData.unit}
                    onChange={e => setFormData({ ...formData, unit: e.target.value })}
                    placeholder="pcs, kg, ltr, box"
                    className="w-full bg-secondary border border-border rounded-lg p-2 text-foreground"
                  />
                </div>
                <div>
                  <label className="text-muted-foreground font-semibold block mb-1">Tax Rate %</label>
                  <input
                    type="number"
                    min="0"
                    value={formData.taxRate}
                    onChange={e => setFormData({ ...formData, taxRate: Math.max(0, Number(e.target.value)) })}
                    className="w-full bg-secondary border border-border rounded-lg p-2 text-foreground"
                  />
                  <span className="text-[10px] text-muted-foreground mt-0.5 block">GST slab % (e.g. 0, 5, 12, 18)</span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-muted-foreground font-semibold block mb-1">Purchase Price ₹</label>
                  <input
                    type="number"
                    min="0"
                    value={formData.purchasePrice}
                    onChange={e => {
                      setFormData({ ...formData, purchasePrice: Number(e.target.value) });
                      if (formErrors.purchasePrice) setFormErrors(prev => { const n = { ...prev }; delete n.purchasePrice; return n; });
                    }}
                    className={`w-full bg-secondary border rounded-lg p-2 text-foreground transition-colors ${
 formErrors.purchasePrice
 ? 'border-rose-500 focus:border-rose-500 ring-1 ring-rose-500/20'
 : 'border-border focus:border-border'
 }`}
                  />
                  <span className="text-[10px] text-muted-foreground mt-0.5 block">What you paid your supplier</span>
                  {formErrors.purchasePrice && (
                    <p className="text-[10px] text-rose-400 mt-1 font-medium flex items-center gap-1">
                      <AlertCircle className="w-3 h-3 shrink-0" />
                      <span>{formErrors.purchasePrice}</span>
                    </p>
                  )}
                </div>
                <div>
                  <label className="text-muted-foreground font-semibold block mb-1">Selling Price ₹ *</label>
                  <input
                    type="number"
                    min="0"
                    value={formData.sellingPrice}
                    onChange={e => {
                      setFormData({ ...formData, sellingPrice: Number(e.target.value) });
                      if (formErrors.sellingPrice) setFormErrors(prev => { const n = { ...prev }; delete n.sellingPrice; return n; });
                    }}
                    className={`w-full bg-secondary border rounded-lg p-2 text-foreground transition-colors ${
 formErrors.sellingPrice
 ? 'border-rose-500 focus:border-rose-500 ring-1 ring-rose-500/20'
 : 'border-border focus:border-border'
 }`}
                  />
                  <span className="text-[10px] text-muted-foreground mt-0.5 block">Price customer pays on bill</span>
                  {formErrors.sellingPrice && (
                    <p className="text-[10px] text-rose-400 mt-1 font-medium flex items-center gap-1">
                      <AlertCircle className="w-3 h-3 shrink-0" />
                      <span>{formErrors.sellingPrice}</span>
                    </p>
                  )}
                </div>
                <div>
                  <label className="text-muted-foreground font-semibold block mb-1">MRP ₹</label>
                  <input
                    type="number"
                    min="0"
                    value={formData.mrp}
                    onChange={e => {
                      setFormData({ ...formData, mrp: Number(e.target.value) });
                      if (formErrors.mrp) setFormErrors(prev => { const n = { ...prev }; delete n.mrp; return n; });
                    }}
                    className={`w-full bg-secondary border rounded-lg p-2 text-foreground transition-colors ${
 formErrors.mrp
 ? 'border-rose-500 focus:border-rose-500 ring-1 ring-rose-500/20'
 : 'border-border focus:border-border'
 }`}
                  />
                  <span className="text-[10px] text-muted-foreground mt-0.5 block">Printed box price</span>
                  {formErrors.mrp && (
                    <p className="text-[10px] text-rose-400 mt-1 font-medium flex items-center gap-1">
                      <AlertCircle className="w-3 h-3 shrink-0" />
                      <span>{formErrors.mrp}</span>
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-muted-foreground font-semibold block mb-1">Initial Stock *</label>
                  <input
                    type="number"
                    min="0"
                    value={formData.stock}
                    onChange={e => {
                      setFormData({ ...formData, stock: Number(e.target.value) });
                      if (formErrors.stock) setFormErrors(prev => { const n = { ...prev }; delete n.stock; return n; });
                    }}
                    className={`w-full bg-secondary border rounded-lg p-2 text-foreground transition-colors ${
 formErrors.stock
 ? 'border-rose-500 focus:border-rose-500 ring-1 ring-rose-500/20'
 : 'border-border focus:border-border'
 }`}
                  />
                  {formErrors.stock && (
                    <p className="text-[10px] text-rose-400 mt-1 font-medium flex items-center gap-1">
                      <AlertCircle className="w-3 h-3 shrink-0" />
                      <span>{formErrors.stock}</span>
                    </p>
                  )}
                </div>
                <div>
                  <label className="text-muted-foreground font-semibold block mb-1">Min Threshold</label>
                  <input
                    type="number"
                    min="0"
                    value={formData.minThreshold}
                    onChange={e => {
                      setFormData({ ...formData, minThreshold: Number(e.target.value) });
                      if (formErrors.minThreshold) setFormErrors(prev => { const n = { ...prev }; delete n.minThreshold; return n; });
                    }}
                    className={`w-full bg-secondary border rounded-lg p-2 text-foreground transition-colors ${
 formErrors.minThreshold
 ? 'border-rose-500 focus:border-rose-500 ring-1 ring-rose-500/20'
 : 'border-border focus:border-border'
 }`}
                  />
                  <span className="text-[10px] text-muted-foreground mt-0.5 block">Alert when stock drops to</span>
                  {formErrors.minThreshold && (
                    <p className="text-[10px] text-rose-400 mt-1 font-medium flex items-center gap-1">
                      <AlertCircle className="w-3 h-3 shrink-0" />
                      <span>{formErrors.minThreshold}</span>
                    </p>
                  )}
                </div>
                <div>
                  <label className="text-muted-foreground font-semibold block mb-1">Barcode (EAN-13)</label>
                  <input
                    type="text"
                    value={formData.barcode}
                    onChange={e => setFormData({ ...formData, barcode: e.target.value })}
                    className="w-full bg-secondary border border-border rounded-lg p-2 text-foreground font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-muted-foreground font-semibold block mb-1">Batch Number</label>
                  <input
                    type="text"
                    value={formData.batchNumber}
                    onChange={e => setFormData({ ...formData, batchNumber: e.target.value })}
                    className="w-full bg-secondary border border-border rounded-lg p-2 text-foreground"
                  />
                </div>
                <div>
                  <label className="text-muted-foreground font-semibold block mb-1">Warehouse Location</label>
                  <input
                    type="text"
                    value={formData.warehouseLocation}
                    onChange={e => setFormData({ ...formData, warehouseLocation: e.target.value })}
                    className="w-full bg-secondary border border-border rounded-lg p-2 text-foreground"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-border flex items-center justify-between">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.sharedWithWholesalers}
                    onChange={e => setFormData({ ...formData, sharedWithWholesalers: e.target.checked })}
                    className="accent-primary rounded"
                  />
                  <span>Share stock visibility with connected Wholesalers</span>
                </label>

                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-lg bg-primary hover:bg-primary/90 text-primary-foreground font-bold shadow-md active:scale-[0.98] transition-all"
                >
                  {editingProduct ? 'Save Changes' : 'Create Product'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* Barcode SVG Generator Modal */}
      <BarcodeGeneratorModal
        product={barcodeTarget}
        isOpen={!!barcodeTarget}
        onClose={() => setBarcodeTarget(null)}
      />

      {/* Real Manual Restock & Intake Audit Modal */}
      <RestockModal
        product={restockTargetProduct}
        isOpen={!!restockTargetProduct}
        onClose={() => setRestockTargetProduct(null)}
        onSuccess={msg => setExportFeedback(msg)}
      />

    </div>
  );
};
