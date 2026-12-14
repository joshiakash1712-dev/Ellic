import React, { useRef } from 'react';
import { ArrowRight } from 'lucide-react';
import { motion, useScroll, useTransform, useReducedMotion } from 'motion/react';

interface HeroSectionProps {
  onOpenGetStarted?: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onOpenGetStarted,
}) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  const gridY = useTransform(scrollYProgress, [0, 1], prefersReducedMotion ? ['0%', '0%'] : ['0%', '18%']);
  const ambientOrbPrimaryY = useTransform(scrollYProgress, [0, 1], prefersReducedMotion ? ['0%', '0%'] : ['0%', '28%']);
  const ambientOrbScale = useTransform(scrollYProgress, [0, 1], prefersReducedMotion ? [1, 1] : [1, 1.08]);

  const smoothEase: [number, number, number, number] = [0.16, 1, 0.3, 1];

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative min-h-[calc(100dvh-4rem)] sm:min-h-[calc(100dvh-5rem)] flex flex-col justify-center pt-10 pb-16 sm:pt-12 sm:pb-20 overflow-hidden bg-gradient-to-b from-slate-100 via-slate-50/70 to-slate-100 dark:from-slate-950 dark:via-slate-900/40 dark:to-slate-950 border-b border-slate-200/80 dark:border-slate-800/80 transition-colors"
    >
      {/* Subtle Background Structural Grid with Gentle Scroll Parallax */}
      <motion.div
        style={{ y: gridY }}
        aria-hidden="true"
        className="absolute inset-0 bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] dark:bg-[linear-gradient(to_right,#334155_1px,transparent_1px),linear-gradient(to_bottom,#334155_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_75%_65%_at_50%_45%,#000_45%,transparent_100%)] opacity-35 dark:opacity-20 pointer-events-none will-change-transform"
      />

      {/* Subtle Ambient Radial Backdrop */}
      <motion.div
        style={{ y: ambientOrbPrimaryY, scale: ambientOrbScale }}
        aria-hidden="true"
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[48rem] max-w-full h-[26rem] rounded-full bg-sky-500/[0.06] dark:bg-sky-500/[0.09] blur-3xl pointer-events-none will-change-transform"
      />

      <div className="relative w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Hero Copy & Headlines — Page Load Entrance Sequence (Section 3 & 5) */}
        <div className="text-center max-w-4xl mx-auto flex flex-col items-center">
          {/* 2. Large Headline — Blur-to-sharp entrance motion with crisp two-line hierarchy */}
          <motion.h1
            initial={
              prefersReducedMotion
                ? false
                : { opacity: 0, y: 18, filter: 'blur(6px)' }
            }
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ duration: 0.65, ease: smoothEase, delay: 0.1 }}
            className="text-[clamp(1.85rem,4vw+0.75rem,3.75rem)] leading-[1.12] font-extrabold text-slate-950 dark:text-white tracking-tight"
          >
            <span className="block">Run your store operations.</span>
            <span className="block text-blue-600 dark:text-sky-400 mt-1 sm:mt-1.5">
              Without the complexity.
            </span>
          </motion.h1>

          {/* 3. Supporting Explanatory Paragraph */}
          <motion.p
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: smoothEase, delay: 0.18 }}
            style={{ textWrap: 'balance' }}
            className="mt-5 sm:mt-6 text-[clamp(0.975rem,1vw+0.65rem,1.2rem)] text-slate-600 dark:text-slate-300 font-normal leading-relaxed max-w-2xl mx-auto"
          >
            Ellic brings billing, inventory, customer khata, payments, and{' '}
            <span className="whitespace-nowrap">multi-batch</span> stock control into one unified
            platform built specifically for growing merchants and retail teams.
          </motion.p>

          {/* 4. Primary CTA Action Button */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.52, ease: smoothEase, delay: 0.25 }}
            className="mt-8 sm:mt-9 flex items-center justify-center w-full"
          >
            <button
              id="btn-hero-getstarted"
              type="button"
              data-cursor="hover"
              data-magnetic="cta"
              onClick={onOpenGetStarted}
              className="w-full sm:w-auto min-h-[48px] px-6 sm:px-7 py-3.5 rounded-xl bg-slate-950 hover:bg-slate-800 active:bg-black dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-base font-semibold shadow-sm hover:shadow-md transition-all flex items-center justify-center gap-2 group cursor-pointer"
            >
              <span>Get Started</span>
              <ArrowRight className="w-4 h-4 text-sky-400 dark:text-sky-100 group-hover:translate-x-1 transition-transform duration-200" />
            </button>
          </motion.div>

        </div>

      </div>

    </section>
  );
};

