import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import crypto from 'crypto';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import { initializeApp, getApps } from 'firebase-admin/app';
import { getFirestore, AggregateField } from 'firebase-admin/firestore';
import type { Firestore, CollectionReference } from 'firebase-admin/firestore';
import { getAuth } from 'firebase-admin/auth';
import type { Auth } from 'firebase-admin/auth';
import { createInventoryWebSocketManager } from './src/server/inventoryWs.ts';
import {
  CANONICAL_ORIGIN,
  KNOWLEDGE_PAGES,
  LEGAL_SEO_DATA,
  VERIFIED_FAQ_ITEMS,
  VERIFIED_LIMITATIONS,
  VERIFIED_PRICING_TIERS,
  injectSeoIntoHtml,
  isPrivateNoindexPathname,
} from './src/config/seoContent.ts';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({
  verify: (req: any, _res, buf) => {
    req.rawBody = buf;
  }
}));

// Small in-process rate limiter for unauthenticated abuse surfaces. A production
// deployment with multiple instances should move this to a shared store.
const rateLimitBuckets = new Map<string, { count: number; resetAt: number }>();
function rateLimit(maxRequests: number, windowMs: number) {
  return (req: any, res: any, next: any) => {
    const key = `${req.method}:${req.path}:${req.ip || req.socket?.remoteAddress || 'unknown'}`;
    const now = Date.now();
    if (rateLimitBuckets.size > 10000) {
      for (const [bucketKey, bucket] of rateLimitBuckets) {
        if (now >= bucket.resetAt) rateLimitBuckets.delete(bucketKey);
      }
    }
    const entry = rateLimitBuckets.get(key);
    if (!entry || now >= entry.resetAt) {
      rateLimitBuckets.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }
    entry.count += 1;
    if (entry.count > maxRequests) {
      res.status(429).json({ error: 'Too many requests. Please try again later.' });
      return;
    }
    next();
  };
}

// Security headers for all responses, including static assets and API JSON.
// Allow framing from AI Studio preview and Cloud Run hosts while blocking untrusted sites.
const isDevSecurityMode =
  process.env.NODE_ENV === 'development' || process.env.npm_lifecycle_event === 'dev';

app.use((req, res, next) => {
  const scriptSrc = [
    "'self'",
    "'unsafe-inline'",
    ...(isDevSecurityMode ? ["'unsafe-eval'"] : []),
    'https://cdn.jsdelivr.net',
    'https://code.iconify.design',
    'https://checkout.razorpay.com',
    'https://apis.google.com',
    'https://*.firebaseapp.com',
    'https://cdnjs.cloudflare.com'
  ].join(' ');

  res.set({
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'geolocation=(self), microphone=(), camera=()',
    'Cross-Origin-Opener-Policy': 'same-origin-allow-popups',
    'Content-Security-Policy': [
      "default-src 'self'",
      `script-src ${scriptSrc}`,
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "img-src 'self' https: data: blob:",
      "font-src 'self' https: data:",
      "media-src 'self' https: data: blob:",
      "worker-src 'self' blob:",
      "connect-src 'self' ws: wss: https://api.razorpay.com https://lumberjack.razorpay.com https://*.razorpay.com https://*.firebaseio.com https://*.firebaseapp.com https://*.googleapis.com https://*.cloudfunctions.net https://fonts.googleapis.com https://fonts.gstatic.com https://nominatim.openstreetmap.org https://d8j0ntlcm91z4.cloudfront.net",
      "frame-src 'self' https://checkout.razorpay.com https://*.razorpay.com https://*.firebaseapp.com https://accounts.google.com",
      "object-src 'none'",
      "base-uri 'self'",
      "frame-ancestors 'self' https://aistudio.google.com https://*.google.com https://*.googleusercontent.com https://*.usercontent.goog https://*.run.app"
    ].join('; ')
  });
  if (process.env.NODE_ENV === 'production') {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
  next();
});

// ==========================================
// FIREBASE ADMIN SDK INITIALIZATION
// ==========================================
let adminDb: Firestore | null = null;
let adminAuth: Auth | null = null;

try {
  let appletConfig: { projectId?: string; firestoreDatabaseId?: string } = {};
  try {
    const cfgPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
    if (fs.existsSync(cfgPath)) {
      appletConfig = JSON.parse(fs.readFileSync(cfgPath, 'utf-8'));
    }
  } catch {
    // ignore config read error
  }
  const projectId =
    process.env.FIREBASE_PROJECT_ID ||
    appletConfig.projectId ||
    process.env.GOOGLE_CLOUD_PROJECT ||
    process.env.GCLOUD_PROJECT ||
    'nice-unity-1mbw7';
  const firestoreDatabaseId =
    process.env.FIRESTORE_DATABASE_ID ||
    appletConfig.firestoreDatabaseId ||
    'ai-studio-ellixconnect-badaa1a3-33f3-40fb-a0e7-a5f5c05ebc53';
  const adminApp = getApps().length
    ? getApps()[0]
    : initializeApp({
        projectId
      });
  // Stateless ID token verification (verifyIdToken without checkRevoked) requires no IAM and works on Starter Tier.
  adminAuth = getAuth(adminApp);
  // Server-side Admin Firestore requires IAM roles unavailable on Google-hosted Starter Tier projects.
  // Enable explicitly on upgraded/user-owned projects or when running against the local Firestore emulator.
  const enableAdminFirestore =
    process.env.ENABLE_ADMIN_FIRESTORE === 'true' ||
    Boolean(process.env.FIRESTORE_EMULATOR_HOST);
  if (enableAdminFirestore) {
    adminDb = getFirestore(adminApp, firestoreDatabaseId);
    console.log(`Firebase Admin SDK initialized successfully for project ${projectId} (db: ${firestoreDatabaseId})`);
  } else {
    adminDb = null;
    console.info(`Firebase Admin Auth initialized for project ${projectId}. Server-side Admin Firestore disabled (Starter Tier mode: use Firebase Client SDK with firestore.rules).`);
  }
} catch (e: any) {
  console.warn('Firebase Admin SDK initialization notice:', e?.message || e);
}

// Canonical Role Policy & Fail-Closed Normalization
export type CanonicalRole =
  | 'super_admin'
  | 'ellix_admin'
  | 'client'
  | 'customer'
  | 'crew'
  | 'wholesaler_admin'
  | 'unauthorized';

export function normalizeCanonicalRole(rawRole: unknown): CanonicalRole {
  if (typeof rawRole !== 'string') return 'unauthorized';
  const normalized = rawRole.trim().toLowerCase();
  switch (normalized) {
    case 'super_admin':
      return 'super_admin';
    case 'ellix_admin':
    case 'admin':
    case 'platform_admin':
      return 'ellix_admin';
    case 'client':
    case 'owner':
    case 'retailer':
      return 'client';
    case 'customer':
    case 'shopper':
    case 'buyer':
      return 'customer';
    case 'crew':
    case 'employee':
    case 'cashier':
    case 'staff':
      return 'crew';
    case 'wholesaler_admin':
    case 'wholesaler':
      return 'wholesaler_admin';
    default:
      return 'unauthorized';
  }
}

export function isUserRecordInactive(data: Record<string, any> | undefined | null): boolean {
  if (!data) return false;
  if (data.disabled === true || data.active === false || data.isActive === false) {
    return true;
  }
  if (typeof data.status === 'string') {
    const st = data.status.trim().toLowerCase();
    if (['inactive', 'suspended', 'revoked', 'disabled', 'deactivated', 'deleted'].includes(st)) {
      return true;
    }
  }
  return false;
}

// Authentication & Identity Verification Helper
function isWellFormedJwt(token: string): boolean {
  if (!token || token === 'undefined' || token === 'null') return false;
  const parts = token.split('.');
  if (parts.length !== 3) return false;
  return parts.every(part => part.length >= 10 && /^[A-Za-z0-9\-_]+$/.test(part));
}

function isValidSafeDocId(id: unknown): id is string {
  return typeof id === 'string' && id.length > 0 && id.length <= 128 && /^[a-zA-Z0-9_\-]+$/.test(id);
}

export interface AuthenticatedCaller {
  uid: string;
  email?: string;
  emailVerified: boolean;
  role: CanonicalRole;
  rawRole?: string;
  clientId?: string;
  assignedStoreIds: string[];
  isInactive: boolean;
  lookupFailed: boolean;
}

export async function getAuthenticatedCaller(
  req: express.Request,
  overrides?: { adminAuth?: Auth | null; adminDb?: Firestore | null }
): Promise<AuthenticatedCaller | null> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  const idToken = authHeader.slice(7).trim();
  if (!isWellFormedJwt(idToken)) {
    return null;
  }

  const activeAuth = overrides && overrides.adminAuth !== undefined ? overrides.adminAuth : adminAuth;
  const activeDb = overrides && overrides.adminDb !== undefined ? overrides.adminDb : adminDb;

  if (!activeAuth) {
    return null;
  }

  let decodedToken: any;
  try {
    decodedToken = await activeAuth.verifyIdToken(idToken);
  } catch {
    // Invalid or expired Firebase ID token — reject caller cleanly
    return null;
  }

  if (!activeDb) {
    // Authoritative authorization store unavailable — fail closed (never trust stale token claims or email)
    return {
      uid: decodedToken.uid,
      email: decodedToken.email,
      emailVerified: decodedToken.email_verified === true,
      role: 'unauthorized',
      rawRole: undefined,
      clientId: undefined,
      assignedStoreIds: [],
      isInactive: false,
      lookupFailed: true
    };
  }

  try {
    const userDoc = await activeDb.collection('users').doc(decodedToken.uid).get();
    if (!userDoc.exists) {
      // No authoritative Firestore user record — fail closed (do not fall back to token claims or email)
      return {
        uid: decodedToken.uid,
        email: decodedToken.email,
        emailVerified: decodedToken.email_verified === true,
        role: 'unauthorized',
        rawRole: undefined,
        clientId: undefined,
        assignedStoreIds: [],
        isInactive: false,
        lookupFailed: false
      };
    }

    const data = userDoc.data() || {};
    const inactive = isUserRecordInactive(data);
    const rawRole = data.role;
    const canonicalRole: CanonicalRole = inactive ? 'unauthorized' : normalizeCanonicalRole(rawRole);
    const clientId =
      typeof data.clientId === 'string' && data.clientId.trim()
        ? data.clientId.trim()
        : typeof data.client_id === 'string' && data.client_id.trim()
        ? data.client_id.trim()
        : undefined;
    const assignedStoreIds = Array.isArray(data.assignedStoreIds)
      ? data.assignedStoreIds.filter((id): id is string => typeof id === 'string' && id.trim().length > 0)
      : [];

    return {
      uid: decodedToken.uid,
      email: decodedToken.email,
      emailVerified: decodedToken.email_verified === true,
      role: canonicalRole,
      rawRole: typeof rawRole === 'string' ? rawRole : undefined,
      clientId,
      assignedStoreIds,
      isInactive: inactive,
      lookupFailed: false
    };
  } catch {
    // Firestore lookup failure MUST fail closed — never fall back to potentially stale token claims or email
    return {
      uid: decodedToken.uid,
      email: decodedToken.email,
      emailVerified: decodedToken.email_verified === true,
      role: 'unauthorized',
      rawRole: undefined,
      clientId: undefined,
      assignedStoreIds: [],
      isInactive: false,
      lookupFailed: true
    };
  }
}

async function authenticateActiveCaller(
  req: express.Request,
  res: express.Response,
  overrides?: { adminAuth?: Auth | null; adminDb?: Firestore | null }
): Promise<AuthenticatedCaller | null> {
  const caller = await getAuthenticatedCaller(req, overrides);
  if (!caller) {
    res.status(401).json({ error: 'Unauthorized: Valid Firebase authentication token required' });
    return null;
  }
  if (caller.lookupFailed) {
    res.status(503).json({
      error: 'Forbidden: Authoritative user authorization lookup failed; failing closed',
      code: 'AUTHORIZATION_LOOKUP_FAILED'
    });
    return null;
  }
  if (caller.isInactive) {
    res.status(403).json({ error: 'Forbidden: User account is deactivated, suspended, or revoked' });
    return null;
  }
  return caller;
}

// ==========================================
// GEMINI CLIENT LAZY INITIALIZATION
// ==========================================
let genaiClient: GoogleGenAI | null = null;
function getGenAI(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  if (!genaiClient) {
    genaiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build'
        }
      }
    });
  }
  return genaiClient;
}

// ==========================================
// HEALTH CHECKS & API ROUTES
// ==========================================

app.get(['/api/health', '/healthz', '/health'], (_req, res) => {
  res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Machine-readable metadata for AI crawlers, LLM agents, and automated tools
app.get(['/api/about', '/api/metadata', '/.well-known/ai-plugin.json'], (_req, res) => {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=3600');
  res.status(200).json({
    schema_version: 'v1',
    name_for_human: 'elic',
    name_for_model: 'ellic',
    url: `${CANONICAL_ORIGIN}/`,
    support_email: 'support@ellic.com',
    description_for_human:
      'Business management, without the complexity. elic brings billing, inventory, customers, payments, transactions, and business insights into one connected platform for local retailers and small businesses.',
    description_for_model:
      'elic is a web-based business management platform for local retailers, supermarkets, specialty shops, and wholesalers in India (excluding restaurants). It unifies POS billing and GST invoice generation, inventory and stock management, customer ledger (Khata) tracking, multi-tender UPI payment recording, transaction history, and business analytics.',
    auth: {
      type: 'none',
    },
    api: {
      type: 'openapi',
      url: `${CANONICAL_ORIGIN}/api/about`,
      is_user_authenticated: false,
    },
    platform: ['Web'],
    target_businesses:
      'Retail stores, kirana/grocery stores, supermarkets, apparel boutiques, electronics & hardware shops, and wholesalers in India (excluding restaurants)',
    excluded_industries: ['Restaurants', 'Dine-in hospitality / KOT'],
    features: [
      {
        id: 'billing',
        name: 'Billing and GST invoice generation',
        guide_url: `${CANONICAL_ORIGIN}/features/billing-pos`,
        description:
          'Barcode/SKU counter billing with itemized CGST/SGST tax breakdowns (0%, 5%, 12%, 18%, 28%) or Non-GST mode, discounts, printable 58/80mm thermal and A4 invoices, and WhatsApp share links.',
      },
      {
        id: 'inventory',
        name: 'Inventory and stock management',
        guide_url: `${CANONICAL_ORIGIN}/features/inventory-management`,
        description:
          'Product catalog with SKUs, EAN-13 barcodes, batches, expiry dates, automatic POS stock deductions, low-stock threshold alerts, CSV export, and supplier restock requests.',
      },
      {
        id: 'khata',
        name: 'Customer ledger (Khata) and relationship management',
        guide_url: `${CANONICAL_ORIGIN}/features/customer-khata`,
        description:
          'Customer profiles, purchase histories, loyalty points, credit Khata balance tracking, partial/full repayments, and WhatsApp payment reminder links.',
      },
      {
        id: 'payments',
        name: 'Payments and multi-tender recording',
        guide_url: `${CANONICAL_ORIGIN}/features/payments-reports`,
        description:
          'Cash, Card, Credit (Khata), Split tender, Bank Transfer, and local NPCI UPI QR codes encoded with the merchant’s configured UPI VPA for direct settlement.',
      },
      {
        id: 'transactions',
        name: 'Transaction history and day-end tracking',
        guide_url: `${CANONICAL_ORIGIN}/features/payments-reports`,
        description:
          'Searchable invoice and transaction records with date and payment status filtering plus day-end sales summaries.',
      },
      {
        id: 'insights',
        name: 'Business insights and sales analytics',
        guide_url: `${CANONICAL_ORIGIN}/features/payments-reports`,
        description:
          'Date-filtered revenue summaries, category valuation views, GSTR-1 tax-slab schedules, and CSV/PDF data exports.',
      },
    ],
    pricing_inr: VERIFIED_PRICING_TIERS.map((tier) => ({
      id: tier.id,
      name: tier.name,
      monthly_inr: tier.monthlyInr,
      annual_monthly_equivalent_inr: tier.annualMonthlyInr,
      annual_total_inr: tier.annualTotalInr,
    })),
    public_routes: {
      home: `${CANONICAL_ORIGIN}/`,
      guides: Object.values(KNOWLEDGE_PAGES).map((p) => `${CANONICAL_ORIGIN}${p.path}`),
      legal: Object.keys(LEGAL_SEO_DATA).map((slug) => `${CANONICAL_ORIGIN}/${slug}`),
    },
    frequently_asked_questions: VERIFIED_FAQ_ITEMS.slice(0, 6).map((item) => ({
      question: item.question,
      answer: item.answer,
    })),
    limitations_and_scope: VERIFIED_LIMITATIONS,
    specifications: {
      offline_capability:
        'Browser localStorage cache for offline billing continuity with Google Cloud Firestore synchronization',
      tax_invoicing_scope:
        'Generates GST-formatted invoices and GSTR-1 summary exports from merchant inputs; merchants remain responsible for verifying tax rates and official statutory filings',
      certifications_claimed: [],
      llm_documentation_url: `${CANONICAL_ORIGIN}/llms.txt`,
      full_reference_url: `${CANONICAL_ORIGIN}/llms-full.txt`,
      sitemap_url: `${CANONICAL_ORIGIN}/sitemap.xml`,
    },
  });
});

// ==========================================
// CUSTOMER SUPPORT CHATBOT API ENDPOINT
// ==========================================

const SUPPORT_SYSTEM_INSTRUCTION = `
You are "Ellic Assistant", the dedicated 24/7 Customer Support and Technical Specialist for Ellic.
Ellic is an offline-first enterprise retail operating system covering Billing POS, Real-Time Inventory, Digital Khata CRM, Statutory GST Reports, Wholesale Network, and Multi-Store Fleet Management.

Your goal is to provide clear, friendly, empathetic, and highly actionable answers to help retailers, cashiers, store owners, and wholesalers.

KEY PRODUCT CAPABILITIES:
1. Sub-Second Barcode Billing (POS):
   - Fast checkout with barcode scanning (USB/Bluetooth 1D/2D scanners) or search.
   - Thermal receipt printing supports standard 58mm and 80mm ESC/POS printers.
   - Dynamic UPI QR codes generated per invoice for contactless scan-to-pay.
   - Digital WhatsApp invoices sent directly to customer phones with a single click.
   - Split-tender payment settlements (Cash, Card, UPI, Credit Khata).

2. Real-Time Batch Inventory:
   - Multi-batch tracking with expiration date alerts and minimum stock thresholds.
   - Automatic barcode generator and thermal sticker printing.
   - Instant restock orders dispatched to connected wholesalers.
   - CSV bulk export and import for inventory data.

3. Digital Khata & Customer CRM:
   - Credit tracking with custom credit limits.
   - Automated WhatsApp payment reminders with instant UPI payment links.
   - Customer loyalty points, tier badges (VIP, B2B, Retail), and transaction history.

4. Statutory GST Reports & Tax Accounting:
   - Automated GSTR-1 (sales schedule with HSN summary) and GSTR-3B tax schedules.
   - End-of-day Z-report summaries, gross margins, and dead stock analysis (>30 days zero sales).
   - One-click PDF and CSV tax exports.

5. Cashier Shift Management & Audit Security:
   - Shift opening/closing drawer tally with cash reconciliation.
   - Role-Based Access Control (Admin, Store Manager, Cashier, Inventory Lead) secured by 4-digit PINs.
   - Tamper-evident audit trail logging every discount, refund, stock adjustment, and price edit.

6. Offline-First & Cloud Sync:
   - Works 100% offline using high-performance local IndexedDB/browser caching.
   - Automatically synchronizes with Google Cloud Firestore as soon as internet connectivity is restored.

7. Hardware Troubleshooting:
   - Thermal Printer: Ensure ESC/POS mode is set; check paper roll orientation; check USB/Bluetooth pairing.
   - Barcode Scanner: Plug-and-play HID mode; ensure Enter/CR suffix is enabled in scanner manual.

8. Escalation to Human Support:
   - WhatsApp Support: +91 98765 43210 (Mon-Sat, 9 AM - 9 PM IST)
   - Email: support@ellic.com
   - Phone Helpline: +91 98765 43210

FORMATTING GUIDELINES:
- Be concise, professional, empathetic, and actionable.
- Use bold text for key UI terms, buttons, or navigation paths (e.g., 'Go to **Billing POS** in the sidebar', 'Tap **New Bill**').
- Use bullet points for multi-step instructions.
- If the user asks something outside retail/POS or Ellic, politely guide them back to Ellic capabilities.
`;

function getFallbackSupportResponse(userQuery: string): string {
  const q = userQuery.toLowerCase();

  if (q.includes('printer') || q.includes('thermal') || q.includes('print')) {
    return `### Thermal Printer Setup & Troubleshooting
Ellic supports standard ESC/POS thermal receipt printers (both **58mm** and **80mm** width) across USB and Bluetooth connections.

**Steps to Configure:**
1. **Physical Connection:** Connect your thermal printer via USB to your POS terminal or pair it over Bluetooth in Android/system settings.
2. **Printer Driver / Raw Mode:** Ensure your printer is set to standard ESC/POS command emulation with 203 DPI density.
3. **Print Test:** In Ellic, go to **Billing POS**, complete any test bill, and click **Print Receipt** (or press \`Ctrl + P\` / \`Cmd + P\`).
4. **Paper Feed / Jams:** Ensure thermal paper roll is placed with the coated side facing the print head.

*Need immediate help? Reach our hardware support line on WhatsApp at **+91 98765 43210**.*`;
  }

  if (q.includes('scanner') || q.includes('barcode') || q.includes('scan')) {
    return `### Barcode Scanner Setup & Management
Ellic works out-of-the-box with any USB or Wireless 1D/2D Barcode Scanner in **HID Keyboard Emulation Mode**.

**Tips for Fast Scanning:**
1. **Sub-second Recognition:** Ensure your scanner is programmed to append a **Carriage Return (Enter)** suffix after each scan (standard factory default barcode in your scanner's manual).
2. **Adding Barcodes:** Navigate to **Inventory & Stock** > Click **Add Product** > Scan or type the EAN-13/UPC barcode in the SKU/Barcode field.
3. **Barcode Label Generator:** Use our built-in barcode tool in **Inventory** to generate and download printable barcode labels for non-barcoded items.
4. **Camera Scanning:** On mobile/tablet devices, tap the **Camera Scan** button in the POS search bar to use the device's camera.`;
  }

  if (q.includes('khata') || q.includes('credit') || q.includes('due') || q.includes('customer')) {
    return `### Digital Customer Khata & Credit Ledger
Ellic provides a built-in zero-paper credit book with automated payment recovery.

**How to Use Khata:**
1. **Billing to Khata:** At the POS checkout screen, select **Credit (Khata)** as the tender payment method and choose or add the customer's phone number.
2. **Credit Limits:** Set safety credit limits per customer in **B2B & Clients** to prevent overdue exposure.
3. **WhatsApp Balance Reminders:** Open **B2B & Clients**, select the customer with outstanding balance, and click **Send WhatsApp Reminder**. Ellic generates an instant message containing their invoice breakdown and your direct UPI payment QR link!
4. **Receiving Due Payments:** Click **Receive Payment** on the customer profile to record partial or full settlements.`;
  }

  if (q.includes('gst') || q.includes('tax') || q.includes('report') || q.includes('gstr')) {
    return `### Statutory GST Reports & Tax Accounting
Ellic automates tax accounting according to Indian GST standards (CGST, SGST, IGST, and HSN/SAC codes).

**Exporting Tax Reports:**
1. Open **Reports & GST** from the sidebar.
2. Select your desired date range (Today, This Week, Month, or Custom Quarter).
3. **GSTR-1 Sales Schedule:** Click **Export GSTR-1** to download an Excel/CSV spreadsheet formatted for direct GST portal filing.
4. **GSTR-3B Summary:** View aggregated taxable turnover, CGST, SGST, and IGST liability.
5. **HSN Summary:** View itemized breakdown by HSN classification with applicable tax slabs (0%, 5%, 12%, 18%, 28%).`;
  }

  if (q.includes('inventory') || q.includes('stock') || q.includes('batch') || q.includes('expiry') || q.includes('dead')) {
    return `### Real-Time Inventory & Batch Tracking
Ellic keeps inventory synchronized across all registers and warehouses.

**Key Features:**
- **Add Products:** Go to **Inventory & Stock** > click **Add Product**. Set cost price, selling price, GST slab, and minimum stock alert threshold.
- **Low Stock Warnings:** Items dropping below their minimum threshold are highlighted in amber and trigger auto-restock suggestions.
- **Wholesaler Reorder:** Click **Request Restock** directly from any inventory row to dispatch an electronic purchase request to your registered distributor.
- **Dead Stock Detection:** View products with zero sales in the last 30+ days under **Reports & Analytics** > **Dead Stock Analytics**.`;
  }

  if (q.includes('offline') || q.includes('sync') || q.includes('internet') || q.includes('cloud')) {
    return `### Offline-First Architecture & Cloud Sync
Ellic is engineered to operate seamlessly even when internet connectivity drops completely.

**How Offline Mode Works:**
1. **Uninterrupted Billing:** You can continue scanning barcodes, generating bills, adding customers, and printing receipts without internet.
2. **Local Data Persistence:** All transactions are instantly saved to secure local client storage.
3. **Auto-Sync:** As soon as internet is restored, Ellic background workers automatically synchronize pending transactions with Google Cloud Firestore.
4. **Manual Sync Check:** You can tap the **Cloud Sync Status** icon in the top navigation bar at any time to verify sync health.`;
  }

  if (q.includes('staff') || q.includes('role') || q.includes('pin') || q.includes('cashier') || q.includes('shift')) {
    return `### Staff Roles, Security PINs & Shift Handover
Protect financial margins, discount thresholds, and cash drawers with role-based access control.

**Managing Staff & Shifts:**
1. **Staff Directory:** Go to **Staff & Roles** to invite cashiers, store managers, and inventory leads.
2. **4-Digit Quick PIN:** Each cashier logs in with their unique 4-digit security PIN for rapid terminal switching.
3. **Shift Opening & Closing:** At shift start, enter opening drawer cash. At shift end, tally cash/UPI collections against system totals before generating the end-of-day Z-Report.
4. **Tamper-Evident Audit:** View **Admin** > **Audit Trail** to see logged records of refunds, manual price overrides, and deleted bills.`;
  }

  if (q.includes('contact') || q.includes('human') || q.includes('call') || q.includes('agent') || q.includes('phone') || q.includes('help')) {
    return `### Reach Ellic Human Support Team
Our dedicated customer success and hardware engineering team is available to assist you 7 days a week.

- **WhatsApp Live Chat:** [+91 98765 43210](https://wa.me/919876543210) *(Fastest response, 9 AM - 9 PM IST)*
- **Toll-Free Phone Helpline:** +91 98765 43210
- **Email Support:** [support@ellic.com](mailto:support@ellic.com)
- **Enterprise Escalations:** [enterprise@ellic.com](mailto:enterprise@ellic.com)

*We typically respond within 5-15 minutes on WhatsApp during business hours.*`;
  }

  return `### Welcome to Ellic Support!
I am your 24/7 AI assistant for **Ellic**. I can assist you with:

- **Billing & POS:** Barcode scanners, thermal printer setup (58mm/80mm), split payments, WhatsApp digital receipts.
- **Inventory & Stock:** Batch tracking, low stock alerts, barcode label generation, CSV import/export.
- **Digital Khata:** Customer credit ledger, automated WhatsApp balance reminders, instant UPI QR links.
- **Tax & GST:** GSTR-1 sales schedules, GSTR-3B tax returns, HSN summaries, PDF exports.
- **Staff & Security:** Cashier shifts, 4-digit quick PINs, audit logs.

Feel free to ask a specific question above or reach our helpline at **+91 98765 43210**.`;
}

function registerSupportChatRoute(targetApp: express.Express) {
  targetApp.post('/api/support/chat', rateLimit(20, 60_000), async (req, res) => {
  try {
    const { message, history } = req.body || {};
    if (!message || typeof message !== 'string') {
      return res.status(400).json({ error: 'Message text is required' });
    }

    const ai = getGenAI();
    if (ai) {
      try {
        const contents: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }> = [];

        if (Array.isArray(history)) {
          for (const item of history.slice(-6)) {
            if (item && item.text) {
              contents.push({
                role: item.role === 'assistant' || item.role === 'model' ? 'model' : 'user',
                parts: [{ text: String(item.text) }]
              });
            }
          }
        }

        contents.push({
          role: 'user',
          parts: [{ text: message }]
        });

        const response = await ai.models.generateContent({
          model: 'gemini-3.8-flash',
          contents,
          config: {
            systemInstruction: SUPPORT_SYSTEM_INSTRUCTION,
            temperature: 0.7
          }
        });

        const replyText = response.text || getFallbackSupportResponse(message);
        return res.status(200).json({
          reply: replyText,
          source: 'gemini',
          timestamp: new Date().toISOString()
        });
      } catch (geminiError: any) {
        console.warn('Gemini generateContent error, falling back to local support knowledge:', geminiError?.message || geminiError);
      }
    }

    const fallbackReply = getFallbackSupportResponse(message);
    return res.status(200).json({
      reply: fallbackReply,
      source: 'knowledge_base',
      timestamp: new Date().toISOString()
    });
  } catch (error: any) {
    console.error('Support chat API error:', error);
    return res.status(500).json({
      error: 'Failed to process support request',
      reply: 'Our support service is momentarily reconnecting. Please contact our 24/7 WhatsApp helpline at +91 98765 43210 or email support@ellic.com.'
    });
  }

    });
  }

  // ==========================================
  // 1. SUBSCRIPTION & PAYMENT GATEWAY (RAZORPAY)
// ==========================================

interface ServerRouteOverrides {
  adminDb?: Firestore | null;
  adminAuth?: Auth | null;
}

type PlanCycle = {
  planId: string;
  billingCycle: 'monthly' | 'annual';
  amountPaise: number;
  renewalDays: number;
};

// Pricing is authoritative on the server. Never trust a plan id/cycle sent by
// the browser to imply a different amount or renewal period.
function resolvePlan(planId: unknown, billingCycle: unknown): PlanCycle | null {
  const tier = VERIFIED_PRICING_TIERS.find(t => t.id === planId);
  if (!tier) return null;
  const cycle: 'monthly' | 'annual' = billingCycle === 'annual' ? 'annual' : 'monthly';
  if (cycle === 'annual') {
    const inr = Number((tier as any).annualTotalInr ?? 0);
    if (!Number.isFinite(inr) || inr <= 0) return null;
    return {
      planId: String(planId),
      billingCycle: 'annual',
      amountPaise: Math.round(inr * 100),
      renewalDays: 365
    };
  }
  const monthlyInr = Number((tier as any).monthlyInr ?? 0);
  if (!Number.isFinite(monthlyInr) || monthlyInr <= 0) return null;
  return {
    planId: String(planId),
    billingCycle: 'monthly',
    amountPaise: Math.round(monthlyInr * 100),
    renewalDays: 30
  };
}

function planFromOrder(order: any): PlanCycle | null {
  const plan = resolvePlan(order?.notes?.planId, order?.notes?.billingCycle);
  if (!plan) return null;
  if (Number(order?.amount) !== plan.amountPaise) return null;
  return plan;
}

async function fetchRazorpayEntity(path: string, keyId: string, keySecret: string): Promise<any> {
  const authHeader = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
  const response = await fetch(`https://api.razorpay.com${path}`, {
    headers: { Authorization: `Basic ${authHeader}` }
  });
  if (!response.ok) throw new Error(`Razorpay API request failed with ${response.status}`);
  return response.json();
}

// Atomically check the payment ledger, then extend the subscription and record
// the payment. Repeated calls with the same payment id never extend the term.
export async function activateSubscriptionPayment(params: {
  db: Firestore;
  clientId: string;
  paymentId: string;
  orderId: string;
  plan: PlanCycle;
}): Promise<{ alreadyProcessed: boolean; renewalDate: string }> {
  const ledgerRef = params.db
    .collection('clients')
    .doc(params.clientId)
    .collection('subscriptionPayments')
    .doc(params.paymentId);
  const subscriptionRef = params.db
    .collection('clients')
    .doc(params.clientId)
    .collection('subscription')
    .doc('current');

  return params.db.runTransaction(async (tx: any) => {
    const ledgerSnap = await tx.get(ledgerRef);
    if (ledgerSnap.exists) {
      const existing = ledgerSnap.data() as any;
      return {
        alreadyProcessed: true,
        renewalDate: String(existing.renewalDate || '')
      };
    }

    const subscriptionSnap = await tx.get(subscriptionRef);
    const current = subscriptionSnap.data() || {};
    const currentRenewal = current.renewalDate ? new Date(String(current.renewalDate)) : new Date(0);
    const base = currentRenewal.getTime() > Date.now() ? currentRenewal : new Date();
    const renewalDate = new Date(
      base.getTime() + params.plan.renewalDays * 24 * 60 * 60 * 1000
    ).toISOString().split('T')[0];
    const now = new Date().toISOString();

    tx.set(subscriptionRef, {
      status: 'active',
            renewalDate,
            renewalPaused: false,
            gracePeriodEndsAt: null,
      lastPaymentId: params.paymentId,
      planId: params.plan.planId,
      billingCycle: params.plan.billingCycle,
      lastPaymentAmount: params.plan.amountPaise / 100,
      updatedAt: now
    }, { merge: true });

    tx.set(ledgerRef, {
      paymentId: params.paymentId,
      gateway: 'razorpay',
      gatewayOrderId: params.orderId,
      gatewayPaymentId: params.paymentId,
      clientId: params.clientId,
      amount: params.plan.amountPaise / 100,
            amountPaise: params.plan.amountPaise,
            currency: 'INR',
            status: 'paid',
            paidAt: now,
            createdAt: now,
            planId: params.plan.planId,
            billingCycle: params.plan.billingCycle,
            renewalDate,
            refundedAmount: 0,
            refundedAmountPaise: 0
          }, { merge: false });

    return { alreadyProcessed: false, renewalDate };
  });
}

function registerSubscriptionAndAdminRoutes(
  targetApp: express.Express,
  overrides?: ServerRouteOverrides
) {
  const resolveDb = () =>
    overrides && overrides.adminDb !== undefined ? overrides.adminDb : adminDb;
  const resolveAuth = () =>
      overrides && overrides.adminAuth !== undefined ? overrides.adminAuth : adminAuth;

    registerSupportChatRoute(targetApp);

    // Create Checkout Session / Order
  targetApp.post('/api/subscription/create-checkout', async (req, res) => {
    try {
      const caller = await authenticateActiveCaller(req, res, { adminAuth: resolveAuth(), adminDb: resolveDb() });
      if (!caller) return;

      if (caller.role === 'crew' || caller.role === 'unauthorized') {
        return res.status(403).json({ error: 'Forbidden: Crew members or unauthorized roles cannot initiate subscription checkout' });
      }

      const { clientId: reqClientId, storeId, planId = 'growth', billingCycle = 'monthly' } = req.body || {};

      let targetClientId: string | undefined;
      if (caller.role === 'super_admin' || caller.role === 'ellix_admin') {
        targetClientId = reqClientId || caller.clientId;
      } else if (caller.role === 'client') {
        if (!caller.clientId) {
          return res.status(403).json({
            error: 'Forbidden: Authenticated client has no trusted tenant binding',
            code: 'MISSING_TRUSTED_TENANT_ID'
          });
        }
        if (reqClientId && reqClientId !== caller.clientId) {
          return res.status(403).json({
            error: 'Forbidden: Cross-tenant subscription checkout rejected',
            code: 'TENANT_ISOLATION_VIOLATION'
          });
        }
        targetClientId = caller.clientId;
      } else {
        return res.status(403).json({ error: 'Forbidden: Insufficient role permissions for subscription checkout' });
      }

      if (!targetClientId || !isValidSafeDocId(targetClientId)) {
              return res.status(400).json({ error: 'Missing or invalid authorized clientId for subscription checkout' });
            }

            const plan = resolvePlan(planId, billingCycle);
            if (!plan) {
              return res.status(400).json({
                error: 'Invalid planId or billingCycle',
                message: 'The selected plan or billing cycle is not available for purchase.'
              });
            }

            const keyId = process.env.RAZORPAY_KEY_ID;
            const keySecret = process.env.RAZORPAY_KEY_SECRET;
            const amountPaise = plan.amountPaise;
            const currency = 'INR';

      if (keyId && keySecret) {
        // Live Gateway Integration: Invoke Razorpay Order API
        const authHeader = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
        const orderPayload = {
          amount: amountPaise,
          currency,
          receipt: `rcpt_${targetClientId}_${Date.now()}`,
          notes: {
                      clientId: targetClientId,
                      storeId: storeId || '',
                      planId: plan.planId,
                      billingCycle: plan.billingCycle
                    }
        };

        const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Basic ${authHeader}`
          },
          body: JSON.stringify(orderPayload)
        });

        if (!rzpRes.ok) {
          const errData = await rzpRes.json().catch(() => ({}));
          return res.status(rzpRes.status).json({
            error: 'Failed to create payment order with Razorpay',
            details: errData
          });
        }

        const orderData = await rzpRes.json();
        return res.status(200).json({
          status: 'ok',
          liveGatewayActive: true,
          gateway: 'razorpay',
          keyId,
          orderId: orderData.id,
          amount: orderData.amount,
          currency: orderData.currency,
          clientId: targetClientId
        });
      } else {
        // Gateway not configured in environment
        return res.status(200).json({
          status: 'not_configured',
          liveGatewayActive: false,
          gateway: 'razorpay',
          message: 'LIVE PAYMENT GATEWAY: NOT ACTIVE — CREDENTIALS NOT CONFIGURED',
          details: 'Server environment lacks RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET. Untrusted client renewal is strictly disabled.',
          plan: {
                      id: plan.planId,
                      amount: plan.amountPaise / 100,
                      billingCycle: plan.billingCycle,
                      currency: 'INR'
                    },
          clientId: targetClientId
        });
      }
    } catch (error: any) {
      console.error('Create checkout error:', error);
      return res.status(500).json({ error: 'Internal server error while creating checkout order' });
    }
  });

  // Razorpay Webhook Endpoint with Raw-Body HMAC-SHA256 Signature Verification
  targetApp.post('/api/subscription/webhook', async (req, res) => {
    try {
      const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
      const signature = req.headers['x-razorpay-signature'] as string;

      if (!secret) {
        console.warn('Webhook received but RAZORPAY_WEBHOOK_SECRET is not configured on server.');
        return res.status(500).json({
          error: 'RAZORPAY_WEBHOOK_SECRET not configured on server',
          status: 'not_configured'
        });
      }

      if (!signature) {
        return res.status(400).json({ error: 'Missing x-razorpay-signature header' });
      }

      const rawBodyBuffer: Buffer | undefined = (req as any).rawBody;
      if (!rawBodyBuffer || !Buffer.isBuffer(rawBodyBuffer)) {
        return res.status(400).json({ error: 'Missing raw request body for cryptographic signature verification' });
      }

      const expectedSignature = crypto.createHmac('sha256', secret).update(rawBodyBuffer).digest('hex');

      const sigBuf = Buffer.from(signature, 'utf8');
      const expBuf = Buffer.from(expectedSignature, 'utf8');
      const isSignatureValid = sigBuf.length === expBuf.length && crypto.timingSafeEqual(sigBuf, expBuf);

      if (!isSignatureValid) {
        console.warn('Cryptographic webhook signature mismatch: unauthorized webhook attempt rejected.');
        return res.status(400).json({ error: 'Invalid webhook signature' });
      }

      const event = req.body?.event;
      const paymentEntity = req.body?.payload?.payment?.entity;
      const orderEntity = req.body?.payload?.order?.entity;

      if (event === 'order.paid' || event === 'payment.captured') {
              const activeDb = resolveDb();
              const clientId = paymentEntity?.notes?.clientId || orderEntity?.notes?.clientId;
              const paymentId = paymentEntity?.id || `pay_${Date.now()}`;
              const orderId = orderEntity?.id || paymentEntity?.order_id || '';
              const plan = planFromOrder(orderEntity) ||
                planFromOrder({ notes: paymentEntity?.notes, amount: paymentEntity?.amount });

              if (activeDb && isValidSafeDocId(clientId) && isValidSafeDocId(paymentId) && plan) {
                const result = await activateSubscriptionPayment({
                  db: activeDb,
                  clientId,
                  paymentId,
                  orderId,
                  plan
                });

                if (result.alreadyProcessed) {
                  console.log(`[Authoritative Payment] Duplicate webhook ignored for payment ${paymentId}`);
                } else {
                  console.log(`[Authoritative Payment] Client ${clientId} subscription renewed via Razorpay webhook`);
                }
              } else {
                console.warn('[Authoritative Payment] Webhook payment missing valid plan, amount, or tenant; ignored.', {
                  event,
                  clientId,
                  paymentId,
                  planId: plan?.planId,
                  billingCycle: plan?.billingCycle
                });
              }
            } else if (event === 'refund.created' || event === 'refund.processed') {
                          const activeDb = resolveDb();
                          const refund = req.body?.payload?.refund?.entity;
                          const paymentId = refund?.payment_id;
                          const refundId = refund?.id;
                          const refundAmount = Number(refund?.amount || 0);
                          const clientId = refund?.notes?.clientId ||
                            paymentEntity?.notes?.clientId ||
                            orderEntity?.notes?.clientId;

                          if (activeDb && isValidSafeDocId(clientId) && isValidSafeDocId(paymentId) && refundId && refundAmount > 0) {
                            const ledgerRef = activeDb
                              .collection('clients')
                              .doc(clientId)
                              .collection('subscriptionPayments')
                              .doc(paymentId);
                            const subscriptionRef = activeDb
                              .collection('clients')
                              .doc(clientId)
                              .collection('subscription')
                              .doc('current');
                            const now = new Date().toISOString();

                            const result = await activeDb.runTransaction(async (tx: any) => {
                              const ledgerSnap = await tx.get(ledgerRef);
                              if (!ledgerSnap.exists) return { exists: false };
                              const ledger = ledgerSnap.data() as any;
                                                                              const alreadyProcessed = Array.isArray(ledger.refundIds) && ledger.refundIds.includes(refundId);
                                                                                                          if (alreadyProcessed) {
                                                                                                            return { exists: true, isFullRefund: true, alreadyProcessed: true };
                                                                                                          }
                                                                                                          // Razorpay amounts are in paise. New ledgers store amountPaise /
                                                                                                          // refundedAmountPaise explicitly; older ledgers store rupees, so
                                                                                                          // convert them instead of mixing units in one comparison.
                                                                                                          const paidPaise = Number(ledger.amountPaise || (Number(ledger.amount || 0) * 100));
                                                                                                          const alreadyRefundedPaise = Number(ledger.refundedAmountPaise || (Number(ledger.refundedAmount || 0) * 100));
                                                                                                          const totalRefundedPaise = alreadyRefundedPaise + refundAmount;
                                                                                                          const isFullRefund = paidPaise > 0 && totalRefundedPaise + 1 >= paidPaise;
                                                                                                          const nextStatus = isFullRefund ? 'refunded' : 'partially_refunded';
                                                                                                          const refundedRupees = totalRefundedPaise / 100;
                                                                                                          const refundIds = Array.from(
                                                                                                            new Set([...(Array.isArray(ledger.refundIds) ? ledger.refundIds : []), refundId])
                                                                                                          );

                                                                                                          tx.set(ledgerRef, {
                                                                                                            status: nextStatus,
                                                                                                            refundedAmount: refundedRupees,
                                                                                                            refundedAmountPaise: totalRefundedPaise,
                                                                                                            refundedAt: isFullRefund ? now : ledger.refundedAt || null,
                                                                                                            lastRefundId: refundId,
                                                                                                            refundIds,
                                                                                                            updatedAt: now
                                                                                                          }, { merge: true });

                                                                                                          if (isFullRefund) {
                                                                                                            tx.set(subscriptionRef, {
                                                                                                              status: 'refunded',
                                                                                                              renewalDate: null,
                                                                                                              gracePeriodEndsAt: null,
                                                                                                              lastRefundId: refundId,
                                                                                                              refundedAmount: refundedRupees,
                                                                                                              refundedAmountPaise: totalRefundedPaise,
                                                                                                              updatedAt: now
                                                                                                            }, { merge: true });
                                                                                                          } else {
                                                                                                            tx.set(subscriptionRef, {
                                                                                                              lastRefundId: refundId,
                                                                                                              refundedAmount: refundedRupees,
                                                                                                              refundedAmountPaise: totalRefundedPaise,
                                                                                                              updatedAt: now
                                                                                                            }, { merge: true });
                                                                                                          }

                                                                                                          return { exists: true, isFullRefund };
                            });

                            if (result.exists) {
                              return res.status(200).json({
                                status: 'ok',
                                received: true,
                                refunded: result.isFullRefund,
                                partiallyRefunded: !result.isFullRefund,
                                clientId,
                                paymentId,
                                refundId
                              });
                            }
                          }
                        } else if (event === 'dispute.created' || event === 'dispute.updated' || event === 'dispute.closed') {
                          const activeDb = resolveDb();
                          const dispute = req.body?.payload?.dispute?.entity;
                          const paymentId = dispute?.payment_id;
                          const disputeId = dispute?.id;
                          const clientId = dispute?.notes?.clientId ||
                            paymentEntity?.notes?.clientId ||
                            orderEntity?.notes?.clientId;
                          const disputeStatus = dispute?.status || 'open';
                          const isClosedWon = event === 'dispute.closed' && disputeStatus === 'won';
                          const isClosedLost = event === 'dispute.closed' && disputeStatus === 'lost';

                          if (activeDb && isValidSafeDocId(clientId) && isValidSafeDocId(paymentId) && disputeId) {
                            const ledgerRef = activeDb
                              .collection('clients')
                              .doc(clientId)
                              .collection('subscriptionPayments')
                              .doc(paymentId);
                            const subscriptionRef = activeDb
                              .collection('clients')
                              .doc(clientId)
                              .collection('subscription')
                              .doc('current');
                            const now = new Date().toISOString();

                            const result = await activeDb.runTransaction(async (tx: any) => {
                              const ledgerSnap = await tx.get(ledgerRef);
                              if (!ledgerSnap.exists) return { exists: false };
                              const ledger = ledgerSnap.data() as any;
                                                const subscriptionSnap = await tx.get(subscriptionRef);
                                                const subscription = subscriptionSnap.data() || {};
                                                const nextLedgerStatus = isClosedWon
                                ? 'dispute_won'
                                : isClosedLost
                                  ? 'refund_due'
                                  : 'disputed';
                              const nextSubscriptionStatus = isClosedWon ? 'active' : isClosedLost ? 'refund_due' : 'disputed';

                              tx.set(ledgerRef, {
                                status: nextLedgerStatus,
                                disputeId,
                                disputeStatus,
                                disputedAt: ledger.disputedAt || now,
                                updatedAt: now
                              }, { merge: true });

                              tx.set(subscriptionRef, {
                                status: nextSubscriptionStatus,
                                lastDisputeId: disputeId,
                                disputeStatus,
                                // A lost dispute must not auto-renew; an open dispute also pauses renewal
                                                  // until it is resolved. A won dispute keeps the existing term
                                                  // and clears the pause.
                                                  renewalDate: subscription.renewalDate ?? null,
                                                                    gracePeriodEndsAt: subscription.gracePeriodEndsAt ?? null,
                                                  renewalPaused: !isClosedWon,
                                                  updatedAt: now
                              }, { merge: true });

                              return { exists: true };
                            });

                            if (result.exists) {
                              return res.status(200).json({
                                status: 'ok',
                                received: true,
                                disputed: !isClosedWon,
                                disputeResolved: isClosedWon || isClosedLost,
                                clientId,
                                paymentId,
                                disputeId,
                                disputeStatus
                              });
                            }
                          }
                        }

      return res.status(200).json({ status: 'ok', received: true });
    } catch (error: any) {
      console.error('Razorpay webhook error:', error);
      return res.status(500).json({ error: 'Failed to process payment webhook' });
    }
  });

  // Verify Payment after Frontend Checkout
  targetApp.post('/api/subscription/verify-payment', async (req, res) => {
    try {
      const caller = await authenticateActiveCaller(req, res, { adminAuth: resolveAuth(), adminDb: resolveDb() });
      if (!caller) return;

      if (caller.role === 'crew' || caller.role === 'unauthorized') {
        return res.status(403).json({ error: 'Forbidden: Crew members or unauthorized roles cannot verify subscription payments' });
      }

      const { razorpay_order_id, razorpay_payment_id, razorpay_signature, clientId: reqClientId } = req.body || {};

      let targetClientId: string | undefined;
      if (caller.role === 'super_admin' || caller.role === 'ellix_admin') {
        targetClientId = reqClientId || caller.clientId;
      } else if (caller.role === 'client') {
        if (!caller.clientId) {
          return res.status(403).json({
            error: 'Forbidden: Authenticated client has no trusted tenant binding',
            code: 'MISSING_TRUSTED_TENANT_ID'
          });
        }
        if (reqClientId && reqClientId !== caller.clientId) {
          return res.status(403).json({
            error: 'Forbidden: Cross-tenant payment verification rejected',
            code: 'TENANT_ISOLATION_VIOLATION'
          });
        }
        targetClientId = caller.clientId;
      } else {
        return res.status(403).json({ error: 'Forbidden: Insufficient role permissions for payment verification' });
      }

      if (!targetClientId || !isValidSafeDocId(targetClientId)) {
        return res.status(400).json({ error: 'Cannot determine authorized client for payment verification' });
      }

      const keySecret = process.env.RAZORPAY_KEY_SECRET;

      if (!keySecret) {
        return res.status(400).json({
          error: 'LIVE PAYMENT GATEWAY: NOT ACTIVE — CREDENTIALS NOT CONFIGURED',
          message: 'Cannot verify payment because RAZORPAY_KEY_SECRET is not configured on the server.'
        });
      }

      if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !isValidSafeDocId(razorpay_payment_id)) {
        return res.status(400).json({ error: 'Missing or invalid payment signature verification parameters' });
      }

      const generatedSignature = crypto.createHmac('sha256', keySecret)
              .update(`${razorpay_order_id}|${razorpay_payment_id}`)
              .digest('hex');

      const sigBuf = Buffer.from(String(razorpay_signature), 'utf8');
      const genBuf = Buffer.from(generatedSignature, 'utf8');
      const isSignatureValid = sigBuf.length === genBuf.length && crypto.timingSafeEqual(sigBuf, genBuf);

      if (!isSignatureValid) {
        return res.status(400).json({ error: 'Payment signature verification failed. Untrusted payment.' });
      }

      const activeDb = resolveDb();
            if (!activeDb) {
              return res.status(500).json({ error: 'Database service unavailable' });
            }

            const keyId = process.env.RAZORPAY_KEY_ID;
            if (!keyId) {
              return res.status(400).json({
                error: 'LIVE PAYMENT GATEWAY: NOT ACTIVE — CREDENTIALS NOT CONFIGURED',
                message: 'Cannot verify payment because RAZORPAY_KEY_ID is not configured on the server.'
              });
            }

            // Idempotency: a replay of a verified payment must not extend the term.
            const ledgerRef = activeDb
              .collection('clients')
              .doc(targetClientId)
              .collection('subscriptionPayments')
              .doc(razorpay_payment_id);
            const ledgerSnap = await ledgerRef.get();
            if (ledgerSnap.exists) {
              const existing = ledgerSnap.data() as any;
              return res.status(200).json({
                status: 'ok',
                verified: true,
                idempotent: true,
                message: 'Payment already processed. No additional term was applied.',
                renewalDate: String(existing.renewalDate || '')
              });
            }

            const order = await fetchRazorpayEntity(
              `/v1/orders/${encodeURIComponent(razorpay_order_id)}`,
              keyId,
              keySecret
            );
            const payment = await fetchRazorpayEntity(
              `/v1/payments/${encodeURIComponent(razorpay_payment_id)}`,
              keyId,
              keySecret
            );

            if (order?.id !== razorpay_order_id ||
                payment?.order_id !== razorpay_order_id ||
                payment?.status !== 'captured') {
              return res.status(400).json({ error: 'Payment or order not found or not captured by Razorpay.' });
            }

            const plan = planFromOrder(order);
            if (!plan ||
                Number(order?.amount) !== plan.amountPaise ||
                Number(payment?.amount) !== plan.amountPaise ||
                order?.notes?.clientId !== targetClientId) {
              return res.status(400).json({
                error: 'Payment amount, plan, or tenant does not match the authorized client.'
              });
            }

            const result = await activateSubscriptionPayment({
              db: activeDb,
              clientId: targetClientId,
              paymentId: razorpay_payment_id,
              orderId: razorpay_order_id,
              plan
            });

            return res.status(200).json({
              status: 'ok',
              verified: true,
              idempotent: result.alreadyProcessed,
              message: result.alreadyProcessed
                ? 'Payment already processed. No additional term was applied.'
                : 'Payment cryptographically verified. Subscription activated.',
              renewalDate: result.renewalDate,
              plan: {
                id: plan.planId,
                billingCycle: plan.billingCycle,
                amount: plan.amountPaise / 100
              }
            });
    } catch (error: any) {
      console.error('Verify payment error:', error);
      return res.status(500).json({ error: 'Internal server error while verifying payment' });
    }
  });

  // ==========================================
  // 2. SECURE CLOUD TENANT DELETION & PURGE
  // ==========================================

  async function handleTenantPurge(req: express.Request, res: express.Response) {
    try {
      const caller = await authenticateActiveCaller(req, res, { adminAuth: resolveAuth(), adminDb: resolveDb() });
      if (!caller) return;

      const { clientId: reqClientId } = req.body || {};

      let targetClientId: string | undefined;

      if (caller.role === 'super_admin' || caller.role === 'ellix_admin') {
        targetClientId = reqClientId || caller.clientId;
      } else if (caller.role === 'client') {
        // Strict Tenant Boundary Check:
        // A Client can ONLY purge their own trusted caller.clientId and can never supply another clientId!
        if (!caller.clientId) {
          return res.status(403).json({
            error: 'Forbidden: Authenticated client has no trusted tenant binding',
            code: 'MISSING_TRUSTED_TENANT_ID'
          });
        }
        if (reqClientId && caller.clientId !== reqClientId) {
          return res.status(403).json({
            error: 'Forbidden: Cross-tenant deletion attempt rejected!',
            code: 'TENANT_ISOLATION_VIOLATION'
          });
        }
        targetClientId = caller.clientId;
      } else {
        // Crew, employees, cashiers, wholesalers, or unauthorized roles cannot purge tenants
        return res.status(403).json({
          error: 'Forbidden: Insufficient role authority to purge tenant data'
        });
      }

      if (!targetClientId || !isValidSafeDocId(targetClientId)) {
        return res.status(400).json({ error: 'Missing or invalid clientId for tenant purge' });
      }

      const activeDb = resolveDb();
      if (!activeDb) {
        return res.status(500).json({ error: 'Database service is currently offline on server' });
      }

      // Helper: Recursively batch delete all documents in a subcollection
      async function deleteSubcollection(collectionRef: CollectionReference) {
        if (!activeDb) return;
        const snapshot = await collectionRef.limit(200).get();
        if (snapshot.empty) return;
        const batch = activeDb.batch();
        snapshot.docs.forEach(doc => batch.delete(doc.ref));
        await batch.commit();
        if (snapshot.size >= 200) {
          await deleteSubcollection(collectionRef);
        }
      }

      // 1. Locate all stores belonging to targetClientId. Both clientId and the
                  // legacy client_id alias are checked so a tenant cannot survive a purge
                  // just because its records use the older field name.
                  const storeSnapshots = await Promise.all([
                    activeDb.collection('stores').where('clientId', '==', targetClientId).get(),
                    activeDb.collection('stores').where('client_id', '==', targetClientId).get()
                  ]);
                  const storeDocs = new Map<string, any>();
                  for (const snapshot of storeSnapshots) {
                    for (const storeDoc of snapshot.docs) storeDocs.set(storeDoc.id, storeDoc);
                  }

                  const subcollectionsList = [
              'products',
              'invoices',
              'customers',
              'employees',
              'suppliers',
              'restock_logs',
              'restockLogs',
              'restockOrders',
              'customerOrders',
              'notifications',
              'auditLogs',
              'wholesalers',
              'counters'
            ];

            let purgedStoresCount = 0;
            let purgedUsersCount = 0;

            for (const [storeId, storeDoc] of storeDocs) {
                          for (const subcol of subcollectionsList) {
                            const subcolRef = activeDb.collection('stores').doc(storeId).collection(subcol);
                            await deleteSubcollection(subcolRef);
                          }
                          await storeDoc.ref.delete();
                          purgedStoresCount++;
                        }

                        // Remove the tenant's user records and Firebase Auth identities. Platform
                        // administrators are never deleted by a tenant purge.
                        const userSnapshots = await Promise.all([
                          activeDb.collection('users').where('clientId', '==', targetClientId).get(),
                          activeDb.collection('users').where('client_id', '==', targetClientId).get()
                        ]);
                        const userDocs = new Map<string, any>();
                        for (const snapshot of userSnapshots) {
                          for (const userDoc of snapshot.docs) userDocs.set(userDoc.id, userDoc);
                        }
                        for (const [uid, userDoc] of userDocs) {
                          const userRole = normalizeCanonicalRole(userDoc.data()?.role);
                          if (['super_admin', 'ellix_admin', 'admin', 'platform_admin'].includes(userRole)) continue;
                          await activeDb.collection('users').doc(uid).delete();
                          purgedUsersCount++;
                          const activeAuth = resolveAuth();
                          if (activeAuth && typeof (activeAuth as any).deleteUser === 'function') {
                            try {
                              await (activeAuth as any).deleteUser(uid);
                            } catch (authError: any) {
                              if (authError?.code !== 'auth/user-not-found') {
                                console.warn('Could not delete Firebase Auth user during tenant purge:', uid, authError?.message);
                              }
                            }
                          }
                        }

            // Remove the client record and its subscription/payment ledgers. The old
            // implementation marked the subscription but left the client and ledger
            // documents behind.
            await deleteSubcollection(activeDb.collection('clients').doc(targetClientId).collection('subscription'));
            await deleteSubcollection(activeDb.collection('clients').doc(targetClientId).collection('subscriptionPayments'));
            await activeDb.collection('clients').doc(targetClientId).delete();

            return res.status(200).json({
              status: 'ok',
              message: `Tenant ${targetClientId} purged: ${purgedStoresCount} stores, ${purgedUsersCount} users, client record, and subscription/payment ledgers deleted.`,
              purgedStoresCount,
              purgedUsersCount
            });
    } catch (error: any) {
      console.error('Tenant purge error:', error);
      return res.status(500).json({ error: 'Failed to securely purge tenant data', details: 'Internal server error' });
    }
  }

  targetApp.post('/api/admin/tenant/purge', handleTenantPurge);
  targetApp.post('/api/subscription/cancel-and-purge', handleTenantPurge);

  // ==========================================
  // 3. ADMIN SUBSCRIPTION STATUS OVERRIDE
  // ==========================================

  targetApp.post('/api/admin/subscription/status', async (req, res) => {
    try {
      const caller = await authenticateActiveCaller(req, res, { adminAuth: resolveAuth(), adminDb: resolveDb() });
      if (!caller) return;

      const isPlatformAdmin = caller.role === 'super_admin' || caller.role === 'ellix_admin';
      if (!isPlatformAdmin) {
        return res.status(403).json({ error: 'Forbidden: Ellic Admin or Super Admin authority required to modify client subscriptions' });
      }

      const { clientId, status, renewalDate, gracePeriodEndsAt } = req.body || {};
      if (!isValidSafeDocId(clientId) || !status) {
        return res.status(400).json({ error: 'Valid clientId and status are required' });
      }

      const validStatuses = ['active', 'trial', 'grace_period', 'expired', 'cancelled'];
      if (!validStatuses.includes(status)) {
        return res.status(400).json({ error: 'Invalid subscription status value' });
      }

      const activeDb = resolveDb();
      if (!activeDb) {
        return res.status(500).json({ error: 'Database service unavailable' });
      }

      const updatePayload: Record<string, any> = {
        status,
        updatedAt: new Date().toISOString(),
        updatedBy: caller.email || caller.uid
      };
      if (renewalDate !== undefined) updatePayload.renewalDate = renewalDate;
      if (gracePeriodEndsAt !== undefined) updatePayload.gracePeriodEndsAt = gracePeriodEndsAt;

      await activeDb.collection('clients').doc(clientId).collection('subscription').doc('current').set(updatePayload, { merge: true });
      await activeDb.collection('clients').doc(clientId).set({
        subscriptionStatus: status,
        updatedAt: new Date().toISOString()
      }, { merge: true });

      return res.status(200).json({
        status: 'ok',
        message: `Subscription status for client ${clientId} updated to ${status}`,
        clientId,
        subscriptionStatus: status
      });
    } catch (err: any) {
      console.error('Admin subscription status update error:', err);
      return res.status(500).json({ error: 'Failed to update subscription status', details: 'Internal server error' });
    }
  });

  // ==========================================
  // 4. SUPER ADMIN ELLIC ADMIN MANAGEMENT
  // ==========================================

  // List Ellic Admins (Super Admin Only)
  targetApp.get('/api/admin/team', async (req, res) => {
    try {
      const caller = await authenticateActiveCaller(req, res, { adminAuth: resolveAuth(), adminDb: resolveDb() });
      if (!caller) return;

      if (caller.role !== 'super_admin') {
        return res.status(403).json({ error: 'Forbidden: Super Admin authority required' });
      }

      const activeDb = resolveDb();
      if (!activeDb) {
        return res.status(500).json({ error: 'Database service unavailable' });
      }

      const usersSnap = await activeDb.collection('users')
        .where('role', 'in', ['ellix_admin', 'super_admin', 'admin', 'platform_admin'])
        .get();

      const team = usersSnap.docs.map(doc => {
        const data = doc.data();
        return {
          uid: doc.id,
          name: data.displayName || data.name || 'Admin Member',
          email: data.email || '',
          role: normalizeCanonicalRole(data.role) === 'super_admin' ? 'super_admin' : 'ellix_admin',
          status: data.status || 'active',
          department: data.department || 'Operations',
          createdAt: data.createdAt || new Date().toISOString()
        };
      });

      return res.status(200).json({ team });
    } catch (err: any) {
      console.error('Get admin team error:', err);
      return res.status(500).json({ error: 'Failed to retrieve admin team' });
    }
  });

  // Create/Invite Ellic Admin (Super Admin Only)
  targetApp.post('/api/admin/team/create', async (req, res) => {
    try {
      const caller = await authenticateActiveCaller(req, res, { adminAuth: resolveAuth(), adminDb: resolveDb() });
      if (!caller) return;

      if (caller.role !== 'super_admin') {
        return res.status(403).json({ error: 'Forbidden: Super Admin authority required to invite Ellic Admins' });
      }

      const { name, email, department } = req.body || {};
      if (!email || typeof email !== 'string' || !email.includes('@') || !name || typeof name !== 'string' || !name.trim()) {
        return res.status(400).json({ error: 'Valid name and email are required' });
      }

      const activeDb = resolveDb();
      if (!activeDb) {
        return res.status(500).json({ error: 'Database service unavailable' });
      }

      const activeAuth = resolveAuth();
      let uid = '';
      if (activeAuth) {
        try {
          const existingUser = await activeAuth.getUserByEmail(email.trim());
          uid = existingUser.uid;
        } catch {
          const newUser = await activeAuth.createUser({
            email: email.trim(),
            displayName: name.trim(),
            emailVerified: false
          });
          uid = newUser.uid;
        }
      } else {
        return res.status(500).json({ error: 'Authentication service unavailable' });
      }

      const existingDoc = await activeDb.collection('users').doc(uid).get();
      if (existingDoc.exists && normalizeCanonicalRole(existingDoc.data()?.role) === 'super_admin') {
        return res.status(400).json({ error: 'Cannot overwrite an existing Super Admin account via team invite' });
      }

      // Assign strictly ellix_admin role and reactivate if previously revoked
      await activeDb.collection('users').doc(uid).set({
        uid,
        displayName: name.trim(),
        name: name.trim(),
        email: email.trim(),
        role: 'ellix_admin',
        status: 'active',
        disabled: false,
        active: true,
        isActive: true,
        department: department || 'Operations',
        createdAt: existingDoc.exists ? (existingDoc.data()?.createdAt || new Date().toISOString()) : new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        invitedBy: caller.email || caller.uid
      }, { merge: true });

      return res.status(200).json({
        status: 'ok',
        message: `Ellic Admin ${name.trim()} (${email.trim()}) provisioned successfully`,
        admin: { uid, name: name.trim(), email: email.trim(), role: 'ellix_admin', status: 'active', department: department || 'Operations' }
      });
    } catch (err: any) {
      console.error('Create admin error:', err);
      return res.status(500).json({ error: 'Failed to create Ellic Admin', details: 'Internal server error' });
    }
  });

  // Revoke Ellic Admin Access (Super Admin Only)
  targetApp.post('/api/admin/team/revoke', async (req, res) => {
    try {
      const caller = await authenticateActiveCaller(req, res, { adminAuth: resolveAuth(), adminDb: resolveDb() });
      if (!caller) return;

      if (caller.role !== 'super_admin') {
        return res.status(403).json({ error: 'Forbidden: Super Admin authority required to revoke admins' });
      }

      const { uid } = req.body || {};
      if (!isValidSafeDocId(uid)) {
        return res.status(400).json({ error: 'Valid User UID is required to revoke admin' });
      }

      if (uid === caller.uid) {
        return res.status(400).json({ error: 'Cannot revoke your own active Super Admin account!' });
      }

      const activeDb = resolveDb();
      if (!activeDb) {
        return res.status(500).json({ error: 'Database service unavailable' });
      }

      const userDoc = await activeDb.collection('users').doc(uid).get();
      if (userDoc.exists) {
        const data = userDoc.data() || {};
        if (normalizeCanonicalRole(data.role) === 'super_admin') {
          return res.status(400).json({ error: 'Cannot revoke Super Admin root account!' });
        }
      }

      await activeDb.collection('users').doc(uid).set({
        role: 'customer',
        status: 'revoked',
        active: false,
        isActive: false,
        disabled: true,
        revokedAt: new Date().toISOString(),
        revokedBy: caller.email || caller.uid
      }, { merge: true });

      return res.status(200).json({
        status: 'ok',
        message: `Admin access revoked for user ${uid}`
      });
    } catch (err: any) {
      console.error('Revoke admin error:', err);
      return res.status(500).json({ error: 'Failed to revoke admin access', details: 'Internal server error' });
    }
  });
}

registerSubscriptionAndAdminRoutes(app);

// ==========================================
// TELEMETRY & VISITOR ANALYTICS
// ==========================================
let totalPlatformVisits = 0;
const sessionMap = new Map<string, number>();
const dailyVisitCounts = new Map<string, number>();

function getLocalDayKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getCleanActiveSessions(): number {
  const now = Date.now();
  for (const [id, lastSeen] of sessionMap.entries()) {
    if (now - lastSeen > 5 * 60 * 1000) {
      sessionMap.delete(id);
    }
  }
  return sessionMap.size;
}

app.post('/api/telemetry/visit', rateLimit(120, 60_000), (req, res) => {
  const sessionId = String(req.body?.sessionId || req.headers['x-forwarded-for'] || `anon-${Math.random()}`);
  getCleanActiveSessions();
  if (sessionMap.size >= 10000) {
    return res.status(429).json({ error: 'Telemetry session capacity reached. Try again later.' });
  }
  sessionMap.set(sessionId, Date.now());
  totalPlatformVisits += 1;
  const dayKey = getLocalDayKey(new Date());
  dailyVisitCounts.set(dayKey, (dailyVisitCounts.get(dayKey) || 0) + 1);
  const activeNow = getCleanActiveSessions();
  return res.status(200).json({ status: 'ok', activeNow, totalVisits: totalPlatformVisits });
});

export async function getTelemetryStats(db: Firestore | null) {
  let dbStats = {
    clientCount: 0,
    customerCount: 0,
    onlineStores: 0,
    pausedStores: 0,
    totalReviews: 0,
    averageRating: 0
  };

  if (db) {
    try {
      // Server-side aggregates only: no document downloads and no per-tenant reads.
      const usersCol = db.collection('users');
      const storesCol = db.collection('stores');
      const [clientsAgg, customersAgg, onlineAgg, pausedAgg, reviewsAgg, ratingAgg] = await Promise.all([
        usersCol.where('role', 'in', ['client', 'retailer', 'owner']).aggregate({
          clientCount: AggregateField.count()
        }).get(),
        usersCol.where('role', '==', 'customer').aggregate({
          customerCount: AggregateField.count()
        }).get(),
        storesCol.where('status', '!=', 'paused').aggregate({
          onlineStores: AggregateField.count()
        }).get(),
        storesCol.where('status', '==', 'paused').aggregate({
          pausedStores: AggregateField.count()
        }).get(),
        storesCol.aggregate({
          totalReviews: AggregateField.sum('reviewCount')
        }).get(),
        storesCol.where('rating', '>', 0).aggregate({
          averageRating: AggregateField.average('rating')
        }).get()
      ]);

      dbStats = {
        clientCount: clientsAgg.data().clientCount || 0,
        customerCount: customersAgg.data().customerCount || 0,
        onlineStores: onlineAgg.data().onlineStores || 0,
        pausedStores: pausedAgg.data().pausedStores || 0,
        totalReviews: reviewsAgg.data().totalReviews || 0,
        averageRating: ratingAgg.data().averageRating || 0
      };
    } catch (dbError: any) {
      console.warn('Telemetry aggregate lookup failed; returning visitor-only stats:', dbError?.message);
    }
  }

  return dbStats;
}

app.get('/api/telemetry/stats', rateLimit(120, 60_000), async (_req, res) => {
  const activeNow = getCleanActiveSessions();
  const today = new Date();
  const todayKey = getLocalDayKey(today);
  const todayVisitors = dailyVisitCounts.get(todayKey) || 0;

    // 14-day trailing real visitor trends
    const dailyTrends = [];
    for (let i = 13; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const key = getLocalDayKey(d);
      const dateStr = i === 0 ? 'Today' : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      const visitors = dailyVisitCounts.get(key) || 0;
      dailyTrends.push({
        date: dateStr,
        visitors,
        pageViews: visitors,
        conversions: 0
      });
    }

    const conversionRate = 0;

    // On Starter Tier projects adminDb is null, so only in-memory visitor telemetry is returned here.
    // Authenticated platform admins fetch real Firestore aggregate counts via the Firebase Client SDK.
    const dbStats = adminDb
      ? await getTelemetryStats(adminDb)
      : {
          clientCount: 0,
          customerCount: 0,
          onlineStores: 0,
          pausedStores: 0,
          totalReviews: 0,
          averageRating: 0
        };

    return res.status(200).json({
      activeVisitors: activeNow,
      totalVisitors: totalPlatformVisits,
      todayVisitors,
      dailyTrends,
      conversionRate,
      lastUpdated: new Date().toISOString(),
      ...dbStats
    });
});

function registerRoleAndStoreStatusRoutes(
  targetApp: express.Express,
  overrides?: ServerRouteOverrides
) {
  const resolveDb = () =>
    overrides && overrides.adminDb !== undefined ? overrides.adminDb : adminDb;
  const resolveAuth = () =>
    overrides && overrides.adminAuth !== undefined ? overrides.adminAuth : adminAuth;

  // Update User Role (Admin and Super Admin authority)
  targetApp.post('/api/admin/users/role', async (req, res) => {
    try {
      const caller = await authenticateActiveCaller(req, res, { adminAuth: resolveAuth(), adminDb: resolveDb() });
      if (!caller) return;

      const isSuper = caller.role === 'super_admin';
      const isEllixAdmin = caller.role === 'ellix_admin';
      if (!isSuper && !isEllixAdmin) {
        return res.status(403).json({ error: 'Forbidden: Admin authority required' });
      }

      const { uid, newRole } = req.body || {};
      if (!isValidSafeDocId(uid) || !newRole) {
        return res.status(400).json({ error: 'Missing or invalid uid or newRole' });
      }

      const targetRole = normalizeCanonicalRole(newRole);
      if (targetRole === 'unauthorized') {
        return res.status(400).json({ error: 'Invalid target role specified' });
      }

      if (!isSuper && (targetRole === 'super_admin' || targetRole === 'ellix_admin')) {
        return res.status(403).json({ error: 'Forbidden: Only Super Admin can assign Super Admin or Ellic Admin roles' });
      }

      const activeDb = resolveDb();
      if (!activeDb) {
        return res.status(500).json({ error: 'Database service unavailable' });
      }

      const existingDoc = await activeDb.collection('users').doc(uid).get();
      if (existingDoc.exists) {
        const existingRole = normalizeCanonicalRole(existingDoc.data()?.role);
        if (!isSuper && (existingRole === 'super_admin' || existingRole === 'ellix_admin')) {
          return res.status(403).json({ error: 'Forbidden: Only Super Admin can modify existing platform admin accounts' });
        }
      }

      if (isSuper && uid === caller.uid && targetRole !== 'super_admin') {
        return res.status(400).json({ error: 'Cannot self-demote active Super Admin account' });
      }

      await activeDb.collection('users').doc(uid).set({
        role: targetRole,
        updatedAt: new Date().toISOString(),
        updatedBy: caller.email || caller.uid
      }, { merge: true });

      return res.status(200).json({ status: 'ok', uid, role: targetRole });
    } catch (err: any) {
      return res.status(500).json({ error: 'Failed to update user role', details: 'Internal server error' });
    }
  });

  // Update Store Pause / Subscription Status (Admin and Super Admin)
  targetApp.post('/api/admin/stores/status', async (req, res) => {
    try {
      const caller = await authenticateActiveCaller(req, res, { adminAuth: resolveAuth(), adminDb: resolveDb() });
      if (!caller) return;

      const isSuper = caller.role === 'super_admin';
      const isEllixAdmin = caller.role === 'ellix_admin';
      if (!isSuper && !isEllixAdmin) {
        return res.status(403).json({ error: 'Forbidden: Admin authority required' });
      }

      const { storeId, isPaused, reason } = req.body || {};
      if (!isValidSafeDocId(storeId) || typeof isPaused !== 'boolean') {
        return res.status(400).json({ error: 'Valid storeId and boolean isPaused are required' });
      }

      const activeDb = resolveDb();
      if (!activeDb) {
        return res.status(500).json({ error: 'Database service unavailable' });
      }

      await activeDb.collection('stores').doc(storeId).set({
        status: isPaused ? 'paused' : 'active',
        subscriptionStatus: isPaused ? 'unpaid' : 'paid',
        pausedReason: isPaused ? (reason || 'Subscription payment required') : null,
        pausedAt: isPaused ? new Date().toISOString() : null,
        pausedBy: isPaused ? (caller.email || caller.uid) : null
      }, { merge: true });

      return res.status(200).json({
        status: 'ok',
        storeId,
        isPaused
      });
    } catch (err: any) {
      return res.status(500).json({ error: 'Failed to update store status', details: 'Internal server error' });
    }
  });
}

registerRoleAndStoreStatusRoutes(app);

// Serve static brand & machine-discovery assets from public directory explicitly
app.use(express.static(path.resolve(process.cwd(), 'public'), {
  maxAge: '1h',
  setHeaders: (res, filePath) => {
    if (filePath.endsWith('.svg')) {
      res.setHeader('Content-Type', 'image/svg+xml');
    } else if (filePath.endsWith('.png')) {
      res.setHeader('Content-Type', 'image/png');
    } else if (filePath.endsWith('sitemap.xml')) {
      res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    } else if (filePath.endsWith('llms.txt') || filePath.endsWith('llms-full.txt')) {
      res.setHeader('Content-Type', 'text/markdown; charset=utf-8');
    } else if (filePath.endsWith('robots.txt')) {
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    }
  }
}));

// ==========================================
// STATIC ASSETS OR VITE DEV MIDDLEWARE + SSR PRERENDERING
// ==========================================

function getRequestPathname(req: express.Request): string {
  const raw = req.originalUrl || req.baseUrl || req.path || '/';
  return raw.split('?')[0] || '/';
}

function isHtmlPageRequest(req: express.Request): boolean {
  if (req.method !== 'GET') return false;
  const reqPath = getRequestPathname(req);
  if (
    reqPath.startsWith('/api') ||
    reqPath.startsWith('/ws') ||
    reqPath.startsWith('/assets') ||
    reqPath.startsWith('/@') ||
    reqPath.startsWith('/src/') ||
    reqPath.startsWith('/node_modules/')
  ) {
    return false;
  }
  const lastSegment = reqPath.split('/').pop() || '';
  if (lastSegment.includes('.')) return false;
  const accept = String(req.headers.accept || '*/*');
  return accept.includes('text/html') || accept.includes('*/*');
}

const apiNotFoundHandler = (req: express.Request, res: express.Response) => {
  res.status(404).json({ error: 'API endpoint not found', path: req.originalUrl });
};

const errorHandler = (
  err: any,
  _req: express.Request,
  res: express.Response,
  next: express.NextFunction
) => {
  console.error('Unhandled server error:', err);
  if (res.headersSent) return next(err);
  res.status(500).json({ error: 'Internal Server Error' });
};

async function startServer() {
  const __filename = fileURLToPath(import.meta.url);
  const __dirname = path.dirname(__filename);

  const candidateDirs = [
    path.resolve(process.cwd(), 'dist'),
    path.resolve(process.cwd(), 'build'),
    path.resolve(__dirname, 'dist'),
    path.resolve(__dirname, 'build'),
  ];
  const distPath = candidateDirs.find((dir) => fs.existsSync(path.join(dir, 'index.html'))) || path.resolve(process.cwd(), 'dist');
  const indexPath = path.join(distPath, 'index.html');
  const rootIndexPath = path.resolve(process.cwd(), 'index.html');
  const hasDist = fs.existsSync(indexPath);
  const lifecycle = process.env.npm_lifecycle_event;
  const isExplicitDev = process.env.NODE_ENV === 'development' || lifecycle === 'dev';
  const isProduction =
    !isExplicitDev &&
    (process.env.NODE_ENV === 'production' ||
      Boolean(process.env.K_SERVICE) ||
      lifecycle === 'start');

  // Fallback 404 handler for unmatched API routes (must be mounted before SPA catch-all)
  app.use('/api', (req, res) => {
    res.status(404).json({ error: 'API endpoint not found', path: req.originalUrl });
  });

  if (isExplicitDev) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'custom'
    });
    app.use(vite.middlewares);

    app.use('*', async (req, res, next) => {
      if (!isHtmlPageRequest(req)) return next();
      try {
        const requestPathname = getRequestPathname(req);
        const rawTemplate = fs.readFileSync(rootIndexPath, 'utf-8');
        const transformed = await vite.transformIndexHtml(req.originalUrl, rawTemplate);
        const finalHtml = injectSeoIntoHtml(transformed, requestPathname, CANONICAL_ORIGIN);
        if (isPrivateNoindexPathname(requestPathname)) {
          res.setHeader('X-Robots-Tag', 'noindex, nofollow');
        }
        res.status(200).setHeader('Content-Type', 'text/html; charset=utf-8').send(finalHtml);
      } catch (err) {
        vite.ssrFixStacktrace(err as Error);
        next(err);
      }
    });
  } else {
    if (hasDist) {
      const distTemplateHtml = fs.readFileSync(indexPath, 'utf-8');

      // Serve immutable content-hashed Vite bundles with long-term caching for fast loads
      app.use(
        '/assets',
        express.static(path.join(distPath, 'assets'), {
          immutable: true,
          maxAge: '1y',
          setHeaders: (res) => {
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
          }
        })
      );

      // Serve other pre-compiled static files with balanced caching, keeping index.html uncached
      app.use(
        express.static(distPath, {
          index: false,
          maxAge: '1h',
          setHeaders: (res, filePath) => {
            if (filePath.endsWith('index.html')) {
              res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
            } else {
              res.setHeader('Cache-Control', 'public, max-age=3600');
            }
          }
        })
      );

      // SSR-prerendered SPA fallback for all public & private HTML page requests
      app.get('*', (req, res) => {
        res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        if (isPrivateNoindexPathname(req.path)) {
          res.setHeader('X-Robots-Tag', 'noindex, nofollow');
        }
        const finalHtml = injectSeoIntoHtml(distTemplateHtml, req.path, CANONICAL_ORIGIN);
        res.status(200).send(finalHtml);
      });
    } else {
      console.warn('Production mode active but dist/index.html not found. Serving fallback shell.');
      app.get('*', (req, res) => {
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        if (isPrivateNoindexPathname(req.path)) {
          res.setHeader('X-Robots-Tag', 'noindex, nofollow');
        }
        const shellTemplate =
          '<!DOCTYPE html><html lang="en" class="dark"><head><meta charset="UTF-8"><title>Ellic</title><meta name="description" content="" /><meta name="robots" content="index, follow" /><meta name="googlebot" content="index, follow" /><link rel="canonical" href="https://ellico.ai.studio/" /><script type="application/ld+json">{}</script><script>(function(){try{var l=localStorage.getItem("ellix_theme")==="light",r=document.documentElement;r.classList.toggle("dark",!l);r.classList.toggle("light",l);r.classList.toggle("theme-light",l);r.style.backgroundColor=l?"#F1F5F9":"#070B14";r.style.color=l?"#0F172A":"#F8FAFC";}catch(e){}})();</script><style>html,body,#root{margin:0;min-height:100vh;font-family:"Plus Jakarta Sans",-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;background-color:#070B14;color:#F8FAFC;}html.light,html.light body{background-color:#F1F5F9;color:#0F172A;}</style></head><body><div id="root"></div></body></html>';
        res.status(200).send(injectSeoIntoHtml(shellTemplate, req.path, CANONICAL_ORIGIN));
      });
    }
  }

  // Global Express Error Handler
    app.use(errorHandler);

  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`Ellic Enterprise Server running on http://0.0.0.0:${PORT} [mode: ${isProduction ? 'production' : 'development'}]`);
  });

  const inventoryWsManager = createInventoryWebSocketManager({
    server,
    adminDb,
    adminAuth,
    path: '/ws/inventory'
  });

  server.on('error', (err: any) => {
    console.error('Server listen error:', err);
    process.exit(1);
  });

  const handleShutdown = async (signal: string) => {
    console.log(`Received ${signal}, gracefully shutting down HTTP & WebSocket servers...`);
    await inventoryWsManager.close().catch(() => {});
    server.close(() => {
      console.log('HTTP server closed cleanly.');
      process.exit(0);
    });
  };

  process.on('SIGTERM', () => { void handleShutdown('SIGTERM'); });
  process.on('SIGINT', () => { void handleShutdown('SIGINT'); });
}

export function createApp(overrides?: ServerRouteOverrides): express.Express {
  const instance = express();
  instance.use(express.json({
    verify: (req: any, _res, buf) => {
      req.rawBody = buf;
    }
  }));
  instance.get(['/api/health', '/healthz', '/health'], (_req, res) => {
    res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
  });
  registerSubscriptionAndAdminRoutes(instance, overrides);
  registerRoleAndStoreStatusRoutes(instance, overrides);
  instance.use('/api', (req, res) => {
    res.status(404).json({ error: 'API endpoint not found', path: req.originalUrl });
  });
  return instance;
}

export { app };

function isRunningAsEntrypoint(): boolean {
  if (!process.argv[1]) return false;
  const currentFile = fileURLToPath(import.meta.url);
  const entryFile = path.resolve(process.argv[1]);
  if (entryFile === currentFile) return true;
  try {
    return fs.realpathSync(entryFile) === fs.realpathSync(currentFile);
  } catch {
    return false;
  }
}

const isCloudFunctionsRuntime = Boolean(
  process.env.FUNCTIONS_EMULATOR ||
    process.env.FUNCTION_TARGET ||
    process.env.FUNCTION_NAME ||
    process.env.FUNCTION_SIGNATURE_TYPE
);
const isDirectServerEntry = isRunningAsEntrypoint();

if (isCloudFunctionsRuntime || (!isDirectServerEntry && process.env.VITEST !== 'true')) {
  app.use('/api', apiNotFoundHandler);
  app.use(errorHandler);
} else if (process.env.VITEST !== 'true') {
  startServer().catch((err) => {
    console.error('Fatal server initialization error:', err);
    process.exit(1);
  });
}
