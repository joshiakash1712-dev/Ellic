import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Plus,
  Package,
  ShoppingCart,
  DollarSign,
  Barcode,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Tag,
  Layers,
  Phone,
  User,
  CreditCard,
  Zap,
  Banknote,
  QrCode,
  ArrowRight,
  Printer
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { Product, PaymentMethod, POSInvoice } from '../../types';
import { calculateLineItemAndBillTotals, normalizePhone } from '../../utils/analyticsMetrics';
import { InvoiceModal } from '../common/InvoiceModal';

interface QuickAddModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultTab?: 'product' | 'sale';
}

const CATEGORIES = [
  'Groceries & Staples',
  'Dairy & Eggs',
  'Beverages & Juices',
  'Snacks & Packaged Foods',
  'Personal Care & Hygiene',
  'Household & Cleaning',
  'Spices & Condiments',
  'Fresh Produce'
];

const UNITS = ['pcs', 'kg', 'g', 'ltr', 'ml', 'pack', 'box'];

export const QuickAddModal: React.FC<QuickAddModalProps> = ({
  isOpen,
  onClose,
  defaultTab = 'product'
}) => {
  const {
    activeStore,
    products,
    addProduct,
    createInvoice,
    customers,
    currentUser
  } = useStore();

  const [activeTab, setActiveTab] = useState<'product' | 'sale'>(defaultTab);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // ----------------------------------------------------
  // Product Form State
  // ----------------------------------------------------
  const [productName, setProductName] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [brand, setBrand] = useState('Standard');
  const [unit, setUnit] = useState('pcs');
  const [sellingPrice, setSellingPrice] = useState<string>('99');
  const [mrp, setMrp] = useState<string>('120');
  const [purchasePrice, setPurchasePrice] = useState<string>('75');
  const [stock, setStock] = useState<string>('50');
  const [minThreshold, setMinThreshold] = useState<string>('10');
  const [barcode, setBarcode] = useState('');
  const [taxRate, setTaxRate] = useState<number>(5);

  // ----------------------------------------------------
  // Quick Sale Form State
  // ----------------------------------------------------
  const [selectedProductId, setSelectedProductId] = useState<string>(products[0]?.id || '');
  const [saleQuantity, setSaleQuantity] = useState<number>(1);
  const [saleUnitPrice, setSaleUnitPrice] = useState<string>(
    products[0] ? products[0].sellingPrice.toString() : '100'
  );
  const [customerName, setCustomerName] = useState('Walk-in Customer');
  const [customerPhone, setCustomerPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash');
  const [isQuickSaleGST, setIsQuickSaleGST] = useState<boolean>(true);
  const [isSubmittingSale, setIsSubmittingSale] = useState<boolean>(false);
  const [lastCreatedInvoice, setLastCreatedInvoice] = useState<POSInvoice | null>(null);
  const [isInvoicePreviewOpen, setIsInvoicePreviewOpen] = useState<boolean>(false);

  // Sync default tab if prop changes
  useEffect(() => {
    if (isOpen) {
      setActiveTab(defaultTab);
      setSuccessMessage(null);
      setErrors({});
      setLastCreatedInvoice(null);
      setIsInvoicePreviewOpen(false);
      // Auto-generate a barcode if empty
      if (!barcode) {
        setBarcode(`890${Math.floor(100000000 + Math.random() * 900000000)}`);
      }
    }
  }, [isOpen, defaultTab]);

  // Keep selectedProductId synchronized with products list
  useEffect(() => {
    if (products.length === 0) {
      if (selectedProductId !== '') setSelectedProductId('');
      return;
    }
    const existing = products.find(p => p.id === selectedProductId);
    if (!existing) {
      const preferred = products.find(p => p.stock > 0) || products[0];
      setSelectedProductId(preferred.id);
      setSaleUnitPrice(String(preferred.sellingPrice ?? 0));
    }
  }, [products, selectedProductId]);

  // When selected product changes in Quick Sale tab, auto update unit price
  const handleProductChange = (prodId: string) => {
    setSelectedProductId(prodId);
    if (errors.selectedProductId) {
      setErrors(prev => { const n = { ...prev }; delete n.selectedProductId; return n; });
    }
    const prod = products.find(p => p.id === prodId);
    if (prod) {
      setSaleUnitPrice(prod.sellingPrice.toString());
      setSaleQuantity(1);
    }
  };

  // Lookup customer when phone number typed
  const handlePhoneChange = (phone: string) => {
    setCustomerPhone(phone);
    const norm = normalizePhone(phone);
    if (norm.length >= 10) {
      const match = customers.find(c => normalizePhone(c.phone) === norm);
      if (match) {
        setCustomerName(match.name);
      }
    }
  };

  // Generate a random EAN-13 barcode
  const handleGenerateBarcode = () => {
    setBarcode(`890${Math.floor(100000000 + Math.random() * 900000000)}`);
  };

  const validateProductForm = () => {
    const errs: Record<string, string> = {};
    if (!productName.trim()) {
      errs.productName = 'Enter a product name.';
    }
    const numSelling = parseFloat(sellingPrice);
    if (isNaN(numSelling) || numSelling <= 0) {
      errs.sellingPrice = 'Selling price must be greater than 0.';
    }
    const numStock = parseInt(stock, 10);
    if (isNaN(numStock) || numStock < 0) {
      errs.stock = 'Stock cannot be negative.';
    }
    const numMrp = parseFloat(mrp);
    if (isNaN(numMrp) || numMrp < 0) {
      errs.mrp = 'MRP cannot be negative.';
    }
    const numPurchase = parseFloat(purchasePrice);
    if (isNaN(numPurchase) || numPurchase < 0) {
      errs.purchasePrice = 'Cost price cannot be negative.';
    }
    const numThreshold = parseInt(minThreshold, 10);
    if (isNaN(numThreshold) || numThreshold < 0) {
      errs.minThreshold = 'Threshold cannot be negative.';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const validateQuickSaleForm = () => {
    const errs: Record<string, string> = {};
    if (!selectedProductId) {
      errs.selectedProductId = 'Please select a product.';
    }
    const prod = products.find(p => p.id === selectedProductId);
    if (saleQuantity <= 0) {
      errs.saleQuantity = 'Quantity must be at least 1.';
    } else if (prod && saleQuantity > prod.stock) {
      errs.saleQuantity = `Quantity exceeds stock (${prod.stock} available).`;
    }
    const price = parseFloat(saleUnitPrice);
    if (isNaN(price) || price <= 0) {
      errs.saleUnitPrice = 'Selling price must be greater than 0.';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  // Handle Add Product Submit
  const handleAddProductSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeStore) {
      setErrors({ productName: 'No active store selected. Create or select a store first.' });
      return;
    }
    if (!validateProductForm()) return;

    const numSelling = parseFloat(sellingPrice) || 0;
    const numMrp = parseFloat(mrp) || numSelling;
    const numPurchase = parseFloat(purchasePrice) || Math.round(numSelling * 0.75);
    const numStock = parseInt(stock, 10) || 0;
    const numThreshold = parseInt(minThreshold, 10) || 5;

    const newProduct: Omit<Product, 'id'> = {
      name: productName.trim(),
      category,
      brand: brand.trim() || 'Standard',
      unit,
      sellingPrice: numSelling,
      mrp: numMrp,
      purchasePrice: numPurchase,
      stock: numStock,
      minThreshold: numThreshold,
      barcode: barcode || `890${Date.now()}`,
      qrCode: `PROD-${Date.now()}`,
      sharedWithWholesalers: true,
      taxRate,
      storeId: activeStore.id,
      ...(activeStore.clientId ? { clientId: activeStore.clientId } : {}),
      description: `${productName.trim()} (${unit}) - Inwarded via Quick Add`
    };

    const created = addProduct(newProduct);
    setSelectedProductId(created.id);
    setSaleUnitPrice(String(created.sellingPrice));
    setLastCreatedInvoice(null);
    setSuccessMessage(`Product "${productName.trim()}" added with ${numStock} ${unit} in stock!`);
    setErrors({});

    // Reset fields for next fast entry
    setProductName('');
    setSellingPrice('99');
    setMrp('120');
    setStock('50');
    setBarcode(`890${Math.floor(100000000 + Math.random() * 900000000)}`);
  };

  // Handle Quick Sale Submit
  const handleQuickSaleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeStore) {
      setErrors({ selectedProductId: 'No active store selected. Create or select a store first.' });
      return;
    }
    if (!validateQuickSaleForm() || isSubmittingSale) return;
    const product = products.find(p => p.id === selectedProductId);
    if (!product) return;

    const qty = Math.max(1, saleQuantity);
    const price = parseFloat(saleUnitPrice) || product.sellingPrice;
    const effectiveProduct: Product = { ...product, sellingPrice: price };

    const totals = calculateLineItemAndBillTotals({
      items: [{ product: effectiveProduct, quantity: qty, discountPercentage: 0, discountFlat: 0 }],
      billDiscountPercent: 0,
      flatDiscountAmount: 0,
      loyaltyPointsToRedeem: 0,
      isGSTInvoice: isQuickSaleGST,
      isCrew: false
    });

    const normPhone = normalizePhone(customerPhone);
    const matchedCustomer = normPhone.length >= 10
      ? customers.find(c => normalizePhone(c.phone) === normPhone)
      : undefined;

    setIsSubmittingSale(true);
    try {
      const inv = await createInvoice({
        storeId: activeStore.id,
        storeName: activeStore.name,
        storeGSTIN: activeStore.gstin || 'UNREGISTERED',
        storeAddress: activeStore.address || '',
        customerId: matchedCustomer?.id,
        customerName: customerName.trim() || matchedCustomer?.name || 'Walk-in Customer',
        customerPhone: customerPhone.trim() || matchedCustomer?.phone || '',
        date: new Date().toISOString().replace('T', ' ').slice(0, 16),
        isGSTInvoice: isQuickSaleGST,
        items: totals.computedItems,
        subtotal: totals.subtotal,
        discountTotal: totals.discountTotal,
        cgst: totals.cgst,
        sgst: totals.sgst,
        igst: totals.igst,
        totalTax: totals.totalTax,
        roundOff: 0,
        grandTotal: totals.grandTotal,
        paymentMethod,
        loyaltyPointsEarned: totals.loyaltyPointsEarned,
        loyaltyPointsRedeemed: 0,
        cashierName: currentUser?.name || 'Store Cashier'
      });

      setLastCreatedInvoice(inv);
      setSuccessMessage(`Bill #${inv.invoiceNumber} (₹${totals.grandTotal.toLocaleString()}) created for ${product.name}!`);
      setSaleQuantity(1);
    } catch (err: any) {
      setErrors({ saleQuantity: err?.message || 'Unable to complete sale. Check available stock.' });
    } finally {
      setIsSubmittingSale(false);
    }
  };

  const selectedProduct = products.find(p => p.id === selectedProductId);
  const previewPrice = parseFloat(saleUnitPrice) || selectedProduct?.sellingPrice || 0;
  const previewTotals = selectedProduct
    ? calculateLineItemAndBillTotals({
        items: [{ product: { ...selectedProduct, sellingPrice: previewPrice }, quantity: Math.max(1, saleQuantity), discountPercentage: 0, discountFlat: 0 }],
        billDiscountPercent: 0,
        flatDiscountAmount: 0,
        loyaltyPointsToRedeem: 0,
        isGSTInvoice: isQuickSaleGST,
        isCrew: false
      })
    : null;
  const currentSaleSubtotal = previewTotals ? previewTotals.subtotal : previewPrice * saleQuantity;
  const currentSaleTax = previewTotals ? previewTotals.totalTax : 0;
  const currentSaleGrandTotal = previewTotals ? previewTotals.grandTotal : currentSaleSubtotal;

  if (!isOpen) return null;

  return (
    <div
      id="quick-add-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#0A0E1A]/80 backdrop-blur-md animate-in fade-in duration-200"
    >
      <motion.div
        id="quick-add-modal-content"
        initial={{ opacity: 0, scale: 0.94, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.94, y: 15 }}
        transition={{ type: 'spring', damping: 25, stiffness: 350 }}
        className="w-full max-w-lg rounded-2xl bg-[#161D2C] border border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[90vh] relative"
      >
        {/* Subtle brand gradient backdrop BEHIND the modal */}
        <div className="absolute inset-0 -z-10 bg-gradient-to-br from-emerald-600/15 via-slate-900/60 to-teal-600/15 pointer-events-none" />

        {/* Modal Header */}
        <div className="p-4 sm:p-5 border-b border-slate-800 flex items-center justify-between bg-[#121826]">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-gradient-to-tr from-emerald-600 to-teal-500 text-white shadow-md shadow-emerald-500/20">
              <Zap className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-white tracking-tight flex items-center gap-2">
                <span>Quick Action Terminal</span>
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  Rapid POS
                </span>
              </h2>
              <p className="text-xs text-slate-400">Add inventory SKU or record instant POS checkout</p>
            </div>
          </div>

          <button
            id="quick-add-close-btn"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            title="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Selector */}
        <div className="p-2.5 bg-[#0A0E1A]/60 border-b border-slate-800">
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-lg bg-[#0A0E1A] border border-slate-800">
            <button
              id="tab-btn-quick-product"
              type="button"
              onClick={() => {
                setActiveTab('product');
                setSuccessMessage(null);
              }}
              className={`py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                activeTab === 'product'
                  ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Package className="w-4 h-4" />
              <span>+ Add New Product</span>
            </button>

            <button
              id="tab-btn-quick-sale"
              type="button"
              onClick={() => {
                setActiveTab('sale');
                setSuccessMessage(null);
              }}
              className={`py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                activeTab === 'sale'
                  ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Zap className="w-4 h-4" />
              <span>Log Quick Sale</span>
            </button>
          </div>
        </div>

        {/* Success Alert Banner */}
        <AnimatePresence>
          {successMessage && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="p-3 bg-emerald-500/15 border-b border-emerald-500/30 flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-emerald-400"
            >
              <div className="flex items-center gap-2 min-w-0 flex-1">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span className="break-words">{successMessage}</span>
              </div>
              {lastCreatedInvoice && (
                <button
                  id="quick-sale-view-bill-btn"
                  type="button"
                  onClick={() => setIsInvoicePreviewOpen(true)}
                  className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold flex items-center gap-1.5 shrink-0 transition-colors"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>View &amp; Print Bill</span>
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Modal Scrollable Body */}
        <div className="p-4 sm:p-5 overflow-y-auto flex-1 space-y-4">
          {/* ---------------------------------------------------- */}
          {/* TAB 1: ADD PRODUCT                                   */}
          {/* ---------------------------------------------------- */}
          {activeTab === 'product' && (
            <form id="quick-add-product-form" onSubmit={handleAddProductSubmit} className="space-y-4">
              {/* Product Name */}
              <div>
                <label className="text-[11px] font-bold text-slate-300 block mb-1.5 flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Product Name *</span>
                </label>
                <input
                  id="quick-product-name-input"
                  type="text"
                  value={productName}
                  onChange={e => {
                    setProductName(e.target.value);
                    if (errors.productName) setErrors(prev => { const n = { ...prev }; delete n.productName; return n; });
                  }}
                  placeholder="e.g. Organic Almond Milk, Premium Atta 5kg"
                  className={`w-full bg-[#0A0E1A] border rounded-lg px-3.5 py-2.5 text-white text-xs placeholder-slate-500 focus:outline-none transition-colors ${
                    errors.productName
                      ? 'border-rose-500 focus:border-rose-500 ring-1 ring-rose-500/20'
                      : 'border-slate-700 focus:border-emerald-500'
                  }`}
                />
                {errors.productName && (
                  <p className="text-[11px] text-rose-400 mt-1 font-medium flex items-center gap-1">
                    <AlertCircle className="w-3 h-3 shrink-0" />
                    <span>{errors.productName}</span>
                  </p>
                )}
              </div>

              {/* Category & Brand */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-bold text-slate-300 block mb-1.5 flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Category</span>
                  </label>
                  <select
                    id="quick-product-category-select"
                    value={category}
                    onChange={e => setCategory(e.target.value)}
                    className="w-full bg-[#0A0E1A] border border-slate-700 rounded-lg px-3 py-2.5 text-white text-xs focus:outline-none focus:border-emerald-500"
                  >
                    {CATEGORIES.map(cat => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-300 block mb-1.5">Brand</label>
                  <input
                    id="quick-product-brand-input"
                    type="text"
                    value={brand}
                    onChange={e => setBrand(e.target.value)}
                    placeholder="e.g. Tata, Amul, Nestle"
                    className="w-full bg-[#0A0E1A] border border-slate-700 rounded-lg px-3.5 py-2.5 text-white text-xs placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              {/* Pricing Grid (Selling Price, MRP, Purchase Cost) */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div>
                  <label className="text-[11px] font-bold text-slate-300 block mb-1.5 flex items-center gap-1">
                    <DollarSign className="w-3 h-3 text-emerald-400" />
                    <span>Selling (₹) *</span>
                  </label>
                  <input
                    id="quick-product-selling-input"
                    type="number"
                    min="0"
                    step="any"
                    value={sellingPrice}
                    onChange={e => {
                      setSellingPrice(e.target.value);
                      if (errors.sellingPrice) setErrors(prev => { const n = { ...prev }; delete n.sellingPrice; return n; });
                    }}
                    className={`w-full bg-[#0A0E1A] border rounded-lg px-3 py-2.5 text-white text-xs font-bold focus:outline-none transition-colors ${
                      errors.sellingPrice
                        ? 'border-rose-500 focus:border-rose-500 ring-1 ring-rose-500/20'
                        : 'border-slate-700 focus:border-emerald-500'
                    }`}
                  />
                  {errors.sellingPrice && (
                    <p className="text-[10px] text-rose-400 mt-1 font-medium flex items-center gap-1">
                      <AlertCircle className="w-3 h-3 shrink-0" />
                      <span>{errors.sellingPrice}</span>
                    </p>
                  )}
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-300 block mb-1.5">MRP (₹)</label>
                  <input
                    id="quick-product-mrp-input"
                    type="number"
                    min="0"
                    step="any"
                    value={mrp}
                    onChange={e => {
                      setMrp(e.target.value);
                      if (errors.mrp) setErrors(prev => { const n = { ...prev }; delete n.mrp; return n; });
                    }}
                    className={`w-full bg-[#0A0E1A] border rounded-lg px-3 py-2.5 text-white text-xs focus:outline-none transition-colors ${
                      errors.mrp
                        ? 'border-rose-500 focus:border-rose-500 ring-1 ring-rose-500/20'
                        : 'border-slate-700 focus:border-emerald-500'
                    }`}
                  />
                  {errors.mrp && (
                    <p className="text-[10px] text-rose-400 mt-1 font-medium flex items-center gap-1">
                      <AlertCircle className="w-3 h-3 shrink-0" />
                      <span>{errors.mrp}</span>
                    </p>
                  )}
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-300 block mb-1.5">Cost (₹)</label>
                  <input
                    id="quick-product-cost-input"
                    type="number"
                    min="0"
                    step="any"
                    value={purchasePrice}
                    onChange={e => {
                      setPurchasePrice(e.target.value);
                      if (errors.purchasePrice) setErrors(prev => { const n = { ...prev }; delete n.purchasePrice; return n; });
                    }}
                    className={`w-full bg-[#0A0E1A] border rounded-lg px-3 py-2.5 text-white text-xs focus:outline-none transition-colors ${
                      errors.purchasePrice
                        ? 'border-rose-500 focus:border-rose-500 ring-1 ring-rose-500/20'
                        : 'border-slate-700 focus:border-emerald-500'
                    }`}
                  />
                  {errors.purchasePrice && (
                    <p className="text-[10px] text-rose-400 mt-1 font-medium flex items-center gap-1">
                      <AlertCircle className="w-3 h-3 shrink-0" />
                      <span>{errors.purchasePrice}</span>
                    </p>
                  )}
                </div>
              </div>

              {/* Stock, Unit & Low Stock Threshold */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div>
                  <label className="text-[11px] font-bold text-slate-300 block mb-1.5">Initial Stock *</label>
                  <input
                    id="quick-product-stock-input"
                    type="number"
                    min="0"
                    value={stock}
                    onChange={e => {
                      setStock(e.target.value);
                      if (errors.stock) setErrors(prev => { const n = { ...prev }; delete n.stock; return n; });
                    }}
                    className={`w-full bg-[#0A0E1A] border rounded-lg px-3 py-2.5 text-white text-xs font-bold focus:outline-none transition-colors ${
                      errors.stock
                        ? 'border-rose-500 focus:border-rose-500 ring-1 ring-rose-500/20'
                        : 'border-slate-700 focus:border-emerald-500'
                    }`}
                  />
                  {errors.stock && (
                    <p className="text-[10px] text-rose-400 mt-1 font-medium flex items-center gap-1">
                      <AlertCircle className="w-3 h-3 shrink-0" />
                      <span>{errors.stock}</span>
                    </p>
                  )}
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-300 block mb-1.5">Unit</label>
                  <select
                    id="quick-product-unit-select"
                    value={unit}
                    onChange={e => setUnit(e.target.value)}
                    className="w-full bg-[#0A0E1A] border border-slate-700 rounded-lg px-3 py-2.5 text-white text-xs focus:outline-none focus:border-emerald-500"
                  >
                    {UNITS.map(u => (
                      <option key={u} value={u}>
                        {u}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-300 block mb-1.5">Alert Below</label>
                  <input
                    id="quick-product-min-input"
                    type="number"
                    min="0"
                    value={minThreshold}
                    onChange={e => {
                      setMinThreshold(e.target.value);
                      if (errors.minThreshold) setErrors(prev => { const n = { ...prev }; delete n.minThreshold; return n; });
                    }}
                    className={`w-full bg-[#0A0E1A] border rounded-lg px-3 py-2.5 text-white text-xs focus:outline-none transition-colors ${
                      errors.minThreshold
                        ? 'border-rose-500 focus:border-rose-500 ring-1 ring-rose-500/20'
                        : 'border-slate-700 focus:border-emerald-500'
                    }`}
                  />
                  {errors.minThreshold && (
                    <p className="text-[10px] text-rose-400 mt-1 font-medium flex items-center gap-1">
                      <AlertCircle className="w-3 h-3 shrink-0" />
                      <span>{errors.minThreshold}</span>
                    </p>
                  )}
                </div>
              </div>

              {/* Barcode & GST Rate */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-[11px] font-bold text-slate-300 flex items-center gap-1.5">
                      <Barcode className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Barcode / SKU</span>
                    </label>
                    <button
                      type="button"
                      onClick={handleGenerateBarcode}
                      className="text-[10px] text-emerald-400 hover:underline font-semibold"
                    >
                      Generate New
                    </button>
                  </div>
                  <input
                    id="quick-product-barcode-input"
                    type="text"
                    value={barcode}
                    onChange={e => setBarcode(e.target.value)}
                    className="w-full bg-[#0A0E1A] border border-slate-700 rounded-lg px-3.5 py-2.5 text-white text-xs font-mono focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-300 block mb-1.5">GST Tax Rate</label>
                  <select
                    id="quick-product-tax-select"
                    value={taxRate}
                    onChange={e => setTaxRate(parseInt(e.target.value, 10))}
                    className="w-full bg-[#0A0E1A] border border-slate-700 rounded-lg px-3 py-2.5 text-white text-xs focus:outline-none focus:border-emerald-500"
                  >
                    <option value={0}>0% (Tax Exempt)</option>
                    <option value={5}>5% (Essential Goods)</option>
                    <option value={12}>12% (Standard FMCG)</option>
                    <option value={18}>18% (Packaged Food & Retail)</option>
                    <option value={28}>28% (Luxury & Electronics)</option>
                  </select>
                </div>
              </div>

              {/* Submit Product Button */}
              <div className="pt-3 border-t border-slate-800 flex items-center justify-end gap-2.5">
                <button
                  id="quick-product-cancel-btn"
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  id="quick-product-submit-btn"
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-extrabold shadow-md shadow-emerald-600/30 flex items-center gap-2 transition-all active:scale-[0.98]"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Product to Catalog</span>
                </button>
              </div>
            </form>
          )}

          {/* ---------------------------------------------------- */}
          {/* TAB 2: LOG QUICK SALE                                */}
          {/* ---------------------------------------------------- */}
          {activeTab === 'sale' && (
            products.length === 0 ? (
              <div className="p-6 rounded-xl bg-[#0A0E1A] border border-slate-800 text-center space-y-3">
                <div className="w-11 h-11 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto">
                  <Package className="w-5 h-5" />
                </div>
                <div className="text-sm font-bold text-white">No products in your store yet</div>
                <p className="text-xs text-slate-400 max-w-xs mx-auto">
                  Add your first product first so you can pick it here and generate a customer bill in seconds.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab('product')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add First Product</span>
                </button>
              </div>
            ) : (
            <form id="quick-log-sale-form" onSubmit={handleQuickSaleSubmit} className="space-y-4">
              {/* Product Selection */}
              <div>
                <label className="text-[11px] font-bold text-slate-300 block mb-1.5 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Package className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Select Product *</span>
                  </span>
                  {selectedProduct && (
                    <span className="text-[10px] text-emerald-400 font-semibold tabular-nums">
                      Stock: {selectedProduct.stock} {selectedProduct.unit}
                    </span>
                  )}
                </label>
                <select
                  id="quick-sale-product-select"
                  value={selectedProductId}
                  onChange={e => handleProductChange(e.target.value)}
                  className={`w-full bg-[#0A0E1A] border rounded-lg px-3.5 py-2.5 text-white text-xs focus:outline-none transition-colors ${
                    errors.selectedProductId
                      ? 'border-rose-500 focus:border-rose-500 ring-1 ring-rose-500/20'
                      : 'border-slate-700 focus:border-blue-500'
                  }`}
                >
                  {products.map(p => (
                    <option key={p.id} value={p.id}>
                      {p.name} : ₹{p.sellingPrice} (Stock: {p.stock} {p.unit})
                    </option>
                  ))}
                </select>
                {errors.selectedProductId && (
                  <p className="text-[11px] text-rose-400 mt-1 font-medium flex items-center gap-1">
                    <AlertCircle className="w-3 h-3 shrink-0" />
                    <span>{errors.selectedProductId}</span>
                  </p>
                )}
              </div>

              {/* Quantity & Unit Price */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-bold text-slate-300 block mb-1.5">Quantity</label>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setSaleQuantity(prev => Math.max(1, prev - 1));
                        if (errors.saleQuantity) setErrors(prev => { const n = { ...prev }; delete n.saleQuantity; return n; });
                      }}
                      className="w-9 h-9 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-bold text-sm border border-slate-700 flex items-center justify-center active:scale-95"
                    >
                      -
                    </button>
                    <input
                      id="quick-sale-qty-input"
                      type="number"
                      min="1"
                      value={saleQuantity}
                      onChange={e => {
                        setSaleQuantity(Math.max(1, parseInt(e.target.value, 10) || 1));
                        if (errors.saleQuantity) setErrors(prev => { const n = { ...prev }; delete n.saleQuantity; return n; });
                      }}
                      className={`flex-1 text-center bg-[#0A0E1A] border rounded-lg py-2 text-white text-xs font-bold focus:outline-none transition-colors ${
                        errors.saleQuantity
                          ? 'border-rose-500 focus:border-rose-500 ring-1 ring-rose-500/20'
                          : 'border-slate-700 focus:border-emerald-500'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setSaleQuantity(prev => prev + 1);
                        if (errors.saleQuantity) setErrors(prev => { const n = { ...prev }; delete n.saleQuantity; return n; });
                      }}
                      className="w-9 h-9 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-bold text-sm border border-slate-700 flex items-center justify-center active:scale-95"
                    >
                      +
                    </button>
                  </div>
                  {errors.saleQuantity && (
                    <p className="text-[10px] text-rose-400 mt-1 font-medium flex items-center gap-1">
                      <AlertCircle className="w-3 h-3 shrink-0" />
                      <span>{errors.saleQuantity}</span>
                    </p>
                  )}
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-300 block mb-1.5 flex items-center gap-1">
                    <DollarSign className="w-3 h-3 text-emerald-400" />
                    <span>Unit Price (₹)</span>
                  </label>
                  <input
                    id="quick-sale-price-input"
                    type="number"
                    step="any"
                    min="0"
                    value={saleUnitPrice}
                    onChange={e => {
                      setSaleUnitPrice(e.target.value);
                      if (errors.saleUnitPrice) setErrors(prev => { const n = { ...prev }; delete n.saleUnitPrice; return n; });
                    }}
                    className={`w-full bg-[#0A0E1A] border rounded-lg px-3.5 py-2 text-white text-xs font-bold focus:outline-none transition-colors ${
                      errors.saleUnitPrice
                        ? 'border-rose-500 focus:border-rose-500 ring-1 ring-rose-500/20'
                        : 'border-slate-700 focus:border-emerald-500'
                    }`}
                  />
                  {errors.saleUnitPrice && (
                    <p className="text-[10px] text-rose-400 mt-1 font-medium flex items-center gap-1">
                      <AlertCircle className="w-3 h-3 shrink-0" />
                      <span>{errors.saleUnitPrice}</span>
                    </p>
                  )}
                </div>
              </div>

              {/* Customer Details (Optional) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="text-[11px] font-bold text-slate-300 block mb-1.5 flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Customer Mobile (Optional)</span>
                  </label>
                  <input
                    id="quick-sale-customer-phone-input"
                    type="tel"
                    value={customerPhone}
                    onChange={e => handlePhoneChange(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full bg-[#0A0E1A] border border-slate-700 rounded-lg px-3.5 py-2.5 text-white text-xs placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-300 block mb-1.5 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Customer Name</span>
                  </label>
                  <input
                    id="quick-sale-customer-name-input"
                    type="text"
                    value={customerName}
                    onChange={e => setCustomerName(e.target.value)}
                    placeholder="Walk-in Customer"
                    className="w-full bg-[#0A0E1A] border border-slate-700 rounded-lg px-3.5 py-2.5 text-white text-xs placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              {/* Payment Method Selector */}
              <div>
                <label className="text-[11px] font-bold text-slate-300 block mb-1.5">Payment Method</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'cash', label: 'Cash', Icon: Banknote },
                    { id: 'upi', label: 'UPI / QR', Icon: QrCode },
                    { id: 'card', label: 'Card', Icon: CreditCard }
                  ].map(({ id, label, Icon }) => (
                    <button
                      id={`quick-sale-pay-${id}`}
                      key={id}
                      type="button"
                      onClick={() => setPaymentMethod(id as PaymentMethod)}
                      className={`py-2 px-2.5 rounded-lg text-xs font-bold border transition-all flex items-center justify-center gap-1.5 ${
                        paymentMethod === id
                          ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300 shadow-sm'
                          : 'bg-[#0A0E1A] border-slate-700 text-slate-400 hover:text-white'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* GST vs Non-GST Bill Type & Calculation Breakdown */}
              <div className="p-3.5 rounded-xl bg-[#0A0E1A] border border-slate-800 space-y-2 text-xs tabular-nums">
                <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                  <span className="text-[11px] font-semibold text-slate-300">Bill Tax Mode</span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setIsQuickSaleGST(true)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-colors ${
                        isQuickSaleGST
                          ? 'bg-emerald-600 text-white border-emerald-500'
                          : 'bg-slate-900 text-slate-400 border-slate-700'
                      }`}
                    >
                      GST Invoice
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsQuickSaleGST(false)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-colors ${
                        !isQuickSaleGST
                          ? 'bg-emerald-600 text-white border-emerald-500'
                          : 'bg-slate-900 text-slate-400 border-slate-700'
                      }`}
                    >
                      Non-GST Bill
                    </button>
                  </div>
                </div>
                <div className="flex items-center justify-between text-slate-400">
                  <span>Subtotal ({saleQuantity} item{saleQuantity > 1 ? 's' : ''})</span>
                  <span>₹{currentSaleSubtotal.toLocaleString()}</span>
                </div>
                {isQuickSaleGST && (
                  <div className="flex items-center justify-between text-slate-400">
                    <span>GST ({selectedProduct?.taxRate ?? 0}%)</span>
                    <span>₹{currentSaleTax.toLocaleString()}</span>
                  </div>
                )}
                <div className="flex items-center justify-between pt-2 border-t border-slate-800 text-white font-extrabold text-sm">
                  <span>Grand Total</span>
                  <span className="text-emerald-400 text-base">₹{currentSaleGrandTotal.toLocaleString()}</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-3 border-t border-slate-800 flex items-center justify-end gap-2.5">
                <button
                  id="quick-sale-cancel-btn"
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  id="quick-sale-submit-btn"
                  type="submit"
                  disabled={isSubmittingSale}
                  className="px-5 py-2 rounded-lg bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 disabled:opacity-50 text-white text-xs font-extrabold shadow-md shadow-emerald-600/30 flex items-center gap-2 transition-all active:scale-[0.98]"
                >
                  <span>{isSubmittingSale ? 'Generating Bill...' : 'Complete & Log Sale'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>
            )
          )}
        </div>
      </motion.div>
      <InvoiceModal
        invoice={lastCreatedInvoice}
        isOpen={isInvoicePreviewOpen}
        onClose={() => setIsInvoicePreviewOpen(false)}
        playPrintAnimation={true}
      />
    </div>
  );
};
