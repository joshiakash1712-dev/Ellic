import fs from 'node:fs';
import path from 'node:path';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import {
  DashboardSkeleton,
  POSSkeleton,
  InventorySkeleton,
  CRMSkeleton,
  SuppliersSkeleton,
  ReportsSkeleton,
  EmployeesSkeleton,
  TemplatesSkeleton,
  CrewSalesSkeleton,
  WholesalerSkeleton,
  CustomerPortalSkeleton,
  AdminPanelSkeleton,
  JourneyMapSkeleton
} from '../components/common/skeletons';

const ROOT_DIR = process.cwd();

describe('Section Skeleton Loaders & Smooth Fade-In Transitions', () => {
  it('renders every section skeleton with aria-busy="true" and zero loading spinners', () => {
    const sections = [
      { name: 'DashboardSkeleton', Component: DashboardSkeleton },
      { name: 'POSSkeleton', Component: POSSkeleton },
      { name: 'InventorySkeleton', Component: InventorySkeleton },
      { name: 'CRMSkeleton', Component: CRMSkeleton },
      { name: 'SuppliersSkeleton', Component: SuppliersSkeleton },
      { name: 'ReportsSkeleton', Component: ReportsSkeleton },
      { name: 'EmployeesSkeleton', Component: EmployeesSkeleton },
      { name: 'TemplatesSkeleton', Component: TemplatesSkeleton },
      { name: 'CrewSalesSkeleton', Component: CrewSalesSkeleton },
      { name: 'WholesalerSkeleton', Component: WholesalerSkeleton },
      { name: 'CustomerPortalSkeleton', Component: CustomerPortalSkeleton },
      { name: 'AdminPanelSkeleton', Component: AdminPanelSkeleton },
      { name: 'JourneyMapSkeleton', Component: JourneyMapSkeleton }
    ];

    for (const { name, Component } of sections) {
      const html = renderToStaticMarkup(React.createElement(Component));
      expect(html, `${name} should set aria-busy="true"`).toContain('aria-busy="true"');
      expect(html, `${name} should not contain animate-spin spinner`).not.toContain('animate-spin');
      expect(html, `${name} should render skeleton shimmer blocks`).toContain('skeleton');
    }
  });

  it('replaces pre-hydration and auth splash spinners with wireframe skeletons', () => {
    const indexHtml = fs.readFileSync(path.join(ROOT_DIR, 'index.html'), 'utf-8');
    const authContext = fs.readFileSync(path.join(ROOT_DIR, 'src/context/AuthContext.tsx'), 'utf-8');

    expect(indexHtml).toContain('ellix-ssr-skeleton');
    expect(indexHtml).not.toContain('ellix-ssr-spinner');

    expect(authContext).toContain('ellix-ssr-skeleton');
    expect(authContext).toContain('ellix-auth-loading-compact');
    expect(authContext).not.toContain('ellix-ssr-spinner');
  });

  it('defines opacity-only .ellix-fade-in animation with reduced-motion support', () => {
    const css = fs.readFileSync(path.join(ROOT_DIR, 'src/index.css'), 'utf-8');
    expect(css).toContain('@keyframes ellixFadeInSmooth');
    expect(css).toContain('.ellix-fade-in');
    expect(css).toMatch(/@media\s*\(prefers-reduced-motion:\s*reduce\)/);
  });

  it('routes App.tsx Suspense fallbacks to matching section skeletons and removes section spinners', () => {
    const appTsx = fs.readFileSync(path.join(ROOT_DIR, 'src/App.tsx'), 'utf-8');
    expect(appTsx).toContain('fallback={getSectionSuspenseFallback()}');
    expect(appTsx).not.toContain('fallback={<AuthLoadingScreen label="Loading workspace..." compact />}');

    const sectionFiles = [
      'src/components/retailer/RetailerDashboard.tsx',
      'src/components/retailer/BillingPOS.tsx',
      'src/components/retailer/InventoryManager.tsx',
      'src/components/retailer/CustomerCRM.tsx',
      'src/components/retailer/SupplierManager.tsx',
      'src/components/retailer/ReportsAnalytics.tsx',
      'src/components/retailer/EmployeeRoles.tsx',
      'src/components/retailer/InvoiceTemplates.tsx',
      'src/components/retailer/CrewSales.tsx',
      'src/components/wholesaler/WholesalerPortal.tsx',
      'src/components/customer/CustomerPortal.tsx',
      'src/components/admin/AdminPanel.tsx',
      'src/components/research/CustomerJourneyMap.tsx'
    ];

    for (const relPath of sectionFiles) {
      const content = fs.readFileSync(path.join(ROOT_DIR, relPath), 'utf-8');
      expect(content, `${relPath} should apply ellix-fade-in when ready`).toContain('ellix-fade-in');
    }

    const adminClients = fs.readFileSync(path.join(ROOT_DIR, 'src/components/admin/AdminClients.tsx'), 'utf-8');
    expect(adminClients).not.toContain('Loading admin roster from secure server...');
    expect(adminClients).toContain('aria-label="Loading admin roster"');
  });
});
