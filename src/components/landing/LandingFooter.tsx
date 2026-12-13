import React from 'react';
import { ShieldCheck } from 'lucide-react';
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

  const hasBusinessName = isConfiguredLegalValue(LEGAL_CONFIG.legalBusinessName);
  const hasBusinessAddress = isConfiguredLegalValue(LEGAL_CONFIG.businessAddress);
  const hasSupportEmail = isConfiguredLegalValue(LEGAL_CONFIG.supportEmail);
  const hasSupportPhone = isConfiguredLegalValue(LEGAL_CONFIG.supportPhone);
  const hasGstin = isConfiguredLegalValue(LEGAL_CONFIG.gstin);

  return (
    <footer className="bg-slate-100/90 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 text-xs transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 md:py-16">
        
        {/* Main Footer Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-8 sm:gap-6 lg:gap-8 xl:gap-10">
          
          {/* Col 1 & 2: Brand & Tagline */}
          <div className="sm:col-span-2 space-y-3 sm:space-y-4">
            <div className="flex items-center gap-3">
              <EllixConnectLogo size="sm" alt="Ellic Official Logo" />
            </div>

            <div className="space-y-1 sm:space-y-1.5">
              <div className="font-bold text-slate-950 dark:text-white text-sm">
                {LEGAL_CONFIG.brandName}
              </div>
              <p className="text-slate-600 dark:text-slate-400 max-w-sm leading-relaxed text-xs sm:text-sm">
                Business management, without the complexity.
              </p>
            </div>

            <div className="flex items-start sm:items-center gap-2 text-slate-500 dark:text-slate-400 text-[11px] sm:text-xs pt-1">
              <ShieldCheck className="w-4 h-4 text-blue-600 dark:text-sky-400 shrink-0 mt-0.5 sm:mt-0" />
              <span>Designed for retail stores, supermarkets &amp; wholesalers in India (excluding restaurants).</span>
            </div>
          </div>

          {/* Col 3: Product */}
          <div className="space-y-3">
            <div className="font-bold text-slate-950 dark:text-white uppercase tracking-wider text-[11px]">
              Product
            </div>
            <ul className="space-y-2 text-slate-600 dark:text-slate-400">
              <li>
                <a
                  href="/features/billing-pos"
                  onClick={(e) => handleKnowledgeClick(e, 'features/billing-pos')}
                  className="hover:text-slate-950 dark:hover:text-white transition-colors"
                >
                  Billing &amp; GST POS
                </a>
              </li>
              <li>
                <a
                  href="/features/inventory-management"
                  onClick={(e) => handleKnowledgeClick(e, 'features/inventory-management')}
                  className="hover:text-slate-950 dark:hover:text-white transition-colors"
                >
                  Inventory &amp; Stock
                </a>
              </li>
              <li>
                <a
                  href="/features/customer-khata"
                  onClick={(e) => handleKnowledgeClick(e, 'features/customer-khata')}
                  className="hover:text-slate-950 dark:hover:text-white transition-colors"
                >
                  Customer Khata CRM
                </a>
              </li>
              <li>
                <a
                  href="/features/payments-reports"
                  onClick={(e) => handleKnowledgeClick(e, 'features/payments-reports')}
                  className="hover:text-slate-950 dark:hover:text-white transition-colors"
                >
                  Payments &amp; Reports
                </a>
              </li>
              <li>
                <a
                  href="/guides/store-management"
                  onClick={(e) => handleKnowledgeClick(e, 'guides/store-management')}
                  className="hover:text-slate-950 dark:hover:text-white transition-colors"
                >
                  Store Management Guide
                </a>
              </li>
              <li>
                <a
                  href="/faq"
                  onClick={(e) => handleKnowledgeClick(e, 'faq')}
                  className="hover:text-slate-950 dark:hover:text-white transition-colors"
                >
                  Frequently Asked Questions
                </a>
              </li>
              <li>
                <a href="/#pricing" className="hover:text-slate-950 dark:hover:text-white transition-colors">
                  Pricing Plans
                </a>
              </li>
              <li>
                <a
                  href="#guide"
                  onClick={(e) => {
                    if (onOpenGuide) {
                      e.preventDefault();
                      onOpenGuide();
                    }
                  }}
                  className="hover:text-slate-950 dark:hover:text-white transition-colors"
                >
                  Interactive Tour
                </a>
              </li>
              {onOpenSignIn && (
                <li>
                  <button
                    type="button"
                    onClick={onOpenSignIn}
                    className="hover:text-slate-950 dark:hover:text-white transition-colors text-left cursor-pointer"
                  >
                    Sign In
                  </button>
                </li>
              )}
            </ul>
          </div>

          {/* Col 4: Legal */}
          <div className="space-y-3">
            <div className="font-bold text-slate-950 dark:text-white uppercase tracking-wider text-[11px]">
              Legal
            </div>
            <ul className="space-y-2 text-slate-600 dark:text-slate-400">
              <li>
                <a
                  href={LEGAL_PAGE_ROUTES['privacy-policy'].path}
                  onClick={(e) => handleLegalClick(e, 'privacy-policy')}
                  className="hover:text-slate-950 dark:hover:text-white transition-colors inline-block"
                >
                  Privacy Policy
                </a>
              </li>
              <li>
                <a
                  href={LEGAL_PAGE_ROUTES['terms-of-service'].path}
                  onClick={(e) => handleLegalClick(e, 'terms-of-service')}
                  className="hover:text-slate-950 dark:hover:text-white transition-colors inline-block"
                >
                  Terms of Service
                </a>
              </li>
              <li>
                <a
                  href={LEGAL_PAGE_ROUTES['cancellation-refund-policy'].path}
                  onClick={(e) => handleLegalClick(e, 'cancellation-refund-policy')}
                  className="hover:text-slate-950 dark:hover:text-white transition-colors inline-block"
                >
                  Cancellation &amp; Refund Policy
                </a>
              </li>
              <li>
                <a
                  href={LEGAL_PAGE_ROUTES['cookie-policy'].path}
                  onClick={(e) => handleLegalClick(e, 'cookie-policy')}
                  className="hover:text-slate-950 dark:hover:text-white transition-colors inline-block"
                >
                  Cookie Policy
                </a>
              </li>
              <li>
                <a
                  href={LEGAL_PAGE_ROUTES['data-privacy-rights'].path}
                  onClick={(e) => handleLegalClick(e, 'data-privacy-rights')}
                  className="hover:text-slate-950 dark:hover:text-white transition-colors inline-block"
                >
                  Data &amp; Privacy Rights
                </a>
              </li>
              <li>
                <a
                  href={LEGAL_PAGE_ROUTES['security'].path}
                  onClick={(e) => handleLegalClick(e, 'security')}
                  className="hover:text-slate-950 dark:hover:text-white transition-colors inline-block"
                >
                  Security
                </a>
              </li>
            </ul>
          </div>

          {/* Col 5: Support */}
          <div className="space-y-3">
            <div className="font-bold text-slate-950 dark:text-white uppercase tracking-wider text-[11px]">
              Support
            </div>
            <ul className="space-y-2 text-slate-600 dark:text-slate-400">
              <li>
                <a
                  href={LEGAL_PAGE_ROUTES['support'].path}
                  onClick={(e) => handleLegalClick(e, 'support')}
                  className="hover:text-slate-950 dark:hover:text-white transition-colors inline-block"
                >
                  Help / Support
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenContact}
                  className="hover:text-slate-950 dark:hover:text-white transition-colors text-left cursor-pointer"
                >
                  Contact Support
                </button>
              </li>
              <li>
                <a
                  href={LEGAL_PAGE_ROUTES['grievance-redressal'].path}
                  onClick={(e) => handleLegalClick(e, 'grievance-redressal')}
                  className="hover:text-slate-950 dark:hover:text-white transition-colors inline-block"
                >
                  Grievance Redressal
                </a>
              </li>
              {onOpenAiMetadata && (
                <li>
                  <button
                    type="button"
                    onClick={onOpenAiMetadata}
                    className="text-blue-700 dark:text-sky-400 hover:text-blue-800 dark:hover:text-sky-300 font-medium transition-colors text-left cursor-pointer"
                  >
                    AI &amp; Crawler Spec
                  </button>
                </li>
              )}
            </ul>
          </div>

          {/* Col 6: Business Information (Dynamically rendered with clean fallbacks) */}
          <div className="space-y-3">
            <div className="font-bold text-slate-950 dark:text-white uppercase tracking-wider text-[11px]">
              Business Information
            </div>
            <ul className="space-y-2 text-slate-600 dark:text-slate-400">
              <li className="font-semibold text-slate-900 dark:text-slate-200">
                {hasBusinessName ? LEGAL_CONFIG.legalBusinessName : `${LEGAL_CONFIG.brandName} Technologies`}
              </li>
              <li className="leading-relaxed">
                {hasBusinessAddress ? LEGAL_CONFIG.businessAddress : 'Cloud & Retail OS · India Operations'}
              </li>
              <li>
                <a
                  href={`mailto:${hasSupportEmail ? LEGAL_CONFIG.supportEmail : 'support@ellic.com'}`}
                  className="hover:text-slate-950 dark:hover:text-white transition-colors break-all"
                >
                  {hasSupportEmail ? LEGAL_CONFIG.supportEmail : 'support@ellic.com'}
                </a>
              </li>
              <li>
                {hasSupportPhone ? (
                  <a
                    href={`tel:${LEGAL_CONFIG.supportPhone}`}
                    className="hover:text-slate-950 dark:hover:text-white transition-colors"
                  >
                    {LEGAL_CONFIG.supportPhone}
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={onOpenContact}
                    className="hover:text-slate-950 dark:hover:text-white transition-colors text-left cursor-pointer flex items-center gap-1.5"
                  >
                    <span>Contact Onboarding Desk</span>
                  </button>
                )}
              </li>
              {hasGstin && (
                <li className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                  GSTIN: {LEGAL_CONFIG.gstin}
                </li>
              )}
            </ul>
          </div>

        </div>

        {/* Bottom Copyright & Legal Links Row */}
        <div className="pt-6 sm:pt-8 mt-8 sm:mt-12 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4 text-[11px] text-slate-500 dark:text-slate-400 text-center sm:text-left">
          <div>
            © 2026 {LEGAL_CONFIG.brandName}. All rights reserved.
          </div>
          <div className="flex flex-wrap items-center justify-center sm:justify-end gap-x-4 gap-y-2 sm:gap-6">
            <a
              href={LEGAL_PAGE_ROUTES['privacy-policy'].path}
              data-cursor="hover"
              onClick={(e) => handleLegalClick(e, 'privacy-policy')}
              className="hover:text-slate-800 dark:hover:text-slate-200 transition-colors"
            >
              Privacy Policy
            </a>
            <a
              href={LEGAL_PAGE_ROUTES['terms-of-service'].path}
              data-cursor="hover"
              onClick={(e) => handleLegalClick(e, 'terms-of-service')}
              className="hover:text-slate-800 dark:hover:text-slate-200 transition-colors"
            >
              Terms of Service
            </a>
            <a
              href={LEGAL_PAGE_ROUTES['data-privacy-rights'].path}
              data-cursor="hover"
              onClick={(e) => handleLegalClick(e, 'data-privacy-rights')}
              className="hover:text-slate-800 dark:hover:text-slate-200 transition-colors"
            >
              Data &amp; Privacy Rights
            </a>
            <a
              href={LEGAL_PAGE_ROUTES['grievance-redressal'].path}
              data-cursor="hover"
              onClick={(e) => handleLegalClick(e, 'grievance-redressal')}
              className="hover:text-slate-800 dark:hover:text-slate-200 transition-colors"
            >
              Grievance Redressal
            </a>
            <a
              href="/llms.txt"
              data-cursor="hover"
              className="hover:text-slate-800 dark:hover:text-slate-200 transition-colors"
            >
              llms.txt
            </a>
            <button
              type="button"
              data-cursor="hover"
              onClick={onOpenContact}
              className="hover:text-slate-800 dark:hover:text-slate-200 transition-colors cursor-pointer"
            >
              Contact
            </button>
          </div>
        </div>

      </div>
    </footer>
  );
};

