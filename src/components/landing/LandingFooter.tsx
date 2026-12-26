import React from 'react';
import {
  ArrowUp,
  ArrowUpRight,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import { EllixConnectLogo } from '../branding/EllixConnectLogo';
import {
  LEGAL_CONFIG,
  LEGAL_PAGE_ROUTES,
  LegalPageSlug,
  isConfiguredLegalValue,
} from '../../config/legal.config';
import type { KnowledgeSlug } from '../../config/seoContent';

interface LandingFooterProps {
  onOpenSignIn?: () => void;
  onOpenContact?: () => void;
  onOpenPrivacy?: () => void;
  onOpenTerms?: () => void;
  onOpenLegalPage?: (slug: LegalPageSlug) => void;
  onOpenKnowledgePage?: (slug: KnowledgeSlug) => void;
  onOpenAiMetadata?: () => void;
  onOpenGuide?: () => void;
}

const linkClass =
  'text-muted-foreground hover:text-foreground transition-colors inline-flex items-center gap-1 py-0.5 rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-ring';

export const LandingFooter: React.FC<LandingFooterProps> = ({
  onOpenSignIn,
  onOpenContact,
  onOpenPrivacy,
  onOpenTerms,
  onOpenLegalPage,
  onOpenKnowledgePage,
  onOpenAiMetadata,
  onOpenGuide,
}) => {
  const handleLegalClick = (e: React.MouseEvent, slug: LegalPageSlug) => {
    e.preventDefault();
    if (onOpenLegalPage) {
      onOpenLegalPage(slug);
      return;
    }
    if (slug === 'privacy-policy' && onOpenPrivacy) {
      onOpenPrivacy();
      return;
    }
    if (slug === 'terms-of-service' && onOpenTerms) {
      onOpenTerms();
    }
  };

  const handleKnowledgeClick = (e: React.MouseEvent, slug: KnowledgeSlug) => {
    if (onOpenKnowledgePage) {
      e.preventDefault();
      onOpenKnowledgePage(slug);
    }
  };

  const handleBackToTop = () => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const hasBusinessName = isConfiguredLegalValue(LEGAL_CONFIG.legalBusinessName);
  const hasBusinessAddress = isConfiguredLegalValue(LEGAL_CONFIG.businessAddress);
  const hasSupportEmail = isConfiguredLegalValue(LEGAL_CONFIG.supportEmail);
  const hasSupportPhone = isConfiguredLegalValue(LEGAL_CONFIG.supportPhone);
  const hasGstin = isConfiguredLegalValue(LEGAL_CONFIG.gstin);

  const displayEmail = hasSupportEmail ? LEGAL_CONFIG.supportEmail : 'support@ellic.com';

  return (
    <footer
      aria-label="Site Footer"
      className="bg-background border-t border-border text-muted-foreground text-xs"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-8 sm:pt-16 sm:pb-10 space-y-12">
        {/* Top Action Strip */}
        <div className="p-5 sm:p-6 rounded-xl bg-card border border-border flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1 min-w-0">
            <h2 className="text-sm sm:text-base font-bold text-foreground tracking-tight">
              Simple billing, stock control, and wholesale sync in one place.
            </h2>
            <p className="text-xs text-muted-foreground max-w-2xl leading-relaxed">
              Built for retail stores, supermarkets, and wholesalers in India (excluding restaurants).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {onOpenGuide && (
              <button
                type="button"
                onClick={onOpenGuide}
                className="min-h-[38px] px-3.5 py-2 rounded-lg bg-secondary hover:bg-accent text-foreground border border-border text-xs font-semibold transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Interactive Tour
              </button>
            )}
            <button
              type="button"
              onClick={onOpenContact}
              className="min-h-[38px] px-3.5 py-2 rounded-lg bg-secondary hover:bg-accent text-foreground border border-border text-xs font-semibold transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Contact Support
            </button>
            {onOpenSignIn && (
              <button
                type="button"
                onClick={onOpenSignIn}
                className="min-h-[38px] px-4 py-2 rounded-lg bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span>Sign In</span>
                <ArrowUpRight aria-hidden="true" className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Main 12-Column Directory */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10">
          {/* Brand Summary (4 cols) */}
          <div className="sm:col-span-2 lg:col-span-4 space-y-4">
            <div className="flex items-center gap-3">
              <EllixConnectLogo size="sm" alt="elic Official Logo" />
            </div>

            <div className="space-y-1.5">
              <div className="font-bold text-foreground text-sm tracking-tight">elic</div>
              <p className="text-muted-foreground max-w-xs leading-relaxed text-xs sm:text-sm">
                Business management, without the complexity.
              </p>
            </div>

            <div className="inline-flex items-start gap-2.5 p-3 rounded-lg bg-card border border-border max-w-sm">
              <ShieldCheck
                aria-hidden="true"
                strokeWidth={1.75}
                className="w-4 h-4 text-foreground shrink-0 mt-0.5"
              />
              <span className="text-[11px] leading-relaxed text-muted-foreground">
                Role-based access controls, GST billing workflows, and store-isolated data handling across web and mobile.
              </span>
            </div>
          </div>

          {/* Product (2 cols) */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-[11px] font-semibold uppercase tracking-wider text-foreground">
              Product
            </h3>
            <ul className="space-y-2">
              <li>
                <a
                  href="/features/billing-pos"
                  onClick={(e) => handleKnowledgeClick(e, 'features/billing-pos')}
                  className={linkClass}
                >
                  Billing &amp; GST POS
                </a>
              </li>
              <li>
                <a
                  href="/features/inventory-management"
                  onClick={(e) => handleKnowledgeClick(e, 'features/inventory-management')}
                  className={linkClass}
                >
                  Inventory &amp; Stock
                </a>
              </li>
              <li>
                <a
                  href="/features/customer-khata"
                  onClick={(e) => handleKnowledgeClick(e, 'features/customer-khata')}
                  className={linkClass}
                >
                  Customer Khata CRM
                </a>
              </li>
              <li>
                <a
                  href="/features/payments-reports"
                  onClick={(e) => handleKnowledgeClick(e, 'features/payments-reports')}
                  className={linkClass}
                >
                  Payments &amp; Reports
                </a>
              </li>
              <li>
                <a href="/#pricing" className={linkClass}>
                  Pricing Plans
                </a>
              </li>
            </ul>
          </div>

          {/* Resources & Support (2 cols) */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-[11px] font-semibold uppercase tracking-wider text-foreground">
              Resources
            </h3>
            <ul className="space-y-2">
              <li>
                <a
                  href="/guides/store-management"
                  onClick={(e) => handleKnowledgeClick(e, 'guides/store-management')}
                  className={linkClass}
                >
                  Store Management Guide
                </a>
              </li>
              <li>
                <a
                  href="/faq"
                  onClick={(e) => handleKnowledgeClick(e, 'faq')}
                  className={linkClass}
                >
                  Frequently Asked Questions
                </a>
              </li>
              <li>
                <a
                  href={LEGAL_PAGE_ROUTES['support'].path}
                  onClick={(e) => handleLegalClick(e, 'support')}
                  className={linkClass}
                >
                  Help &amp; Support
                </a>
              </li>
              <li>
                <a
                  href={LEGAL_PAGE_ROUTES['grievance-redressal'].path}
                  onClick={(e) => handleLegalClick(e, 'grievance-redressal')}
                  className={linkClass}
                >
                  Grievance Redressal
                </a>
              </li>
              {onOpenAiMetadata && (
                <li>
                  <button
                    type="button"
                    onClick={onOpenAiMetadata}
                    className={`${linkClass} text-left cursor-pointer text-foreground font-medium`}
                  >
                    <span>AI &amp; Crawler Spec</span>
                    <ArrowUpRight aria-hidden="true" className="w-3 h-3" />
                  </button>
                </li>
              )}
            </ul>
          </div>

          {/* Legal (2 cols) */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-[11px] font-semibold uppercase tracking-wider text-foreground">
              Legal
            </h3>
            <ul className="space-y-2">
              <li>
                <a
                  href={LEGAL_PAGE_ROUTES['privacy-policy'].path}
                  onClick={(e) => handleLegalClick(e, 'privacy-policy')}
                  className={linkClass}
                >
                  Privacy Policy
                </a>
              </li>
              <li>
                <a
                  href={LEGAL_PAGE_ROUTES['terms-of-service'].path}
                  onClick={(e) => handleLegalClick(e, 'terms-of-service')}
                  className={linkClass}
                >
                  Terms of Service
                </a>
              </li>
              <li>
                <a
                  href={LEGAL_PAGE_ROUTES['cancellation-refund-policy'].path}
                  onClick={(e) => handleLegalClick(e, 'cancellation-refund-policy')}
                  className={linkClass}
                >
                  Cancellation &amp; Refund
                </a>
              </li>
              <li>
                <a
                  href={LEGAL_PAGE_ROUTES['cookie-policy'].path}
                  onClick={(e) => handleLegalClick(e, 'cookie-policy')}
                  className={linkClass}
                >
                  Cookie Policy
                </a>
              </li>
              <li>
                <a
                  href={LEGAL_PAGE_ROUTES['data-privacy-rights'].path}
                  onClick={(e) => handleLegalClick(e, 'data-privacy-rights')}
                  className={linkClass}
                >
                  Data &amp; Privacy Rights
                </a>
              </li>
              <li>
                <a
                  href={LEGAL_PAGE_ROUTES['security'].path}
                  onClick={(e) => handleLegalClick(e, 'security')}
                  className={linkClass}
                >
                  Security
                </a>
              </li>
            </ul>
          </div>

          {/* Business Details (2 cols) */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-[11px] font-semibold uppercase tracking-wider text-foreground">
              Business
            </h3>
            <ul className="space-y-2.5">
              <li className="font-semibold text-foreground">
                {hasBusinessName
                  ? LEGAL_CONFIG.legalBusinessName
                  : `${LEGAL_CONFIG.brandName} Technologies`}
              </li>
              <li className="flex items-start gap-2 leading-relaxed">
                <MapPin aria-hidden="true" className="w-3.5 h-3.5 text-muted-foreground shrink-0 mt-0.5" />
                <span>
                  {hasBusinessAddress
                    ? LEGAL_CONFIG.businessAddress
                    : 'Cloud & Retail OS, India Operations'}
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Mail aria-hidden="true" className="w-3.5 h-3.5 text-muted-foreground shrink-0 mt-0.5" />
                <a
                  href={`mailto:${displayEmail}`}
                  className="hover:text-foreground transition-colors break-all"
                >
                  {displayEmail}
                </a>
              </li>
              <li className="flex items-start gap-2">
                <Phone aria-hidden="true" className="w-3.5 h-3.5 text-muted-foreground shrink-0 mt-0.5" />
                {hasSupportPhone ? (
                  <a
                    href={`tel:${LEGAL_CONFIG.supportPhone}`}
                    className="hover:text-foreground transition-colors"
                  >
                    {LEGAL_CONFIG.supportPhone}
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={onOpenContact}
                    className="hover:text-foreground transition-colors text-left cursor-pointer"
                  >
                    Contact Onboarding Desk
                  </button>
                )}
              </li>
              {hasGstin && (
                <li className="text-[11px] font-mono text-muted-foreground pt-0.5">
                  GSTIN: {LEGAL_CONFIG.gstin}
                </li>
              )}
            </ul>
          </div>
        </div>

        {/* Bottom Copyright & Utility Bar */}
        <div className="pt-6 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-muted-foreground">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-4 gap-y-1.5">
            <span>© 2026 elic. All rights reserved.</span>
            <span className="hidden sm:inline text-border" aria-hidden="true">
              |
            </span>
            <a
              href="/llms.txt"
              data-cursor="hover"
              className="hover:text-foreground transition-colors rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              llms.txt
            </a>
            <button
              type="button"
              data-cursor="hover"
              onClick={onOpenContact}
              className="hover:text-foreground transition-colors cursor-pointer rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Contact
            </button>
          </div>

          <button
            type="button"
            onClick={handleBackToTop}
            aria-label="Back to top"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-card hover:bg-accent border border-border text-foreground text-[11px] font-semibold transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span>Back to top</span>
            <ArrowUp aria-hidden="true" className="w-3 h-3" />
          </button>
        </div>
      </div>
    </footer>
  );
};
