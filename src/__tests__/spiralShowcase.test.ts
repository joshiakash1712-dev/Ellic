import { describe, it, expect } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ConnectedWorkflow } from '../components/landing/ConnectedWorkflow';
import { CoreCapabilities } from '../components/landing/CoreCapabilities';
import { HowItWorks } from '../components/landing/HowItWorks';
import { WhoItsFor } from '../components/landing/WhoItsFor';
import { ProductPreview } from '../components/landing/ProductPreview';
import { computeThreeTickPose } from '../components/landing/UnifiedSpiralShowcase';
import { TICKS_PER_STAGE, getTransitionStateFromTick } from '../hooks/useSpiralScroll';
import { HeroSection } from '../components/landing/HeroSection';
import { ProblemSection } from '../components/landing/ProblemSection';
import { FinalCTA } from '../components/landing/FinalCTA';
import { FAQSection } from '../components/landing/FAQSection';
import { LandingFooter } from '../components/landing/LandingFooter';
import { ContactModal } from '../components/landing/modals/ContactModal';
import { ThemeContext } from '../context/ThemeContext';

const SECTION_CASES = [
  {
    name: 'ConnectedWorkflow',
    Component: ConnectedWorkflow,
    sectionId: 'workflow',
    expectedHeading: 'How data flows through your store.',
    expectedCount: 6,
    expectedStageTitles: ['Products', 'Customers', 'Billing', 'Payments', 'Inventory', 'Records'],
    simulatorTitle: 'Connected Module Preview',
  },
  {
    name: 'CoreCapabilities',
    Component: CoreCapabilities,
    sectionId: 'features',
    expectedHeading: 'Six tools unified into one calm platform.',
    expectedCount: 6,
    expectedStageTitles: [
      'Billing &amp; POS',
      'Products &amp; Inventory',
      'Customers &amp; Khata',
      'Payments &amp; Settlements',
      'Team &amp; Access Control',
      'Reports &amp; Records',
    ],
    simulatorTitle: 'Live Capability Monitor',
  },
  {
    name: 'HowItWorks',
    Component: HowItWorks,
    sectionId: 'how-it-works',
    expectedHeading: 'Up and running in minutes.',
    expectedCount: 3,
    expectedStageTitles: ['Add your products', 'Bill in sub-seconds', 'Stay in sync automatically'],
    simulatorTitle: 'Live Implementation Monitor',
  },
  {
    name: 'WhoItsFor',
    Component: WhoItsFor,
    sectionId: 'who-its-for',
    expectedHeading: 'Tailored for your specific retail floor.',
    expectedCount: 5,
    expectedStageTitles: [
      'Supermarkets &amp; Grocery',
      'Retail &amp; Fashion',
      'Hardware &amp; Electricals',
      'Pharmacies &amp; Wellness',
      'Wholesale &amp; B2B Supply',
    ],
    simulatorTitle: 'Live Industry Profile',
    extraAnchorId: 'solutions',
  },
  {
    name: 'ProductPreview',
    Component: ProductPreview,
    sectionId: 'product',
    expectedHeading: 'Designed for speed at the counter.',
    expectedCount: 5,
    expectedStageTitles: ['Billing POS', 'Inventory', 'Khata CRM', 'Dashboard', 'Reports &amp; GST'],
    simulatorTitle: 'Ellic Enterprise · Billing POS',
  },
];

describe('Synchronized 3-Tick 3D Spiral Showcase — All 5 Interactive Sections', () => {
  it.each(SECTION_CASES)(
    '$name renders unified two-panel helical assembly, stationary pole, and 3-tick bottom dock',
    ({ Component, sectionId, expectedHeading, expectedCount, expectedStageTitles, simulatorTitle, extraAnchorId }) => {
      const html = renderToStaticMarkup(React.createElement(Component));

      expect(html).toContain(`id="${sectionId}"`);
      expect(html).toContain('data-work-wheel="true"');
      expect(html).toContain('ellic-spiral-section');

      if (extraAnchorId) {
        expect(html).toContain(`id="${extraAnchorId}"`);
      }

      expect(html).toContain(expectedHeading);

      for (const title of expectedStageTitles) {
        expect(html).toContain(title);
      }

      // Unified connected left-dial + coupler + right-simulator assembly settled crisp in 2D focal plane
      expect(html).toContain('data-spiral-assembly="0"');
      expect(html).toContain('data-in-front="true"');
      expect(html).toContain('data-active="true"');
      expect(html).toContain('data-settled="true"');
      expect(html).toContain('transform:none');
      expect(html).toContain('filter:none');
      expect(html).toContain('will-change:auto');
      expect(html).not.toContain('backdrop-filter');
      expect(html).toContain('STAGE 01');
      expect(html).toContain(simulatorTitle);
      expect(html).toContain(`1 / ${expectedCount}`);

      // Removed debug overlays & deleted bottom navigation dock remain absent across all 5 sections
      expect(html).not.toContain('data-spiral-debug-overlay');
      expect(html).not.toContain('5-Tick Debug');
      expect(html).not.toContain('LOCKED · 3/3');

      // Stationary center pole & ThreeUI backdrop markers
      expect(html).toContain('translate3d(-50%, 0, 0px)');
      expect(html).toContain('shader-frame');

      const ids = Array.from(html.matchAll(/<linearGradient id="([^"]+)"/g)).map((m) => m[1]);
      expect(ids.length).toBeGreaterThanOrEqual(2);
      expect(new Set(ids).size).toBe(ids.length);
    }
  );
});

describe('3-Tick Transition State Mapping', () => {
  it('enforces TICKS_PER_STAGE === 3 and maps ticks cleanly', () => {
    expect(TICKS_PER_STAGE).toBe(3);
    expect(getTransitionStateFromTick(0, true)).toBe('SETTLED');
    expect(getTransitionStateFromTick(2, true)).toBe('SETTLED');
    expect(getTransitionStateFromTick(1, false)).toBe('TICK_1_PREVIEW');
    expect(getTransitionStateFromTick(2, false)).toBe('TICK_2_ORBIT');
    expect(getTransitionStateFromTick(3, false)).toBe('TICK_3_SETTLE');
  });
});

describe('3-Tick Choreography Pose Verification', () => {
  const swing = 104;

  it('Tick 0 (0.0): active stage settled dead-center at native Z=0 focal plane with zero blur', () => {
    const settled = computeThreeTickPose(0, 0, 0, swing)!;
    const neighbor = computeThreeTickPose(1, 0, 0, swing);

    expect(settled.tx).toBe(0);
    expect(settled.ty).toBe(0);
    expect(settled.tz).toBe(0);
    expect(settled.scale).toBe(1);
    expect(settled.rotY).toBe(0);
    expect(settled.opacity).toBe(1);
    expect(settled.hidden).toBe(false);
    expect(settled.inFrontOfPole).toBe(true);
    expect(settled.isCenterFocus).toBe(true);
    expect(neighbor).toBeNull();
  });

  it('Tick 1 (1/3): incoming enters rear orbital wing behind stationary pole', () => {
    const outgoing = computeThreeTickPose(0, 0, 1 / 3, swing)!;
    const incoming = computeThreeTickPose(1, 0, 1 / 3, swing)!;

    expect(outgoing.opacity).toBe(1);
    expect(outgoing.tz).toBeGreaterThan(0);

    expect(incoming.hidden).toBe(false);
    expect(incoming.inFrontOfPole).toBe(false);
    expect(incoming.tx).toBeGreaterThan(80);
    expect(incoming.tz).toBeLessThan(0);
    expect(incoming.opacity).toBeGreaterThan(0.5);
  });

  it('Tick 2 (2/3): mutual helical orbit brings incoming forward and recedes outgoing behind pole', () => {
    const outgoing = computeThreeTickPose(0, 0, 2 / 3, swing)!;
    const incoming = computeThreeTickPose(1, 0, 2 / 3, swing)!;

    expect(incoming.hidden).toBe(false);
    expect(incoming.inFrontOfPole).toBe(true);
    expect(incoming.opacity).toBe(1);
    expect(incoming.tz).toBeGreaterThan(0);

    expect(outgoing.tz).toBeLessThan(0);
    expect(outgoing.tx).toBeLessThan(-80);
  });

  it('Tick 3 (1.0): full stage commit locks incoming solid front at native Z=0 and hides outgoing', () => {
    const outgoing = computeThreeTickPose(0, 0, 1.0, swing)!;
    const incoming = computeThreeTickPose(1, 0, 1.0, swing)!;

    expect(incoming.tx).toBe(0);
    expect(incoming.ty).toBe(0);
    expect(incoming.rotY).toBe(0);
    expect(incoming.scale).toBe(1);
    expect(incoming.opacity).toBe(1);
    expect(incoming.tz).toBe(0);
    expect(incoming.inFrontOfPole).toBe(true);
    expect(incoming.isCenterFocus).toBe(true);

    expect(outgoing.opacity).toBe(0);
    expect(outgoing.hidden).toBe(true);
    expect(outgoing.tz).toBeLessThan(0);
  });

  it('Symmetric Reverse Scrolling (activeIndex=1 -> 0): matches 3-tick orbit cleanly', () => {
    // Reverse Tick 1 (progress = 2/3)
    const revTick1Incoming = computeThreeTickPose(0, 1, 2 / 3, swing)!;
    expect(revTick1Incoming.hidden).toBe(false);
    expect(revTick1Incoming.inFrontOfPole).toBe(false);
    expect(revTick1Incoming.tx).toBeLessThan(-80);

    // Reverse Tick 2 (progress = 1/3)
    const revTick2Incoming = computeThreeTickPose(0, 1, 1 / 3, swing)!;
    const revTick2Outgoing = computeThreeTickPose(1, 1, 1 / 3, swing)!;
    expect(revTick2Incoming.inFrontOfPole).toBe(true);
    expect(revTick2Incoming.opacity).toBe(1);
    expect(revTick2Outgoing.inFrontOfPole).toBe(false);

    // Reverse Tick 3 (progress = 0.0)
    const revTick3Incoming = computeThreeTickPose(0, 1, 0, swing)!;
    const revTick3Outgoing = computeThreeTickPose(1, 1, 0, swing)!;
    expect(revTick3Incoming.opacity).toBe(1);
    expect(revTick3Incoming.tx).toBe(0);
    expect(revTick3Outgoing.hidden).toBe(true);
    expect(revTick3Outgoing.opacity).toBe(0);
  });

  it('Prefers-reduced-motion locks non-rotational deterministic snap transitions', () => {
    const preMidOutgoing = computeThreeTickPose(0, 0, 0.3, swing, true)!;
    const postMidIncoming = computeThreeTickPose(1, 0, 0.7, swing, true)!;

    expect(preMidOutgoing.rotY).toBe(0);
    expect(preMidOutgoing.tx).toBe(0);
    expect(preMidOutgoing.opacity).toBe(1);

    expect(postMidIncoming.rotY).toBe(0);
    expect(postMidIncoming.tx).toBe(0);
    expect(postMidIncoming.opacity).toBe(1);
  });
});

describe('Public Website Sections — Rendering & Accessibility Smoke Tests', () => {
  it('HeroSection renders primary headline and Get Started CTA without workflow demo button', () => {
    const html = renderToStaticMarkup(React.createElement(HeroSection, {}));
    expect(html).toContain('id="hero"');
    expect(html).toContain('Run your store operations.');
    expect(html).toContain('Without the complexity.');
    expect(html).toContain('Get Started');
    expect(html).not.toContain('btn-hero-seehowitworks');
    expect(html).not.toContain('Interactive Workflow Demo');
  });

  it('FinalCTA renders billing switch with accessible aria-label and plan pricing', () => {
    const html = renderToStaticMarkup(React.createElement(FinalCTA, {}));
    expect(html).toContain('id="pricing"');
    expect(html).toContain('role="switch"');
    expect(html).toContain('aria-label="Toggle annual or monthly billing"');
    expect(html).toContain('Supermarket &amp; Growth Pro');
  });

  it('FAQSection renders accessible search label and id binding', () => {
    const html = renderToStaticMarkup(React.createElement(FAQSection, {}));
    expect(html).toContain('id="faq"');
    expect(html).toContain('for="faq-search-input"');
    expect(html).toContain('id="faq-search-input"');
  });

  it('LandingFooter renders product, legal, support, and copyright info cleanly', () => {
    const html = renderToStaticMarkup(React.createElement(LandingFooter, {}));
    expect(html).toContain('Privacy Policy');
    expect(html).toContain('Terms of Service');
    expect(html).toContain('All rights reserved.');
  });

  it('ContactModal binds accessible htmlFor/id attributes when open', () => {
    const html = renderToStaticMarkup(
      React.createElement(ContactModal, { isOpen: true, onClose: () => {} })
    );
    expect(html).toContain('for="contact-name-input"');
    expect(html).toContain('id="contact-name-input"');
    expect(html).toContain('for="contact-email-input"');
    expect(html).toContain('id="contact-email-input"');
    expect(html).toContain('for="contact-message-input"');
    expect(html).toContain('id="contact-message-input"');
  });
});

describe('Phase 1 Product Demonstration — Genuine & Accessible Demo Entry Points (Hero Demo Button Removed)', () => {
  it('HeroSection keeps primary Get Started CTA accessible without workflow demo button or workspace preview mockup', () => {
    const html = renderToStaticMarkup(
      React.createElement(HeroSection, { onOpenGetStarted: () => {} })
    );
    expect(html).toContain('id="btn-hero-getstarted"');
    expect(html).not.toContain('id="btn-hero-seehowitworks"');
    expect(html).not.toContain('Interactive Workflow Demo');
    expect(html).not.toContain('id="btn-hero-try-live-console"');
    expect(html).not.toContain('Ellic Workspace Preview');
  });

  it('ProductPreview displays Illustrative sample data, honest tender indicators, and wired Launch Live Demo action', () => {
    const html = renderToStaticMarkup(
      React.createElement(ProductPreview, { onLaunchDemo: () => {} })
    );
    expect(html).toContain('Illustrative sample data');
    expect(html).toContain('id="btn-product-preview-launch-demo-pos"');
    expect(html).toContain('Launch Live Demo');
    expect(html).toContain('Supported Checkout Tenders');
    expect(html).toContain('UPI QR');
    expect(html).toContain('Cash (F1)');
    expect(html).toContain('Khata (F3)');
    expect(html).not.toContain('Instant UPI QR (₹880)');
  });

  it('ConnectedWorkflow displays Illustrative sample data, preserves all 6 stages, and provides Launch Live Demo action', () => {
    const html = renderToStaticMarkup(
      React.createElement(ConnectedWorkflow, { onLaunchDemo: () => {} })
    );
    expect(html).toContain('Illustrative sample data');
    expect(html).toContain('How Real Modules Update:');
    expect(html).toContain('id="btn-workflow-launch-demo-products"');
    expect(html).toContain('Launch Live Demo');
  });

  it('CoreCapabilities, HowItWorks, and WhoItsFor render all interactive showcase sections cleanly', () => {
    const capHtml = renderToStaticMarkup(React.createElement(CoreCapabilities));
    const howHtml = renderToStaticMarkup(React.createElement(HowItWorks));
    const whoHtml = renderToStaticMarkup(React.createElement(WhoItsFor));
    expect(capHtml).toContain('Six tools unified into one calm platform.');
    expect(howHtml).toContain('Up and running in minutes.');
    expect(whoHtml).toContain('Tailored for your specific retail floor.');
  });

  it('FinalCTA renders Launch Live Demo action when onLaunchDemo callback is provided', () => {
    const html = renderToStaticMarkup(
      React.createElement(FinalCTA, { onLaunchDemo: () => {} })
    );
    expect(html).toContain('Launch Live Demo');
  });

  it('EllixLandingPage wires all 5 interactive showcase sections, HeroSection, FinalCTA, and onLaunchDemo', async () => {
    const fs = await import('node:fs');
    const path = await import('node:path');
    const landingSource = fs.readFileSync(
      path.resolve(process.cwd(), 'src/components/landing/EllixLandingPage.tsx'),
      'utf8'
    );
    expect(landingSource).toContain('<HeroSection');
    expect(landingSource).toContain('<ConnectedWorkflow onLaunchDemo={onLaunchDemo} />');
    expect(landingSource).toContain('<CoreCapabilities />');
    expect(landingSource).toContain('<HowItWorks />');
    expect(landingSource).toContain('<WhoItsFor />');
    expect(landingSource).toContain('<ProductPreview onLaunchDemo={onLaunchDemo} />');
    expect(landingSource).toContain('onLaunchDemo={onLaunchDemo}');
  });

  it('DemoApplicationPage and StoreProvider isolate demo sessions from Firestore and persistent user storage', async () => {
    const fs = await import('node:fs');
    const path = await import('node:path');
    const appSource = fs.readFileSync(path.resolve(process.cwd(), 'src/App.tsx'), 'utf8');
    const storeSource = fs.readFileSync(path.resolve(process.cwd(), 'src/context/StoreContext.tsx'), 'utf8');
    expect(appSource).toContain('<StoreProvider isDemoMode={true}>');
    expect(appSource).toContain('<MainLayout onNavigateToWebsite={onExitDemo} />');
    expect(storeSource).toContain('const isFirestoreAvailable = Boolean(firestoreDb) && !isDemoMode;');
    expect(storeSource).toContain("if (prop === 'getDatabaseId') return () => 'demo-sandbox';");
  });
});

describe('Phase 3 Pricing Transparency & Subscription Clarity', () => {
  it('FinalCTA renders verified monthly/annual pricing rates, capacity ledger, comparison table, business-size guide, and unconfirmed disclosures', () => {
    const html = renderToStaticMarkup(
      React.createElement(FinalCTA, {
        onOpenGetStarted: () => {},
        onOpenContact: () => {},
        onOpenLegalPage: () => {},
        onLaunchDemo: () => {},
      })
    );

    // Default annual view + annual total upfront commitments
    expect(html).toContain('₹749');
    expect(html).toContain('₹8,988 billed upfront per year');
    expect(html).toContain('₹1,875');
    expect(html).toContain('₹22,500 billed upfront per year');
    expect(html).toContain('₹3,749');
    expect(html).toContain('₹44,988 billed upfront per year');

    // Structured capacity ledger & explicit limitations
    expect(html).toContain('Stores');
    expect(html).toContain('Counters');
    expect(html).toContain('Users / Roles');
    expect(html).toContain('Up to 3 Registers');
    expect(html).toContain('Limit:');

    // Side-by-side comparison table & business-size guide
    expect(html).toContain('Side-by-Side Plan &amp; Capacity Comparison');
    expect(html).toContain('Monthly Rate (Month-to-Month)');
    expect(html).toContain('Annual Rate (Billed Yearly)');
    expect(html).toContain('How Pricing Applies by Business Size');
    expect(html).toContain('Individual Retailers');
    expect(html).toContain('Larger Retail Operations');

    // Honest commercial disclosures & CTAs
    expect(html).toContain('id="pricing-commercial-disclosures"');
    expect(html).toContain('GST applicability (18%) pending tax registration confirmation');
    expect(html).toContain('₹1,499/mo');
    expect(html).toContain('id="btn-pricing-request-quote"');
    expect(html).toContain('id="btn-pricing-refund-policy"');
  });

  it('ContactModal supports prefilled pricing quote context via initialMessage', () => {
    const quotePrefill = 'Pricing & Quote Request (Wholesaler & Multi-Store — Annual)';
    const html = renderToStaticMarkup(
      React.createElement(ContactModal, {
        isOpen: true,
        onClose: () => {},
        initialMessage: quotePrefill,
      })
    );
    expect(html).toContain('Pricing &amp; Quote Request (Wholesaler &amp; Multi-Store — Annual)');
  });

  it('EllixLandingPage and GetStartedModal propagate selected billingCycle accurately', async () => {
    const fs = await import('node:fs');
    const path = await import('node:path');
    const landingSource = fs.readFileSync(
      path.resolve(process.cwd(), 'src/components/landing/EllixLandingPage.tsx'),
      'utf8'
    );
    const getStartedSource = fs.readFileSync(
      path.resolve(process.cwd(), 'src/components/landing/modals/GetStartedModal.tsx'),
      'utf8'
    );
    expect(landingSource).toContain('initialBillingCycle={selectedBillingCycle}');
    expect(landingSource).toContain('initialMessage={contactInitialMessage}');
    expect(getStartedSource).toContain("monthlyText: '₹999/mo (billed monthly)'");
    expect(getStartedSource).toContain("annualText: '₹749/mo (₹8,988 billed annually)'");
  });
});

describe('Theme Separation — Light Theme has no Dark blocks & Dark Theme has no White pills', () => {
  it.each(SECTION_CASES)(
    '$name renders crisp Light Theme surfaces without dark #070B14/#0E1726 canvas when theme is light',
    ({ Component, sectionId }) => {
      const html = renderToStaticMarkup(
        React.createElement(
          ThemeContext.Provider,
          { value: { theme: 'light', toggleTheme: () => {}, setTheme: () => {} } },
          React.createElement(Component)
        )
      );

      expect(html).toContain(`id="${sectionId}"`);
      expect(html).toContain('#F8FAFC');
      expect(html).toContain('#FFFFFF');
      expect(html).not.toContain('#070B14');
      expect(html).not.toContain('#0E1726');
      expect(html).not.toContain('shader-frame');
      expect(html).not.toContain('backdrop-filter');
    }
  );

  it('FinalCTA, FirstTimeGuideBanner, GuidebookPreview, and KnowledgeBasePage avoid dark-in-light and light-in-dark leaks', async () => {
    const fs = await import('node:fs');
    const path = await import('node:path');

    const finalCtaSource = fs.readFileSync(
      path.resolve(process.cwd(), 'src/components/landing/FinalCTA.tsx'),
      'utf8'
    );
    const guidebookSource = fs.readFileSync(
      path.resolve(process.cwd(), 'src/components/landing/GuidebookPreview.tsx'),
      'utf8'
    );
    const guideBannerSource = fs.readFileSync(
      path.resolve(process.cwd(), 'src/components/landing/guide/FirstTimeGuideBanner.tsx'),
      'utf8'
    );
    const kbSource = fs.readFileSync(
      path.resolve(process.cwd(), 'src/components/landing/KnowledgeBasePage.tsx'),
      'utf8'
    );

    expect(finalCtaSource).not.toContain('dark:bg-white');
    expect(finalCtaSource).toContain('bg-white dark:bg-slate-950');
    expect(guidebookSource).not.toContain('dark:bg-white');
    expect(guideBannerSource).toContain('bg-white/95 dark:bg-[#121826]/95');
    expect(kbSource).toContain('bg-slate-50 dark:bg-slate-800/80');
  });

  it('Mobile showcase layout wraps all stage pills cleanly without horizontal clipping or truncated simulator titles', async () => {
    const fs = await import('node:fs');
    const path = await import('node:path');

    const unifiedSource = fs.readFileSync(
      path.resolve(process.cwd(), 'src/components/landing/UnifiedSpiralShowcase.tsx'),
      'utf8'
    );
    expect(unifiedSource).toContain('flex-wrap items-center justify-center gap-1.5 sm:gap-2');
    expect(unifiedSource).not.toContain('overflow-x-auto gap-2 pb-1 scrollbar-none');

    const simulatorFiles = [
      { file: 'ConnectedWorkflow.tsx', title: 'Connected Module Preview' },
      { file: 'CoreCapabilities.tsx', title: 'Live Capability Monitor' },
      { file: 'HowItWorks.tsx', title: 'Live Implementation Monitor' },
      { file: 'WhoItsFor.tsx', title: 'Live Industry Profile' },
      { file: 'ProductPreview.tsx', title: 'Ellic Enterprise · {tab.label}' },
    ];

    for (const { file, title } of simulatorFiles) {
      const src = fs.readFileSync(
        path.resolve(process.cwd(), 'src/components/landing', file),
        'utf8'
      );
      expect(src).toContain(title);
      expect(src).not.toContain('truncate"\n                  style={{ color: pal.headerTitle }}');
    }
  });
});

describe('Website UI & UX Craft Improvements', () => {
  it('HeroSection keeps centered headline, CTAs, and capability anchors without Counter Register box or verbose paragraph', () => {
    const html = renderToStaticMarkup(React.createElement(HeroSection, {}));
    expect(html).not.toContain('Counter Register #01');
    expect(html).not.toContain('Ellic connects counter POS billing');
    expect(html).toContain('Barcode &amp; 58/80mm Print');
    expect(html).toContain('Live Stock Deduction');
    expect(html).toContain('UPI QR &amp; Khata Book');
  });

  it('Showcase cards do not render decorative macOS traffic-light dots', async () => {
    const fs = await import('node:fs');
    const path = await import('node:path');
    const showcaseFiles = [
      'ConnectedWorkflow.tsx',
      'CoreCapabilities.tsx',
      'HowItWorks.tsx',
      'WhoItsFor.tsx',
      'ProductPreview.tsx',
      'HeroSection.tsx',
    ];
    for (const file of showcaseFiles) {
      const src = fs.readFileSync(
        path.resolve(process.cwd(), 'src/components/landing', file),
        'utf8'
      );
      expect(src).not.toContain('bg-rose-400/80');
      expect(src).not.toContain('bg-amber-400/80');
      expect(src).not.toContain('bg-emerald-400/80');
    }
  });

  it('ProblemSection renders scannable Before Ellic / With Ellic cards without invented percentage claims', () => {
    const html = renderToStaticMarkup(React.createElement(ProblemSection));
    expect(html).toContain('Before Ellic');
    expect(html).toContain('With Ellic');
    expect(html).not.toContain('3-7%');
    expect(html).not.toContain('94%');
    expect(html).not.toContain('18%');
  });

  it('FAQSection renders accessible topic filter buttons with aria-pressed state', () => {
    const html = renderToStaticMarkup(React.createElement(FAQSection, {}));
    expect(html).toContain('Filter frequently asked questions by topic');
    expect(html).toContain('All Topics');
    expect(html).toContain('aria-pressed="true"');
  });
});

describe('Anti-Slop & Unslop Craft Verification', () => {
  it('Landing sections render without em-dashes, italic sample tags, or unverified marketing numbers', () => {
    const sections = [
      HeroSection,
      ProblemSection,
      ConnectedWorkflow,
      CoreCapabilities,
      HowItWorks,
      WhoItsFor,
      ProductPreview,
      FinalCTA,
      FAQSection,
      LandingFooter,
    ];

    for (const Section of sections) {
      const html = renderToStaticMarkup(React.createElement(Section as React.FC));
      expect(html).not.toContain('—');
      expect(html).not.toContain('Sub-0.2s');
      expect(html).not.toContain('&lt; 0.18s');
      expect(html).not.toContain('4,000+');
      expect(html).not.toContain('+18.4% vs yday');
      expect(html).not.toContain('Live 24/7');
      expect(html).not.toContain('class="italic');
    }
  });
});
