export const CANONICAL_ORIGIN = 'https://ellico.ai.studio';

export type KnowledgeSlug =
  | 'features/billing-pos'
  | 'features/inventory-management'
  | 'features/customer-khata'
  | 'features/payments-reports'
  | 'guides/store-management'
  | 'faq';

export type LegalRouteSlug =
  | 'privacy-policy'
  | 'terms-of-service'
  | 'cancellation-refund-policy'
  | 'cookie-policy'
  | 'data-privacy-rights'
  | 'security'
  | 'grievance-redressal'
  | 'support';

export interface VerifiedFaqItem {
  id: string;
  question: string;
  answer: string;
  category: string;
}

export interface VerifiedPricingTier {
  id: string;
  name: string;
  tagline: string;
  monthlyInr: number;
  annualMonthlyInr: number;
  annualTotalInr: number;
  features: string[];
}

export interface KnowledgeSectionBlock {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  subSections?: { heading: string; text: string }[];
}

export interface KnowledgePageData {
  slug: KnowledgeSlug;
  path: `/${KnowledgeSlug}`;
  seoTitle: string;
  title: string;
  description: string;
  kicker: string;
  h1: string;
  summary: string;
  sections: KnowledgeSectionBlock[];
  relatedSlugs: KnowledgeSlug[];
  relatedLegalSlugs: LegalRouteSlug[];
}

export interface RouteSeoMetadata {
  path: string;
  title: string;
  description: string;
  noindex: boolean;
  pageType: 'home' | 'knowledge' | 'faq' | 'legal' | 'private';
  breadcrumbs: { name: string; path: string }[];
}

export const VERIFIED_PRICING_TIERS: VerifiedPricingTier[] = [
  {
    id: 'trial',
    name: '14-Day Free Trial',
    tagline: 'Risk-free full access to test with your shop items and hardware',
    monthlyInr: 0,
    annualMonthlyInr: 0,
    annualTotalInr: 0,
    features: [
      '1 Counter POS Billing Terminal',
      'Optical Barcode Scanner Support',
      'Printable & WhatsApp-shareable Invoices',
      'Dynamic UPI QR Payments',
      'Real-time Inventory Deductions',
      'Customer Khata Ledger',
    ],
  },
  {
    id: 'starter',
    name: 'Retail Starter',
    tagline: 'For Kirana stores, individual retailers, single-counter boutiques & mobile shops',
    monthlyInr: 999,
    annualMonthlyInr: 749,
    annualTotalInr: 8988,
    features: [
      '1 Store · 1 Counter Terminal (Owner-operated)',
      'Unlimited Items & Barcode Records',
      'Automated Stock Deductions & Low-Stock Alerts',
      'Digital Khata CRM & WhatsApp Payment Reminder Links',
      'Multi-Tender (Cash, UPI, Cards, Khata Credit)',
      'Day-End Cash Drawer Reconciliation',
      'Offline Browser Cache Continuity',
    ],
  },
  {
    id: 'growth',
    name: 'Supermarket & Growth Pro',
    tagline: 'For small supermarkets, department stores & multi-register retail floors',
    monthlyInr: 2499,
    annualMonthlyInr: 1875,
    annualTotalInr: 22500,
    features: [
      '1 Store · Up to 3 Concurrent POS Registers',
      'Batch Tracking & Expiry Date Tracking',
      'Role-Based Permissions (Store Owner vs Store Crew)',
      'Customer Credit Tracking & Payment Links',
      'Export-ready GSTR-1 Summary, CSV & PDF Reports',
      'Thermal (58mm / 80mm) & A4 Invoice Formats',
      'Email & In-App Help Desk Support (support@ellic.com)',
    ],
  },
  {
    id: 'enterprise',
    name: 'Wholesaler & Multi-Store',
    tagline: 'For B2B wholesalers, distributors & multi-location retail operations',
    monthlyInr: 4999,
    annualMonthlyInr: 3749,
    annualTotalInr: 44988,
    features: [
      'Linked Store Branches (up to 5 stores default; quote for more)',
      'Multi-Counter Support (per-store counter limits confirmed by quote)',
      'Wholesaler Catalog Sharing & Restock Orders',
      'Per-Branch Dashboards & Store Switching',
      'GST Tax Slab Summaries, Customer Credit Ledgers & CSV/PDF Exports',
      'Assisted Remote Onboarding & Full RBAC Audit Logs',
    ],
  },
];

export const VERIFIED_LIMITATIONS: string[] = [
  'Target market exclusion: Ellic is designed specifically for retail stores, kirana/grocery shops, supermarkets, boutiques, hardware/electronics stores, and wholesalers in India—explicitly excluding restaurants and dining table-service workflows.',
  'Tax calculation vs. statutory filing: Ellic calculates itemized CGST, SGST, and IGST breakdowns and exports GSTR-1/transaction CSV and PDF sheets strictly from merchant-entered rates and HSN details. Ellic is not a Chartered Accountant, tax advisor, or GST Suvidha Provider (GSP) and does not e-file directly with the government GST portal.',
  'Direct UPI QR settlement: Checkout UPI QR codes encode the merchant’s configured UPI VPA directly. Ellic does not hold or settle funds as a bank/payment aggregator and does not automatically poll bank webhooks inside POS—merchants confirm payment receipt on their bank or UPI terminal.',
  'Manual WhatsApp sharing: Invoice and Khata payment reminder sharing opens WhatsApp Web or the WhatsApp app via api.whatsapp.com/send rather than an automated unattended WhatsApp Business Cloud API broadcast.',
  'Estimated gross profit metrics: When per-unit purchase cost tracking is unavailable across historical invoices, analytics reports estimate Cost of Goods Sold (COGS) at 68% of net subtotal as a directional indicator.',
  'Offline storage & cloud infrastructure: Offline POS resilience uses unencrypted browser localStorage while online data syncs with Google Cloud Firestore and Firebase Authentication (no customer-selectable cloud data residency region is offered).',
  'Certifications & payment gateway readiness: Ellic does not claim SOC 2, ISO 27001, PCI DSS, or government tax authority certifications. Automated Razorpay subscription billing endpoints require environment credentials when enabled by the operator.',
];

export const VERIFIED_FAQ_ITEMS: VerifiedFaqItem[] = [
  {
    id: 'what-is-ellic',
    question: 'What is Ellic?',
    category: 'General',
    answer:
      'Ellic is a web-based business management platform built for retail stores, supermarkets, specialty shops, and wholesalers in India (excluding restaurants). It connects point-of-sale (POS) billing, GST invoice generation, real-time inventory management, customer Khata credit ledgers, multi-tender payment tracking, and business analytics in a single application.',
  },
  {
    id: 'invoicing-gst-billing',
    question: 'Is Ellic invoicing and GST billing software?',
    category: 'Billing',
    answer:
      'Yes. Ellic includes an interactive POS billing register that scans EAN-13/SKU barcodes, calculates item-level or bill-level discounts, computes CGST and SGST across 0%, 5%, 12%, 18%, and 28% GST slabs (or non-GST bills), and generates printable 58mm/80mm thermal receipts and A4 invoices. Note that Ellic formats invoices and GSTR-1 export summaries from your configured data; merchants remain responsible for verifying tax rates and filing returns on the official GST portal.',
  },
  {
    id: 'who-is-it-for',
    question: 'Who is Ellic built for (and who is it not built for)?',
    category: 'General',
    answer:
      'Ellic is built for grocery and kirana stores, supermarkets, apparel and fashion boutiques, electronics and mobile shops, hardware stores, general merchants, and B2B wholesalers in India. It explicitly excludes restaurants, dine-in hospitality, and kitchen order ticketing.',
  },
  {
    id: 'only-for-billing',
    question: 'Is Ellic only for billing, or does it manage full store operations?',
    category: 'Features',
    answer:
      'Ellic is a connected retail operations platform rather than a standalone bill printer. Completing an invoice automatically deducts item stock quantities, records cash/UPI/card/credit payment tenders, updates customer loyalty points and Khata credit balances, and feeds day-end sales and GSTR-1 reports.',
  },
  {
    id: 'auto-inventory',
    question: 'Does inventory update automatically when a bill is completed?',
    category: 'Inventory',
    answer:
      'Yes. Completed POS sales reconcile and deduct product quantities from active inventory in real time. Each SKU supports barcode/QR codes, batch numbers, expiry dates, warehouse location tags, purchase/selling/MRP prices, minimum threshold low-stock alerts, CSV export, and supplier restock requests.',
  },
  {
    id: 'manage-customers',
    question: 'Can I manage customers and digital Khata (credit) accounts?',
    category: 'Customers',
    answer:
      'Yes. Ellic includes a Customer CRM and Digital Khata ledger where staff can look up shoppers by name or phone number, check segment tiers, record credit sales, log partial or full credit repayments, review invoice history, and open WhatsApp payment reminder links.',
  },
  {
    id: 'track-payments',
    question: 'Can I track payments and accept UPI QR codes?',
    category: 'Payments',
    answer:
      'Yes. Checkout supports Cash, Card, Credit (Khata), Split tender, and Bank Transfer, plus Dynamic UPI QR codes generated locally from the store’s configured UPI ID (VPA). Funds settle directly between the customer’s UPI app and the merchant’s linked bank account without Ellic holding funds.',
  },
  {
    id: 'view-reports',
    question: 'Can I view business reports and export accounting data?',
    category: 'Reports',
    answer:
      'Yes. Merchants can filter sales analytics by date range (Today, 7 Days, This Month, Last Month, Custom), inspect payment-mode and category breakdowns, review GSTR-1 slab summaries, and export UTF-8 CSV or PDF reports.',
  },
  {
    id: 'how-ellic-works',
    question: 'How does Ellic work day to day in a retail store?',
    category: 'Workflow',
    answer:
      'Merchants sign in with role-based access (Store Owner, Store Crew, Wholesaler, or Admin), configure store GST/UPI profile and catalog SKUs, scan or search products on the POS counter register, choose payment tender or Khata credit, issue thermal/A4/WhatsApp invoices, and track stock depletion and day-end cash/tax summaries from the dashboard.',
  },
  {
    id: 'small-business-suitability',
    question: 'Is Ellic suitable for small and local businesses?',
    category: 'General',
    answer:
      'Yes. Single-counter shops and local merchants can start with a 14-day free trial (₹0) or the Retail Starter plan (₹999/month billed monthly or ₹749/month billed annually) using any standard laptop, desktop browser, or tablet without proprietary POS hardware lock-in.',
  },
  {
    id: 'web-application',
    question: 'Is Ellic a web application, and what happens if internet drops?',
    category: 'Technology',
    answer:
      'Ellic is a web application built with React, TypeScript, and Google Cloud Firestore. It caches catalog and pending state in browser local storage so counter workflows remain responsive during temporary connectivity drops and synchronize when reconnected.',
  },
  {
    id: 'pricing-and-trial',
    question: 'What are Ellic’s pricing plans and trial terms?',
    category: 'Pricing',
    answer:
      'Ellic lists a 14-Day Free Trial (₹0 for 14 days, 1 counter), Retail Starter (₹999/month monthly or ₹749/month billed annually), Supermarket & Growth Pro (₹2,499/month monthly or ₹1,875/month billed annually, up to 3 counters), and Wholesaler & Multi-Store (₹4,999/month monthly or ₹3,749/month billed annually). Cancellation and data export rules are detailed in the Cancellation & Refund Policy.',
  },
  {
    id: 'honest-comparison',
    question: 'How does Ellic compare to spreadsheets or standalone billing apps?',
    category: 'Comparison',
    answer:
      'Compared to manual paper registers or disconnected spreadsheets, Ellic links POS invoicing directly to stock deduction, Khata balances, and GSTR-1 summary exports in one browser workspace. Compared to legacy offline desktop billing suites, Ellic runs on any device browser with cloud Firestore sync and role permissions, while desktop legacy suites may be preferred if a merchant requires direct automated e-filing GSP APIs or offline-only encrypted local databases.',
  },
  {
    id: 'limitations-and-scope',
    question: 'What does Ellic explicitly not do?',
    category: 'Scope',
    answer:
      'Ellic does not support restaurant dine-in/KOT operations, does not act as a bank or payment aggregator holding funds, does not submit GST returns directly to government portals as a GSP, and does not claim third-party security certifications such as SOC 2, ISO 27001, or PCI DSS.',
  },
  {
    id: 'how-to-access',
    question: 'How can I try Ellic or contact onboarding support?',
    category: 'Onboarding',
    answer:
      'Visitors can launch the interactive isolated Demo Mode directly from the home page ("Launch Live Demo") to test POS billing, stock deduction, and Khata updates with sample data, request a trial/onboarding via Get Started, or email support@ellic.com.',
  },
];

export const KNOWLEDGE_PAGES: Record<KnowledgeSlug, KnowledgePageData> = {
  'features/billing-pos': {
    slug: 'features/billing-pos',
    path: '/features/billing-pos',
    seoTitle: 'POS Billing & GST Invoicing Software | Ellic',
    title: 'POS Billing & GST Invoicing Software',
    description:
      'Barcode POS billing, CGST/SGST tax slabs, discounts, multi-tender checkout, thermal/A4 invoice printing, and WhatsApp sharing in Ellic.',
    kicker: 'Product Module · Counter Billing & Invoicing',
    h1: 'Retail POS Billing & GST Invoice Generation',
    summary:
      'Ellic’s Billing POS turns barcode scans and product searches into itemized GST or non-GST invoices while immediately updating store stock, payment tallies, and customer Khata ledgers.',
    sections: [
      {
        heading: 'How Counter Checkout Works',
        paragraphs: [
          'Cashiers and store owners add products by scanning EAN-13/SKU barcodes (including camera-based scanning or keyboard/USB scanner input), searching by product name or brand, or filtering by category chips.',
          'Keyboard shortcuts (F1–F4, F7–F10, /, and Ctrl+K) allow high-speed counter operation without reaching for a mouse.',
        ],
        bullets: [
          'Cart item quantity adjustments and per-item or bill-level discounts (restricted for store crew roles under RBAC rules).',
          'Configurable GST mode toggle (GST Tax Invoice vs. Non-GST Bill) supporting 0%, 5%, 12%, 18%, and 28% tax slabs with CGST and SGST calculation.',
          'Real-time stock validation against available product units before finalizing checkout.',
        ],
      },
      {
        heading: 'Invoices, Printing & Customer Sharing',
        paragraphs: [
          'Once a bill is settled, Ellic generates an itemized invoice ready for 58mm/80mm thermal printers, standard A4 browser print/PDF save, or manual WhatsApp sharing via api.whatsapp.com/send.',
        ],
        bullets: [
          'Printable thermal receipt and customizable A4 invoice templates with store name and merchant-entered GSTIN.',
          'Optional WhatsApp share link formatting invoice totals and store details for customer follow-up.',
          'Important GST scope notice: Invoices and tax breakdowns reflect rates configured by the merchant; Ellic is not a GST Suvidha Provider (GSP) or Chartered Accountant and does not submit returns directly to government portals.',
        ],
      },
    ],
    relatedSlugs: ['features/inventory-management', 'features/customer-khata', 'features/payments-reports'],
    relatedLegalSlugs: ['terms-of-service', 'support'],
  },
  'features/inventory-management': {
    slug: 'features/inventory-management',
    path: '/features/inventory-management',
    seoTitle: 'Retail Inventory & Stock Management | Ellic',
    title: 'Retail Inventory & Stock Management',
    description:
      'Track SKUs, barcodes, batches, expiry dates, automatic POS stock deductions, low-stock threshold alerts, and wholesaler restock requests with Ellic.',
    kicker: 'Product Module · Inventory & Catalog Control',
    h1: 'Real-Time Inventory, Batch & Stock Management',
    summary:
      'Every product catalog update, barcode label, batch expiry date, and POS checkout sale stays connected in a single stock system so store owners catch shortages early.',
    sections: [
      {
        heading: 'Catalog Structure & Stock Controls',
        paragraphs: [
          'Each item record in Ellic supports SKU codes, EAN-13 barcodes, QR labels, purchase cost, selling price, MRP, GST tax slab, batch numbers, expiration dates, warehouse aisle/location notes, and a configurable minimum stock alert threshold.',
        ],
        bullets: [
          'Automatic stock deduction when a POS transaction completes.',
          'Filter views for All Stock, Low Stock warnings, and Out-of-Stock items.',
          'Built-in barcode label generator for printing product stickers.',
          'UTF-8 CSV catalog export for accounting or spreadsheet backup.',
        ],
      },
      {
        heading: 'Wholesaler Restock Dispatch & Multi-Store Sync',
        paragraphs: [
          'Store owners can raise restock orders when inventory runs low and share approved catalog visibility with connected wholesalers. Active store views also receive live WebSocket inventory update notifications where configured.',
        ],
      },
    ],
    relatedSlugs: ['features/billing-pos', 'features/payments-reports', 'guides/store-management'],
    relatedLegalSlugs: ['security', 'privacy-policy'],
  },
  'features/customer-khata': {
    slug: 'features/customer-khata',
    path: '/features/customer-khata',
    seoTitle: 'Customer CRM & Digital Khata Ledger | Ellic',
    title: 'Customer CRM & Digital Khata Ledger',
    description:
      'Maintain customer purchase histories, loyalty balances, credit Khata accounts, partial repayments, and WhatsApp payment reminders in Ellic.',
    kicker: 'Product Module · Customer Ledger (Khata) & CRM',
    h1: 'Customer CRM & Digital Khata Credit Tracking',
    summary:
      'Replace paper udhar notebooks with customer profiles directly linked to counter billing, partial credit repayments, loyalty points, and transparent payment reminder links.',
    sections: [
      {
        heading: 'Digital Khata Capabilities',
        paragraphs: [
          'When regular customers purchase on credit ("credit" tender) or partial split payment at the billing counter, the unpaid balance posts directly to their Khata ledger.',
        ],
        bullets: [
          'Search customers by name, mobile number, or segment tier.',
          'Record full or partial credit repayments (`receiveCreditPayment`) against outstanding balances.',
          'Track loyalty points earned and redeemed on completed invoices.',
          'Generate pre-filled WhatsApp payment reminder links with balance details and store UPI VPA.',
        ],
      },
      {
        heading: 'Data Privacy Responsibility for Customer Records',
        paragraphs: [
          'Under India’s Digital Personal Data Protection Act (DPDPA, 2023), store owners remain the controller/fiduciary of their retail shoppers’ phone numbers and credit records entered into Ellic; Ellic processes that ledger data strictly on the merchant’s instructions.',
        ],
      },
    ],
    relatedSlugs: ['features/billing-pos', 'features/payments-reports', 'faq'],
    relatedLegalSlugs: ['privacy-policy', 'data-privacy-rights'],
  },
  'features/payments-reports': {
    slug: 'features/payments-reports',
    path: '/features/payments-reports',
    seoTitle: 'UPI Payments, Transactions & Business Reports | Ellic',
    title: 'UPI Payments, Transactions & Business Reports',
    description:
      'Record Cash, Card, UPI QR, Credit Khata, and Split payments, inspect searchable transactions, and export GSTR-1 CSV/PDF reports in Ellic.',
    kicker: 'Product Module · Payments, Ledger & Insights',
    h1: 'Multi-Tender Payment Recording & Business Reports',
    summary:
      'Reconcile every rupee across payment modes, inspect searchable invoice logs, and export GSTR-1 tax-slab schedules and date-filtered revenue analytics.',
    sections: [
      {
        heading: 'Multi-Tender Checkout & Direct Merchant UPI QR',
        paragraphs: [
          'Ellic records Cash, Card, Credit (Khata), Split tender, and Bank Transfer transactions alongside dynamic UPI QR codes generated from the merchant’s configured UPI VPA.',
        ],
        bullets: [
          'Direct UPI settlement: Ellic generates standard NPCI UPI intent QR codes using the store’s own VPA. Customer funds go straight to the merchant’s linked bank account with zero custody by Ellic.',
          'Cashier verification note: Ellic does not automatically poll bank webhooks inside POS—staff verify payment receipt on their UPI/bank app before confirming.',
        ],
      },
      {
        heading: 'Date-Filtered Analytics, GSTR-1 Summaries & Exports',
        paragraphs: [
          'Merchants can inspect revenue trends, payment method splits, inventory category valuation, and GSTR-1 tax-slab tables across Today, Yesterday, 7 Days, This Week, This Month, Last Month, All Time, or Custom date filters.',
        ],
        bullets: [
          'One-click CSV and PDF exports (including Executive Audit and GSTR-1 schedules).',
          'Profit estimate transparency: Gross margin visuals in analytics estimate Cost of Goods Sold at 68% of net subtotal where historical unit cost inputs are absent—use exact purchase records with your accountant for formal P&L audits.',
        ],
      },
    ],
    relatedSlugs: ['features/billing-pos', 'features/customer-khata', 'guides/store-management'],
    relatedLegalSlugs: ['terms-of-service', 'cancellation-refund-policy'],
  },
  'guides/store-management': {
    slug: 'guides/store-management',
    path: '/guides/store-management',
    seoTitle: 'Retail Store Management Guide & Comparison | Ellic',
    title: 'Retail Store Management Guide & Comparison',
    description:
      'Learn how local retailers, supermarkets, and wholesalers run daily operations with Ellic—plus target business fit and honest comparison trade-offs.',
    kicker: 'Operations Guide · Store Fit & Honest Comparison',
    h1: 'Complete Store Management Guide for Local Retailers',
    summary:
      'How Ellic connects counter billing, stock movement, customer credit, and staff permissions across kirana shops, specialty stores, supermarkets, and wholesalers in India—with clear boundaries.',
    sections: [
      {
        heading: 'Who Ellic Is Built For (and Exclusions)',
        paragraphs: [
          'Ellic serves physical retail and wholesale commerce in India that relies on fast SKU/barcode checkout, batch inventory control, customer credit, and GST billing.',
        ],
        bullets: [
          'Ideal fit: Kirana & grocery stores, supermarkets & mini-marts, apparel & footwear boutiques, electronics & mobile shops, hardware & electrical suppliers, and B2B wholesalers.',
          'Explicit exclusion: Ellic is not designed for restaurants, cafés, table reservation management, or kitchen order ticket (KOT) hospitality workflows.',
        ],
      },
      {
        heading: 'End-to-End Store Workflow',
        paragraphs: [
          '1. Set up store profile (store name, optional GSTIN, UPI VPA) and import or add SKU products with tax slabs and reorder thresholds.',
          '2. Assign role-based accounts (Store Owner with full dashboard/analytics access vs. Store Crew with restricted billing/discount boundaries).',
          '3. Run counter checkout with barcode scanning, multi-tender or Khata credit payment, and instant thermal/A4/WhatsApp invoicing.',
          '4. Monitor live inventory depletion, follow up on pending Khata balances, and export date-filtered CSV/PDF GSTR-1 schedules for your accountant.',
        ],
      },
      {
        heading: 'Honest Comparison Framework',
        paragraphs: [
          'When evaluating Ellic against paper notebooks, generic spreadsheets, or legacy offline desktop billing tools, consider real workflow trade-offs rather than hype:',
        ],
        bullets: [
          'Versus paper bills & manual Khata books: Eliminates double-entry between sales receipts, stock counts, and customer credit ledgers, and adds searchable transaction history.',
          'Versus disconnected spreadsheets: Prevents manual formula errors on CGST/SGST splits and enforces stock deduction and role limits automatically on every sale.',
          'Versus heavy desktop accounting ERPs: Ellic runs in any standard browser across laptops and tablets with simpler counter UX and isolated interactive Demo Mode—while dedicated desktop ERPs or GST Suvidha Providers remain appropriate if you need direct automated government e-invoicing API submissions or pure local-disk encrypted SQL databases.',
        ],
      },
    ],
    relatedSlugs: ['features/billing-pos', 'features/inventory-management', 'faq'],
    relatedLegalSlugs: ['security', 'support'],
  },
  faq: {
    slug: 'faq',
    path: '/faq',
    seoTitle: 'Frequently Asked Questions (FAQ) | Ellic',
    title: 'Frequently Asked Questions (FAQ)',
    description:
      'Clear, verified answers about Ellic’s billing POS, GST invoice generation, inventory sync, digital Khata, UPI QR payments, pricing, and scope.',
    kicker: 'Product Knowledge & AI Q&A Hub',
    h1: 'Ellic Frequently Asked Questions',
    summary:
      'Direct, accurate answers covering what Ellic is, invoicing and store management capabilities, pricing tiers, technical architecture, and explicit scope boundaries.',
    sections: [
      {
        heading: 'Product, Workflow & Scope Overview',
        paragraphs: [
          'All answers below reflect verified capabilities present in the current Ellic application and public documentation—with no unverified claims or hidden asterisks.',
        ],
      },
    ],
    relatedSlugs: ['features/billing-pos', 'features/inventory-management', 'guides/store-management'],
    relatedLegalSlugs: ['privacy-policy', 'terms-of-service', 'support'],
  },
};

export const LEGAL_SEO_DATA: Record<LegalRouteSlug, { title: string; description: string }> = {
  'privacy-policy': {
    title: 'Privacy Policy',
    description:
      'Read the Ellic Privacy Policy covering personal and business data collection, Google Cloud Firestore storage, browser caching, and India DPDPA 2023 disclosures.',
  },
  'terms-of-service': {
    title: 'Terms of Service',
    description:
      'Review the Ellic Terms of Service governing retail billing, GST invoice formatting, direct UPI QR settlement, and merchant responsibilities.',
  },
  'cancellation-refund-policy': {
    title: 'Cancellation & Refund Policy',
    description:
      'Understand Ellic subscription cancellation terms, 30-day data export retention window, and refund eligibility for retail merchants.',
  },
  'cookie-policy': {
    title: 'Cookie & Local Storage Policy',
    description:
      'Learn how Ellic uses essential cookies and browser local storage for authentication, offline POS continuity, and user preference controls.',
  },
  'data-privacy-rights': {
    title: 'Data & Privacy Rights (Data Principal Center)',
    description:
      'Submit and review Data Principal requests for data access, correction, erasure, consent withdrawal, or nominee registration under India DPDPA 2023.',
  },
  security: {
    title: 'Security & Data Protection Practices',
    description:
      'Explore Ellic security practices, HTTPS/TLS transport encryption, Google Cloud Firestore storage, role-based access control, and transparent disclosures.',
  },
  'grievance-redressal': {
    title: 'Grievance Redressal Mechanism',
    description:
      'Submit formal privacy, billing, or account grievances and review acknowledgment and resolution timelines under Indian Information Technology rules.',
  },
  support: {
    title: 'Help, Support & Contact Center',
    description:
      'Get help with Ellic retail billing, inventory management, customer Khata ledgers, onboarding, and account support at support@ellic.com.',
  },
};

const KNOWLEDGE_PATH_ALIASES: Record<string, KnowledgeSlug> = {
  '/features/billing-pos': 'features/billing-pos',
  '/features/invoicing': 'features/billing-pos',
  '/features/pos': 'features/billing-pos',
  '/features/inventory-management': 'features/inventory-management',
  '/features/inventory': 'features/inventory-management',
  '/features/customer-khata': 'features/customer-khata',
  '/features/khata': 'features/customer-khata',
  '/features/customers': 'features/customer-khata',
  '/features/payments-reports': 'features/payments-reports',
  '/features/payments': 'features/payments-reports',
  '/features/reports': 'features/payments-reports',
  '/guides/store-management': 'guides/store-management',
  '/guide': 'guides/store-management',
  '/faq': 'faq',
};

const LEGAL_PATH_ALIASES: Record<string, LegalRouteSlug> = {
  '/privacy-policy': 'privacy-policy',
  '/privacy': 'privacy-policy',
  '/terms-of-service': 'terms-of-service',
  '/terms': 'terms-of-service',
  '/cancellation-refund-policy': 'cancellation-refund-policy',
  '/refund-policy': 'cancellation-refund-policy',
  '/cookie-policy': 'cookie-policy',
  '/cookies': 'cookie-policy',
  '/data-privacy-rights': 'data-privacy-rights',
  '/privacy-rights': 'data-privacy-rights',
  '/security': 'security',
  '/grievance-redressal': 'grievance-redressal',
  '/grievance': 'grievance-redressal',
  '/support': 'support',
  '/help': 'support',
  '/contact': 'support',
};

export function normalizePathname(rawPathname: string): string {
  const withoutQuery = (rawPathname || '/').split('?')[0].split('#')[0].trim().toLowerCase();
  if (!withoutQuery || withoutQuery === '/') return '/';
  return withoutQuery.replace(/\/+$/, '') || '/';
}

export function getKnowledgeSlugFromPathname(rawPathname: string): KnowledgeSlug | null {
  const normalized = normalizePathname(rawPathname);
  return KNOWLEDGE_PATH_ALIASES[normalized] || null;
}

export function getLegalRouteSlugFromPathname(rawPathname: string): LegalRouteSlug | null {
  const normalized = normalizePathname(rawPathname);
  return LEGAL_PATH_ALIASES[normalized] || null;
}

export function isPrivateNoindexPathname(rawPathname: string): boolean {
  const normalized = normalizePathname(rawPathname);
  return (
    normalized === '/app' ||
    normalized.startsWith('/app/') ||
    normalized === '/demo' ||
    normalized.startsWith('/demo/') ||
    normalized === '/admin' ||
    normalized.startsWith('/admin/')
  );
}

export function getBaseOrigin(overrideOrigin?: string): string {
  if (overrideOrigin && /^https?:\/\//i.test(overrideOrigin)) {
    return overrideOrigin.replace(/\/+$/, '');
  }
  return CANONICAL_ORIGIN;
}

export function getSeoForPathname(rawPathname: string): RouteSeoMetadata {
  const normalized = normalizePathname(rawPathname);

  if (isPrivateNoindexPathname(normalized)) {
    return {
      path: '/',
      title: 'Ellic OS: Application Workspace',
      description: 'Authenticated retail POS, inventory, and store operations workspace in Ellic.',
      noindex: true,
      pageType: 'private',
      breadcrumbs: [{ name: 'Home', path: '/' }],
    };
  }

  const kSlug = getKnowledgeSlugFromPathname(normalized);
  if (kSlug) {
    const page = KNOWLEDGE_PAGES[kSlug];
    return {
      path: page.path,
      title: page.seoTitle,
      description: page.description,
      noindex: false,
      pageType: kSlug === 'faq' ? 'faq' : 'knowledge',
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: page.title, path: page.path },
      ],
    };
  }

  const lSlug = getLegalRouteSlugFromPathname(normalized);
  if (lSlug) {
    const legal = LEGAL_SEO_DATA[lSlug];
    const path = `/${lSlug}`;
    return {
      path,
      title: `${legal.title} | Ellic`,
      description: legal.description,
      noindex: false,
      pageType: 'legal',
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: legal.title, path },
      ],
    };
  }

  return {
    path: '/',
    title: 'Ellic — Business Management, Billing & Inventory',
    description:
      'Ellic unifies POS billing, GST invoices, inventory stock sync, customer Khata credit ledgers, UPI payments, and sales insights for retailers in India.',
    noindex: false,
    pageType: 'home',
    breadcrumbs: [{ name: 'Home', path: '/' }],
  };
}

export function buildJsonLdForPath(rawPathname: string, originOverride?: string): Record<string, unknown> {
  const origin = getBaseOrigin(originOverride);
  const seo = getSeoForPathname(rawPathname);
  const canonicalUrl = seo.path === '/' ? `${origin}/` : `${origin}${seo.path}`;

  const graph: Record<string, unknown>[] = [
    {
      '@type': 'Organization',
      '@id': `${origin}/#organization`,
      name: 'Ellic',
      url: `${origin}/`,
      logo: `${origin}/logo.svg`,
      image: `${origin}/og-image.png`,
      email: 'support@ellic.com',
      description:
        'Ellic is a web-based business management platform for retail stores, supermarkets, specialty shops, and wholesalers in India (excluding restaurants).',
      contactPoint: [
        {
          '@type': 'ContactPoint',
          contactType: 'customer support',
          email: 'support@ellic.com',
          availableLanguage: ['English', 'Hindi', 'Tamil', 'Telugu', 'Kannada'],
        },
      ],
    },
    {
      '@type': 'WebSite',
      '@id': `${origin}/#website`,
      url: `${origin}/`,
      name: 'Ellic',
      description:
        'Business management, without the complexity. Billing, GST invoicing, inventory, customer Khata, UPI payments, transactions, and insights in one platform.',
      publisher: { '@id': `${origin}/#organization` },
      inLanguage: 'en-IN',
    },
    {
      '@type': 'SoftwareApplication',
      '@id': `${origin}/#software`,
      name: 'Ellic',
      url: `${origin}/`,
      applicationCategory: 'BusinessApplication',
      applicationSubCategory: 'Retail POS, Invoicing, Inventory & Store Management Software',
      operatingSystem: 'Web Browser',
      description:
        'Business management platform for local retailers, supermarkets, and wholesalers in India (excluding restaurants) uniting POS billing, GST invoice generation, inventory control, customer Khata ledgers, UPI payment recording, and business analytics.',
      featureList: [
        'Counter POS billing with barcode scanning and keyboard shortcuts',
        'Itemized CGST and SGST invoice formatting across 0%, 5%, 12%, 18%, and 28% slabs',
        'Real-time inventory tracking, batch/expiry fields, low-stock alerts, and CSV export',
        'Customer CRM and Digital Khata credit ledger with partial repayments and WhatsApp reminder links',
        'Multi-tender payment recording (Cash, Card, Khata credit, Split) and direct merchant UPI QR codes',
        'Date-filtered sales analytics, GSTR-1 tax-slab summaries, and CSV/PDF exports',
        'Role-based access control across Store Owners, Store Crew, and Wholesalers',
      ],
      offers: VERIFIED_PRICING_TIERS.map((tier) => ({
        '@type': 'Offer',
        name: tier.name,
        description: tier.tagline,
        price: tier.monthlyInr,
        priceCurrency: 'INR',
        url: `${origin}/#pricing`,
      })),
      publisher: { '@id': `${origin}/#organization` },
    },
    {
      '@type': 'WebPage',
      '@id': `${canonicalUrl}#webpage`,
      url: canonicalUrl,
      name: seo.title,
      description: seo.description,
      isPartOf: { '@id': `${origin}/#website` },
      about: { '@id': `${origin}/#software` },
      inLanguage: 'en-IN',
    },
    {
      '@type': 'BreadcrumbList',
      '@id': `${canonicalUrl}#breadcrumb`,
      itemListElement: seo.breadcrumbs.map((crumb, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: crumb.name,
        item: crumb.path === '/' ? `${origin}/` : `${origin}${crumb.path}`,
      })),
    },
  ];

  if (seo.pageType === 'home' || seo.pageType === 'faq') {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${canonicalUrl}#faq`,
      mainEntity: VERIFIED_FAQ_ITEMS.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.answer,
        },
      })),
    });
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderNavLinksHtml(): string {
  const navItems: { href: string; label: string }[] = [
    { href: '/', label: 'Home' },
    { href: '/features/billing-pos', label: 'Billing & GST POS' },
    { href: '/features/inventory-management', label: 'Inventory & Stock' },
    { href: '/features/customer-khata', label: 'Customer Khata CRM' },
    { href: '/features/payments-reports', label: 'Payments & Reports' },
    { href: '/guides/store-management', label: 'Store Management Guide' },
    { href: '/faq', label: 'FAQ' },
    { href: '/support', label: 'Support' },
  ];
  return navItems
    .map((item) => `<li><a href="${escapeHtml(item.href)}">${escapeHtml(item.label)}</a></li>`)
    .join('');
}

function renderFooterHtml(): string {
  const links: { href: string; label: string }[] = [
    { href: '/features/billing-pos', label: 'Billing & POS Guide' },
    { href: '/features/inventory-management', label: 'Inventory Guide' },
    { href: '/features/customer-khata', label: 'Customer Khata Guide' },
    { href: '/features/payments-reports', label: 'Payments & Reports Guide' },
    { href: '/guides/store-management', label: 'Store Management & Comparison' },
    { href: '/faq', label: 'FAQ' },
    { href: '/privacy-policy', label: 'Privacy Policy' },
    { href: '/terms-of-service', label: 'Terms of Service' },
    { href: '/cancellation-refund-policy', label: 'Cancellation & Refund Policy' },
    { href: '/cookie-policy', label: 'Cookie Policy' },
    { href: '/data-privacy-rights', label: 'Data & Privacy Rights' },
    { href: '/security', label: 'Security' },
    { href: '/grievance-redressal', label: 'Grievance Redressal' },
    { href: '/support', label: 'Help / Support' },
    { href: '/llms.txt', label: 'llms.txt' },
    { href: '/llms-full.txt', label: 'llms-full.txt' },
    { href: '/api/about', label: 'Machine API (/api/about)' },
  ];
  return `<footer class="ellix-ssr-footer"><nav aria-label="Footer Directory"><ul>${links
    .map((l) => `<li><a href="${escapeHtml(l.href)}">${escapeHtml(l.label)}</a></li>`)
    .join('')}</ul></nav><p>Contact: <a href="mailto:support@ellic.com">support@ellic.com</a></p></footer>`;
}

export function renderPrerenderedAppHtml(rawPathname: string, originOverride?: string): string {
  const origin = getBaseOrigin(originOverride);
  const seo = getSeoForPathname(rawPathname);

  if (seo.noindex) {
    return `<main class="ellix-ssr-shell ellix-ssr-private"><span class="ellix-ssr-brand-mark" aria-hidden="true">E</span><h1>Ellic Workspace</h1><p class="ellix-ssr-lead">Private authenticated application route. Return to <a href="/">Ellic Home</a>.</p><p class="ellix-ssr-loading-status"><span class="ellix-ssr-loading-dot" aria-hidden="true"></span><span>Loading workspace...</span></p></main>`;
  }

  const headerHtml = `<header class="ellix-ssr-header"><a class="ellix-ssr-brand" href="/"><span class="ellix-ssr-brand-mark" aria-hidden="true">E</span><span>Ellic</span></a><nav class="ellix-ssr-nav" aria-label="Primary Navigation"><ul>${renderNavLinksHtml()}</ul></nav></header>`;

  const kSlug = getKnowledgeSlugFromPathname(rawPathname);
  if (kSlug) {
    const page = KNOWLEDGE_PAGES[kSlug];
    const sectionsHtml = page.sections
      .map((sec) => {
        const pHtml = sec.paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join('');
        const bHtml = sec.bullets?.length
          ? `<ul>${sec.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}</ul>`
          : '';
        return `<section class="ellix-ssr-section"><h2>${escapeHtml(sec.heading)}</h2>${pHtml}${bHtml}</section>`;
      })
      .join('');

    const faqExtraHtml =
      kSlug === 'faq'
        ? `<section class="ellix-ssr-section"><h2>Questions &amp; Answers</h2><dl>${VERIFIED_FAQ_ITEMS.map(
            (item) => `<dt>${escapeHtml(item.question)}</dt><dd>${escapeHtml(item.answer)}</dd>`
          ).join('')}</dl></section>`
        : '';

    const relatedHtml = `<section class="ellix-ssr-section"><h2>Related Product Guides</h2><ul>${page.relatedSlugs
      .map((slug) => {
        const rel = KNOWLEDGE_PAGES[slug];
        return `<li><a href="${escapeHtml(rel.path)}">${escapeHtml(rel.title)}</a> — ${escapeHtml(rel.description)}</li>`;
      })
      .join('')}</ul></section>`;

    return `<section class="ellix-ssr-shell">${headerHtml}<main class="ellix-ssr-main"><article><header class="ellix-ssr-hero"><p class="ellix-ssr-kicker">${escapeHtml(page.kicker)}</p><h1>${escapeHtml(
      page.h1
    )}</h1><p class="ellix-ssr-lead">${escapeHtml(
      page.summary
    )}</p><p class="ellix-ssr-loading-status"><span class="ellix-ssr-loading-dot" aria-hidden="true"></span><span>Loading interactive interface...</span></p></header>${sectionsHtml}${faqExtraHtml}${relatedHtml}</article></main>${renderFooterHtml()}</section>`;
  }

  const lSlug = getLegalRouteSlugFromPathname(rawPathname);
  if (lSlug) {
    const legal = LEGAL_SEO_DATA[lSlug];
    return `<section class="ellix-ssr-shell">${headerHtml}<main class="ellix-ssr-main"><article><header class="ellix-ssr-hero"><h1>${escapeHtml(legal.title)}</h1><p class="ellix-ssr-lead">${escapeHtml(
      legal.description
    )}</p><p class="ellix-ssr-loading-status"><span class="ellix-ssr-loading-dot" aria-hidden="true"></span><span>Loading interactive interface...</span></p></header><section class="ellix-ssr-section"><h2>Platform Scope &amp; Contact</h2><p>Ellic (${escapeHtml(
      origin
    )}) is designed for retail stores, supermarkets, and wholesalers in India (excluding restaurants). Support email: <a href="mailto:support@ellic.com">support@ellic.com</a>.</p></section></article></main>${renderFooterHtml()}</section>`;
  }

  // Home route (/) full semantic summary for crawlers and AI systems
  const capabilitiesHtml = [
    {
      title: 'Billing & GST Invoice Generation',
      href: '/features/billing-pos',
      text: 'Scan barcodes or search SKUs, toggle GST/Non-GST, calculate 0%/5%/12%/18%/28% CGST+SGST breakdowns, apply item or bill discounts, print 58/80mm thermal or A4 receipts, and share via WhatsApp links.',
    },
    {
      title: 'Real-Time Inventory & Stock Control',
      href: '/features/inventory-management',
      text: 'Manage SKU codes, EAN-13 barcodes, batches, expiry dates, warehouse locations, minimum stock thresholds, low-stock filters, CSV export, and supplier restock requests.',
    },
    {
      title: 'Customer CRM & Digital Khata Ledger',
      href: '/features/customer-khata',
      text: 'Maintain customer purchase histories, loyalty points, credit Khata balances, partial repayments, and WhatsApp payment reminders.',
    },
    {
      title: 'Payments, Transactions & Business Insights',
      href: '/features/payments-reports',
      text: 'Accept Cash, Card, Credit (Khata), Split tender, and direct merchant UPI QR codes; inspect date-filtered sales summaries and export GSTR-1 CSV/PDF reports.',
    },
  ]
    .map(
      (cap) =>
        `<article class="ellix-ssr-card"><h3><a href="${escapeHtml(cap.href)}">${escapeHtml(cap.title)}</a></h3><p>${escapeHtml(
          cap.text
        )}</p></article>`
    )
    .join('');

  const pricingHtml = VERIFIED_PRICING_TIERS.map(
    (tier) =>
      `<article class="ellix-ssr-card"><h3>${escapeHtml(tier.name)}</h3><p>${escapeHtml(tier.tagline)}</p><p class="ellix-ssr-price">Monthly: ₹${
        tier.monthlyInr
      }/month · Annual billing equivalent: ₹${tier.annualMonthlyInr}/month (₹${
        tier.annualTotalInr
      }/year)</p><ul>${tier.features.map((f) => `<li>${escapeHtml(f)}</li>`).join('')}</ul></article>`
  ).join('');

  const faqHtml = VERIFIED_FAQ_ITEMS.map(
    (item) => `<article class="ellix-ssr-card"><h3>${escapeHtml(item.question)}</h3><p>${escapeHtml(item.answer)}</p></article>`
  ).join('');

  const limitationsHtml = VERIFIED_LIMITATIONS.map((lim) => `<li>${escapeHtml(lim)}</li>`).join('');

  return `<section class="ellix-ssr-shell">${headerHtml}<main id="main-content" class="ellix-ssr-main"><section class="ellix-ssr-hero" aria-labelledby="hero-heading"><p class="ellix-ssr-kicker">Retail POS &amp; Operations Platform</p><h1 id="hero-heading">Ellic: Run Your Store Operations Without the Complexity</h1><p class="ellix-ssr-lead">Ellic unifies POS billing, GST invoice generation, real-time inventory stock control, customer Khata ledgers, UPI QR payment recording, and business reports for retail stores, supermarkets, specialty shops, and wholesalers in India (excluding restaurants).</p><p class="ellix-ssr-loading-status"><span class="ellix-ssr-loading-dot" aria-hidden="true"></span><span>Loading interactive interface...</span></p></section><section class="ellix-ssr-section" aria-labelledby="capabilities-heading"><h2 id="capabilities-heading">Core Retail Capabilities</h2><section class="ellix-ssr-grid" aria-label="Capability Highlights">${capabilitiesHtml}</section></section><section class="ellix-ssr-section" aria-labelledby="who-heading"><h2 id="who-heading">Built for Retail Stores &amp; Wholesalers</h2><p>Designed for grocery &amp; kirana stores, supermarkets, apparel boutiques, electronics &amp; mobile shops, hardware suppliers, and B2B wholesalers. Explicitly excludes restaurants and dine-in food service.</p><p><a href="/guides/store-management">Read the Complete Store Management Guide &amp; Honest Comparison</a></p></section><section id="pricing" class="ellix-ssr-section" aria-labelledby="pricing-heading"><h2 id="pricing-heading">Verified Pricing Plans &amp; 14-Day Free Trial</h2><section class="ellix-ssr-grid" aria-label="Pricing Plans">${pricingHtml}</section></section><section class="ellix-ssr-section" aria-labelledby="limitations-heading"><h2 id="limitations-heading">Scope &amp; Operational Disclosures</h2><ul>${limitationsHtml}</ul></section><section id="faq" class="ellix-ssr-section" aria-labelledby="faq-heading"><h2 id="faq-heading">Frequently Asked Questions</h2><section class="ellix-ssr-grid" aria-label="Frequently Asked Questions List">${faqHtml}</section></section></main>${renderFooterHtml()}</section>`;
}

export function injectSeoIntoHtml(
  templateHtml: string,
  rawPathname: string,
  originOverride?: string
): string {
  const origin = getBaseOrigin(originOverride);
  const seo = getSeoForPathname(rawPathname);
  const canonicalUrl = seo.path === '/' ? `${origin}/` : `${origin}${seo.path}`;
  const robotsContent = seo.noindex
    ? 'noindex, nofollow'
    : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';
  const googlebotContent = seo.noindex
    ? 'noindex, nofollow'
    : 'index, follow, max-snippet:-1, max-image-preview:large';
  const jsonLdString = JSON.stringify(buildJsonLdForPath(rawPathname, origin));
  const prerenderedRootContent = renderPrerenderedAppHtml(rawPathname, origin);

  let html = templateHtml;

  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(seo.title)}</title>`);
  html = html.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="description" content="${escapeHtml(seo.description)}" />`
  );
  html = html.replace(
    /<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="robots" content="${robotsContent}" />`
  );
  html = html.replace(
    /<meta\s+name="googlebot"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="googlebot" content="${googlebotContent}" />`
  );
  html = html.replace(
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
    `<link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:title" content="${escapeHtml(seo.title)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:description" content="${escapeHtml(seo.description)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:url" content="${escapeHtml(canonicalUrl)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:image" content="${escapeHtml(`${origin}/og-image.png`)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:image:secure_url"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:image:secure_url" content="${escapeHtml(`${origin}/og-image.png`)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:title" content="${escapeHtml(seo.title)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:description" content="${escapeHtml(seo.description)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:image" content="${escapeHtml(`${origin}/og-image.png`)}" />`
  );
  html = html.replace(
    /<script\s+type="application\/ld\+json">[\s\S]*?<\/script>/i,
    `<script type="application/ld+json">${jsonLdString}</script>`
  );
  html = html.replace(
    /(<div\s+id="root"[^>]*>)([\s\S]*?)(<\/div>)/i,
    `$1${prerenderedRootContent}$3`
  );

  return html;
}
