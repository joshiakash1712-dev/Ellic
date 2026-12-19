import React, { useMemo, useState } from 'react';
import { ChevronDown, Search, MessageCircle, X } from 'lucide-react';
import { VERIFIED_FAQ_ITEMS, type KnowledgeSlug } from '../../config/seoContent';

const faqData = VERIFIED_FAQ_ITEMS;
const DEFAULT_VISIBLE_FAQ_COUNT = 6;

interface FAQSectionProps {
  onOpenContact?: () => void;
  onOpenKnowledgePage?: (slug: KnowledgeSlug) => void;
}

export const FAQSection: React.FC<FAQSectionProps> = ({ onOpenContact, onOpenKnowledgePage }) => {
  const [openItems, setOpenItems] = useState<Record<string, boolean>>({
    'what-is-ellic': true,
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [showAllFaqs, setShowAllFaqs] = useState(false);

  const toggleItem = (id: string) => {
    setOpenItems((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const expandAll = () => {
    const allOpen = faqData.reduce<Record<string, boolean>>((acc, item) => {
      acc[item.id] = true;
      return acc;
    }, {});
    setOpenItems(allOpen);
  };

  const collapseAll = () => {
    setOpenItems({});
  };

  const categories = useMemo(() => {
    const coreOrder = ['all', 'General', 'Billing', 'Inventory', 'Customers', 'Payments', 'Reports', 'Pricing', 'Scope'];
    const available = new Set(faqData.map((item) => item.category));
    return coreOrder.filter((cat) => cat === 'all' || available.has(cat));
  }, []);

  const filteredFaqs = faqData.filter((item) => {
    const matchesSearch =
      item.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.answer.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory =
      selectedCategory === 'all' || item.category.toLowerCase() === selectedCategory.toLowerCase();
    return matchesSearch && matchesCategory;
  });

  const isFiltered = searchQuery.trim().length > 0 || selectedCategory !== 'all';
  const visibleFaqs =
    isFiltered || showAllFaqs ? filteredFaqs : filteredFaqs.slice(0, DEFAULT_VISIBLE_FAQ_COUNT);

  return (
    <section
      id="faq"
      className="py-16 sm:py-20 md:py-24 scroll-mt-20 bg-[#F8FAFC] dark:bg-[#070B14] border-b border-slate-200 dark:border-slate-800/80 transition-colors duration-200"
    >
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
          <div className="text-xs font-semibold tracking-wide text-blue-700 dark:text-sky-400 select-none mb-2">
            Frequently Asked Questions
          </div>
          <h2
            style={{ textWrap: 'balance' }}
            className="text-2xl sm:text-4xl font-bold text-slate-950 dark:text-white tracking-tight"
          >
            Clear answers to common questions.
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            Everything you need to know about adopting elic for your store operations.
          </p>
        </div>

        {/* Search & Controls */}
        <div className="mb-6 space-y-3.5">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            {/* Search Input */}
            <div className="relative w-full sm:max-w-md">
              <label htmlFor="faq-search-input" className="sr-only">
                Search frequently asked questions
              </label>
              <Search
                aria-hidden="true"
                strokeWidth={1.75}
                className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              />
              <input
                id="faq-search-input"
                type="text"
                aria-label="Search frequently asked questions"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search questions (e.g., inventory, offline, billing)"
                className="w-full min-h-[44px] pl-10 pr-10 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1726] text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 dark:focus:border-sky-500 transition-all placeholder:text-slate-400 hover:border-slate-300 dark:hover:border-slate-700"
              />
              {searchQuery.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search query"
                  className="absolute right-2 top-1/2 -translate-y-1/2 min-w-[32px] min-h-[32px] rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                >
                  <X aria-hidden="true" strokeWidth={1.75} className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Quick Action Toggle Buttons */}
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-400 self-end sm:self-auto">
              <button
                type="button"
                data-cursor="hover"
                onClick={expandAll}
                className="min-h-[40px] px-3 py-1.5 rounded-lg hover:bg-slate-200/70 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              >
                Expand All
              </button>
              <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
              <button
                type="button"
                data-cursor="hover"
                onClick={collapseAll}
                className="min-h-[40px] px-3 py-1.5 rounded-lg hover:bg-slate-200/70 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              >
                Collapse All
              </button>
            </div>
          </div>

          {/* Category Filter Tabs */}
          <div
            role="group"
            aria-label="Filter frequently asked questions by topic"
            className="flex flex-wrap items-center gap-1.5"
          >
            {categories.map((cat) => {
              const isSelected = selectedCategory.toLowerCase() === cat.toLowerCase();
              const label = cat === 'all' ? 'All Topics' : cat;
              return (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setSelectedCategory(cat)}
                  className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                    isSelected
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white dark:bg-[#0E1726] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-blue-500/40 hover:text-slate-950 dark:hover:text-white'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Unified Architectural Hairline Accordion */}
        {visibleFaqs.length > 0 ? (
          <div className="space-y-4">
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1726] divide-y divide-slate-200 dark:divide-slate-800 overflow-hidden">
              {visibleFaqs.map((item) => {
                const isOpen = Boolean(openItems[item.id]);

                return (
                  <div
                    key={item.id}
                    id={`faq-item-${item.id}`}
                    className={`transition-colors duration-150 ${
                      isOpen ? 'bg-slate-50/70 dark:bg-slate-900/45' : ''
                    }`}
                  >
                    <button
                      type="button"
                      data-cursor="hover"
                      onClick={() => toggleItem(item.id)}
                      aria-expanded={isOpen}
                      aria-controls={`faq-answer-${item.id}`}
                      className="w-full px-5 sm:px-6 py-4 sm:py-5 flex items-center justify-between gap-4 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500 cursor-pointer hover:bg-slate-50/60 dark:hover:bg-slate-900/35 transition-colors duration-150"
                    >
                      <span className="font-semibold text-sm sm:text-base text-slate-950 dark:text-white leading-snug">
                        {item.question}
                      </span>

                      <ChevronDown
                        aria-hidden="true"
                        strokeWidth={1.75}
                        className={`w-4 h-4 shrink-0 transition-transform duration-150 ${
                          isOpen
                            ? 'rotate-180 text-blue-600 dark:text-sky-400'
                            : 'text-slate-500 dark:text-slate-400'
                        }`}
                      />
                    </button>

                    {isOpen && (
                      <div
                        id={`faq-answer-${item.id}`}
                        className="px-5 sm:px-6 pb-5 pt-0.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed max-w-3xl"
                      >
                        {item.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {!isFiltered && filteredFaqs.length > DEFAULT_VISIBLE_FAQ_COUNT && (
              <div className="flex justify-center pt-1">
                <button
                  id="btn-faq-show-all"
                  type="button"
                  onClick={() => setShowAllFaqs((prev) => !prev)}
                  aria-expanded={showAllFaqs}
                  className="min-h-[42px] px-5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1726] hover:border-blue-500/40 dark:hover:border-sky-500/40 text-xs sm:text-sm font-semibold text-blue-700 dark:text-sky-400 transition-colors duration-150 inline-flex items-center gap-2 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                >
                  <span>
                    {showAllFaqs
                      ? `Show top ${DEFAULT_VISIBLE_FAQ_COUNT} FAQs`
                      : `Show all ${filteredFaqs.length} FAQs`}
                  </span>
                  <ChevronDown
                    aria-hidden="true"
                    strokeWidth={1.75}
                    className={`w-4 h-4 transition-transform duration-150 ${showAllFaqs ? 'rotate-180' : ''}`}
                  />
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="py-12 px-4 text-center text-slate-600 dark:text-slate-300 bg-white dark:bg-[#0E1726] rounded-2xl border border-dashed border-slate-200 dark:border-slate-800">
            <p className="text-sm font-medium">
              {searchQuery
                ? `No matching questions found for "${searchQuery}".`
                : 'No questions match the selected topic.'}
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('all');
              }}
              className="mt-3 min-h-[40px] px-4 py-2 rounded-lg text-xs font-semibold text-blue-700 dark:text-sky-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors"
            >
              Clear search &amp; topic filter
            </button>
          </div>
        )}

        {/* Knowledge Base & Guide Links */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs text-slate-600 dark:text-slate-400">
          <a
            href="/faq"
            onClick={(e) => {
              if (onOpenKnowledgePage) {
                e.preventDefault();
                onOpenKnowledgePage('faq');
              }
            }}
            className="font-semibold text-blue-600 dark:text-sky-400 hover:underline inline-flex items-center gap-1"
          >
            <span>Open Dedicated FAQ Page</span>
          </a>
          <span aria-hidden="true">·</span>
          <a
            href="/features/billing-pos"
            onClick={(e) => {
              if (onOpenKnowledgePage) {
                e.preventDefault();
                onOpenKnowledgePage('features/billing-pos');
              }
            }}
            className="hover:text-slate-900 dark:hover:text-white hover:underline"
          >
            Billing &amp; GST Guide
          </a>
          <span aria-hidden="true">·</span>
          <a
            href="/features/inventory-management"
            onClick={(e) => {
              if (onOpenKnowledgePage) {
                e.preventDefault();
                onOpenKnowledgePage('features/inventory-management');
              }
            }}
            className="hover:text-slate-900 dark:hover:text-white hover:underline"
          >
            Inventory Guide
          </a>
          <span aria-hidden="true">·</span>
          <a
            href="/guides/store-management"
            onClick={(e) => {
              if (onOpenKnowledgePage) {
                e.preventDefault();
                onOpenKnowledgePage('guides/store-management');
              }
            }}
            className="hover:text-slate-900 dark:hover:text-white hover:underline"
          >
            Store Comparison &amp; Fit
          </a>
        </div>

        {/* Support Callout Box */}
        <div className="mt-8 p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#0E1726] border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-lg bg-blue-50 dark:bg-blue-950/80 border border-blue-200 dark:border-sky-500/25 text-blue-700 dark:text-sky-300 flex items-center justify-center shrink-0">
              <MessageCircle aria-hidden="true" strokeWidth={1.75} className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                Have a specific question about your retail store?
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Our retail software specialists can assess your store hardware and setup.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenContact}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white text-xs sm:text-sm font-semibold transition-colors shrink-0 cursor-pointer flex items-center gap-2"
          >
            <span>Contact Merchant Support</span>
          </button>
        </div>
      </div>
    </section>
  );
};
