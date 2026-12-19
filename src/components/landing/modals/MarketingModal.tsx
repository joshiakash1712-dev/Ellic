import React, { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';

interface MarketingModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  maxWidth?: string;
  viewportFit?: boolean;
}

interface SavedScrollStyles {
  scrollY: number;
  htmlOverflow: string;
  htmlOverscroll: string;
  bodyOverflow: string;
  bodyPosition: string;
  bodyTop: string;
  bodyLeft: string;
  bodyRight: string;
  bodyWidth: string;
  bodyOverscroll: string;
}

let activeModalLocks = 0;
let savedScrollStyles: SavedScrollStyles | null = null;

export function acquireModalScrollLock() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  if (activeModalLocks === 0) {
    const html = document.documentElement;
    const body = document.body;
    const scrollY = window.scrollY || window.pageYOffset || html.scrollTop || 0;

    savedScrollStyles = {
      scrollY,
      htmlOverflow: html.style.overflow,
      htmlOverscroll: html.style.overscrollBehavior,
      bodyOverflow: body.style.overflow,
      bodyPosition: body.style.position,
      bodyTop: body.style.top,
      bodyLeft: body.style.left,
      bodyRight: body.style.right,
      bodyWidth: body.style.width,
      bodyOverscroll: body.style.overscrollBehavior,
    };

    html.dataset.modalOpen = 'true';
    html.style.overflow = 'hidden';
    html.style.overscrollBehavior = 'none';

    body.style.overflow = 'hidden';
    body.style.overscrollBehavior = 'none';
    body.style.position = 'fixed';
    body.style.top = `-${scrollY}px`;
    body.style.left = '0';
    body.style.right = '0';
    body.style.width = '100%';
  }
  activeModalLocks += 1;
}

export function releaseModalScrollLock() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  if (activeModalLocks <= 0) return;

  activeModalLocks -= 1;
  if (activeModalLocks === 0 && savedScrollStyles) {
    const html = document.documentElement;
    const body = document.body;
    const snapshot = savedScrollStyles;
    savedScrollStyles = null;

    delete html.dataset.modalOpen;
    html.style.overflow = snapshot.htmlOverflow;
    html.style.overscrollBehavior = snapshot.htmlOverscroll;

    body.style.overflow = snapshot.bodyOverflow;
    body.style.overscrollBehavior = snapshot.bodyOverscroll;
    body.style.position = snapshot.bodyPosition;
    body.style.top = snapshot.bodyTop;
    body.style.left = snapshot.bodyLeft;
    body.style.right = snapshot.bodyRight;
    body.style.width = snapshot.bodyWidth;

    const prevScrollBehavior = html.style.scrollBehavior;
    html.style.scrollBehavior = 'auto';
    try {
      window.scrollTo({ top: snapshot.scrollY, left: 0, behavior: 'instant' as ScrollBehavior });
    } catch {
      window.scrollTo(0, snapshot.scrollY);
    }
    html.style.scrollBehavior = prevScrollBehavior;
  }
}

/**
 * Checks whether an element (or any ancestor inside boundaryRoot) can genuinely scroll
 * further in the requested vertical direction. If not, prevents scroll chaining.
 */
export function canScrollInsideBoundary(
  target: EventTarget | null,
  deltaY: number,
  boundaryRoot: HTMLElement | null
): boolean {
  if (!(target instanceof HTMLElement) || !boundaryRoot) return false;

  let el: HTMLElement | null = target;
  while (el && el !== boundaryRoot.parentElement) {
    const style = window.getComputedStyle(el);
    const overflowY = style.overflowY;
    const isScrollableStyle = overflowY === 'auto' || overflowY === 'scroll';
    if (isScrollableStyle && el.scrollHeight > el.clientHeight + 1) {
      if (deltaY > 0 && el.scrollTop + el.clientHeight < el.scrollHeight - 1) {
        return true;
      }
      if (deltaY < 0 && el.scrollTop > 1) {
        return true;
      }
    }
    if (el === boundaryRoot) break;
    el = el.parentElement;
  }

  return false;
}

export const MarketingModal: React.FC<MarketingModalProps> = ({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  maxWidth = 'max-w-lg',
  viewportFit = false,
}) => {
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  const overlayRef = useRef<HTMLDivElement | null>(null);

  // Reference-counted body/html scroll lock & Escape handler tied strictly to `isOpen`
  useEffect(() => {
    if (!isOpen) return;

    acquireModalScrollLock();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCloseRef.current();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      releaseModalScrollLock();
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  // Non-passive wheel & touchmove listeners prevent scroll chaining to underlying document
  useEffect(() => {
    if (!isOpen) return;
    const overlay = overlayRef.current;
    if (!overlay) return;

    let lastTouchY = 0;

    const handleWheel = (e: WheelEvent) => {
      // Allow horizontal scrolling if needed inside wide tables/fields, block vertical bleed
      if (Math.abs(e.deltaY) === 0) return;

      e.stopPropagation();
      if (!canScrollInsideBoundary(e.target, e.deltaY, overlay)) {
        if (e.cancelable) {
          e.preventDefault();
        }
      }
    };

    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        lastTouchY = e.touches[0].clientY;
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 0) return;
      const currentY = e.touches[0].clientY;
      const deltaY = lastTouchY - currentY;
      lastTouchY = currentY;

      e.stopPropagation();
      if (!canScrollInsideBoundary(e.target, deltaY, overlay)) {
        if (e.cancelable) {
          e.preventDefault();
        }
      }
    };

    overlay.addEventListener('wheel', handleWheel, { passive: false });
    overlay.addEventListener('touchstart', handleTouchStart, { passive: true });
    overlay.addEventListener('touchmove', handleTouchMove, { passive: false });

    return () => {
      overlay.removeEventListener('wheel', handleWheel);
      overlay.removeEventListener('touchstart', handleTouchStart);
      overlay.removeEventListener('touchmove', handleTouchMove);
    };
  }, [isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          ref={overlayRef}
          className={`fixed inset-0 z-50 overscroll-none ${
            viewportFit
              ? 'overflow-y-auto md:overflow-hidden'
              : 'overflow-y-auto'
          }`}
        >
          {/* Backdrop with subtle blur */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => onCloseRef.current()}
            className="fixed inset-0 bg-slate-950/70 dark:bg-slate-950/85 backdrop-blur-xs overscroll-none"
            aria-hidden="true"
          />

          {/* Centering wrapper */}
          <div
            className={
              viewportFit
                ? 'min-h-[100dvh] w-full flex items-start md:items-center justify-center p-2 sm:p-3 md:p-4 pointer-events-none'
                : 'min-h-[100dvh] w-full flex items-start sm:items-center justify-center p-2.5 sm:p-4 md:p-6 py-3 sm:py-8 pointer-events-none'
            }
          >
            {/* Modal Panel */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              role="dialog"
              aria-modal="true"
              aria-labelledby="modal-title"
              className={`relative w-full ${maxWidth} glass-panel rounded-2xl sm:rounded-3xl shadow-2xl ${
                viewportFit ? 'p-3.5 sm:px-5 sm:py-3.5 md:px-6 md:py-4' : 'p-4 sm:p-6 md:p-8'
              } z-10 text-slate-900 dark:text-slate-100 pointer-events-auto border border-slate-200/80 dark:border-slate-800/80 overscroll-none`}
            >
              {/* Subtle brand gradient backdrop BEHIND the glass modal */}
              <div className="absolute inset-0 -z-10 bg-gradient-to-br from-blue-600/10 via-slate-900/60 to-sky-500/10 pointer-events-none rounded-2xl sm:rounded-3xl" />

              {/* Header */}
              <div
                className={`flex items-start justify-between gap-3 border-b border-slate-100 dark:border-slate-800/80 ${
                  viewportFit ? 'pb-2 sm:pb-2.5' : 'pb-3.5 sm:pb-4'
                }`}
              >
                <div className="min-w-0 pr-2">
                  <h3
                    id="modal-title"
                    className={`font-black tracking-tight text-slate-950 dark:text-white leading-tight ${
                      viewportFit ? 'text-base sm:text-xl' : 'text-lg sm:text-2xl'
                    }`}
                  >
                    {title}
                  </h3>
                  {subtitle && (
                    <p
                      className={
                        viewportFit
                          ? 'mt-0.5 text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 leading-snug'
                          : 'mt-1 text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed'
                      }
                    >
                      {subtitle}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => onCloseRef.current()}
                  aria-label="Close modal"
                  className={`${
                    viewportFit ? 'w-8 h-8 sm:w-9 sm:h-9' : 'w-9 h-9 sm:w-10 sm:h-10'
                  } -mr-1 -mt-1 flex items-center justify-center shrink-0 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer`}
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Content */}
              <div className={viewportFit ? 'mt-2.5 sm:mt-3' : 'mt-4 sm:mt-5'}>{children}</div>
            </motion.div>
          </div>
        </div>
      )}
    </AnimatePresence>
  );
};
