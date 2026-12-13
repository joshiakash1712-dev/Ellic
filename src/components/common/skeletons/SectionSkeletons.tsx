import React from 'react';
import { Skeleton } from './SkeletonBase';

export const EmployeesSkeleton: React.FC = () => (
  <div
    id="employees-skeleton-view"
    className="space-y-6 w-full min-w-0 pb-10"
    aria-busy="true"
    aria-label="Loading Store Crew & Roles"
  >
    {/* Header */}
    <div className="p-5 rounded-xl bg-[#121826] border border-slate-800 shadow-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <Skeleton variant="rounded" className="w-5 h-5 rounded-md" />
          <Skeleton className="h-6 w-56" />
        </div>
        <Skeleton className="h-3.5 w-72 max-w-full" />
      </div>
      <Skeleton className="h-9 w-36 rounded-lg shrink-0" />
    </div>

    {/* Crew Directory Table */}
    <div className="p-5 rounded-xl bg-[#121826] border border-slate-800 shadow-lg space-y-4 overflow-hidden">
      <div className="grid grid-cols-12 gap-3 pb-3 border-b border-slate-800">
        <Skeleton className="h-3 col-span-3 w-24" />
        <Skeleton className="h-3 col-span-2 w-16" />
        <Skeleton className="h-3 col-span-3 w-20" />
        <Skeleton className="h-3 col-span-2 w-24" />
        <Skeleton className="h-3 col-span-2 w-20 ml-auto" />
      </div>
      <div className="divide-y divide-slate-800/60">
        {[1, 2, 3, 4, 5].map((r) => (
          <div key={r} className="py-3.5 grid grid-cols-12 gap-3 items-center">
            <div className="col-span-3 flex items-center gap-2">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-4 w-16 rounded-lg hidden sm:block" />
            </div>
            <Skeleton className="h-4 col-span-2 w-16" />
            <div className="col-span-3 space-y-1">
              <Skeleton className="h-3 w-36 max-w-full" />
              <Skeleton className="h-2.5 w-24" />
            </div>
            <div className="col-span-2 flex gap-1">
              <Skeleton className="h-5 w-14 rounded" />
              <Skeleton className="h-5 w-14 rounded" />
            </div>
            <div className="col-span-2 flex justify-end gap-2">
              <Skeleton className="h-7 w-16 rounded-lg" />
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>
);

export const TemplatesSkeleton: React.FC = () => (
  <div
    id="templates-skeleton-view"
    className="space-y-6 w-full min-w-0 pb-10"
    aria-busy="true"
    aria-label="Loading Invoice Templates"
  >
    {/* Module Header */}
    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl">
      <div className="space-y-2">
        <div className="flex items-center gap-2 flex-wrap">
          <Skeleton variant="rounded" className="w-6 h-6 rounded-md" />
          <Skeleton className="h-6 w-56" />
          <Skeleton className="h-5 w-28 rounded-full" />
        </div>
        <Skeleton className="h-3.5 w-96 max-w-full" />
      </div>
      <div className="flex items-center gap-2.5 flex-wrap">
        <Skeleton className="h-9 w-40 rounded-xl" />
        <Skeleton className="h-9 w-44 rounded-xl" />
        <Skeleton className="h-9 w-40 rounded-xl" />
      </div>
    </div>

    {/* Segment Filter Bar */}
    <div className="flex items-center justify-between gap-3 overflow-x-hidden">
      <div className="flex items-center gap-2">
        {[64, 110, 128, 112, 96].map((w, idx) => (
          <Skeleton key={idx} className="h-9 rounded-xl shrink-0" style={{ width: `${w}px` }} />
        ))}
      </div>
      <Skeleton className="hidden md:block h-8 w-72 rounded-xl" />
    </div>

    {/* Templates Grid */}
    <div className="grid grid-cols-[repeat(auto-fit,minmax(280px,1fr))] gap-4">
      {[1, 2, 3, 4, 5, 6].map((i) => (
        <div
          key={i}
          className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl flex flex-col justify-between space-y-4 relative overflow-hidden"
        >
          <Skeleton className="h-1.5 w-full rounded-none absolute top-0 left-0 right-0" />
          <div className="space-y-3 pt-1">
            <div className="flex items-start justify-between gap-2">
              <div className="space-y-2">
                <Skeleton className="h-5 w-24 rounded" />
                <Skeleton className="h-4 w-44" />
              </div>
              <Skeleton className="h-6 w-16 rounded-lg" />
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-slate-800/80">
              <div className="flex items-center gap-2">
                <Skeleton variant="circular" className="w-4 h-4" />
                <Skeleton variant="circular" className="w-4 h-4" />
                <Skeleton className="h-3 w-16" />
              </div>
              <Skeleton className="h-3 w-20" />
            </div>
            <div className="grid grid-cols-2 gap-1.5 p-2.5 rounded-xl bg-slate-950 border border-slate-800/80">
              <Skeleton className="h-3 w-20" />
              <Skeleton className="h-3 w-20" />
              <Skeleton className="h-3 w-20" />
              <Skeleton className="h-3 w-20" />
            </div>
          </div>
          <div className="flex items-center justify-between pt-2 border-t border-slate-800">
            <Skeleton className="h-8 w-24 rounded-lg" />
            <div className="flex gap-1.5">
              <Skeleton variant="rounded" className="w-8 h-8 rounded-lg" />
              <Skeleton variant="rounded" className="w-8 h-8 rounded-lg" />
            </div>
          </div>
        </div>
      ))}
    </div>
  </div>
);

export const CrewSalesSkeleton: React.FC = () => (
  <div
    id="crew-sales-skeleton-view"
    className="space-y-6 w-full min-w-0 pb-10"
    aria-busy="true"
    aria-label="Loading Shift Sales"
  >
    {/* Header + Date Tabs */}
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#121826] p-4 sm:p-5 rounded-xl border border-slate-800 shadow-lg">
      <div className="space-y-2">
        <Skeleton className="h-3.5 w-48" />
        <Skeleton className="h-7 w-56" />
        <Skeleton className="h-3.5 w-64" />
      </div>
      <div className="flex items-center gap-1.5 bg-[#0A0E1A] p-1 rounded-lg border border-slate-800">
        {[58, 72, 82, 76, 44].map((w, idx) => (
          <Skeleton key={idx} className="h-7 rounded-lg" style={{ width: `${w}px` }} />
        ))}
      </div>
    </div>

    {/* 3 KPI Cards */}
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {[1, 2, 3].map((k) => (
        <div key={k} className="bg-[#121826] border border-slate-800 p-5 rounded-xl shadow-lg space-y-2.5">
          <div className="flex items-center justify-between">
            <Skeleton className="h-3 w-28" />
            <Skeleton variant="rounded" className="w-8 h-8 rounded-lg" />
          </div>
          <Skeleton className="h-8 w-28" />
          <Skeleton className="h-3 w-36" />
        </div>
      ))}
    </div>

    {/* Search Bar */}
    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-[#121826] p-3.5 rounded-xl border border-slate-800 shadow-lg">
      <Skeleton className="h-9 w-full sm:w-80 rounded-lg" />
      <Skeleton className="h-4 w-32" />
    </div>

    {/* Sales Table */}
    <div className="bg-[#121826] rounded-xl border border-slate-800 overflow-hidden shadow-lg p-4 space-y-3">
      {[1, 2, 3, 4, 5].map((r) => (
        <div key={r} className="py-3 grid grid-cols-12 gap-3 items-center border-b border-slate-800/60 last:border-0">
          <Skeleton className="h-4 col-span-2 w-24" />
          <Skeleton className="h-3.5 col-span-2 w-24" />
          <Skeleton className="h-4 col-span-3 w-32" />
          <Skeleton className="h-3.5 col-span-2 w-16" />
          <Skeleton className="h-4 col-span-1 w-14" />
          <Skeleton className="h-8 col-span-2 w-20 ml-auto rounded-lg" />
        </div>
      ))}
    </div>
  </div>
);

export const WholesalerSkeleton: React.FC = () => (
  <div
    id="wholesaler-skeleton-view"
    className="space-y-6 w-full min-w-0 pb-10"
    aria-busy="true"
    aria-label="Loading Wholesaler Portal"
  >
    {/* Header Banner */}
    <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <Skeleton className="h-5 w-36 rounded" />
          <Skeleton className="h-4 w-32" />
        </div>
        <Skeleton className="h-7 w-64 max-w-full" />
        <Skeleton className="h-3.5 w-80 max-w-full" />
      </div>
      <div className="p-3 rounded-xl bg-slate-800/80 border border-slate-700 space-y-1.5 w-36">
        <Skeleton className="h-3 w-24 ml-auto" />
        <Skeleton className="h-6 w-20 ml-auto" />
      </div>
    </div>

    {/* Module Tabs */}
    <div className="flex bg-slate-900 p-1.5 rounded-2xl border border-slate-800 gap-2 flex-wrap sm:flex-nowrap">
      {[1, 2, 3, 4].map((t) => (
        <Skeleton key={t} className="h-10 flex-1 min-w-[140px] rounded-xl" />
      ))}
    </div>

    {/* Auto-Restock Suggestions Card */}
    <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl space-y-4">
      <div className="flex items-center justify-between">
        <Skeleton className="h-4 w-60" />
        <Skeleton className="h-4 w-24" />
      </div>
      <div className="space-y-3">
        {[1, 2].map((req) => (
          <div key={req} className="p-4 rounded-xl bg-slate-800/60 border border-slate-700/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="space-y-2">
              <Skeleton className="h-4 w-48" />
              <Skeleton className="h-3 w-64 max-w-full" />
            </div>
            <Skeleton className="h-9 w-40 rounded-xl shrink-0" />
          </div>
        ))}
      </div>
    </div>

    {/* Dispatch Table Card */}
    <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl space-y-4">
      <Skeleton className="h-4 w-64" />
      <div className="space-y-3">
        {[1, 2, 3].map((row) => (
          <Skeleton key={row} className="h-14 w-full rounded-xl" />
        ))}
      </div>
    </div>
  </div>
);

export const CustomerPortalSkeleton: React.FC = () => (
  <div
    id="customer-portal-skeleton-view"
    className="space-y-6 w-full min-w-0 pb-10"
    aria-busy="true"
    aria-label="Loading Customer Storefront"
  >
    {/* Customer Hero Banner */}
    <div className="p-6 rounded-3xl bg-slate-900 border border-sky-500/20 shadow-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
      <div className="space-y-2.5 max-w-xl w-full">
        <div className="flex items-center gap-2">
          <Skeleton className="h-5 w-32 rounded-full" />
          <Skeleton className="h-3.5 w-40" />
        </div>
        <Skeleton className="h-8 w-80 max-w-full rounded-xl" />
        <Skeleton className="h-3.5 w-96 max-w-full" />
      </div>
      <div className="p-3 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center gap-2.5 w-48">
        <Skeleton variant="circular" className="w-6 h-6 shrink-0" />
        <div className="space-y-1 flex-1">
          <Skeleton className="h-2.5 w-20" />
          <Skeleton className="h-4 w-28" />
        </div>
      </div>
    </div>

    {/* Search & Mode Tabs */}
    <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl flex flex-col md:flex-row items-center justify-between gap-3">
      <Skeleton className="h-10 w-full flex-1 rounded-xl" />
      <div className="flex items-center gap-1.5 w-full md:w-auto">
        <Skeleton className="h-9 w-28 rounded-lg flex-1 md:flex-none" />
        <Skeleton className="h-9 w-28 rounded-lg flex-1 md:flex-none" />
        <Skeleton className="h-9 w-28 rounded-lg flex-1 md:flex-none" />
      </div>
    </div>

    {/* Product Grid */}
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {[1, 2, 3, 4, 5, 6].map((p) => (
        <div key={p} className="p-4 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-3">
          <Skeleton className="h-40 w-full rounded-xl" />
          <div className="space-y-2">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-5 w-28 rounded" />
          </div>
          <div className="pt-2 border-t border-slate-800 flex items-center justify-between">
            <Skeleton className="h-6 w-16" />
            <Skeleton className="h-9 w-28 rounded-xl" />
          </div>
        </div>
      ))}
    </div>
  </div>
);

export const AdminPanelSkeleton: React.FC = () => (
  <div
    id="admin-skeleton-view"
    className="space-y-6 max-w-7xl mx-auto pb-12"
    aria-busy="true"
    aria-label="Loading Admin Operations Console"
  >
    {/* Top Enterprise Banner & Cluster Stats */}
    <div className="p-5 sm:p-6 rounded-xl bg-[#121826] border border-slate-800 shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-6">
      <div className="flex items-center gap-3 flex-1">
        <Skeleton variant="rounded" className="w-11 h-11 rounded-xl shrink-0" />
        <div className="space-y-2 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <Skeleton className="h-6 w-60 max-w-full" />
            <Skeleton className="h-5 w-28 rounded-lg" />
          </div>
          <Skeleton className="h-3.5 w-80 max-w-full" />
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 shrink-0">
        {[1, 2, 3, 4].map((s) => (
          <div key={s} className="p-3 rounded-xl bg-[#0A0E1A]/80 border border-slate-800 w-28 space-y-1.5">
            <Skeleton className="h-2.5 w-16" />
            <Skeleton className="h-5 w-20" />
          </div>
        ))}
      </div>
    </div>

    {/* Sub-Navigation Tabs */}
    <div className="flex items-center gap-1.5 p-1.5 rounded-xl bg-[#121826] border border-slate-800 shadow-lg overflow-x-hidden">
      {[130, 150, 135, 145, 120, 110].map((w, idx) => (
        <Skeleton key={idx} className="h-9 rounded-lg shrink-0" style={{ width: `${w}px` }} />
      ))}
    </div>

    {/* Overview KPI Cards */}
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {[1, 2, 3, 4].map((k) => (
        <div key={k} className="p-4 rounded-xl bg-[#121826] border border-slate-800 space-y-2.5">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-7 w-28" />
          <Skeleton className="h-3 w-32" />
        </div>
      ))}
    </div>

    {/* Overview Panels */}
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <Skeleton className="lg:col-span-7 h-72 rounded-xl" />
      <Skeleton className="lg:col-span-5 h-72 rounded-xl" />
    </div>
  </div>
);

export const JourneyMapSkeleton: React.FC = () => (
  <div
    id="journey-map-skeleton-view"
    className="space-y-6 w-full min-w-0 pb-10"
    aria-busy="true"
    aria-label="Loading Customer Journey Map"
  >
    <div className="p-5 sm:p-6 rounded-2xl bg-[#121826] border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div className="space-y-2">
        <Skeleton className="h-6 w-64 max-w-full" />
        <Skeleton className="h-3.5 w-80 max-w-full" />
      </div>
      <div className="flex items-center gap-2">
        <Skeleton className="h-9 w-28 rounded-xl" />
        <Skeleton className="h-9 w-28 rounded-xl" />
        <Skeleton className="h-9 w-28 rounded-xl" />
      </div>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
      {[1, 2, 3, 4, 5].map((stage) => (
        <div key={stage} className="p-4 rounded-2xl bg-[#121826] border border-slate-800 space-y-3">
          <Skeleton className="h-5 w-28" />
          <Skeleton className="h-3 w-20" />
          <div className="space-y-2 pt-2">
            <Skeleton className="h-20 w-full rounded-xl" />
            <Skeleton className="h-20 w-full rounded-xl" />
          </div>
        </div>
      ))}
    </div>
  </div>
);
