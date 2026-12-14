import React, { Component, useEffect, useRef, useState } from 'react';
import { LaserCollection } from '@designcodeio/threeui';
import { useSafeTheme } from '../../context/ThemeContext';

interface WebGLErrorBoundaryProps {
  fallback: React.ReactNode;
  children: React.ReactNode;
}

interface WebGLErrorBoundaryState {
  hasError: boolean;
}

class WebGLErrorBoundary extends Component<WebGLErrorBoundaryProps, WebGLErrorBoundaryState> {
  declare readonly props: Readonly<WebGLErrorBoundaryProps>;
  state: WebGLErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): WebGLErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

let cachedWebGLSupport: boolean | null = null;

function detectWebGLSupport(): boolean {
  if (cachedWebGLSupport !== null) return cachedWebGLSupport;
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
    cachedWebGLSupport = Boolean(gl);
  } catch {
    cachedWebGLSupport = false;
  }
  return cachedWebGLSupport;
}

export interface SpiralAtmosphereBackdropProps {
  /** Compact mode skips heavy orbital mesh geometry on narrow mobile screens */
  liteMode?: boolean;
}

/**
 * Full-Section Deep-Navy Spatial Atmosphere Backdrop
 *
 * - Renders inside `.shader-frame` with `pointerEvents: 'none'` so zero cursor tracking occurs.
 * - Combines a precision coordinate grid, ThreeUI Gallery orbital ribbon, and subtle
 *   subdued LaserCollection (`atmospheric-blade`) background accent behind the stationary central pole.
 * - Viewport-gated via IntersectionObserver so only visible/adjacent sections allocate WebGL contexts.
 */
export const SpiralAtmosphereBackdrop: React.FC<SpiralAtmosphereBackdropProps> = ({
  liteMode = false,
}) => {
  const theme = useSafeTheme();
  const isDark = theme === 'dark';
  const hostRef = useRef<HTMLDivElement>(null);
  const [inViewport, setInViewport] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [canUseWebGL, setCanUseWebGL] = useState(false);
  const [contextLost, setContextLost] = useState(false);

  useEffect(() => {
    setCanUseWebGL(detectWebGLSupport());
    if (typeof window !== 'undefined' && window.matchMedia) {
      const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
      setPrefersReducedMotion(mq.matches);
      const onChange = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
      mq.addEventListener('change', onChange);
      return () => mq.removeEventListener('change', onChange);
    }
    return undefined;
  }, []);

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return undefined;

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    el.addEventListener('webglcontextlost', handleContextLost, true);

    if (typeof IntersectionObserver === 'undefined') {
      setInViewport(true);
      return () => el.removeEventListener('webglcontextlost', handleContextLost, true);
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        const visibleInLayout = Boolean(
          entry?.isIntersecting &&
          entry.boundingClientRect.width > 0 &&
          entry.boundingClientRect.height > 0
        );
        setInViewport(visibleInLayout);
      },
      { rootMargin: '40px 0px', threshold: 0.01 }
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      el.removeEventListener('webglcontextlost', handleContextLost, true);
    };
  }, []);

  const renderWebGL = isDark && inViewport && canUseWebGL && !prefersReducedMotion && !contextLost;

  const fallbackAtmosphere = (
    <div
      aria-hidden="true"
      className="absolute inset-0 pointer-events-none"
      style={{
        background: isDark
          ? 'radial-gradient(ellipse 68% 58% at 50% 52%, rgba(37, 99, 235, 0.16) 0%, rgba(14, 23, 38, 0.72) 55%, #070B14 100%)'
          : 'radial-gradient(ellipse 68% 58% at 50% 52%, rgba(37, 99, 235, 0.08) 0%, rgba(226, 232, 240, 0.45) 55%, #F8FAFC 100%)',
      }}
    />
  );

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className={`${isDark ? 'shader-frame' : 'relative'} pointer-events-none select-none overflow-hidden`}
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        backgroundColor: isDark ? '#070B14' : '#F8FAFC',
        pointerEvents: 'none',
      }}
    >
      {/* Architectural Spatial Micro-Grid */}
      <div
        className={`absolute inset-0 pointer-events-none ${isDark ? 'opacity-20' : 'opacity-65'}`}
        style={{
          backgroundImage: isDark
            ? 'linear-gradient(to right, rgba(56, 189, 248, 0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(56, 189, 248, 0.12) 1px, transparent 1px)'
            : 'linear-gradient(to right, rgba(37, 99, 235, 0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(37, 99, 235, 0.08) 1px, transparent 1px)',
          backgroundSize: '2.75rem 2.75rem',
          maskImage: 'radial-gradient(ellipse 76% 74% at 50% 54%, #000 45%, transparent 100%)',
          WebkitMaskImage: 'radial-gradient(ellipse 76% 74% at 50% 54%, #000 45%, transparent 100%)',
        }}
      />

      {fallbackAtmosphere}

      {!isDark && !liteMode && (
        <div
          aria-hidden="true"
          className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-[56px] pointer-events-none"
          style={{
            background:
              'linear-gradient(90deg, transparent 0%, rgba(37, 99, 235, 0.08) 42%, rgba(14, 165, 233, 0.18) 50%, rgba(37, 99, 235, 0.08) 58%, transparent 100%)',
          }}
        />
      )}

      {renderWebGL && (
        <WebGLErrorBoundary fallback={fallbackAtmosphere}>
          {/* Deep vignette scrim safeguarding foreground typography readability */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              pointerEvents: 'none',
              background:
                'radial-gradient(ellipse 72% 66% at 50% 54%, rgba(7, 11, 20, 0.36) 0%, rgba(7, 11, 20, 0.84) 76%, rgba(7, 11, 20, 0.96) 100%)',
            }}
          />

          {/* Single straight centered vertical LaserCollection spine (pointerEvents="none") */}
          {!liteMode && (
            <div
              className="absolute inset-0 pointer-events-none overflow-hidden"
              style={{ pointerEvents: 'none', opacity: 0.48 }}
            >
              <LaserCollection
                variant="atmospheric-blade"
                speed={0.42}
                size={0.78}
                length={1.25}
                density={0.45}
                opacity={0.82}
                hue={54}
                saturation={0.85}
                brightness={0.72}
                style={{
                  pointerEvents: 'none',
                  background: 'transparent',
                  mixBlendMode: 'screen',
                }}
              />
            </div>
          )}
        </WebGLErrorBoundary>
      )}
    </div>
  );
};
