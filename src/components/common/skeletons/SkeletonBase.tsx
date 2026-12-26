import React from 'react';

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  className?: string;
  variant?: 'rectangular' | 'circular' | 'rounded';
}

export const Skeleton: React.FC<SkeletonProps> = ({
  className = '',
  variant = 'rounded',
  ...props
}) => {
  const variantClasses = {
    circular: 'rounded-full',
    rounded: 'rounded-xl',
    rectangular: 'rounded-none'
  }[variant];

  return (
    <div
      aria-hidden="true"
      className={`relative overflow-hidden bg-muted animate-pulse ${variantClasses} ${className}`}
      {...props}
    >
      {/* Shimmer gradient wave reflection */}
      <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-foreground/10 dark:via-foreground/5 to-transparent animate-[shimmer_2s_infinite]" />
    </div>
  );
};
