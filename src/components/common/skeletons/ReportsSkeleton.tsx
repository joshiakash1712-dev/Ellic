import React from 'react';
import { Skeleton } from './SkeletonBase';

export const ReportsSkeleton: React.FC = () => {
  return (
    <div
      id="reports-skeleton-view"
      className="space-y-6 w-full min-w-0 pb-10"
      aria-busy="true"
      aria-label="Loading Store Reports"
    >
      {/* 1. Top Banner & Multi-Format Export Command Center */}
      <div className="p-5 sm:p-6 rounded-xl bg-[#121826] border border-slate-800 shadow-lg flex flex-col lg:flex-row items-start lg:items-center justify-between gap-5">
        <div className="space-y-2 flex-1 min-w-0">
          <div className="flex items-center gap-2.5">
            <Skeleton variant="rounded" className="w-9 h-9 rounded-lg shrink-0" />
            <Skeleton className="h-6 w-64 max-w-full" />
          </div>
          <Skeleton className="h-3.5 w-96 max-w-full" />
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Skeleton className="h-9 w-48 rounded-lg" />
          <Skeleton className="h-9 w-44 rounded-lg" />
          <Skeleton className="h-9 w-32 rounded-lg" />
        </div>
      </div>

      {/* 2. Sub-module Tabs & Date Period Filter Pills */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-[#121826] p-2 rounded-xl border border-slate-800 shadow-lg">
        <div className="flex flex-wrap sm:flex-nowrap gap-1.5 flex-1">
          {[1, 2, 3, 4, 5].map((t) => (
            <Skeleton key={t} className="h-9 flex-1 min-w-[110px] rounded-lg" />
          ))}
        </div>
        <div className="flex flex-col gap-2 shrink-0">
          <div className="flex items-center gap-1 overflow-x-hidden">
            {[56, 68, 76, 68, 72, 72, 60, 56].map((w, idx) => (
              <Skeleton key={idx} className="h-7 rounded-lg shrink-0" style={{ width: `${w}px` }} />
            ))}
          </div>
          <Skeleton className="h-3.5 w-44" />
        </div>
      </div>

      {/* 3. High-Level Executive KPI Strip (4 Cards) */}
      <div className="grid grid-cols-[repeat(auto-fit,minmax(210px,1fr))] gap-3.5 sm:gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="p-4 rounded-xl glass-panel shadow-lg space-y-2.5 border border-slate-800/80">
            <div className="flex items-center justify-between">
              <Skeleton className="h-3.5 w-28" />
              <Skeleton variant="circular" className="w-4 h-4 shrink-0" />
            </div>
            <Skeleton className="h-7 w-28" />
            <Skeleton className="h-3 w-36" />
          </div>
        ))}
      </div>

      {/* 4. Charts Row: Payment Distribution & Category Valuation */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 p-5 rounded-xl bg-[#121826] border border-slate-800 shadow-lg space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-1.5">
              <Skeleton className="h-4 w-48" />
              <Skeleton className="h-3 w-56 max-w-full" />
            </div>
            <Skeleton className="h-8 w-16 rounded-lg" />
          </div>
          <div className="h-56 w-full pt-4 flex items-end justify-between gap-4 px-4 pb-2 border-b border-slate-800/70">
            {[65, 85, 45, 55, 35].map((h, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                <div
                  className="w-full max-w-[42px] bg-slate-200/80 dark:bg-slate-800/70 rounded-t-lg animate-pulse"
                  style={{ height: `${h}%` }}
                />
                <Skeleton className="h-2.5 w-10" />
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6 p-5 rounded-xl bg-[#121826] border border-slate-800 shadow-lg space-y-4 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div className="space-y-1.5">
              <Skeleton className="h-4 w-48" />
              <Skeleton className="h-3 w-56 max-w-full" />
            </div>
            <Skeleton className="h-8 w-16 rounded-lg" />
          </div>
          <div className="flex items-center justify-center py-4">
            <Skeleton variant="circular" className="w-36 h-36" />
          </div>
          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-800">
            {[1, 2, 3, 4].map((l) => (
              <div key={l} className="flex items-center gap-2">
                <Skeleton variant="circular" className="w-2.5 h-2.5 shrink-0" />
                <Skeleton className="h-3 w-28" />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 5. Recent POS Billing Invoices Table */}
      <div className="p-5 rounded-xl bg-[#121826] border border-slate-800 shadow-lg space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="space-y-1.5">
            <Skeleton className="h-4 w-44" />
            <Skeleton className="h-3 w-56" />
          </div>
          <Skeleton className="h-8 w-24 rounded-lg" />
        </div>
        <div className="space-y-2.5">
          {[1, 2, 3, 4].map((row) => (
            <div key={row} className="p-3 rounded-lg bg-[#0A0E1A]/60 border border-slate-800/80 grid grid-cols-12 gap-3 items-center">
              <Skeleton className="h-3.5 col-span-3" />
              <Skeleton className="h-3.5 col-span-3" />
              <Skeleton className="h-3.5 col-span-2" />
              <Skeleton className="h-3.5 col-span-2" />
              <Skeleton className="h-3.5 col-span-2 ml-auto w-14" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
