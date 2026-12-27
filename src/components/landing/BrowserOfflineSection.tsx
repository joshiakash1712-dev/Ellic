import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import Computer from '../../sections/cross-platform-extensions/Computer';
import '../../sections/cross-platform-extensions/style.css';
import type { KnowledgeSlug } from '../../config/seoContent';

interface BrowserOfflineSectionProps {
  onOpenKnowledgePage?: (slug: KnowledgeSlug) => void;
}

export const BrowserOfflineSection: React.FC<BrowserOfflineSectionProps> = ({
  onOpenKnowledgePage,
}) => {
  const sectionRef = useRef<HTMLDivElement | null>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const handleFaqClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (onOpenKnowledgePage) {
      e.preventDefault();
      onOpenKnowledgePage('faq');
      return;
    }
    const el = document.getElementById('faq');
    if (el) {
      e.preventDefault();
      const top = el.getBoundingClientRect().top + window.pageYOffset - 80;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  };

  return (
    <section
      id="browser-offline"
      aria-label="Browser and offline architecture"
      className="cross-platform-extensions-root border-b border-white/[0.08] bg-[#07080a]"
    >
      <div className="cross-platform" ref={sectionRef}>
        <div className="edge" aria-hidden="true" />
        <div className="illustration">
          <div className="caption">BROWSER · LOCAL STORAGE · FIRESTORE SYNC</div>
          <Computer active={inView} />
        </div>
        <a
          href="/faq"
          onClick={handleFaqClick}
          className="feature-link group focus:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
        >
          <div>
            <h2>Runs in your browser</h2>
            <p>
              Use elic on any standard laptop, desktop browser, or tablet without proprietary POS
              hardware lock-in. Built with React, TypeScript, and Google Cloud Firestore, it caches
              catalog and pending state in browser local storage so counter workflows remain
              responsive during temporary connectivity drops and synchronize when reconnected.
            </p>
            <p className="mt-4 text-xs text-zinc-500">
              Note: Offline POS resilience uses unencrypted browser localStorage; no
              customer-selectable cloud data residency region is offered.
            </p>
          </div>
          <div className="flex items-center justify-between w-full pt-4 border-t border-white/[0.06]">
            <span className="text-xs font-medium text-zinc-400 group-hover:text-zinc-200 transition-colors">
              Read technical FAQ
            </span>
            <ArrowUpRight className="arrow" aria-hidden="true" strokeWidth={1.75} />
          </div>
        </a>
        <div className="edge" aria-hidden="true" />
        <div className="fade left" aria-hidden="true" />
        <div className="fade right" aria-hidden="true" />
      </div>
    </section>
  );
};
