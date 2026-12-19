import { describe, it, expect, vi, afterEach } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import fs from 'node:fs';
import path from 'node:path';
import {
  acquireModalScrollLock,
  releaseModalScrollLock,
} from '../components/landing/modals/MarketingModal';
import { BusinessCategorySelector } from '../components/common/BusinessCategorySelector';
import { MAIN_BUSINESS_CATEGORIES, WORKING_MODELS } from '../data/businessCategories';

const originalWindow = (globalThis as any).window;
const originalDocument = (globalThis as any).document;

describe('Get Started Onboarding Popup — Viewport Fit & Background Scroll Lock', () => {
  afterEach(() => {
    (globalThis as any).window = originalWindow;
    (globalThis as any).document = originalDocument;
  });

  it('locks both html and body scroll, preserves scrollY, survives repeated & overlapping cycles, and restores styles cleanly', () => {
    const scrollToSpy = vi.fn();
    const htmlStyle: Record<string, string> = { overflow: '', overscrollBehavior: '', scrollBehavior: 'smooth' };
    const bodyStyle: Record<string, string> = {
      overflow: 'visible',
      position: 'relative',
      top: '',
      left: '',
      right: '',
      width: '100%',
      overscrollBehavior: '',
    };
    const dataset: Record<string, string> = {};

    (globalThis as any).window = {
      scrollY: 642,
      pageYOffset: 642,
      scrollTo: scrollToSpy,
    };
    (globalThis as any).document = {
      documentElement: { style: htmlStyle, dataset, scrollTop: 642 },
      body: { style: bodyStyle },
    };

    // Cycle 1: Open modal -> background locked
    acquireModalScrollLock();
    expect(dataset.modalOpen).toBe('true');
    expect(htmlStyle.overflow).toBe('hidden');
    expect(htmlStyle.overscrollBehavior).toBe('none');
    expect(bodyStyle.overflow).toBe('hidden');
    expect(bodyStyle.overscrollBehavior).toBe('none');
    expect(bodyStyle.position).toBe('fixed');
    expect(bodyStyle.top).toBe('-642px');

    // Overlapping modal switch (e.g. SignIn -> GetStarted): lock count = 2
    acquireModalScrollLock();
    releaseModalScrollLock();
    // Still locked while second modal remains open!
    expect(dataset.modalOpen).toBe('true');
    expect(bodyStyle.position).toBe('fixed');
    expect(scrollToSpy).not.toHaveBeenCalled();

    // Final close -> restores original styles & exact scrollY without smooth jump
    releaseModalScrollLock();
    expect(dataset.modalOpen).toBeUndefined();
    expect(htmlStyle.overflow).toBe('');
    expect(htmlStyle.overscrollBehavior).toBe('');
    expect(bodyStyle.overflow).toBe('visible');
    expect(bodyStyle.position).toBe('relative');
    expect(bodyStyle.top).toBe('');
    expect(scrollToSpy).toHaveBeenCalledWith({ top: 642, left: 0, behavior: 'instant' });

    // Cycle 2: Repeated open/close works identically at a different scroll offset
    scrollToSpy.mockClear();
    (globalThis as any).window.scrollY = 1280;
    acquireModalScrollLock();
    expect(bodyStyle.top).toBe('-1280px');
    releaseModalScrollLock();
    expect(scrollToSpy).toHaveBeenCalledWith({ top: 1280, left: 0, behavior: 'instant' });
  });

  it('renders all 10 Main Categories and 5 Working Models without internal scrollbars in viewportFit mode', () => {
    const html = renderToStaticMarkup(
      React.createElement(BusinessCategorySelector, {
        idPrefix: 'test-bcat',
        value: null,
        onChange: () => {},
        viewportFit: true,
        showWorkingModel: true,
      })
    );

    // Every main category and working model is present and untruncated
    for (const cat of MAIN_BUSINESS_CATEGORIES) {
      expect(html).toContain(cat.name.replace(/&/g, '&amp;'));
    }
    for (const wm of WORKING_MODELS) {
      expect(html).toContain(wm.label.replace(/&/g, '&amp;'));
    }

    // 5x2 desktop grid for the 10 categories and single 5-column desktop row for working models
    expect(html).toContain('lg:grid-cols-5');
    // No internal scrollbar limits on the category grid in viewportFit mode
    expect(html).not.toContain('max-h-72');
    expect(html).not.toContain('max-h-64');
    expect(html).not.toContain('max-h-56');
    expect(html).not.toContain('line-clamp-2');
  });

  it('preserves standard compact scrollable mode for Settings and Admin dialogs', () => {
    const html = renderToStaticMarkup(
      React.createElement(BusinessCategorySelector, {
        idPrefix: 'settings-bcat',
        value: null,
        onChange: () => {},
        compact: true,
      })
    );

    expect(html).toContain('max-h-72 overflow-y-auto');
  });

  it('wires non-passive wheel/touch listeners in MarketingModal and modalOpen guards in landing scroll hooks', () => {
    const marketingModalSrc = fs.readFileSync(
      path.resolve(process.cwd(), 'src/components/landing/modals/MarketingModal.tsx'),
      'utf8'
    );
    const getStartedSrc = fs.readFileSync(
      path.resolve(process.cwd(), 'src/components/landing/modals/GetStartedModal.tsx'),
      'utf8'
    );
    const spiralSrc = fs.readFileSync(
      path.resolve(process.cwd(), 'src/hooks/useSpiralScroll.ts'),
      'utf8'
    );
    const cardWheelSrc = fs.readFileSync(
      path.resolve(process.cwd(), 'src/hooks/useCardWheelScroll.ts'),
      'utf8'
    );

    expect(marketingModalSrc).toContain("addEventListener('wheel', handleWheel, { passive: false })");
    expect(marketingModalSrc).toContain("addEventListener('touchmove', handleTouchMove, { passive: false })");
    expect(marketingModalSrc).toContain('overscroll-none');
    expect(getStartedSrc).toContain('viewportFit');
    expect(getStartedSrc).toContain("maxWidth={stage === 2 && !submitted ? 'max-w-[1040px]' : 'max-w-xl'}");
    expect(spiralSrc).toContain("document.documentElement.dataset.modalOpen === 'true'");
    expect(cardWheelSrc).toContain("document.documentElement.dataset.modalOpen === 'true'");
  });
});
