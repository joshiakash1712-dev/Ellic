import React from 'react';
import { Skeleton } from './SkeletonBase';

export const CRMSkeleton: React.FC = () => {
  return (
    <div
      id="crm-skeleton-view"
      className="space-y-6 w-full min-w-0 pb-10"
      aria-busy="true"
      aria-label="Loading CRM Profiles"
    >
      {/* 1. Module Header & High-Level Actions (matches CustomerCRM header) */}
      <div className="p-5 rounded-xl bg-[#121826] border border-slate-800 shadow-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2 flex-wrap">
            <Skeleton variant="rounded" className="w-5 h-5 rounded-md" />
            <Skeleton className="h-6 w-64 max-w-full" />
            <Skeleton className="h-5 w-20 rounded-lg" />
          </div>
          <Skeleton className="h-3.5 w-80 max-w-full" />
        </div>

        <div className="flex items-center gap-2 flex-wrap w-full sm:w-auto">
          <Skeleton className="h-9 w-36 rounded-lg" />
          <Skeleton className="h-9 w-40 rounded-lg" />
        </div>
      </div>

      {/* 2. Quick Tier Preset Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-hidden pb-1">
        <Skeleton className="h-4 w-20 rounded-md shrink-0" />
        {[110, 155, 130, 140, 150].map((widthPx, idx) => (
          <Skeleton key={idx} className="h-8 rounded-lg shrink-0" style={{ width: `${widthPx}px` }} />
        ))}
      </div>

      {/* 3. Main Grid: Directory (5 cols) + Details Ledger (7 cols) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 sm:gap-6">
        {/* Left Column: Customer Directory */}
        <div className="xl:col-span-5 p-4 rounded-xl bg-[#121826] border border-slate-800 shadow-lg space-y-3">
          <div className="flex items-center justify-between gap-2">
            <Skeleton className="h-9 flex-1 rounded-lg" />
            <Skeleton className="h-9 w-24 rounded-lg shrink-0" />
          </div>

          <div className="space-y-2">
            {[1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className="p-3.5 rounded-xl bg-[#0A0E1A]/70 border border-slate-800 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <Skeleton variant="rounded" className="w-4 h-4 rounded shrink-0" />
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <Skeleton className="h-3.5 w-32 max-w-full" />
                    <div className="flex items-center gap-2">
                      <Skeleton className="h-2.5 w-20" />
                      <Skeleton className="h-3.5 w-20 rounded-md" />
                    </div>
                    <Skeleton className="h-2.5 w-28" />
                  </div>
                </div>
                <div className="space-y-1.5 shrink-0 text-right">
                  <Skeleton className="h-3.5 w-16 ml-auto" />
                  <Skeleton className="h-2.5 w-14 ml-auto" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Active Customer Profile & Template Customizer */}
        <div className="xl:col-span-7 p-5 rounded-xl bg-[#121826] border border-slate-800 shadow-lg space-y-5">
          {/* Profile Top Summary */}
          <div className="flex items-start justify-between border-b border-slate-800 pb-4 flex-wrap gap-3">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Skeleton className="h-5 w-40" />
                <Skeleton className="h-5 w-24 rounded-lg" />
              </div>
              <div className="flex items-center gap-3">
                <Skeleton className="h-3.5 w-28" />
                <Skeleton className="h-3.5 w-36" />
              </div>
            </div>
            <Skeleton className="h-9 w-36 rounded-lg" />
          </div>

          {/* Assigned Invoice Template Card */}
          <div className="p-4 rounded-xl bg-[#0A0E1A] border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <Skeleton className="h-3.5 w-48" />
              <Skeleton className="h-3 w-28" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Skeleton className="h-2.5 w-32" />
                <Skeleton className="h-8 w-full rounded-lg" />
              </div>
              <div className="space-y-1.5">
                <Skeleton className="h-2.5 w-32" />
                <Skeleton className="h-8 w-full rounded-lg" />
              </div>
            </div>
            <Skeleton className="h-10 w-full rounded-lg" />
          </div>

          {/* Stats Grid (Credit, Loyalty, Spent) */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[1, 2, 3].map((stat) => (
              <div key={stat} className="p-3 rounded-xl bg-[#0A0E1A]/80 border border-slate-800 space-y-1.5 flex flex-col items-center">
                <Skeleton className="h-2.5 w-24" />
                <Skeleton className="h-5 w-20" />
              </div>
            ))}
          </div>

          {/* Purchase History & Khata Ledger */}
          <div className="space-y-2.5">
            <Skeleton className="h-3.5 w-44" />
            {[1, 2, 3].map((tx) => (
              <div key={tx} className="p-3 rounded-xl bg-[#0A0E1A]/70 border border-slate-800 flex items-center justify-between gap-3">
                <div className="space-y-1">
                  <Skeleton className="h-3.5 w-32" />
                  <Skeleton className="h-2.5 w-24" />
                </div>
                <Skeleton className="h-4 w-16" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
