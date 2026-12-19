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
import { EllixConnectLogo } from '../components/branding/EllixConnectLogo';
import { ThemeContext } from '../context/ThemeContext';

const NON_ORBITAL_SECTIONS = [
  {
    name: 'CoreCapabilities',
    Component: CoreCapabilities,
    sectionId: 'features',
    expectedHeading: 'Six tools unified into one calm platform.',
    expectedItems: [
      'Billing &amp; POS',
      'Products &amp; Inventory',
      'Customers &amp; Khata',
      'Payments &amp; Settlements',
      'Team &amp; Access Control',
      'Reports &amp; Records',
    ],
  },
  {
    name: 'HowItWorks',
    Component: HowItWorks,
    sectionId: 'how-it-works',
    expectedHeading: 'Up and running in minutes.',
    expectedItems: [
      'Add your products',
      'Bill directly at the counter',
      'Stay in sync automatically',
    ],
  },
  {
    name: 'WhoItsFor',
    Component: WhoItsFor,
    sectionId: 'who-its-for',
    expectedHeading: 'Tailored for your specific retail floor.',
    expectedItems: [
      'Supermarkets &amp; Grocery',
      'Retail &amp; Fashion',
      'Hardware &amp; Electricals',
      'Pharmacies &amp; Wellness',
      'Wholesale &amp; B2B Supply',
    ],
    extraAnchorId: 'solutions',
  },
  {
    name: 'ProductPreview',
    Component: ProductPreview,
    sectionId: 'product',
    expectedHeading: 'Designed for speed at the counter.',
    expectedItems: [
      'Billing POS',
      'Inventory',
      'Khata CRM',
      'Dashboard',
      'Reports &amp; GST',
    ],
  },
];

describe('Distinct Showcase Architectures — ConnectedWorkflow Signature Flow + 4 Unique Layouts', () => {
  it('ConnectedWorkflow serves as the ONE signature orbital workflow showcase without CSS blur filters', () => {
    const html = renderToStaticMarkup(React.createElement(ConnectedWorkflow, { onLaunchDemo: () => {} }));

    expect(html).toContain('id="workflow"');
    expect(html).toContain('data-work-wheel="true"');
    expect(html).toContain('ellic-spiral-section');
    expect(html).toContain('How data flows through your store.');

    for (const stage of ['Products', 'Customers', 'Billing', 'Payments', 'Inventory', 'Records']) {
      expect(html).toContain(stage);
    }

    expect(html).toContain('data-spiral-assembly="0"');
    expect(html).toContain('data-in-front="true"');
    expect(html).toContain('data-active="true"');
    expect(html).toContain('data-settled="true"');
    expect(html).toContain('transform:none');
    expect(html).toContain('filter:none');
    expect(html).not.toContain('backdrop-filter');
    expect(html).toContain('STAGE 01');
    expect(html).toContain('Connected Module Preview');
    expect(html).toContain('1 / 6');
    expect(html).toContain('Launch Live Demo');
  });

  it.each(NON_ORBITAL_SECTIONS)(
    '$name renders its own distinct non-orbital layout without repeating the helical ring template',
    ({ Component, sectionId, expectedHeading, expectedItems, extraAnchorId }) => {
      const html = renderToStaticMarkup(React.createElement(Component));

      expect(html).toContain(`id="${sectionId}"`);
      if (extraAnchorId) {
        expect(html).toContain(`id="${extraAnchorId}"`);
      }
      expect(html).toContain(expectedHeading);

      for (const item of expectedItems) {
        expect(html).toContain(item);
      }

      // Ensures these 4 sections no longer reuse the orbital spiral template
      expect(html).not.toContain('data-work-wheel="true"');
      expect(html).not.toContain('data-spiral-assembly="0"');
      expect(html).not.toContain('backdrop-filter');
    }
  );

  it('CoreCapabilities renders a clean 3x2 bento grid with all 6 retail modules', () => {
    const html = renderToStaticMarkup(React.createElement(CoreCapabilities));
    expect(html).toContain('lg:grid-cols-3');
    const cardCount = (html.match(/data-capability-card=/g) || []).length;
    expect(cardCount).toBe(6);
  });

  it('HowItWorks renders a horizontal 1 -> 2 -> 3 onboarding stepper timeline and Offline-First & CA Handoff Proof', () => {
    const html = renderToStaticMarkup(React.createElement(HowItWorks));
    expect(html).toContain('lg:grid-cols-3');
    expect(html).toContain('data-onboarding-step="01"');
    expect(html).toContain('data-onboarding-step="02"');
    expect(html).toContain('data-onboarding-step="03"');
    expect(html).toContain('data-testid="offline-ca-proof"');
    expect(html).toContain('True Offline-First Billing &amp; Auto-Sync');
    expect(html).toContain('CGST / SGST / IGST + HSN/SAC Exports');
    expect(html).toContain('Tally-Friendly CA Handoffs');
  });

  it('WhoItsFor renders interactive category tabs and a single active sector detail panel with Indian floor workflows', () => {
    const html = renderToStaticMarkup(React.createElement(WhoItsFor));
    expect(html).toContain('role="tablist"');
    expect(html).toContain('id="tab-sector-grocery"');
    expect(html).toContain('id="tab-sector-wholesale"');
    expect(html).toContain('role="tabpanel"');
    expect(html).toContain('id="panel-sector-detail"');
    expect(html).toContain('Pre-Configured Out of the Box');
    expect(html).toContain('weighing scale sync');
    expect(html).toContain('Hold/Park bill recall');
  });

  it('ProductPreview renders wide interactive browser/POS frame with Cashier/Owner mode toggle and Launch Live Demo', () => {
    const html = renderToStaticMarkup(
      React.createElement(ProductPreview, { onLaunchDemo: () => {} })
    );
    expect(html).toContain('elic Enterprise · Billing POS');
    expect(html).toContain('ellico.ai.studio/pos');
    expect(html).toContain('Illustrative sample data');
    expect(html).toContain('id="toggle-pos-mode-cashier"');
    expect(html).toContain('id="toggle-pos-mode-owner"');
    expect(html).toContain('Cashier Mode');
    expect(html).toContain('Owner Mode');
    expect(html).toContain('Recall Parked (PARK-104');
    expect(html).toContain('Split Payment (Cash + UPI + Card + Khata)');
    expect(html).toContain('id="btn-product-preview-launch-demo-pos"');
    expect(html).toContain('Launch Live Demo');
    expect(html).toContain('Supported Checkout Tenders');
    expect(html).toContain('UPI QR');
    expect(html).toContain('Cash (F1)');
    expect(html).toContain('Khata (F3)');
    expect(html).not.toContain('Instant UPI QR (₹880)');
  });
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
    const revTick1Incoming = computeThreeTickPose(0, 1, 2 / 3, swing)!;
    expect(revTick1Incoming.hidden).toBe(false);
    expect(revTick1Incoming.inFrontOfPole).toBe(false);
    expect(revTick1Incoming.tx).toBeLessThan(-80);

    const revTick2Incoming = computeThreeTickPose(0, 1, 1 / 3, swing)!;
    const revTick2Outgoing = computeThreeTickPose(1, 1, 1 / 3, swing)!;
    expect(revTick2Incoming.inFrontOfPole).toBe(true);
    expect(revTick2Incoming.opacity).toBe(1);
    expect(revTick2Outgoing.inFrontOfPole).toBe(false);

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

describe('Public Website Sections — Hero, Pricing, FAQ, Branding & Accessibility', () => {
  it('HeroSection renders headline, clarifying subhead, Get Started, Launch Live Demo, POS UI preview, and Works With Your Counter strip', () => {
    const html = renderToStaticMarkup(
      React.createElement(HeroSection, { onOpenGetStarted: () => {}, onLaunchDemo: () => {} })
    );
    expect(html).toContain('id="hero"');
    expect(html).toContain('Run your store operations.');
    expect(html).toContain('Without the complexity.');
    expect(html).toContain('GST billing, live stock sync, and Khata credit ledger directly in your browser');
    expect(html).toContain('id="btn-hero-getstarted"');
    expect(html).toContain('Get Started');
    expect(html).toContain('id="btn-hero-launch-demo"');
    expect(html).toContain('Launch Live Demo');
    expect(html).not.toContain('Inspect Counter Modules');
    expect(html).toContain('data-testid="hero-pos-preview"');
    expect(html).toContain('elic POS Billing Register');
    expect(html).toContain('data-testid="works-with-counter-strip"');
    expect(html).toContain('Thermal Printers (2&quot;/3&quot;)');
    expect(html).toContain('Barcode Scanners');
    expect(html).toContain('Weighing Scales');
    expect(html).toContain('UPI QR Reconciliation');
    expect(html).toContain('WhatsApp PDF Bills &amp; Khata Reminders');
    expect(html).toContain('1-Click Tally/Excel Import');
    expect(html).toContain('support@ellic.com');
  });

  it('FinalCTA renders billing switch, equal-height pricing tiers, Zero-Risk Switch block, min-w-[760px] table, and closed-by-default disclosures', () => {
    const html = renderToStaticMarkup(
      React.createElement(FinalCTA, {
        onOpenGetStarted: () => {},
        onOpenContact: () => {},
        onOpenLegalPage: () => {},
        onLaunchDemo: () => {},
      })
    );
    expect(html).toContain('id="pricing"');
    expect(html).toContain('role="switch"');
    expect(html).toContain('aria-label="Toggle annual or monthly billing"');
    expect(html).toContain('Supermarket &amp; Growth Pro');

    // Pricing tiers
    expect(html).toContain('₹749');
    expect(html).toContain('₹8,988 billed upfront per year');
    expect(html).toContain('₹1,875');
    expect(html).toContain('₹22,500 billed upfront per year');
    expect(html).toContain('₹3,749');
    expect(html).toContain('₹44,988 billed upfront per year');
    expect(html).toContain('min-h-[4.25rem]');

    // Zero-Risk Switch block & side-by-side comparison table
    expect(html).toContain('data-testid="zero-risk-switch-block"');
    expect(html).toContain('Free Excel/Tally Item Import');
    expect(html).toContain('Offline Counter Continuity');
    expect(html).toContain('Transparent Billing (No Hidden AMC or Hardware Lock-In)');
    expect(html).toContain('min-w-[760px]');
    expect(html).toContain('Side-by-Side Plan &amp; Capacity Comparison');
    expect(html).toContain('How Pricing Applies by Business Size');

    // Commercial disclosures closed by default behind accordion trigger
    expect(html).toContain('id="pricing-commercial-disclosures"');
    expect(html).toContain('id="btn-toggle-commercial-terms"');
    expect(html).toContain('aria-expanded="false"');
    expect(html).not.toContain('id="pricing-commercial-disclosures-body"');
    expect(html).toContain('id="btn-pricing-request-quote"');
    expect(html).toContain('id="btn-pricing-refund-policy"');
    expect(html).toContain('elic Platform · Cloud &amp; Offline Ready');
    expect(html).toContain('Launch Live Demo');
  });

  it('FAQSection defaults to top 6 FAQs with accessible Show all toggle and elic branding', () => {
    const html = renderToStaticMarkup(React.createElement(FAQSection, {}));
    expect(html).toContain('id="faq"');
    expect(html).toContain('for="faq-search-input"');
    expect(html).toContain('id="faq-search-input"');
    expect(html).toContain('adopting elic for your store operations');
    expect(html).toContain('id="btn-faq-show-all"');
    expect(html).toContain('Show all 15 FAQs');

    const renderedQuestions = (html.match(/id="faq-item-/g) || []).length;
    expect(renderedQuestions).toBe(6);
  });

  it('Brand logos and footer standardize naming to elic across wordmark and copyright', () => {
    const logoSvgHtml = renderToStaticMarkup(React.createElement(EllixConnectLogo, { variant: 'full' }));
    const logoTextHtml = renderToStaticMarkup(React.createElement(EllixConnectLogo, { variant: 'text' }));
    const footerHtml = renderToStaticMarkup(React.createElement(LandingFooter, {}));

    expect(logoSvgHtml).toContain('aria-label="elic - Business management, without the complexity"');
    expect(logoTextHtml.replace(/<[^>]+>/g, '')).toContain('elic');
    expect(footerHtml).toContain('Privacy Policy');
    expect(footerHtml).toContain('Terms of Service');
    expect(footerHtml).toContain('All rights reserved.');
    expect(footerHtml).toContain('elic');
  });

  it('ContactModal binds accessible htmlFor/id attributes and prefill message', () => {
    const html = renderToStaticMarkup(
      React.createElement(ContactModal, {
        isOpen: true,
        onClose: () => {},
        initialMessage: 'Pricing & Quote Request (Wholesaler & Multi-Store — Annual)',
      })
    );
    expect(html).toContain('for="contact-name-input"');
    expect(html).toContain('id="contact-name-input"');
    expect(html).toContain('for="contact-email-input"');
    expect(html).toContain('id="contact-email-input"');
    expect(html).toContain('for="contact-message-input"');
    expect(html).toContain('id="contact-message-input"');
    expect(html).toContain('Pricing &amp; Quote Request (Wholesaler &amp; Multi-Store — Annual)');
  });
});

describe('Theme Separation — Light Theme has no Dark blocks & Dark Theme has no White pills', () => {
  it('ConnectedWorkflow renders crisp Light Theme surfaces without dark #070B14/#0E1726 canvas when theme is light', () => {
    const html = renderToStaticMarkup(
      React.createElement(
        ThemeContext.Provider,
        { value: { theme: 'light', toggleTheme: () => {}, setTheme: () => {} } },
        React.createElement(ConnectedWorkflow)
      )
    );

    expect(html).toContain('id="workflow"');
    expect(html).toContain('#F8FAFC');
    expect(html).toContain('#FFFFFF');
    expect(html).not.toContain('#070B14');
    expect(html).not.toContain('#0E1726');
    expect(html).not.toContain('shader-frame');
    expect(html).not.toContain('backdrop-filter');
  });

  it.each(NON_ORBITAL_SECTIONS)(
    '$name avoids hardcoded dark inline canvas hexes in Light Theme',
    ({ Component, sectionId }) => {
      const html = renderToStaticMarkup(
        React.createElement(
          ThemeContext.Provider,
          { value: { theme: 'light', toggleTheme: () => {}, setTheme: () => {} } },
          React.createElement(Component)
        )
      );

      expect(html).toContain(`id="${sectionId}"`);
      expect(html).not.toContain('#070B14');
      expect(html).not.toContain('#0E1726');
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
});

describe('Website UI & UX Craft Improvements', () => {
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

  it('ProblemSection renders scannable Before elic / With elic cards without invented percentage claims', () => {
    const html = renderToStaticMarkup(React.createElement(ProblemSection));
    expect(html).toContain('Before elic');
    expect(html).toContain('With elic');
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

  it('EllixLandingPage wires all landing sections and removes heavy per-section GSAP opacity fades', async () => {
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
    expect(landingSource).not.toContain('opacity: 0');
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

  it('Standardizes visible product branding to elic and ensures BillingPOS handles F5/F6 without browser refresh', async () => {
    const fs = await import('node:fs');
    const path = await import('node:path');
    const { renderPrerenderedAppHtml } = await import('../config/seoContent');

    const faqHtml = renderToStaticMarkup(React.createElement(FAQSection, {}));
    const footerHtml = renderToStaticMarkup(React.createElement(LandingFooter, {}));
    const ssrHomeHtml = renderPrerenderedAppHtml('/');

    expect(faqHtml).toContain('What is elic?');
    expect(faqHtml).not.toMatch(/\bEllic\b/);
    expect(footerHtml).toContain('elic Technologies');
    expect(footerHtml).not.toMatch(/\bEllic\b/);
    expect(ssrHomeHtml).not.toContain('Loading interactive interface...');
    expect(ssrHomeHtml).not.toMatch(/\bEllic\b/);

    const getStartedSource = fs.readFileSync(
      path.resolve(process.cwd(), 'src/components/landing/modals/GetStartedModal.tsx'),
      'utf8'
    );
    expect(getStartedSource).toContain('title="Get Started with elic"');
    expect(getStartedSource).not.toMatch(/\bEllic\b/);

    const billingPosSource = fs.readFileSync(
      path.resolve(process.cwd(), 'src/components/retailer/BillingPOS.tsx'),
      'utf8'
    );
    expect(billingPosSource).toContain("e.key === 'F5'");
    expect(billingPosSource).toContain("e.key === 'F6'");
    expect(billingPosSource).toContain('e.preventDefault()');
  });
});
