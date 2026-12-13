import React, { useRef } from 'react';
import {
  ArrowRight,
  Play
} from 'lucide-react';
import { motion, useScroll, useTransform, useReducedMotion } from 'motion/react';

interface HeroSectionProps {
  onOpenGetStarted?: () => void;
  onLaunchApp?: () => void;
  onOpenGuide?: (step?: number) => void;
  guideProgressStep?: number;
  guideCompleted?: boolean;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onOpenGetStarted,
  onLaunchApp,
  onOpenGuide,
  guideProgressStep = 0,
  guideCompleted = false,
}) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  const gridY = useTransform(scrollYProgress, [0, 1], prefersReducedMotion ? ['0%', '0%'] : ['0%', '18%']);
  const ambientOrbPrimaryY = useTransform(scrollYProgress, [0, 1], prefersReducedMotion ? ['0%', '0%'] : ['0%', '28%']);
  const ambientOrbSecondaryY = useTransform(scrollYProgress, [0, 1], prefersReducedMotion ? ['0%', '0%'] : ['0%', '-20%']);
  const ambientOrbScale = useTransform(scrollYProgress, [0, 1], prefersReducedMotion ? [1, 1] : [1, 1.08]);

  const smoothEase: [number, number, number, number] = [0.16, 1, 0.3, 1];

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative min-h-[calc(100dvh-4rem)] sm:min-h-[calc(100dvh-5rem)] flex flex-col justify-center py-12 md:py-16 overflow-hidden bg-gradient-to-b from-slate-100 via-slate-50/70 to-slate-100 dark:from-slate-950 dark:via-slate-900/40 dark:to-slate-950 border-b border-slate-200/80 dark:border-slate-800/80 transition-colors"
    >
      {/* Subtle Background Structural Grid with Gentle Scroll Parallax */}
      <motion.div
        style={{ y: gridY }}
        aria-hidden="true"
        className="absolute inset-0 bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] dark:bg-[linear-gradient(to_right,#334155_1px,transparent_1px),linear-gradient(to_bottom,#334155_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-35 dark:opacity-20 pointer-events-none will-change-transform"
      />

      {/* Atmospheric Orbital Data Traces along the Hero Grid (Section 4) */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-24 h-px bg-gradient-to-r from-transparent via-sky-400/20 to-transparent overflow-hidden pointer-events-none"
      >
        <div className="w-1/3 h-full bg-gradient-to-r from-transparent via-sky-400/50 to-transparent ellix-signal-trace" />
      </div>

      {/* Parallax Ambient Background Radial Glows with Slow Atmospheric Drift */}
      <motion.div
        style={{ y: ambientOrbPrimaryY, scale: ambientOrbScale }}
        aria-hidden="true"
        className="absolute -top-24 left-1/2 -translate-x-1/2 w-[42rem] max-w-full h-[22rem] rounded-full bg-sky-500/10 dark:bg-sky-500/15 blur-3xl pointer-events-none will-change-transform ellix-ambient-drift overflow-hidden"
      />
      <motion.div
        style={{ y: ambientOrbSecondaryY }}
        aria-hidden="true"
        className="absolute top-1/3 -right-24 w-[28rem] max-w-full h-[28rem] rounded-full bg-sky-500/8 dark:bg-sky-500/10 blur-3xl pointer-events-none will-change-transform overflow-hidden"
      />

      <div className="relative w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Hero Copy & Headlines — Page Load Entrance Sequence (Section 3 & 5) */}
        <div className="text-center max-w-3xl mx-auto space-y-6">
          {/* 2. Large Headline — Blur-to-sharp entrance motion with balanced typography */}
          <motion.h1
            initial={
              prefersReducedMotion
                ? false
                : { opacity: 0, y: 18, filter: 'blur(6px)' }
            }
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ duration: 0.65, ease: smoothEase, delay: 0.1 }}
            style={{ textWrap: 'balance' }}
            className="text-[clamp(1.85rem,4vw+0.75rem,3.75rem)] leading-[1.14] font-extrabold text-slate-950 dark:text-white tracking-tight break-words"
          >
            Run your store operations. <br className="hidden sm:inline" />
            <span className="bg-gradient-to-r from-blue-600 via-sky-500 to-sky-400 bg-clip-text text-transparent">
              Without the complexity.
            </span>
          </motion.h1>

          {/* 3. Supporting Explanatory Paragraph */}
          <motion.p
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: smoothEase, delay: 0.18 }}
            className="text-[clamp(0.95rem,1vw+0.65rem,1.25rem)] text-slate-600 dark:text-slate-300 font-normal leading-relaxed max-w-2xl mx-auto"
          >
            Ellic brings billing, inventory, customer khata, payments, and multi-batch stock control into one seamless platform built specifically for growing merchants and retail teams.
          </motion.p>

          {/* 4. Primary & Secondary CTA Action Buttons */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.52, ease: smoothEase, delay: 0.25 }}
            className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 w-full"
          >
            <button
              id="btn-hero-getstarted"
              type="button"
              data-cursor="hover"
              data-magnetic="cta"
              onClick={onOpenGetStarted}
              className="website-btn-glow w-full sm:w-auto px-6 sm:px-7 py-3 sm:py-3.5 rounded-xl bg-slate-950 hover:bg-slate-800 active:bg-black dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-base font-semibold shadow-md hover:shadow-xl hover:shadow-blue-500/20 transition-all flex items-center justify-center gap-2 group cursor-pointer"
            >
              <span>Get Started</span>
              <ArrowRight className="w-4 h-4 text-sky-400 dark:text-sky-100 group-hover:translate-x-1 transition-transform duration-200" />
            </button>

            <a
              id="btn-hero-seehowitworks"
              href="#workflow"
              onClick={(e) => {
                e.preventDefault();
                const el = document.getElementById('workflow');
                if (el) {
                  const headerHeight = document.querySelector('header')?.getBoundingClientRect().height || 68;
                  const targetY = Math.round(el.getBoundingClientRect().top + window.scrollY - headerHeight - 4);
                  window.scrollTo({ top: targetY, behavior: 'smooth' });
                }
              }}
              data-cursor="hover"
              data-magnetic="cta"
              className="website-btn-glow w-full sm:w-auto px-6 py-3 sm:py-3.5 rounded-xl bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 active:bg-slate-100 text-slate-800 dark:text-slate-200 text-base font-semibold border border-slate-300 dark:border-slate-700 shadow-sm hover:border-blue-500/40 hover:shadow-md transition-all flex items-center justify-center gap-2 group cursor-pointer"
            >
              <Play className="w-4 h-4 text-slate-600 dark:text-slate-400 fill-slate-600 dark:fill-slate-400 group-hover:scale-110 group-hover:text-blue-600 dark:group-hover:text-sky-400 transition-all duration-200" />
              <span>Interactive Workflow Demo</span>
            </a>
          </motion.div>

        </div>

      </div>

    </section>
  );
};

