import React, { useState } from 'react';
import { ChevronDown, HelpCircle, Search, MessageCircle, ArrowRight } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { VERIFIED_FAQ_ITEMS, type KnowledgeSlug } from '../../config/seoContent';

const faqData = VERIFIED_FAQ_ITEMS;

interface FAQSectionProps {
  onOpenContact?: () => void;
  onOpenKnowledgePage?: (slug: KnowledgeSlug) => void;
}

export const FAQSection: React.FC<FAQSectionProps> = ({ onOpenContact, onOpenKnowledgePage }) => {
  const [openItems, setOpenItems] = useState<Record<string, boolean>>({
    'what-is-ellic': true,
    'only-for-billing': true
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const toggleItem = (id: string) => {
    setOpenItems((prev) => ({
      ...prev,
      [id]: !prev[id]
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

  // Filter items
  const filteredFaqs = faqData.filter((item) => {
    const matchesSearch =
      item.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.answer.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory =
      selectedCategory === 'all' || item.category.toLowerCase() === selectedCategory.toLowerCase();
    return matchesSearch && matchesCategory;
  });

  return (
    <section id="faq" className="py-20 md:py-28 bg-white dark:bg-slate-900 border-b border-slate-200/80 dark:border-slate-800 transition-colors duration-200">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <div className="flex items-center justify-center gap-2 text-xs font-bold tracking-widest text-blue-600 dark:text-sky-400 uppercase select-none mb-3">
            <span className="w-3.5 h-[1.5px] bg-blue-600 dark:bg-sky-400" />
            <span>Frequently Asked Questions</span>
            <span className="text-slate-300 dark:text-slate-700">·</span>
            <span className="text-slate-500 dark:text-slate-400 font-semibold normal-case tracking-normal">Common Questions Answered</span>
          </div>
          <h2
            style={{ textWrap: 'balance' }}
            className="text-3xl sm:text-4xl font-extrabold text-slate-950 dark:text-white tracking-tight"
          >
            Clear answers to common questions.
          </h2>
          <p className="mt-4 text-base sm:text-lg text-slate-600 dark:text-slate-400 leading-relaxed">
            Everything you need to know about adopting Ellic for your store operations.
          </p>
        </div>

        {/* Search & Controls */}
        <div className="mb-8 space-y-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            {/* Search Input */}
            <div className="relative w-full sm:max-w-md">
              <label htmlFor="faq-search-input" className="sr-only">
                Search frequently asked questions
              </label>
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="faq-search-input"
                type="text"
                aria-label="Search frequently asked questions"
                data-cursor="hover"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search questions (e.g., inventory, offline, billing)..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-sky-500 transition-all placeholder:text-slate-400 hover:border-blue-500/40"
              />
            </div>

            {/* Quick Action Toggle Buttons */}
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400 self-end sm:self-auto">
              <button
                type="button"
                data-cursor="hover"
                onClick={expandAll}
                className="px-3 py-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
              >
                Expand All
              </button>
              <span>·</span>
              <button
                type="button"
                data-cursor="hover"
                onClick={collapseAll}
                className="px-3 py-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
              >
                Collapse All
              </button>
            </div>
          </div>
        </div>

        {/* FAQ Accordion List */}
        <div className="space-y-3.5">
          {filteredFaqs.length > 0 ? (
            filteredFaqs.map((item) => {
              const isOpen = Boolean(openItems[item.id]);

              return (
                <div
                  key={item.id}
                  id={`faq-item-${item.id}`}
                  className={`website-card-hover rounded-2xl border transition-all overflow-hidden ${
                    isOpen
                      ? 'bg-slate-50/70 dark:bg-slate-800/60 border-slate-300 dark:border-slate-700 shadow-sm'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-blue-500/40'
                  }`}
                >
                  <button
                    type="button"
                    data-cursor="hover"
                    onClick={() => toggleItem(item.id)}
                    aria-expanded={isOpen}
                    aria-controls={`faq-answer-${item.id}`}
                    className="w-full px-5 sm:px-6 py-4 sm:py-5 flex items-center justify-between gap-4 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 cursor-pointer"
                  >
                    <span className="font-bold text-base sm:text-lg text-slate-900 dark:text-white flex items-center gap-3">
                      <HelpCircle className={`w-5 h-5 shrink-0 transition-colors ${isOpen ? 'text-blue-600 dark:text-sky-400' : 'text-slate-400'}`} />
                      <span>{item.question}</span>
                    </span>

                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                        isOpen
                          ? 'rotate-180 bg-sky-100 dark:bg-blue-950 text-blue-700 dark:text-sky-300'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      <ChevronDown className="w-4 h-4" />
                    </div>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        id={`faq-answer-${item.id}`}
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                      >
                        <div className="px-5 sm:px-6 pb-5 pt-1 text-sm text-slate-600 dark:text-slate-300 leading-relaxed border-t border-slate-100 dark:border-slate-700/60">
                          {item.answer}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })
          ) : (
            <div className="py-12 text-center text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-dashed border-slate-200 dark:border-slate-700">
              <p className="text-sm font-medium">
                No matching questions found for "{searchQuery}".
              </p>
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="mt-2 text-xs font-semibold text-blue-600 dark:text-sky-400 hover:underline"
              >
                Clear search filter
              </button>
            </div>
          )}
        </div>

        {/* Crawlable Knowledge Base & Guide Links */}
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
            <ArrowRight className="w-3 h-3" />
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
        <div className="mt-8 p-6 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-sky-100 dark:bg-blue-950 text-blue-700 dark:text-sky-300 flex items-center justify-center shrink-0">
              <MessageCircle className="w-5 h-5" />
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
            data-cursor="hover"
            onClick={onOpenContact}
            className="website-btn-glow px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white text-xs sm:text-sm font-semibold shadow-md shadow-blue-500/20 hover:shadow-blue-500/30 transition-all shrink-0 cursor-pointer flex items-center gap-2"
          >
            <span>Contact Merchant Support</span>
            <ArrowRight className="w-3.5 h-3.5 text-sky-200" />
          </button>
        </div>

      </div>
    </section>
  );
};
