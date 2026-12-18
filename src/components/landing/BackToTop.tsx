import React, { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

export const BackToTop: React.FC = () => {
  const [isVisible, setIsVisible] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    let rafId: number | null = null;

    const handleScroll = () => {
      if (rafId !== null) return;

      rafId = requestAnimationFrame(() => {
        rafId = null;
        const shouldShow = window.scrollY > 320;
        setIsVisible((prev) => (prev !== shouldShow ? shouldShow : prev));
      });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? 'auto' : 'smooth'
    });
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.button
          id="btn-back-to-top"
          type="button"
          aria-label="Scroll back to top"
          title="Scroll back to top"
          onClick={scrollToTop}
          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.9, y: 10 }}
          animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.9, y: 10 }}
          transition={{ duration: 0.2 }}
          className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 min-w-[44px] min-h-[44px] w-11 h-11 rounded-full text-slate-800 dark:text-white hover:text-blue-600 dark:hover:text-sky-400 shadow-lg hover:shadow-xl active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-all flex items-center justify-center group cursor-pointer border border-slate-300 dark:border-slate-700 bg-white hover:bg-slate-50 dark:bg-[#0E1726] dark:hover:bg-slate-800"
          data-cursor="hover"
        >
          <ArrowUp className="w-4 h-4 sm:w-5 sm:h-5 group-hover:-translate-y-0.5 transition-transform" />
        </motion.button>
      )}
    </AnimatePresence>
  );
};
