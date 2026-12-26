import React, { useEffect, useMemo, useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { RestockOrder, WholesalerProduct } from '../../types';
import { SupplierPerformanceDashboard } from './SupplierPerformanceDashboard';
import { StockStatusBadge } from '../common/StockStatusBadge';
import { WholesalerSkeleton } from '../common/skeletons';
import {
  Truck,
  Building2,
  Package,
  CheckCircle2,
  XCircle,
  Clock,
  Send,
  Zap,
  Lock,
  AlertTriangle,
  Plus,
  Search,
  Download,
  Pencil,
  Trash2,
  Eye,
  X,
  IndianRupee,
  Layers,
  Tag,
  ArrowUpRight
} from 'lucide-react';

export type WholesalerTab = 'quotations' | 'performance' | 'products' | 'retailers';

interface WholesalerPortalProps {
  initialTab?: WholesalerTab;
  onTabChange?: (tab: WholesalerTab) => void;
}

const DEFAULT_SKU_PLACEHOLDER =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='120' viewBox='0 0 300 120'%3E%3Crect width='300' height='120' fill='%2318181b'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' fill='%2371717a' font-family='sans-serif' font-size='13'%3EBulk SKU%3C/text%3E%3C/svg%3E";

const ORDER_STATUS_BADGE: Record<RestockOrder['status'], { label: string; className: string }> = {
  suggested: {
    label: 'Suggested',
    className: 'bg-amber-500/10 text-amber-400 border-amber-500/25'
  },
  quotation_sent: {
    label: 'Quote Sent',
    className: 'bg-secondary text-foreground border-border'
  },
  po_created: {
    label: 'PO Approved',
    className: 'bg-primary text-primary-foreground border-primary'
  },
  dispatched: {
    label: 'Dispatched',
    className: 'bg-secondary text-foreground border-border'
  },
  delivered: {
    label: 'Delivered',
    className: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25'
  },
  rejected: {
    label: 'Rejected',
    className: 'bg-rose-500/10 text-rose-400 border-rose-500/25'
  }
};

function downloadCsv(filename: string, headers: string[], rows: (string | number)[][]) {
  const escapeCell = (val: string | number) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csv = [headers.map(escapeCell).join(','), ...rows.map(r => r.map(escapeCell).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function getOrderTotal(order: RestockOrder): number {
  if (typeof order.totalQuotedAmount === 'number' && order.totalQuotedAmount > 0) {
    return order.totalQuotedAmount;
  }
  if (order.quotedUnitPrice) {
    return (order.quotedQty || order.suggestedQty) * order.quotedUnitPrice;
  }
  return 0;
}

export const WholesalerPortal: React.FC<WholesalerPortalProps> = ({
  initialTab = 'quotations',
  onTabChange
}) => {
  const {
    wholesalers,
    wholesalerProducts,
    connections,
    toggleConnectionStatus,
    addConnection,
    restockOrders,
    updateRestockOrder,
    createWholesalerQuote,
    updateWholesalerProductStock,
    addWholesalerProduct,
    updateWholesalerProduct,
    deleteWholesalerProduct,
    products,
    isDataLoading
  } = useStore();

  const [activeTab, setActiveTab] = useState<WholesalerTab>(initialTab);

  // Sync internal tab whenever sidebar/parent route changes
  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  const handleSelectTab = (tab: WholesalerTab) => {
    setActiveTab(tab);
    onTabChange?.(tab);
  };

  const activeWholesaler = wholesalers[0];

  // --- Shared Filters & Search ---
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<'all' | RestockOrder['status']>('all');

  const [catalogSearch, setCatalogSearch] = useState('');
  const [catalogCategory, setCatalogCategory] = useState('all');
  const [catalogStockFilter, setCatalogStockFilter] = useState<'all' | 'in_stock' | 'low_stock' | 'out_of_stock'>('all');

  const [retailerSearch, setRetailerSearch] = useState('');
  const [retailerStatusFilter, setRetailerStatusFilter] = useState<'all' | 'connected' | 'pending' | 'revoked'>('all');
  const [sharedStockSearch, setSharedStockSearch] = useState('');

  // --- Quotation Edit / New Quote Modals ---
  const [editingOrder, setEditingOrder] = useState<RestockOrder | null>(null);
  const [quotedUnitPrice, setQuotedUnitPrice] = useState<number>(0);
  const [quotedQty, setQuotedQty] = useState<number>(20);
  const [quoteNotes, setQuoteNotes] = useState<string>('');
  const [deliveryDate, setDeliveryDate] = useState<string>(() =>
    new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10)
  );
  const [viewingOrder, setViewingOrder] = useState<RestockOrder | null>(null);

  const [isNewQuoteOpen, setIsNewQuoteOpen] = useState(false);
  const [newQuoteRetailerId, setNewQuoteRetailerId] = useState('');
  const [newQuoteRetailerName, setNewQuoteRetailerName] = useState('');
  const [newQuoteSkuId, setNewQuoteSkuId] = useState('');
  const [newQuoteProductName, setNewQuoteProductName] = useState('');
  const [newQuoteQty, setNewQuoteQty] = useState(20);
  const [newQuotePrice, setNewQuotePrice] = useState(0);
  const [newQuoteDeliveryDate, setNewQuoteDeliveryDate] = useState(() =>
    new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10)
  );
  const [newQuoteNotes, setNewQuoteNotes] = useState('');

  // --- Dispatch Modal ---
  const [dispatchingOrder, setDispatchingOrder] = useState<RestockOrder | null>(null);
  const [trackingInput, setTrackingInput] = useState('');

  // --- Bulk Catalog CRUD Modal ---
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<WholesalerProduct | null>(null);
  const [skuForm, setSkuForm] = useState({
    name: '',
    brand: '',
    category: 'Grocery',
    unit: 'box',
    wholesalePrice: 0,
    mrp: 0,
    stockAvailable: 50,
    moq: 10,
    image: '',
    tierMinQty: '',
    tierPrice: ''
  });

  // --- Retailer Modals ---
  const [isAddRetailerOpen, setIsAddRetailerOpen] = useState(false);
  const [newRetailerName, setNewRetailerName] = useState('');
  const [newRetailerStoreId, setNewRetailerStoreId] = useState('');
  const [newRetailerStatus, setNewRetailerStatus] = useState<'connected' | 'pending'>('connected');
  const [selectedRetailerId, setSelectedRetailerId] = useState<string | null>(null);

  // --- Derived Data ---
  const sharedRetailerProducts = useMemo(
    () => products.filter(p => p.sharedWithWholesalers === true),
    [products]
  );

  const scopedOrders = useMemo(
    () =>
      activeWholesaler
        ? restockOrders.filter(ro => ro.wholesalerId === activeWholesaler.id || !ro.wholesalerId)
        : restockOrders,
    [restockOrders, activeWholesaler]
  );

  const pendingRestockRequests = useMemo(
    () => scopedOrders.filter(ro => ro.status === 'suggested'),
    [scopedOrders]
  );

  const pipelineOrders = useMemo(
    () => scopedOrders.filter(ro => ro.status !== 'suggested'),
    [scopedOrders]
  );

  const filteredPipelineOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return pipelineOrders.filter(ro => {
      if (orderStatusFilter !== 'all' && ro.status !== orderStatusFilter) return false;
      if (!q) return true;
      return (
        ro.id.toLowerCase().includes(q) ||
        ro.retailerName.toLowerCase().includes(q) ||
        ro.productName.toLowerCase().includes(q) ||
        (ro.trackingNumber || '').toLowerCase().includes(q)
      );
    });
  }, [pipelineOrders, orderSearch, orderStatusFilter]);

  const orderKpis = useMemo(() => {
    const awaitingDispatch = pipelineOrders.filter(
      o => o.status === 'po_created' || o.status === 'quotation_sent'
    ).length;
    const inTransit = pipelineOrders.filter(o => o.status === 'dispatched').length;
    const delivered = pipelineOrders.filter(o => o.status === 'delivered').length;
    const pipelineValue = pipelineOrders
      .filter(o => o.status !== 'rejected')
      .reduce((sum, o) => sum + getOrderTotal(o), 0);
    return { awaitingDispatch, inTransit, delivered, pipelineValue };
  }, [pipelineOrders]);

  const catalogCategories = useMemo(() => {
    const set = new Set<string>();
    wholesalerProducts.forEach(wp => {
      if (wp.category) set.add(wp.category);
    });
    return ['all', ...Array.from(set).sort()];
  }, [wholesalerProducts]);

  const filteredCatalog = useMemo(() => {
    const q = catalogSearch.trim().toLowerCase();
    return wholesalerProducts.filter(item => {
      if (catalogCategory !== 'all' && item.category !== catalogCategory) return false;
      if (catalogStockFilter === 'out_of_stock' && item.stockAvailable > 0) return false;
      if (
        catalogStockFilter === 'low_stock' &&
        (item.stockAvailable === 0 || item.stockAvailable > Math.max(20, item.moq * 2))
      ) {
        return false;
      }
      if (
        catalogStockFilter === 'in_stock' &&
        item.stockAvailable <= Math.max(20, item.moq * 2)
      ) {
        return false;
      }
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.brand.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [wholesalerProducts, catalogSearch, catalogCategory, catalogStockFilter]);

  const catalogKpis = useMemo(() => {
    const totalUnits = wholesalerProducts.reduce((sum, item) => sum + item.stockAvailable, 0);
    const inventoryValue = wholesalerProducts.reduce(
      (sum, item) => sum + item.stockAvailable * item.wholesalePrice,
      0
    );
    const lowStock = wholesalerProducts.filter(
      item => item.stockAvailable <= Math.max(20, item.moq * 2)
    ).length;
    return { totalUnits, inventoryValue, lowStock };
  }, [wholesalerProducts]);

  const retailerStatsByStore = useMemo(() => {
    const map = new Map<string, { orderCount: number; volume: number; lastOrder?: string }>();
    scopedOrders.forEach(o => {
      const key = o.retailerStoreId || o.retailerName;
      const cur = map.get(key) || { orderCount: 0, volume: 0, lastOrder: undefined };
      cur.orderCount += 1;
      if (o.status !== 'rejected') {
        cur.volume += getOrderTotal(o);
      }
      if (!cur.lastOrder || o.createdAt > cur.lastOrder) {
        cur.lastOrder = o.createdAt;
      }
      map.set(key, cur);
    });
    return map;
  }, [scopedOrders]);

  const filteredRetailers = useMemo(() => {
    const q = retailerSearch.trim().toLowerCase();
    return connections.filter(conn => {
      if (retailerStatusFilter !== 'all' && conn.status !== retailerStatusFilter) return false;
      if (!q) return true;
      return (
        conn.retailerName.toLowerCase().includes(q) ||
        conn.retailerStoreId.toLowerCase().includes(q)
      );
    });
  }, [connections, retailerSearch, retailerStatusFilter]);

  const filteredSharedProducts = useMemo(() => {
    const q = sharedStockSearch.trim().toLowerCase();
    if (!q) return sharedRetailerProducts;
    return sharedRetailerProducts.filter(
      p => p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q)
    );
  }, [sharedRetailerProducts, sharedStockSearch]);

  const retailerKpis = useMemo(() => {
    const connected = connections.filter(c => c.status === 'connected').length;
    const pending = connections.filter(c => c.status === 'pending').length;
    const sharedTotal = connections.reduce((sum, c) => sum + c.sharedProductIds.length, 0);
    const totalVolume = scopedOrders
      .filter(o => o.status !== 'rejected')
      .reduce((sum, o) => sum + getOrderTotal(o), 0);
    return { connected, pending, sharedTotal, totalVolume };
  }, [connections, scopedOrders]);

  const selectedRetailer = useMemo(
    () => connections.find(c => c.id === selectedRetailerId) || null,
    [connections, selectedRetailerId]
  );

  // --- Handlers ---
  const openEditQuote = (req: RestockOrder) => {
    const matchedWsProd = wholesalerProducts.find(
      wp => wp.name.toLowerCase() === req.productName.toLowerCase()
    );
    const matchedRetailProd = products.find(p => p.id === req.productId);
    const defaultRate =
      req.quotedUnitPrice || matchedWsProd?.wholesalePrice || matchedRetailProd?.purchasePrice || 0;
    setEditingOrder(req);
    setQuotedQty(req.quotedQty || req.suggestedQty);
    setQuotedUnitPrice(defaultRate);
    setQuoteNotes(req.notes || '');
    setDeliveryDate(
      req.deliveryDate || new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10)
    );
  };

  const handleSendQuotation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingOrder) return;
    updateRestockOrder(editingOrder.id, 'quotation_sent', {
      quotedQty,
      quotedUnitPrice,
      totalQuotedAmount: quotedQty * quotedUnitPrice,
      deliveryDate,
      notes: quoteNotes.trim() || editingOrder.notes
    });
    setEditingOrder(null);
  };

  const handleOpenNewQuote = (prefillRetailer?: { storeId: string; name: string }) => {
    setNewQuoteRetailerId(prefillRetailer?.storeId || connections[0]?.retailerStoreId || '');
    setNewQuoteRetailerName(prefillRetailer?.name || connections[0]?.retailerName || '');
    const firstSku = wholesalerProducts[0];
    setNewQuoteSkuId(firstSku?.id || '');
    setNewQuoteProductName(firstSku?.name || '');
    setNewQuoteQty(firstSku?.moq || 20);
    setNewQuotePrice(firstSku?.wholesalePrice || 0);
    setNewQuoteDeliveryDate(new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10));
    setNewQuoteNotes('');
    setIsNewQuoteOpen(true);
  };

  const handleCreateNewQuote = (e: React.FormEvent) => {
    e.preventDefault();
    const matchedConn = connections.find(c => c.retailerStoreId === newQuoteRetailerId);
    const storeName = (newQuoteRetailerName || matchedConn?.retailerName || '').trim();
    const itemName = newQuoteProductName.trim();
    if (!storeName || !itemName) return;
    createWholesalerQuote({
      retailerStoreId: newQuoteRetailerId || `store-${Date.now().toString().slice(-4)}`,
      retailerName: storeName,
      productId: newQuoteSkuId || `custom-${Date.now()}`,
      productName: itemName,
      quotedQty: newQuoteQty,
      quotedUnitPrice: newQuotePrice,
      deliveryDate: newQuoteDeliveryDate,
      notes: newQuoteNotes.trim(),
      wholesalerId: activeWholesaler?.id,
      wholesalerName: activeWholesaler?.name
    });
    setIsNewQuoteOpen(false);
  };

  const openDispatchModal = (order: RestockOrder) => {
    setDispatchingOrder(order);
    setTrackingInput(order.trackingNumber || `LOGX-${Math.floor(100000 + Math.random() * 900000)}`);
  };

  const handleConfirmDispatch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dispatchingOrder) return;
    updateRestockOrder(dispatchingOrder.id, 'dispatched', {
      trackingNumber: trackingInput.trim() || `LOGX-${Math.floor(100000 + Math.random() * 900000)}`
    });
    setDispatchingOrder(null);
  };

  const handleMarkDelivered = (orderId: string) => {
    updateRestockOrder(orderId, 'delivered');
  };

  const handleRejectOrder = (orderId: string) => {
    updateRestockOrder(orderId, 'rejected');
  };

  const handleExportOrdersCsv = () => {
    downloadCsv(
      `wholesale-orders-${new Date().toISOString().slice(0, 10)}.csv`,
      ['PO Ref', 'Retailer', 'Product', 'Qty', 'Unit Price', 'Total Amount', 'Status', 'Delivery Date', 'Tracking'],
      scopedOrders.map(o => [
        o.id,
        o.retailerName,
        o.productName,
        o.quotedQty || o.suggestedQty,
        o.quotedUnitPrice || 0,
        getOrderTotal(o),
        o.status,
        o.deliveryDate || '',
        o.trackingNumber || ''
      ])
    );
  };

  const handleExportCatalogCsv = () => {
    downloadCsv(
      `bulk-catalog-${new Date().toISOString().slice(0, 10)}.csv`,
      ['SKU ID', 'Name', 'Brand', 'Category', 'Unit', 'Wholesale Price', 'MRP', 'MOQ', 'Stock Available'],
      wholesalerProducts.map(item => [
        item.id,
        item.name,
        item.brand,
        item.category,
        item.unit,
        item.wholesalePrice,
        item.mrp,
        item.moq,
        item.stockAvailable
      ])
    );
  };

  const openAddProductModal = () => {
    setEditingProduct(null);
    setSkuForm({
      name: '',
      brand: '',
      category: 'Grocery',
      unit: 'box',
      wholesalePrice: 0,
      mrp: 0,
      stockAvailable: 50,
      moq: 10,
      image: '',
      tierMinQty: '',
      tierPrice: ''
    });
    setIsProductModalOpen(true);
  };

  const openEditProductModal = (item: WholesalerProduct) => {
    setEditingProduct(item);
    setSkuForm({
      name: item.name,
      brand: item.brand,
      category: item.category,
      unit: item.unit,
      wholesalePrice: item.wholesalePrice,
      mrp: item.mrp,
      stockAvailable: item.stockAvailable,
      moq: item.moq,
      image: item.image || '',
      tierMinQty: item.tierPrices?.[0]?.minQty ? String(item.tierPrices[0].minQty) : '',
      tierPrice: item.tierPrices?.[0]?.price ? String(item.tierPrices[0].price) : ''
    });
    setIsProductModalOpen(true);
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!skuForm.name.trim()) return;
    const minQtyNum = Number(skuForm.tierMinQty);
    const tierPriceNum = Number(skuForm.tierPrice);
    const tierPrices =
      minQtyNum > 0 && tierPriceNum > 0
        ? [{ minQty: minQtyNum, price: tierPriceNum }]
        : undefined;

    const payload = {
      wholesalerId: activeWholesaler?.id || 'ws-101',
      name: skuForm.name.trim(),
      brand: skuForm.brand.trim() || 'Generic',
      category: skuForm.category.trim() || 'General',
      unit: skuForm.unit.trim() || 'unit',
      wholesalePrice: Math.max(0, Number(skuForm.wholesalePrice) || 0),
      mrp: Math.max(0, Number(skuForm.mrp) || 0),
      stockAvailable: Math.max(0, Math.floor(Number(skuForm.stockAvailable) || 0)),
      moq: Math.max(1, Math.floor(Number(skuForm.moq) || 1)),
      image: skuForm.image.trim() || undefined,
      tierPrices
    };

    if (editingProduct) {
      updateWholesalerProduct(editingProduct.id, payload);
    } else {
      addWholesalerProduct(payload);
    }
    setIsProductModalOpen(false);
  };

  const handleAddRetailer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRetailerName.trim()) return;
    addConnection({
      retailerStoreId: newRetailerStoreId.trim() || `store-${Date.now().toString().slice(-4)}`,
      retailerName: newRetailerName.trim(),
      wholesalerId: activeWholesaler?.id || 'ws-101',
      wholesalerName: activeWholesaler?.name || 'Wholesale Partner',
      status: newRetailerStatus,
      sharedProductIds: [],
      connectedSince: new Date().toISOString().slice(0, 10)
    });
    setNewRetailerName('');
    setNewRetailerStoreId('');
    setNewRetailerStatus('connected');
    setIsAddRetailerOpen(false);
  };

  if (isDataLoading) {
    return <WholesalerSkeleton />;
  }

  const headerMeta: Record<WholesalerTab, { title: string; subtitle: string; badge: string }> = {
    quotations: {
      title: 'Orders & Quotes',
      subtitle: 'Manage retailer restock alerts, issue bulk quotations, and track dispatch fulfillment.',
      badge: `${pendingRestockRequests.length} Pending`
    },
    products: {
      title: 'Bulk Product Catalog',
      subtitle: 'Configure wholesale unit rates, minimum order quantities, volume tiers, and warehouse stock.',
      badge: `${wholesalerProducts.length} SKUs`
    },
    retailers: {
      title: 'Connected Retailers',
      subtitle: 'Oversee retail partner permissions, order volume, and shared low-stock inventory visibility.',
      badge: `${retailerKpis.connected} Active`
    },
    performance: {
      title: 'Supplier Performance SLA',
      subtitle: 'Monitor average dispatch lead times, OTIF fulfillment ratios, and category turnaround.',
      badge: 'SLA Active'
    }
  };

  const currentMeta = headerMeta[activeTab];

  return (
    <div key="wholesaler-ready" className="space-y-6 ellix-fade-in">
      {/* Contextual Header */}
      <div className="p-5 sm:p-6 rounded-xl bg-card border border-border flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-foreground bg-secondary px-2 py-0.5 rounded-md border border-border">
              B2B Wholesale
            </span>
            <span className="text-[11px] font-mono text-muted-foreground">
              GSTIN: {activeWholesaler?.gstin || '27AAACM1234F1Z2'}
            </span>
            <span
              className={`text-[10px] font-semibold px-2 py-0.5 rounded-md border ${
                activeTab === 'quotations' && pendingRestockRequests.length > 0
                  ? 'bg-amber-500/10 text-amber-400 border-amber-500/25'
                  : 'bg-muted text-muted-foreground border-border'
              }`}
            >
              {currentMeta.badge}
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-foreground tracking-tight">
            {currentMeta.title}
          </h1>
          <p className="text-xs text-muted-foreground max-w-2xl">
            {currentMeta.subtitle}
          </p>
        </div>

        {/* Distinct primary action button per tab */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {activeTab === 'quotations' && (
            <>
              <button
                type="button"
                onClick={handleExportOrdersCsv}
                disabled={scopedOrders.length === 0}
                className="min-h-[36px] px-3 py-2 rounded-lg bg-secondary hover:bg-accent disabled:opacity-40 text-foreground border border-border text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export CSV</span>
              </button>
              <button
                type="button"
                onClick={() => handleOpenNewQuote()}
                className="min-h-[36px] px-3.5 py-2 rounded-lg bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>New Quote</span>
              </button>
            </>
          )}
          {activeTab === 'products' && (
            <>
              <button
                type="button"
                onClick={handleExportCatalogCsv}
                disabled={wholesalerProducts.length === 0}
                className="min-h-[36px] px-3 py-2 rounded-lg bg-secondary hover:bg-accent disabled:opacity-40 text-foreground border border-border text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export CSV</span>
              </button>
              <button
                type="button"
                onClick={openAddProductModal}
                className="min-h-[36px] px-3.5 py-2 rounded-lg bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Bulk SKU</span>
              </button>
            </>
          )}
          {activeTab === 'retailers' && (
            <button
              type="button"
              onClick={() => setIsAddRetailerOpen(true)}
              className="min-h-[36px] px-3.5 py-2 rounded-lg bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Connect Retailer</span>
            </button>
          )}
        </div>
      </div>

      {/* ==================== TAB 1: ORDERS & QUOTES ==================== */}
      {activeTab === 'quotations' && (
        <div className="space-y-6">
          {/* KPI Row */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
            <div className="p-4 sm:p-5 rounded-xl bg-card border border-border space-y-1.5">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Pending Alerts</span>
                <AlertTriangle className="w-4 h-4 text-muted-foreground" />
              </div>
              <div className="text-2xl font-bold text-foreground">{pendingRestockRequests.length}</div>
              <p className="text-[11px] text-muted-foreground">Retailer restock requests</p>
            </div>

            <div className="p-4 sm:p-5 rounded-xl bg-card border border-border space-y-1.5">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Awaiting Dispatch</span>
                <Clock className="w-4 h-4 text-muted-foreground" />
              </div>
              <div className="text-2xl font-bold text-foreground">{orderKpis.awaitingDispatch}</div>
              <p className="text-[11px] text-muted-foreground">{orderKpis.inTransit} currently in transit</p>
            </div>

            <div className="p-4 sm:p-5 rounded-xl bg-card border border-border space-y-1.5">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Delivered POs</span>
                <CheckCircle2 className="w-4 h-4 text-muted-foreground" />
              </div>
              <div className="text-2xl font-bold text-foreground">{orderKpis.delivered}</div>
              <p className="text-[11px] text-muted-foreground">Stock synced to retailers</p>
            </div>

            <div className="p-4 sm:p-5 rounded-xl bg-card border border-border space-y-1.5">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Pipeline Value</span>
                <IndianRupee className="w-4 h-4 text-muted-foreground" />
              </div>
              <div className="text-2xl font-bold text-foreground">
                ₹{orderKpis.pipelineValue.toLocaleString()}
              </div>
              <p className="text-[11px] text-muted-foreground">Active &amp; fulfilled quotes</p>
            </div>
          </div>

          {/* Pending Auto-Restock Suggestions */}
          <div className="p-5 rounded-xl bg-card border border-border space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-400" />
                <span>Auto-Restock Suggestions from Retailers</span>
              </h3>
              <span className="text-xs text-muted-foreground tabular-nums">
                {pendingRestockRequests.length} Suggestions
              </span>
            </div>

            {pendingRestockRequests.length === 0 ? (
              <div className="py-8 px-4 text-center bg-background rounded-xl border border-dashed border-border space-y-3">
                <div className="w-10 h-10 rounded-lg bg-secondary border border-border flex items-center justify-center mx-auto text-muted-foreground">
                  <Zap className="w-4 h-4" />
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-foreground">No pending stock threshold alerts</p>
                  <p className="text-[11px] text-muted-foreground max-w-md mx-auto">
                    All connected store inventories are above threshold. You can also send a proactive wholesale quote anytime.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleOpenNewQuote()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-bold transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Create Wholesale Quote</span>
                </button>
              </div>
            ) : (
              <div className="space-y-2.5">
                {pendingRestockRequests.map(req => (
                  <div
                    key={req.id}
                    className="p-4 rounded-xl bg-background border border-amber-500/25 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold text-foreground">{req.productName}</span>
                        <span className="text-[10px] px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 font-bold border border-amber-500/25 uppercase">
                          Auto Suggestion
                        </span>
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Outlet: <strong className="text-foreground">{req.retailerName}</strong> · Requested Qty:{' '}
                        <strong className="text-foreground tabular-nums">{req.suggestedQty} Units</strong>
                      </div>
                      {req.notes && (
                        <div className="text-[11px] text-muted-foreground">{req.notes}</div>
                      )}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleRejectOrder(req.id)}
                        className="px-3 py-2 rounded-lg bg-secondary hover:bg-accent text-muted-foreground hover:text-foreground border border-border text-xs font-medium transition-colors cursor-pointer"
                      >
                        Decline
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditQuote(req)}
                        className="px-3.5 py-2 rounded-lg bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Prepare Quote</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Purchase Orders & Delivery Dispatch Pipeline */}
          <div className="p-4 sm:p-5 rounded-xl bg-card border border-border space-y-4 overflow-hidden">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
                <Truck className="w-4 h-4 text-muted-foreground shrink-0" />
                <span>Purchase Orders &amp; Delivery Dispatch Pipeline</span>
              </h3>

              <div className="relative w-full lg:w-72">
                <Search className="w-3.5 h-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={orderSearch}
                  onChange={e => setOrderSearch(e.target.value)}
                  placeholder="Search PO, retailer, item, tracking..."
                  className="w-full pl-9 pr-3 py-2 rounded-lg bg-background border border-input text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
            </div>

            {/* Status Filter Chips */}
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'all', label: `All (${pipelineOrders.length})` },
                  { id: 'quotation_sent', label: 'Quoted' },
                  { id: 'po_created', label: 'PO Approved' },
                  { id: 'dispatched', label: 'Dispatched' },
                  { id: 'delivered', label: 'Delivered' },
                  { id: 'rejected', label: 'Rejected' }
                ] as const
              ).map(chip => (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => setOrderStatusFilter(chip.id)}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-semibold border transition-colors cursor-pointer ${
                    orderStatusFilter === chip.id
                      ? 'bg-primary text-primary-foreground border-primary'
                      : 'bg-background text-muted-foreground border-border hover:text-foreground hover:bg-accent'
                  }`}
                >
                  {chip.label}
                </button>
              ))}
            </div>

            {/* Mobile Card Layout */}
            <div className="grid grid-cols-1 gap-3 md:hidden">
              {filteredPipelineOrders.length === 0 ? (
                <div className="py-8 text-center text-xs text-muted-foreground bg-background rounded-xl border border-dashed border-border">
                  No purchase orders match your current filter.
                </div>
              ) : (
                filteredPipelineOrders.map(ro => {
                  const total = getOrderTotal(ro);
                  const badge = ORDER_STATUS_BADGE[ro.status];
                  return (
                    <div
                      key={ro.id}
                      className="p-3.5 rounded-xl bg-background border border-border space-y-2.5 min-w-0 overflow-hidden"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <div className="font-mono text-[11px] font-semibold text-muted-foreground break-all">
                            {ro.id}
                          </div>
                          <div className="font-bold text-foreground text-xs mt-0.5 break-words">
                            {ro.productName}
                          </div>
                          <div className="text-[11px] text-muted-foreground break-words">
                            {ro.retailerName}
                          </div>
                        </div>
                        <div className="text-right shrink-0 max-w-full tabular-nums">
                          <div className="font-bold text-foreground text-sm">
                            {total > 0 ? `₹${total.toLocaleString()}` : '—'}
                          </div>
                          <span
                            className={`inline-block mt-1 px-2 py-0.5 rounded text-[10px] font-bold uppercase border ${badge.className}`}
                          >
                            {badge.label}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border text-[11px] tabular-nums">
                        <span className="text-muted-foreground">
                          {ro.quotedQty || ro.suggestedQty} Units{' '}
                          {ro.quotedUnitPrice ? `@ ₹${ro.quotedUnitPrice}` : '· Awaiting Quote'}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setViewingOrder(ro)}
                            className="p-1.5 rounded-lg bg-secondary hover:bg-accent text-foreground border border-border"
                            aria-label="View PO details"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          {ro.status === 'po_created' || ro.status === 'quotation_sent' ? (
                            <button
                              type="button"
                              onClick={() => openDispatchModal(ro)}
                              className="px-3 py-1.5 rounded-lg bg-primary hover:bg-primary/90 text-primary-foreground text-[11px] font-bold transition-colors shrink-0"
                            >
                              Dispatch
                            </button>
                          ) : ro.status === 'dispatched' ? (
                            <button
                              type="button"
                              onClick={() => handleMarkDelivered(ro.id)}
                              className="px-3 py-1.5 rounded-lg bg-primary hover:bg-primary/90 text-primary-foreground text-[11px] font-bold transition-colors shrink-0"
                            >
                              Delivered
                            </button>
                          ) : null}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs text-foreground">
                <thead>
                  <tr className="border-b border-border text-muted-foreground font-semibold uppercase text-[10px]">
                    <th className="pb-3 pr-3">PO Reference</th>
                    <th className="pb-3 pr-3">Retailer Store</th>
                    <th className="pb-3 pr-3">Item &amp; Quantity</th>
                    <th className="pb-3 pr-3">Total Amount</th>
                    <th className="pb-3 pr-3">Status Stage</th>
                    <th className="pb-3 text-right">Dispatch Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filteredPipelineOrders.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-10 text-center text-xs text-muted-foreground">
                        {pipelineOrders.length === 0
                          ? 'No purchase orders or quotations yet. Issue a quote or approve a retailer restock alert to get started.'
                          : 'No purchase orders match your search or status filter.'}
                      </td>
                    </tr>
                  ) : (
                    filteredPipelineOrders.map(ro => {
                      const total = getOrderTotal(ro);
                      const badge = ORDER_STATUS_BADGE[ro.status];
                      return (
                        <tr key={ro.id} className="hover:bg-accent/50 transition-colors">
                          <td className="py-3.5 pr-3">
                            <div className="font-mono font-semibold text-foreground">{ro.id}</div>
                            {ro.trackingNumber && (
                              <div className="text-[10px] font-mono text-muted-foreground mt-0.5">
                                {ro.trackingNumber}
                              </div>
                            )}
                          </td>
                          <td className="py-3.5 pr-3">
                            <div className="font-semibold text-foreground">{ro.retailerName}</div>
                            {ro.deliveryDate && (
                              <div className="text-[10px] text-muted-foreground">ETA: {ro.deliveryDate}</div>
                            )}
                          </td>
                          <td className="py-3.5 pr-3">
                            <div className="font-semibold text-foreground">{ro.productName}</div>
                            <div className="text-[10px] text-muted-foreground tabular-nums">
                              {ro.quotedQty || ro.suggestedQty} Units{' '}
                              {ro.quotedUnitPrice ? `@ ₹${ro.quotedUnitPrice}/unit` : '· Awaiting Quote'}
                            </div>
                          </td>
                          <td className="py-3.5 pr-3 font-bold text-foreground tabular-nums">
                            {total > 0 ? `₹${total.toLocaleString()}` : '—'}
                          </td>
                          <td className="py-3.5 pr-3">
                            <span
                              className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase border ${badge.className}`}
                            >
                              {badge.label}
                            </span>
                          </td>
                          <td className="py-3.5 text-right">
                            <div className="inline-flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => setViewingOrder(ro)}
                                className="p-1.5 rounded-lg bg-secondary hover:bg-accent text-muted-foreground hover:text-foreground border border-border transition-colors cursor-pointer"
                                title="View PO details"
                              >
                                <Eye className="w-3.5 h-3.5" />
                              </button>
                              {ro.status === 'quotation_sent' && (
                                <button
                                  type="button"
                                  onClick={() => openEditQuote(ro)}
                                  className="p-1.5 rounded-lg bg-secondary hover:bg-accent text-muted-foreground hover:text-foreground border border-border transition-colors cursor-pointer"
                                  title="Edit quote"
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                </button>
                              )}
                              {ro.status === 'po_created' || ro.status === 'quotation_sent' ? (
                                <button
                                  type="button"
                                  onClick={() => openDispatchModal(ro)}
                                  className="px-3 py-1.5 rounded-lg bg-primary hover:bg-primary/90 text-primary-foreground text-[11px] font-bold transition-colors cursor-pointer"
                                >
                                  Mark Dispatched
                                </button>
                              ) : ro.status === 'dispatched' ? (
                                <button
                                  type="button"
                                  onClick={() => handleMarkDelivered(ro.id)}
                                  className="px-3 py-1.5 rounded-lg bg-primary hover:bg-primary/90 text-primary-foreground text-[11px] font-bold transition-colors cursor-pointer"
                                >
                                  Mark Delivered
                                </button>
                              ) : ro.status === 'delivered' ? (
                                <span className="text-[11px] text-emerald-400 font-semibold inline-flex items-center gap-1">
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  Completed
                                </span>
                              ) : (
                                <span className="text-[11px] text-muted-foreground font-medium">Closed</span>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB 2: BULK PRODUCT CATALOG ==================== */}
      {activeTab === 'products' && (
        <div className="space-y-6">
          {/* Catalog KPIs */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
            <div className="p-4 sm:p-5 rounded-xl bg-card border border-border space-y-1.5">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Total Bulk SKUs</span>
                <Package className="w-4 h-4 text-muted-foreground" />
              </div>
              <div className="text-2xl font-bold text-foreground">{wholesalerProducts.length}</div>
              <p className="text-[11px] text-muted-foreground">{catalogCategories.length - 1} categories</p>
            </div>

            <div className="p-4 sm:p-5 rounded-xl bg-card border border-border space-y-1.5">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Warehouse Units</span>
                <Layers className="w-4 h-4 text-muted-foreground" />
              </div>
              <div className="text-2xl font-bold text-foreground">
                {catalogKpis.totalUnits.toLocaleString()}
              </div>
              <p className="text-[11px] text-muted-foreground">Ready for dispatch</p>
            </div>

            <div className="p-4 sm:p-5 rounded-xl bg-card border border-border space-y-1.5">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Catalog Valuation</span>
                <IndianRupee className="w-4 h-4 text-muted-foreground" />
              </div>
              <div className="text-2xl font-bold text-foreground">
                ₹{catalogKpis.inventoryValue.toLocaleString()}
              </div>
              <p className="text-[11px] text-muted-foreground">At wholesale unit rate</p>
            </div>

            <div className="p-4 sm:p-5 rounded-xl bg-card border border-border space-y-1.5">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Low / Out of Stock</span>
                <AlertTriangle className="w-4 h-4 text-muted-foreground" />
              </div>
              <div className="text-2xl font-bold text-foreground">{catalogKpis.lowStock}</div>
              <p className="text-[11px] text-muted-foreground">Below 2× MOQ buffer</p>
            </div>
          </div>

          {/* Search & Filters */}
          <div className="p-4 rounded-xl bg-card border border-border flex flex-col lg:flex-row lg:items-center gap-3">
            <div className="relative flex-1">
              <Search className="w-3.5 h-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={catalogSearch}
                onChange={e => setCatalogSearch(e.target.value)}
                placeholder="Search bulk SKU by name, brand, or category..."
                className="w-full pl-9 pr-3 py-2 rounded-lg bg-background border border-input text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={catalogCategory}
                onChange={e => setCatalogCategory(e.target.value)}
                className="px-3 py-2 rounded-lg bg-background border border-input text-xs font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              >
                {catalogCategories.map(cat => (
                  <option key={cat} value={cat}>
                    {cat === 'all' ? 'All Categories' : cat}
                  </option>
                ))}
              </select>

              <div className="flex flex-wrap gap-1">
                {(
                  [
                    { id: 'all', label: 'All' },
                    { id: 'in_stock', label: 'In Stock' },
                    { id: 'low_stock', label: 'Low' },
                    { id: 'out_of_stock', label: 'Out' }
                  ] as const
                ).map(filter => (
                  <button
                    key={filter.id}
                    type="button"
                    onClick={() => setCatalogStockFilter(filter.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
                      catalogStockFilter === filter.id
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'bg-background text-muted-foreground border-border hover:text-foreground hover:bg-accent'
                    }`}
                  >
                    {filter.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Product Grid */}
          {filteredCatalog.length === 0 ? (
            <div className="p-10 rounded-xl bg-card border border-dashed border-border text-center space-y-3">
              <div className="w-11 h-11 rounded-xl bg-secondary border border-border flex items-center justify-center mx-auto text-muted-foreground">
                <Package className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-semibold text-foreground">
                  {wholesalerProducts.length === 0
                    ? 'Your bulk catalog is empty'
                    : 'No SKUs match your current filters'}
                </h3>
                <p className="text-xs text-muted-foreground max-w-md mx-auto">
                  {wholesalerProducts.length === 0
                    ? 'Add bulk products with wholesale unit pricing, MOQ, and volume tier discounts so retailers can order directly.'
                    : 'Try clearing your search query or switching category and stock filters.'}
                </p>
              </div>
              {wholesalerProducts.length === 0 && (
                <button
                  type="button"
                  onClick={openAddProductModal}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-bold transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add First Bulk SKU</span>
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {filteredCatalog.map(item => {
                const marginPct =
                  item.mrp > 0 ? Math.round(((item.mrp - item.wholesalePrice) / item.mrp) * 100) : 0;
                const isLow = item.stockAvailable > 0 && item.stockAvailable <= Math.max(20, item.moq * 2);
                const isOut = item.stockAvailable === 0;

                return (
                  <div
                    key={item.id}
                    className="p-4 rounded-xl bg-card border border-border space-y-3 min-w-0 overflow-hidden flex flex-col justify-between"
                  >
                    <div className="space-y-3">
                      <div className="relative h-28 w-full rounded-lg overflow-hidden bg-muted border border-border">
                        <img
                          src={item.image || DEFAULT_SKU_PLACEHOLDER}
                          alt={item.name}
                          referrerPolicy="no-referrer"
                          onError={e => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = DEFAULT_SKU_PLACEHOLDER;
                          }}
                          className="w-full h-full object-cover"
                        />
                        <span
                          className={`absolute top-2 right-2 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase border ${
                            isOut
                              ? 'bg-rose-500/15 text-rose-400 border-rose-500/30 backdrop-blur-sm'
                              : isLow
                              ? 'bg-amber-500/15 text-amber-400 border-amber-500/30 backdrop-blur-sm'
                              : 'bg-background/85 text-foreground border-border backdrop-blur-sm'
                          }`}
                        >
                          {isOut ? 'Out of Stock' : isLow ? 'Low Stock' : 'In Stock'}
                        </span>
                      </div>

                      <div className="flex items-start justify-between gap-2 min-w-0">
                        <div className="min-w-0 flex-1">
                          <h4 className="text-xs font-bold text-foreground break-words">{item.name}</h4>
                          <div className="text-[11px] text-muted-foreground break-words mt-0.5">
                            {item.brand} · {item.category} · MOQ: {item.moq} {item.unit}
                          </div>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => openEditProductModal(item)}
                            className="p-1.5 rounded-lg bg-secondary hover:bg-accent text-muted-foreground hover:text-foreground border border-border transition-colors cursor-pointer"
                            title="Edit SKU"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteWholesalerProduct(item.id)}
                            className="p-1.5 rounded-lg bg-secondary hover:bg-rose-500/15 text-muted-foreground hover:text-rose-400 border border-border transition-colors cursor-pointer"
                            title="Delete SKU"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="p-2.5 rounded-xl bg-muted border border-border text-xs flex flex-wrap justify-between items-center gap-2 min-w-0 tabular-nums">
                        <div className="min-w-0">
                          <span className="text-[10px] text-muted-foreground block">Wholesale Rate</span>
                          <span className="font-bold text-foreground break-words">
                            ₹{item.wholesalePrice} / {item.unit}
                          </span>
                          {item.mrp > 0 && (
                            <span className="text-[10px] text-muted-foreground block">
                              MRP ₹{item.mrp} · {marginPct}% margin
                            </span>
                          )}
                        </div>
                        <div className="text-right min-w-0 ml-auto">
                          <span className="text-[10px] text-muted-foreground block">Stock Available</span>
                          <span className="font-bold text-foreground tabular-nums break-words">
                            {item.stockAvailable} {item.unit}
                          </span>
                        </div>
                      </div>

                      {item.tierPrices && item.tierPrices.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5 text-[10px] text-muted-foreground">
                          <Tag className="w-3 h-3 shrink-0" />
                          {item.tierPrices.map((tier, idx) => (
                            <span
                              key={idx}
                              className="px-1.5 py-0.5 rounded bg-secondary border border-border font-medium text-foreground tabular-nums"
                            >
                              {tier.minQty}+ {item.unit}: ₹{tier.price}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border">
                      <span className="text-[10px] text-muted-foreground font-semibold">Quick Stock Adjust</span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => updateWholesalerProductStock(item.id, Math.max(0, item.stockAvailable - 10))}
                          disabled={item.stockAvailable <= 0}
                          className="px-2.5 py-1 rounded-md bg-secondary hover:bg-accent disabled:opacity-40 text-foreground border border-border text-[11px] font-bold transition-colors cursor-pointer"
                        >
                          -10
                        </button>
                        <button
                          type="button"
                          onClick={() => updateWholesalerProductStock(item.id, item.stockAvailable + 10)}
                          className="px-2.5 py-1 rounded-md bg-primary hover:bg-primary/90 text-primary-foreground text-[11px] font-bold transition-colors cursor-pointer"
                        >
                          +10
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ==================== TAB 3: CONNECTED RETAILERS ==================== */}
      {activeTab === 'retailers' && (
        <div className="space-y-6">
          {/* Retailer KPIs */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
            <div className="p-4 sm:p-5 rounded-xl bg-card border border-border space-y-1.5">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Connected Stores</span>
                <Building2 className="w-4 h-4 text-muted-foreground" />
              </div>
              <div className="text-2xl font-bold text-foreground">{retailerKpis.connected}</div>
              <p className="text-[11px] text-muted-foreground">{connections.length} total partners</p>
            </div>

            <div className="p-4 sm:p-5 rounded-xl bg-card border border-border space-y-1.5">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Pending Approvals</span>
                <Clock className="w-4 h-4 text-muted-foreground" />
              </div>
              <div className="text-2xl font-bold text-foreground">{retailerKpis.pending}</div>
              <p className="text-[11px] text-muted-foreground">Awaiting review</p>
            </div>

            <div className="p-4 sm:p-5 rounded-xl bg-card border border-border space-y-1.5">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Shared SKUs Visible</span>
                <Lock className="w-4 h-4 text-muted-foreground" />
              </div>
              <div className="text-2xl font-bold text-foreground">{retailerKpis.sharedTotal}</div>
              <p className="text-[11px] text-muted-foreground">Permission-gated items</p>
            </div>

            <div className="p-4 sm:p-5 rounded-xl bg-card border border-border space-y-1.5">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Total B2B Volume</span>
                <IndianRupee className="w-4 h-4 text-muted-foreground" />
              </div>
              <div className="text-2xl font-bold text-foreground">
                ₹{retailerKpis.totalVolume.toLocaleString()}
              </div>
              <p className="text-[11px] text-muted-foreground">Across all partner stores</p>
            </div>
          </div>

          {/* Partner Directory */}
          <div className="p-5 rounded-xl bg-card border border-border space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-foreground">Retail Partner Directory</h3>
                <p className="text-xs text-muted-foreground">
                  Wholesalers only view inventory items that retailers explicitly opt to share.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative w-full sm:w-64">
                  <Search className="w-3.5 h-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={retailerSearch}
                    onChange={e => setRetailerSearch(e.target.value)}
                    placeholder="Search retailer store..."
                    className="w-full pl-9 pr-3 py-2 rounded-lg bg-background border border-input text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
                <div className="flex gap-1">
                  {(['all', 'connected', 'pending', 'revoked'] as const).map(st => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setRetailerStatusFilter(st)}
                      className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold capitalize border transition-colors cursor-pointer ${
                        retailerStatusFilter === st
                          ? 'bg-primary text-primary-foreground border-primary'
                          : 'bg-background text-muted-foreground border-border hover:text-foreground hover:bg-accent'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {filteredRetailers.length === 0 ? (
              <div className="py-10 px-4 text-center bg-background rounded-xl border border-dashed border-border space-y-3">
                <div className="w-10 h-10 rounded-lg bg-secondary border border-border flex items-center justify-center mx-auto text-muted-foreground">
                  <Building2 className="w-4 h-4" />
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-foreground">
                    {connections.length === 0
                      ? 'No retail outlets connected yet'
                      : 'No retailers match your filter'}
                  </p>
                  <p className="text-[11px] text-muted-foreground max-w-md mx-auto">
                    Connect retail partner stores to start receiving low-stock alerts and issuing B2B quotations.
                  </p>
                </div>
                {connections.length === 0 && (
                  <button
                    type="button"
                    onClick={() => setIsAddRetailerOpen(true)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-bold transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Connect First Retailer</span>
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-2.5">
                {filteredRetailers.map(conn => {
                  const stats =
                    retailerStatsByStore.get(conn.retailerStoreId) ||
                    retailerStatsByStore.get(conn.retailerName) || { orderCount: 0, volume: 0 };

                  return (
                    <div
                      key={conn.id}
                      className="p-4 rounded-xl bg-background border border-border flex flex-col md:flex-row md:items-center justify-between gap-3"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <Building2 className="w-4 h-4 text-muted-foreground shrink-0" />
                          <span className="text-xs font-bold text-foreground">{conn.retailerName}</span>
                          <span
                            className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase border ${
                              conn.status === 'connected'
                                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25'
                                : conn.status === 'pending'
                                ? 'bg-amber-500/10 text-amber-400 border-amber-500/25'
                                : 'bg-rose-500/10 text-rose-400 border-rose-500/25'
                            }`}
                          >
                            {conn.status}
                          </span>
                        </div>
                        <div className="text-[11px] text-muted-foreground flex flex-wrap items-center gap-x-3 gap-y-1 tabular-nums">
                          <span className="inline-flex items-center gap-1">
                            <Lock className="w-3 h-3" />
                            {conn.sharedProductIds.length} Shared SKUs
                          </span>
                          <span>{stats.orderCount} Orders</span>
                          <span>₹{stats.volume.toLocaleString()} Volume</span>
                          {conn.connectedSince && <span>Since {conn.connectedSince}</span>}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => setSelectedRetailerId(conn.id)}
                          className="px-3 py-1.5 rounded-lg bg-secondary hover:bg-accent text-foreground border border-border text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                        >
                          <span>Details</span>
                          <ArrowUpRight className="w-3 h-3" />
                        </button>
                        {conn.status === 'connected' ? (
                          <button
                            type="button"
                            onClick={() => toggleConnectionStatus(conn.id, 'revoked')}
                            className="px-3 py-1.5 rounded-lg bg-secondary hover:bg-rose-500/15 text-muted-foreground hover:text-rose-400 border border-border text-xs font-semibold transition-colors cursor-pointer"
                          >
                            Revoke
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => toggleConnectionStatus(conn.id, 'connected')}
                            className="px-3 py-1.5 rounded-lg bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-bold transition-colors cursor-pointer"
                          >
                            {conn.status === 'pending' ? 'Approve' : 'Reconnect'}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Shared Retailer Stock Visibility */}
          <div className="p-5 rounded-xl bg-card border border-border space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h4 className="text-sm font-semibold text-foreground">Shared Retailer Stock Levels</h4>
                <p className="text-xs text-muted-foreground">
                  {sharedRetailerProducts.length} SKUs currently shared by connected stores
                </p>
              </div>
              {sharedRetailerProducts.length > 0 && (
                <div className="relative w-full sm:w-56">
                  <Search className="w-3.5 h-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={sharedStockSearch}
                    onChange={e => setSharedStockSearch(e.target.value)}
                    placeholder="Filter shared SKUs..."
                    className="w-full pl-9 pr-3 py-1.5 rounded-lg bg-background border border-input text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
              )}
            </div>

            {filteredSharedProducts.length === 0 ? (
              <div className="p-6 rounded-xl bg-background border border-dashed border-border text-xs text-muted-foreground text-center">
                No retailer products are currently marked as shared with wholesalers.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {filteredSharedProducts.map(prod => (
                  <div
                    key={prod.id}
                    className="p-3.5 rounded-xl bg-muted border border-border flex flex-wrap items-center justify-between gap-2.5 min-w-0 overflow-hidden"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-bold text-foreground break-words line-clamp-2 sm:truncate">
                        {prod.name}
                      </div>
                      <div className="text-[10px] text-muted-foreground break-words">
                        {prod.brand} · Min Threshold: {prod.minThreshold} {prod.unit}
                      </div>
                    </div>
                    <StockStatusBadge stock={prod.stock} unit={prod.unit} showQuantity size="sm" />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================== TAB 4: SUPPLIER PERFORMANCE SLA ==================== */}
      {activeTab === 'performance' && <SupplierPerformanceDashboard />}

      {/* ==================== MODAL: PREPARE / EDIT QUOTATION ==================== */}
      {editingOrder && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-card border border-border text-foreground rounded-xl w-full max-w-md overflow-hidden shadow-2xl">
            <div className="p-4 border-b border-border flex items-center justify-between">
              <h3 className="text-sm font-bold text-foreground">Prepare Wholesale Quotation</h3>
              <button
                type="button"
                onClick={() => setEditingOrder(null)}
                className="text-muted-foreground hover:text-foreground cursor-pointer"
                aria-label="Close modal"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSendQuotation} className="p-5 space-y-4 text-xs">
              <div className="p-3 rounded-lg bg-muted border border-border space-y-1">
                <span className="text-[10px] uppercase font-semibold text-muted-foreground block">
                  Retail Store
                </span>
                <span className="font-bold text-foreground block">{editingOrder.retailerName}</span>
                <span className="text-[10px] uppercase font-semibold text-muted-foreground block pt-1">
                  Item
                </span>
                <span className="font-semibold text-foreground block">{editingOrder.productName}</span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-muted-foreground font-semibold block mb-1">
                    Quoted Qty (Units)
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={quotedQty}
                    onChange={e => setQuotedQty(Number(e.target.value))}
                    className="w-full bg-background border border-input rounded-lg px-3 py-2 text-foreground font-bold tabular-nums focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
                <div>
                  <label className="text-muted-foreground font-semibold block mb-1">
                    Unit Price (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    required
                    value={quotedUnitPrice}
                    onChange={e => setQuotedUnitPrice(Number(e.target.value))}
                    className="w-full bg-background border border-input rounded-lg px-3 py-2 text-foreground font-bold tabular-nums focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
              </div>

              <div>
                <label className="text-muted-foreground font-semibold block mb-1">
                  Estimated Delivery Date
                </label>
                <input
                  type="date"
                  value={deliveryDate}
                  onChange={e => setDeliveryDate(e.target.value)}
                  className="w-full bg-background border border-input rounded-lg px-3 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>

              <div>
                <label className="text-muted-foreground font-semibold block mb-1">Notes</label>
                <textarea
                  rows={2}
                  value={quoteNotes}
                  onChange={e => setQuoteNotes(e.target.value)}
                  placeholder="Optional payment terms or dispatch notes..."
                  className="w-full bg-background border border-input rounded-lg px-3 py-2 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>

              <div className="pt-3 border-t border-border flex justify-between items-center gap-3">
                <div className="tabular-nums">
                  <span className="text-muted-foreground text-[10px] block">Total Quote Amount</span>
                  <span className="text-base font-bold text-foreground">
                    ₹{(quotedQty * quotedUnitPrice).toLocaleString()}
                  </span>
                </div>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-primary hover:bg-primary/90 text-primary-foreground font-bold transition-colors cursor-pointer"
                >
                  Send Quote
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================== MODAL: NEW PROACTIVE QUOTE ==================== */}
      {isNewQuoteOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-card border border-border text-foreground rounded-xl w-full max-w-md overflow-hidden shadow-2xl">
            <div className="p-4 border-b border-border flex items-center justify-between">
              <h3 className="text-sm font-bold text-foreground">Create Wholesale Quote</h3>
              <button
                type="button"
                onClick={() => setIsNewQuoteOpen(false)}
                className="text-muted-foreground hover:text-foreground cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateNewQuote} className="p-5 space-y-4 text-xs">
              {connections.length > 0 && (
                <div>
                  <label className="text-muted-foreground font-semibold block mb-1">
                    Select Connected Retailer
                  </label>
                  <select
                    value={newQuoteRetailerId}
                    onChange={e => {
                      const val = e.target.value;
                      setNewQuoteRetailerId(val);
                      const conn = connections.find(c => c.retailerStoreId === val);
                      if (conn) setNewQuoteRetailerName(conn.retailerName);
                    }}
                    className="w-full bg-background border border-input rounded-lg px-3 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  >
                    <option value="">Custom Retailer...</option>
                    {connections.map(c => (
                      <option key={c.id} value={c.retailerStoreId}>
                        {c.retailerName}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="text-muted-foreground font-semibold block mb-1">
                  Retailer Store Name *
                </label>
                <input
                  type="text"
                  required
                  value={newQuoteRetailerName}
                  onChange={e => setNewQuoteRetailerName(e.target.value)}
                  placeholder="e.g. Bharat Mart Retail"
                  className="w-full bg-background border border-input rounded-lg px-3 py-2 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>

              {wholesalerProducts.length > 0 && (
                <div>
                  <label className="text-muted-foreground font-semibold block mb-1">
                    Pick from Bulk Catalog
                  </label>
                  <select
                    value={newQuoteSkuId}
                    onChange={e => {
                      const val = e.target.value;
                      setNewQuoteSkuId(val);
                      const sku = wholesalerProducts.find(p => p.id === val);
                      if (sku) {
                        setNewQuoteProductName(sku.name);
                        setNewQuoteQty(sku.moq);
                        setNewQuotePrice(sku.wholesalePrice);
                      }
                    }}
                    className="w-full bg-background border border-input rounded-lg px-3 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  >
                    <option value="">Custom Item...</option>
                    {wholesalerProducts.map(sku => (
                      <option key={sku.id} value={sku.id}>
                        {sku.name} (₹{sku.wholesalePrice}/{sku.unit})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="text-muted-foreground font-semibold block mb-1">Item Name *</label>
                <input
                  type="text"
                  required
                  value={newQuoteProductName}
                  onChange={e => setNewQuoteProductName(e.target.value)}
                  placeholder="e.g. Basmati Rice 25kg Sack"
                  className="w-full bg-background border border-input rounded-lg px-3 py-2 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-muted-foreground font-semibold block mb-1">Quantity *</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={newQuoteQty}
                    onChange={e => setNewQuoteQty(Number(e.target.value))}
                    className="w-full bg-background border border-input rounded-lg px-3 py-2 text-foreground font-bold tabular-nums focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
                <div>
                  <label className="text-muted-foreground font-semibold block mb-1">
                    Unit Price (₹) *
                  </label>
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    required
                    value={newQuotePrice}
                    onChange={e => setNewQuotePrice(Number(e.target.value))}
                    className="w-full bg-background border border-input rounded-lg px-3 py-2 text-foreground font-bold tabular-nums focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
              </div>

              <div>
                <label className="text-muted-foreground font-semibold block mb-1">
                  Estimated Delivery Date
                </label>
                <input
                  type="date"
                  value={newQuoteDeliveryDate}
                  onChange={e => setNewQuoteDeliveryDate(e.target.value)}
                  className="w-full bg-background border border-input rounded-lg px-3 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>

              <div className="pt-3 border-t border-border flex items-center justify-between gap-3">
                <div className="tabular-nums">
                  <span className="text-[10px] text-muted-foreground block">Total Amount</span>
                  <span className="text-base font-bold text-foreground">
                    ₹{(newQuoteQty * newQuotePrice).toLocaleString()}
                  </span>
                </div>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-primary hover:bg-primary/90 text-primary-foreground font-bold transition-colors cursor-pointer"
                >
                  Issue Quote
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================== MODAL: DISPATCH ORDER ==================== */}
      {dispatchingOrder && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-card border border-border text-foreground rounded-xl w-full max-w-sm overflow-hidden shadow-2xl">
            <div className="p-4 border-b border-border flex items-center justify-between">
              <h3 className="text-sm font-bold text-foreground">Dispatch Shipment</h3>
              <button
                type="button"
                onClick={() => setDispatchingOrder(null)}
                className="text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleConfirmDispatch} className="p-5 space-y-4 text-xs">
              <div className="p-3 rounded-lg bg-muted border border-border space-y-0.5">
                <div className="font-mono text-[10px] text-muted-foreground">{dispatchingOrder.id}</div>
                <div className="font-bold text-foreground">{dispatchingOrder.productName}</div>
                <div className="text-muted-foreground">
                  {dispatchingOrder.quotedQty || dispatchingOrder.suggestedQty} Units →{' '}
                  {dispatchingOrder.retailerName}
                </div>
              </div>
              <div>
                <label className="text-muted-foreground font-semibold block mb-1">
                  Tracking / LR Number
                </label>
                <input
                  type="text"
                  required
                  value={trackingInput}
                  onChange={e => setTrackingInput(e.target.value)}
                  className="w-full bg-background border border-input rounded-lg px-3 py-2 font-mono text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setDispatchingOrder(null)}
                  className="px-3.5 py-2 rounded-lg bg-secondary hover:bg-accent text-foreground border border-border font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-primary hover:bg-primary/90 text-primary-foreground font-bold cursor-pointer"
                >
                  Confirm Dispatch
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================== MODAL: ORDER DETAILS ==================== */}
      {viewingOrder && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-card border border-border text-foreground rounded-xl w-full max-w-md overflow-hidden shadow-2xl">
            <div className="p-4 border-b border-border flex items-center justify-between">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-foreground">Order Details</h3>
                <span className="font-mono text-[11px] text-muted-foreground">{viewingOrder.id}</span>
              </div>
              <button
                type="button"
                onClick={() => setViewingOrder(null)}
                className="text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-4 text-xs tabular-nums">
              <div className="grid grid-cols-2 gap-3 p-3.5 rounded-lg bg-muted border border-border">
                <div>
                  <span className="text-[10px] text-muted-foreground block">Retailer</span>
                  <span className="font-semibold text-foreground">{viewingOrder.retailerName}</span>
                </div>
                <div>
                  <span className="text-[10px] text-muted-foreground block">Status</span>
                  <span
                    className={`inline-block mt-0.5 px-2 py-0.5 rounded text-[10px] font-bold uppercase border ${
                      ORDER_STATUS_BADGE[viewingOrder.status].className
                    }`}
                  >
                    {ORDER_STATUS_BADGE[viewingOrder.status].label}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-muted-foreground block">Product</span>
                  <span className="font-semibold text-foreground">{viewingOrder.productName}</span>
                </div>
                <div>
                  <span className="text-[10px] text-muted-foreground block">Quantity</span>
                  <span className="font-semibold text-foreground">
                    {viewingOrder.quotedQty || viewingOrder.suggestedQty} Units
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-muted-foreground block">Unit Price</span>
                  <span className="font-semibold text-foreground">
                    {viewingOrder.quotedUnitPrice ? `₹${viewingOrder.quotedUnitPrice}` : 'Pending'}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-muted-foreground block">Total Amount</span>
                  <span className="font-bold text-foreground">
                    {getOrderTotal(viewingOrder) > 0
                      ? `₹${getOrderTotal(viewingOrder).toLocaleString()}`
                      : '—'}
                  </span>
                </div>
                {viewingOrder.deliveryDate && (
                  <div>
                    <span className="text-[10px] text-muted-foreground block">Est. Delivery</span>
                    <span className="font-semibold text-foreground">{viewingOrder.deliveryDate}</span>
                  </div>
                )}
                {viewingOrder.trackingNumber && (
                  <div>
                    <span className="text-[10px] text-muted-foreground block">Tracking #</span>
                    <span className="font-mono font-semibold text-foreground">
                      {viewingOrder.trackingNumber}
                    </span>
                  </div>
                )}
              </div>

              {viewingOrder.notes && (
                <div className="space-y-1">
                  <span className="text-[10px] uppercase font-semibold text-muted-foreground">Notes</span>
                  <p className="text-xs text-muted-foreground bg-background border border-border rounded-lg p-3">
                    {viewingOrder.notes}
                  </p>
                </div>
              )}

              <div className="text-[11px] text-muted-foreground">
                Created: {viewingOrder.createdAt}
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-border">
                <button
                  type="button"
                  onClick={() => setViewingOrder(null)}
                  className="px-4 py-2 rounded-lg bg-secondary hover:bg-accent text-foreground border border-border font-semibold cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== MODAL: ADD / EDIT BULK SKU ==================== */}
      {isProductModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-card border border-border text-foreground rounded-xl w-full max-w-lg overflow-hidden shadow-2xl">
            <div className="p-4 border-b border-border flex items-center justify-between">
              <h3 className="text-sm font-bold text-foreground">
                {editingProduct ? 'Edit Bulk SKU' : 'Add Bulk SKU'}
              </h3>
              <button
                type="button"
                onClick={() => setIsProductModalOpen(false)}
                className="text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="p-5 space-y-3.5 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label className="text-muted-foreground font-semibold block mb-1">
                    Product Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={skuForm.name}
                    onChange={e => setSkuForm(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="e.g. Premium Basmati Rice (25kg)"
                    className="w-full bg-background border border-input rounded-lg px-3 py-2 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
                <div>
                  <label className="text-muted-foreground font-semibold block mb-1">Brand</label>
                  <input
                    type="text"
                    value={skuForm.brand}
                    onChange={e => setSkuForm(prev => ({ ...prev, brand: e.target.value }))}
                    placeholder="e.g. India Gate"
                    className="w-full bg-background border border-input rounded-lg px-3 py-2 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
                <div>
                  <label className="text-muted-foreground font-semibold block mb-1">Category</label>
                  <input
                    type="text"
                    value={skuForm.category}
                    onChange={e => setSkuForm(prev => ({ ...prev, category: e.target.value }))}
                    placeholder="e.g. Grocery"
                    className="w-full bg-background border border-input rounded-lg px-3 py-2 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
                <div>
                  <label className="text-muted-foreground font-semibold block mb-1">
                    Wholesale Price (₹) *
                  </label>
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    required
                    value={skuForm.wholesalePrice}
                    onChange={e =>
                      setSkuForm(prev => ({ ...prev, wholesalePrice: Number(e.target.value) }))
                    }
                    className="w-full bg-background border border-input rounded-lg px-3 py-2 text-foreground font-bold tabular-nums focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
                <div>
                  <label className="text-muted-foreground font-semibold block mb-1">MRP (₹)</label>
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    value={skuForm.mrp}
                    onChange={e => setSkuForm(prev => ({ ...prev, mrp: Number(e.target.value) }))}
                    className="w-full bg-background border border-input rounded-lg px-3 py-2 text-foreground tabular-nums focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
                <div>
                  <label className="text-muted-foreground font-semibold block mb-1">Unit</label>
                  <input
                    type="text"
                    value={skuForm.unit}
                    onChange={e => setSkuForm(prev => ({ ...prev, unit: e.target.value }))}
                    placeholder="box, sack, carton"
                    className="w-full bg-background border border-input rounded-lg px-3 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
                <div>
                  <label className="text-muted-foreground font-semibold block mb-1">MOQ *</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={skuForm.moq}
                    onChange={e => setSkuForm(prev => ({ ...prev, moq: Number(e.target.value) }))}
                    className="w-full bg-background border border-input rounded-lg px-3 py-2 text-foreground tabular-nums focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-muted-foreground font-semibold block mb-1">
                    Available Warehouse Stock *
                  </label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={skuForm.stockAvailable}
                    onChange={e =>
                      setSkuForm(prev => ({ ...prev, stockAvailable: Number(e.target.value) }))
                    }
                    className="w-full bg-background border border-input rounded-lg px-3 py-2 text-foreground tabular-nums focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
                <div>
                  <label className="text-muted-foreground font-semibold block mb-1">
                    Volume Tier Min Qty (Optional)
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={skuForm.tierMinQty}
                    onChange={e => setSkuForm(prev => ({ ...prev, tierMinQty: e.target.value }))}
                    placeholder="e.g. 50"
                    className="w-full bg-background border border-input rounded-lg px-3 py-2 text-foreground tabular-nums focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
                <div>
                  <label className="text-muted-foreground font-semibold block mb-1">
                    Tier Unit Price ₹ (Optional)
                  </label>
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    value={skuForm.tierPrice}
                    onChange={e => setSkuForm(prev => ({ ...prev, tierPrice: e.target.value }))}
                    placeholder="e.g. 145"
                    className="w-full bg-background border border-input rounded-lg px-3 py-2 text-foreground tabular-nums focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-muted-foreground font-semibold block mb-1">
                    Image URL (Optional)
                  </label>
                  <input
                    type="url"
                    value={skuForm.image}
                    onChange={e => setSkuForm(prev => ({ ...prev, image: e.target.value }))}
                    placeholder="https://..."
                    className="w-full bg-background border border-input rounded-lg px-3 py-2 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-border">
                <button
                  type="button"
                  onClick={() => setIsProductModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-secondary hover:bg-accent text-foreground border border-border font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-primary hover:bg-primary/90 text-primary-foreground font-bold cursor-pointer"
                >
                  {editingProduct ? 'Save Changes' : 'Add SKU'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================== MODAL: CONNECT RETAILER ==================== */}
      {isAddRetailerOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-card border border-border text-foreground rounded-xl w-full max-w-md overflow-hidden shadow-2xl">
            <div className="p-4 border-b border-border flex items-center justify-between">
              <h3 className="text-sm font-bold text-foreground">Connect Retail Partner</h3>
              <button
                type="button"
                onClick={() => setIsAddRetailerOpen(false)}
                className="text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleAddRetailer} className="p-5 space-y-4 text-xs">
              <div>
                <label className="text-muted-foreground font-semibold block mb-1">
                  Retailer Store Name *
                </label>
                <input
                  type="text"
                  required
                  value={newRetailerName}
                  onChange={e => setNewRetailerName(e.target.value)}
                  placeholder="e.g. City Fresh Supermart"
                  className="w-full bg-background border border-input rounded-lg px-3 py-2 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
              <div>
                <label className="text-muted-foreground font-semibold block mb-1">
                  Store ID / Code (Optional)
                </label>
                <input
                  type="text"
                  value={newRetailerStoreId}
                  onChange={e => setNewRetailerStoreId(e.target.value)}
                  placeholder="e.g. store-104"
                  className="w-full bg-background border border-input rounded-lg px-3 py-2 font-mono text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
              <div>
                <label className="text-muted-foreground font-semibold block mb-1">
                  Initial Connection Status
                </label>
                <select
                  value={newRetailerStatus}
                  onChange={e => setNewRetailerStatus(e.target.value as 'connected' | 'pending')}
                  className="w-full bg-background border border-input rounded-lg px-3 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  <option value="connected">Connected (Active)</option>
                  <option value="pending">Pending Approval</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-border">
                <button
                  type="button"
                  onClick={() => setIsAddRetailerOpen(false)}
                  className="px-4 py-2 rounded-lg bg-secondary hover:bg-accent text-foreground border border-border font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-primary hover:bg-primary/90 text-primary-foreground font-bold cursor-pointer"
                >
                  Add Partner
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================== MODAL: RETAILER DETAILS ==================== */}
      {selectedRetailer && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-card border border-border text-foreground rounded-xl w-full max-w-lg overflow-hidden shadow-2xl">
            <div className="p-4 border-b border-border flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-foreground">{selectedRetailer.retailerName}</h3>
                <p className="text-[11px] font-mono text-muted-foreground">
                  ID: {selectedRetailer.retailerStoreId}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedRetailerId(null)}
                className="text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-4 text-xs">
              {(() => {
                const partnerOrders = scopedOrders.filter(
                  o =>
                    o.retailerStoreId === selectedRetailer.retailerStoreId ||
                    o.retailerName === selectedRetailer.retailerName
                );
                const volume = partnerOrders
                  .filter(o => o.status !== 'rejected')
                  .reduce((s, o) => s + getOrderTotal(o), 0);

                return (
                  <>
                    <div className="grid grid-cols-3 gap-3 tabular-nums">
                      <div className="p-3 rounded-lg bg-muted border border-border">
                        <span className="text-[10px] text-muted-foreground block">Orders</span>
                        <span className="text-base font-bold text-foreground">{partnerOrders.length}</span>
                      </div>
                      <div className="p-3 rounded-lg bg-muted border border-border">
                        <span className="text-[10px] text-muted-foreground block">Total Volume</span>
                        <span className="text-base font-bold text-foreground">
                          ₹{volume.toLocaleString()}
                        </span>
                      </div>
                      <div className="p-3 rounded-lg bg-muted border border-border">
                        <span className="text-[10px] text-muted-foreground block">Shared SKUs</span>
                        <span className="text-base font-bold text-foreground">
                          {selectedRetailer.sharedProductIds.length}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <h4 className="text-[11px] uppercase font-bold text-muted-foreground">
                        Recent Order History
                      </h4>
                      {partnerOrders.length === 0 ? (
                        <div className="p-4 rounded-lg bg-background border border-dashed border-border text-center text-muted-foreground">
                          No orders recorded with this retailer yet.
                        </div>
                      ) : (
                        <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                          {partnerOrders.slice(0, 8).map(po => (
                            <div
                              key={po.id}
                              className="p-3 rounded-lg bg-background border border-border flex items-center justify-between gap-2 tabular-nums"
                            >
                              <div className="min-w-0">
                                <div className="font-semibold text-foreground truncate">{po.productName}</div>
                                <div className="text-[10px] text-muted-foreground font-mono">
                                  {po.id} · {po.quotedQty || po.suggestedQty} units
                                </div>
                              </div>
                              <div className="text-right shrink-0">
                                <div className="font-bold text-foreground">
                                  {getOrderTotal(po) > 0
                                    ? `₹${getOrderTotal(po).toLocaleString()}`
                                    : '—'}
                                </div>
                                <div className="text-[10px] uppercase text-muted-foreground">
                                  {ORDER_STATUS_BADGE[po.status].label}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="flex justify-end gap-2 pt-3 border-t border-border">
                      <button
                        type="button"
                        onClick={() => setSelectedRetailerId(null)}
                        className="px-4 py-2 rounded-lg bg-secondary hover:bg-accent text-foreground border border-border font-semibold cursor-pointer"
                      >
                        Close
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const target = {
                            storeId: selectedRetailer.retailerStoreId,
                            name: selectedRetailer.retailerName
                          };
                          setSelectedRetailerId(null);
                          handleSelectTab('quotations');
                          handleOpenNewQuote(target);
                        }}
                        className="px-4 py-2 rounded-lg bg-primary hover:bg-primary/90 text-primary-foreground font-bold cursor-pointer"
                      >
                        Send Quote
                      </button>
                    </div>
                  </>
                );
              })()}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
