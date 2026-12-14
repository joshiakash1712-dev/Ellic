import React from 'react';
import { useSafeTheme } from '../../context/ThemeContext';

export interface SpiralCentralPoleProps {
  /** Normalized spiral progress 0..(total-1) to animate collar highlight ring subtly without moving the pole itself */
  progress?: number;
  compact?: boolean;
}

/**
 * Stationary Architectural Central Vertical Cylindrical Pole
 *
 * Fixed dead center of the 3D helical showcase. Both the Left Dial Panel
 * and Right Workflow Simulator revolve together as a paired assembly around this
 * immutable axis, passing in front (z > 0) when settled and curving behind (z < 0)
 * during entrance and exit. Strictly stationary — zero cursor tracking.
 */
export const SpiralCentralPole: React.FC<SpiralCentralPoleProps> = ({
  progress = 0,
  compact = false,
}) => {
  const theme = useSafeTheme();
  const isDark = theme === 'dark';
  const pulseOffset = ((progress % 1) + 1) % 1;
  const collarY = 20 + pulseOffset * 60;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none absolute inset-y-0 left-1/2 flex flex-col items-center justify-center"
      style={{
        width: compact ? '20px' : '28px',
        transform: 'translate3d(-50%, 0, 0px)',
        zIndex: 24,
      }}
    >
      {/* Subtle Vertical Spine Halo */}
      <div
        className="absolute inset-y-0 left-1/2 -translate-x-1/2 pointer-events-none"
        style={{
          width: compact ? '14px' : '22px',
          background: isDark
            ? 'linear-gradient(180deg, transparent 0%, rgba(56, 189, 248, 0.14) 18%, rgba(37, 99, 235, 0.22) 50%, rgba(56, 189, 248, 0.14) 82%, transparent 100%)'
            : 'linear-gradient(180deg, transparent 0%, rgba(37, 99, 235, 0.12) 18%, rgba(14, 165, 233, 0.18) 50%, rgba(37, 99, 235, 0.12) 82%, transparent 100%)',
          filter: 'blur(6px)',
        }}
      />

      {/* Continuous Single-Line Central Axis Shaft */}
      <div
        className="relative h-full overflow-hidden"
        style={{
          width: compact ? '2px' : '3px',
          background: isDark
            ? 'linear-gradient(180deg, rgba(56, 189, 248, 0.08) 0%, rgba(56, 189, 248, 0.55) 18%, rgba(186, 230, 253, 0.92) 50%, rgba(56, 189, 248, 0.55) 82%, rgba(56, 189, 248, 0.08) 100%)'
            : 'linear-gradient(180deg, rgba(37, 99, 235, 0.08) 0%, rgba(37, 99, 235, 0.52) 18%, rgba(2, 132, 199, 0.85) 50%, rgba(37, 99, 235, 0.52) 82%, rgba(37, 99, 235, 0.08) 100%)',
          boxShadow: isDark
            ? '0 0 14px rgba(56, 189, 248, 0.45)'
            : '0 0 12px rgba(37, 99, 235, 0.25)',
        }}
      >
        {/* Orbit Phase Pulse Node riding cleanly along the centerline */}
        <div
          className="absolute inset-x-0 h-5 rounded-full transition-all duration-150 ease-out"
          style={{
            top: `${collarY}%`,
            background: isDark
              ? 'linear-gradient(180deg, transparent, rgba(224, 242, 254, 0.98), transparent)'
              : 'linear-gradient(180deg, transparent, rgba(56, 189, 248, 0.95), transparent)',
            boxShadow: isDark
              ? '0 0 10px rgba(56, 189, 248, 0.9)'
              : '0 0 8px rgba(37, 99, 235, 0.65)',
          }}
        />
      </div>
    </div>
  );
};
