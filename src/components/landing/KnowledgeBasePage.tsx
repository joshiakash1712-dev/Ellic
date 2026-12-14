import React, { useEffect } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  HelpCircle,
  Info,
  Play,
  Receipt,
  Boxes,
  Users,
  BarChart3,
  Store,
} from 'lucide-react';
import { EllixConnectLogo } from '../branding/EllixConnectLogo';
import { ThemeToggle } from '../ThemeToggle';
import {
  KNOWLEDGE_PAGES,
  KnowledgeSlug,
  VERIFIED_FAQ_ITEMS,
  VERIFIED_LIMITATIONS,
  VERIFIED_PRICING_TIERS,
} from '../../config/seoContent';
import { LEGAL_PAGE_ROUTES, LegalPageSlug } from '../../config/legal.config';

interface KnowledgeBasePageProps {
  activeSlug: KnowledgeSlug;
  onSelectKnowledgeSlug: (slug: KnowledgeSlug) => void;
  onSelectLegalSlug: (slug: LegalPageSlug) => void;
  onBackToHome: () => void;
  onOpenGetStarted?: () => void;
  onLaunchDemo?: () => void;
}

const NAV_ITEMS: { slug: KnowledgeSlug; label: string; icon: React.ReactNode }[] = [
  { slug: 'features/billing-pos', label: 'Billing & GST POS', icon: <Receipt className="w-4 h-4" /> },
  { slug: 'features/inventory-management', label: 'Inventory & Stock', icon: <Boxes className="w-4 h-4" /> },
  { slug: 'features/customer-khata', label: 'Customer Khata CRM', icon: <Users className="w-4 h-4" /> },
  { slug: 'features/payments-reports', label: 'Payments & Reports', icon: <BarChart3 className="w-4 h-4" /> },
  { slug: 'guides/store-management', label: 'Store Management Guide', icon: <Store className="w-4 h-4" /> },
  { slug: 'faq', label: 'FAQ & AI Answers', icon: <HelpCircle className="w-4 h-4" /> },
];

export const KnowledgeBasePage: React.FC<KnowledgeBasePageProps> = ({
  activeSlug,
  onSelectKnowledgeSlug,
  onSelectLegalSlug,
  onBackToHome,
  onOpenGetStarted,
  onLaunchDemo,
}) => {
  const page = KNOWLEDGE_PAGES[activeSlug] || KNOWLEDGE_PAGES['faq'];

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeSlug]);

  const handleKnowledgeHref = (e: React.MouseEvent, slug: KnowledgeSlug) => {
    e.preventDefault();
    onSelectKnowledgeSlug(slug);
  };

  const handleLegalHref = (e: React.MouseEvent, slug: LegalPageSlug) => {
    e.preventDefault();
    onSelectLegalSlug(slug);
  };

  const handleHomeHref = (e: React.MouseEvent) => {
    e.preventDefault();
    onBackToHome();
  };

  return (
    <div className="min-h-screen bg-[#f1f5f9] dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col font-['Plus_Jakarta_Sans',sans-serif] selection:bg-blue-500 selection:text-white">
      {/* Top Sticky Header */}
      <header className="sticky top-0 z-40 bg-white/90 dark:bg-slate-950/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 sm:gap-4 min-w-0">
            <a
              href="/"
              onClick={handleHomeHref}
              className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-sky-400 transition-colors shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Ellic</span>
            </a>
            <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">|</span>
            <div className="hidden sm:flex items-center gap-2.5 min-w-0">
              <EllixConnectLogo size="sm" />
              <span className="text-xs text-slate-500 dark:text-slate-400 font-medium truncate">
                Product Knowledge Base
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {onLaunchDemo && (
              <button
                type="button"
                onClick={onLaunchDemo}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-semibold border border-slate-200 dark:border-slate-800 transition-colors cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 text-blue-600 dark:text-sky-400" />
                <span>Launch Live Demo</span>
              </button>
            )}
            {onOpenGetStarted && (
              <button
                type="button"
                onClick={onOpenGetStarted}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-sm transition-colors cursor-pointer"
              >
                <span>Get Started</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {/* Crawlable Breadcrumb Navigation */}
        <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <a
            href="/"
            onClick={handleHomeHref}
            className="hover:text-blue-600 dark:hover:text-sky-400 font-medium transition-colors"
          >
            Home
          </a>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
          <span className="font-semibold text-slate-800 dark:text-slate-200">{page.title}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Navigation Sidebar */}
          <aside className="lg:col-span-3 lg:sticky lg:top-24 space-y-4">
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-3 shadow-sm">
              <div className="px-3 py-2 text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                Documentation &amp; Guides
              </div>
              <nav className="space-y-1" aria-label="Product Guides Navigation">
                {NAV_ITEMS.map((item) => {
                  const isActive = item.slug === activeSlug;
                  const href = `/${item.slug}`;
                  return (
                    <a
                      key={item.slug}
                      href={href}
                      onClick={(e) => handleKnowledgeHref(e, item.slug)}
                      aria-current={isActive ? 'page' : undefined}
                      className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                        isActive
                          ? 'bg-blue-600 text-white shadow-sm'
                          : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {item.icon}
                      <span className="truncate">{item.label}</span>
                    </a>
                  );
                })}
              </nav>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-2.5 text-xs text-slate-600 dark:text-slate-400">
              <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <BookOpen className="w-4 h-4 text-blue-600 dark:text-sky-400 shrink-0" />
                <span>Target Market Scope</span>
              </div>
              <p className="leading-relaxed">
                Built for kirana stores, supermarkets, specialty retail shops, and B2B wholesalers in India (excluding restaurants).
              </p>
              <div className="pt-1 border-t border-slate-100 dark:border-slate-800">
                <a
                  href="/llms.txt"
                  className="text-blue-600 dark:text-sky-400 hover:underline font-medium block"
                >
                  Machine Specification (/llms.txt)
                </a>
              </div>
            </div>
          </aside>

          {/* Right Article Body */}
          <main id="main-content" className="lg:col-span-9 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 lg:p-10 shadow-sm space-y-8">
            <article className="space-y-8 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              <header className="border-b border-slate-200 dark:border-slate-800 pb-6 space-y-3">
                <div className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-sky-400">
                  {page.kicker}
                </div>
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-950 dark:text-white tracking-tight">
                  {page.h1}
                </h1>
                <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl">
                  {page.summary}
                </p>
              </header>

              {page.sections.map((section) => (
                <section key={section.heading} className="space-y-3">
                  <h2 className="text-xl font-bold text-slate-950 dark:text-white">
                    {section.heading}
                  </h2>
                  {section.paragraphs.map((paragraph, idx) => (
                    <p key={idx}>{paragraph}</p>
                  ))}
                  {section.bullets && section.bullets.length > 0 && (
                    <ul className="space-y-2 pt-1">
                      {section.bullets.map((bullet, idx) => (
                        <li key={idx} className="flex items-start gap-2.5">
                          <CheckCircle2 className="w-4 h-4 text-blue-600 dark:text-sky-400 shrink-0 mt-1" />
                          <span>{bullet}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              ))}

              {/* Dedicated FAQ Q&A Directory */}
              {activeSlug === 'faq' && (
                <section className="space-y-4">
                  <h2 className="text-xl font-bold text-slate-950 dark:text-white">
                    Verified Product Questions &amp; Answers
                  </h2>
                  <div className="space-y-4">
                    {VERIFIED_FAQ_ITEMS.map((item) => (
                      <article
                        key={item.id}
                        id={`kb-faq-${item.id}`}
                        className="p-5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="text-base font-bold text-slate-950 dark:text-white">
                            {item.question}
                          </h3>
                          <span className="text-[11px] font-semibold text-blue-600 dark:text-sky-400 shrink-0">
                            {item.category}
                          </span>
                        </div>
                        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                          {item.answer}
                        </p>
                      </article>
                    ))}
                  </div>
                </section>
              )}

              {/* Verified Pricing & Scope Disclosures on Store Guide & FAQ */}
              {(activeSlug === 'guides/store-management' || activeSlug === 'faq') && (
                <>
                  <section className="space-y-4">
                    <h2 className="text-xl font-bold text-slate-950 dark:text-white">
                      Verified Plans &amp; 14-Day Free Trial
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {VERIFIED_PRICING_TIERS.map((tier) => (
                        <div
                          key={tier.id}
                          className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 space-y-2"
                        >
                          <h3 className="font-bold text-slate-950 dark:text-white">{tier.name}</h3>
                          <p className="text-xs text-slate-600 dark:text-slate-400">{tier.tagline}</p>
                          <div className="text-sm font-bold text-blue-600 dark:text-sky-400">
                            {tier.monthlyInr === 0
                              ? '₹0 for 14 days'
                              : `₹${tier.monthlyInr.toLocaleString('en-IN')}/mo monthly · ₹${tier.annualMonthlyInr.toLocaleString('en-IN')}/mo annual`}
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>

                  <section className="space-y-3 p-5 rounded-xl bg-amber-50/70 dark:bg-amber-950/25 border border-amber-200 dark:border-amber-800/60">
                    <h2 className="text-base font-bold text-slate-950 dark:text-white flex items-center gap-2">
                      <Info className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                      <span>Scope Boundaries &amp; Operational Disclosures</span>
                    </h2>
                    <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                      {VERIFIED_LIMITATIONS.map((lim, idx) => (
                        <li key={idx}>{lim}</li>
                      ))}
                    </ul>
                  </section>
                </>
              )}

              {/* Related Product Guides & Trust Policies */}
              <section className="pt-6 border-t border-slate-200 dark:border-slate-800 space-y-4">
                <h2 className="text-base font-bold text-slate-950 dark:text-white">
                  Explore Related Guides &amp; Policies
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {page.relatedSlugs.map((slug) => {
                    const rel = KNOWLEDGE_PAGES[slug];
                    return (
                      <a
                        key={slug}
                        href={rel.path}
                        onClick={(e) => handleKnowledgeHref(e, slug)}
                        className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/40 hover:border-blue-500/50 transition-colors block"
                      >
                        <div className="text-xs font-bold text-slate-900 dark:text-white">
                          {rel.title}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                          {rel.description}
                        </div>
                      </a>
                    );
                  })}
                </div>
                <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400 pt-1">
                  {page.relatedLegalSlugs.map((legalSlug) => {
                    const legal = LEGAL_PAGE_ROUTES[legalSlug];
                    return (
                      <a
                        key={legalSlug}
                        href={legal.path}
                        onClick={(e) => handleLegalHref(e, legalSlug)}
                        className="text-blue-600 dark:text-sky-400 hover:underline font-medium"
                      >
                        {legal.shortLabel}
                      </a>
                    );
                  })}
                </div>
              </section>

              {/* CTA Strip */}
              <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-base font-bold text-slate-950 dark:text-white">See Ellic’s Live Counter Workflow</h2>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                    Try sample billing, inventory deduction, and customer Khata in the isolated Demo Mode.
                  </p>
                </div>
                <div className="flex items-center gap-2.5 shrink-0">
                  {onLaunchDemo && (
                    <button
                      type="button"
                      onClick={onLaunchDemo}
                      className="px-4 py-2 rounded-xl bg-white hover:bg-slate-100 dark:bg-white/10 dark:hover:bg-white/20 border border-slate-200 dark:border-transparent text-slate-800 dark:text-white text-xs font-semibold transition-colors cursor-pointer"
                    >
                      Launch Live Demo
                    </button>
                  )}
                  {onOpenGetStarted && (
                    <button
                      type="button"
                      onClick={onOpenGetStarted}
                      className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition-colors cursor-pointer inline-flex items-center gap-1.5"
                    >
                      <span>Start Free Trial</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </article>
          </main>
        </div>
      </div>
    </div>
  );
};
