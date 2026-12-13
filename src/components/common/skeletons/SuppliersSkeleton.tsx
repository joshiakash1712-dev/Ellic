import React from 'react';
import { Skeleton } from './SkeletonBase';

export const SuppliersSkeleton: React.FC = () => {
  return (
    <div
      id="suppliers-skeleton-view"
      className="space-y-6 w-full min-w-0 pb-10"
      aria-busy="true"
      aria-label="Loading Store Suppliers"
    >
      {/* 1. Top Header (matches SupplierManager header) */}
      <div className="p-5 rounded-xl bg-[#121826] border border-slate-800 shadow-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2 flex-wrap">
            <Skeleton variant="rounded" className="w-5 h-5 rounded-md" />
            <Skeleton className="h-6 w-52" />
            <Skeleton className="h-5 w-20 rounded-lg" />
          </div>
          <Skeleton className="h-3.5 w-80 max-w-full" />
        </div>
        <Skeleton className="h-9 w-32 rounded-lg shrink-0" />
      </div>

      {/* 2. Filter & Search Bar */}
      <div className="p-4 rounded-xl bg-[#121826] border border-slate-800 shadow-lg flex flex-col md:flex-row items-center justify-between gap-3">
        <Skeleton className="h-9 w-full flex-1 rounded-lg" />
        <Skeleton className="h-9 w-full md:w-44 rounded-lg shrink-0" />
      </div>

      {/* 3. Suppliers Card Grid */}
      <div className="grid grid-cols-[repeat(auto-fit,minmax(280px,1fr))] gap-3.5 sm:gap-4">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div
            key={i}
            className="p-4 rounded-xl bg-[#121826] border border-slate-800 flex flex-col justify-between space-y-4 shadow-md"
          >
            <div className="space-y-3">
              {/* Name + GSTIN */}
              <div className="flex items-start justify-between gap-2">
                <div className="space-y-1.5 flex-1">
                  <Skeleton className="h-4 w-40 max-w-full" />
                  <Skeleton className="h-3 w-28" />
                </div>
                <Skeleton className="h-5 w-24 rounded-lg shrink-0" />
              </div>

              {/* Contact Info Lines */}
              <div className="space-y-2 pt-2 border-t border-slate-800/80">
                <Skeleton className="h-3 w-32" />
                <Skeleton className="h-3 w-44 max-w-full" />
                <Skeleton className="h-3 w-48 max-w-full" />
              </div>

              {/* Category Chips */}
              <div className="flex gap-1.5 pt-1">
                <Skeleton className="h-5 w-16 rounded-lg" />
                <Skeleton className="h-5 w-20 rounded-lg" />
              </div>
            </div>

            {/* Footer Action Buttons */}
            <div className="flex items-center justify-between pt-2.5 border-t border-slate-800">
              <Skeleton className="h-4 w-24" />
              <div className="flex items-center gap-1.5">
                <Skeleton variant="rounded" className="w-7 h-7 rounded-lg" />
                <Skeleton variant="rounded" className="w-7 h-7 rounded-lg" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
