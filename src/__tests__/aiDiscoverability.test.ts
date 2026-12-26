import fs from 'fs';
import path from 'path';
import { describe, expect, it } from 'vitest';
import {
  CANONICAL_ORIGIN,
  KNOWLEDGE_PAGES,
  LEGAL_SEO_DATA,
  VERIFIED_FAQ_ITEMS,
  VERIFIED_LIMITATIONS,
  VERIFIED_PRICING_TIERS,
  buildJsonLdForPath,
  getSeoForPathname,
  injectSeoIntoHtml,
  isPrivateNoindexPathname,
  renderPrerenderedAppHtml,
} from '../config/seoContent';

const ROOT_DIR = process.cwd();
const indexHtml = fs.readFileSync(path.join(ROOT_DIR, 'index.html'), 'utf-8');
const robotsTxt = fs.readFileSync(path.join(ROOT_DIR, 'public/robots.txt'), 'utf-8');
const sitemapXml = fs.readFileSync(path.join(ROOT_DIR, 'public/sitemap.xml'), 'utf-8');
const llmsTxt = fs.readFileSync(path.join(ROOT_DIR, 'public/llms.txt'), 'utf-8');
const llmsFullTxt = fs.readFileSync(path.join(ROOT_DIR, 'public/llms-full.txt'), 'utf-8');

describe('Ellic — AI Discoverability, SEO & Machine-Readability Suite', () => {
  it('unifies all public artifacts and templates on https://ellico.ai.studio', () => {
    for (const content of [indexHtml, robotsTxt, sitemapXml, llmsTxt, llmsFullTxt]) {
      expect(content).not.toMatch(/ellix-connect\.ai\.studio/i);
      expect(content).not.toMatch(/https?:\/\/ellic\.ai\.studio/i);
    }

    expect(robotsTxt).toContain(`Sitemap: ${CANONICAL_ORIGIN}/sitemap.xml`);
    expect(indexHtml).toContain(`<link rel="canonical" href="${CANONICAL_ORIGIN}/"`);
  });

  it('configures robots.txt for search engines and AI search crawlers while protecting private paths', () => {
    for (const bot of [
      'User-agent: Googlebot',
      'User-agent: Bingbot',
      'User-agent: OAI-SearchBot',
      'User-agent: ChatGPT-User',
      'User-agent: ClaudeBot',
      'User-agent: PerplexityBot',
    ]) {
      expect(robotsTxt).toContain(bot);
    }

    for (const blocked of ['/app', '/demo', '/admin', '/api/admin/', '/api/client/']) {
      expect(robotsTxt).toContain(`Disallow: ${blocked}`);
    }

    expect(robotsTxt).toContain('Allow: /llms.txt');
    expect(robotsTxt).toContain('Allow: /api/about');
  });

  it('publishes a valid XML sitemap with all 15 public routes and zero private routes', () => {
    const locs = Array.from(sitemapXml.matchAll(/<loc>(.*?)<\/loc>/g)).map((m) => m[1]);
    expect(locs.length).toBe(15);
    expect(new Set(locs).size).toBe(15);

    expect(locs).toContain(`${CANONICAL_ORIGIN}/`);
    for (const page of Object.values(KNOWLEDGE_PAGES)) {
      expect(locs).toContain(`${CANONICAL_ORIGIN}${page.path}`);
    }
    for (const slug of Object.keys(LEGAL_SEO_DATA)) {
      expect(locs).toContain(`${CANONICAL_ORIGIN}/${slug}`);
    }

    for (const loc of locs) {
      expect(loc.startsWith(CANONICAL_ORIGIN)).toBe(true);
      expect(loc).not.toMatch(/\/(app|demo|admin)\b/);
    }
  });

  it('contains valid Schema.org JSON-LD without fabricated ratings or certifications', () => {
    const match = indexHtml.match(/<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/i);
    expect(match).toBeTruthy();
    const parsed = JSON.parse(match![1]);
    expect(parsed['@context']).toBe('https://schema.org');
    expect(Array.isArray(parsed['@graph'])).toBe(true);

    const rawSchemaStr = JSON.stringify(parsed);
    expect(rawSchemaStr).not.toMatch(/aggregateRating|reviewCount|SOC\s*2|ISO\s*27001|PCI\s*DSS/i);

    const faqSchema = buildJsonLdForPath('/faq', CANONICAL_ORIGIN);
    const graphTypes = (faqSchema['@graph'] as { '@type': string }[]).map((n) => n['@type']);
    expect(graphTypes).toEqual(
      expect.arrayContaining(['Organization', 'WebSite', 'SoftwareApplication', 'WebPage', 'BreadcrumbList', 'FAQPage'])
    );
  });

  it('prerenders non-empty semantic HTML and route-specific SEO tags for every public route', () => {
    const publicPaths = [
      '/',
      ...Object.values(KNOWLEDGE_PAGES).map((p) => p.path),
      ...Object.keys(LEGAL_SEO_DATA).map((slug) => `/${slug}`),
    ];

    for (const p of publicPaths) {
      const seo = getSeoForPathname(p);
      expect(seo.noindex).toBe(false);
      expect(seo.title.length).toBeGreaterThan(15);
      expect(seo.description.length).toBeGreaterThan(60);

      const html = injectSeoIntoHtml(indexHtml, p, CANONICAL_ORIGIN);
      const expectedCanonical = p === '/' ? `${CANONICAL_ORIGIN}/` : `${CANONICAL_ORIGIN}${p}`;
      expect(html).toContain(`<link rel="canonical" href="${expectedCanonical}" />`);
      expect(html).toContain('<meta name="robots" content="index, follow');

      const rootInner = html.match(/<div id="root"[^>]*>([\s\S]*?)<\/div>/)?.[1] || '';
      expect(rootInner).toContain('<h1');
      expect(rootInner).toContain('<main');
      expect(rootInner).toContain('<footer');
      expect(rootInner.length).toBeGreaterThan(400);
    }
  });

  it('enforces noindex, nofollow on private app, demo, and admin routes', () => {
    for (const priv of ['/app', '/demo', '/admin']) {
      expect(isPrivateNoindexPathname(priv)).toBe(true);
      const html = injectSeoIntoHtml(indexHtml, priv, CANONICAL_ORIGIN);
      expect(html).toContain('<meta name="robots" content="noindex, nofollow" />');
      expect(html).toContain('<meta name="googlebot" content="noindex, nofollow" />');
    }
  });

  it('verifies AI-Readability Matrix answers accurately with zero invented claims', () => {
    const homePrerender = renderPrerenderedAppHtml('/', CANONICAL_ORIGIN);
    const combinedDocs = `${homePrerender}\n${llmsTxt}\n${llmsFullTxt}`;

    // 1. What is elic & target audience
    expect(combinedDocs).toMatch(/\belic\b/);
    expect(combinedDocs).toMatch(/excluding restaurants/i);
    expect(combinedDocs).toMatch(/kirana|supermarket|wholesaler/i);

    // 2. Core capabilities (POS, GST, Inventory, Khata, Payments, Reports)
    expect(combinedDocs).toMatch(/CGST|SGST|0%, 5%, 12%, 18%, 28%|GSTR-1/i);
    expect(combinedDocs).toMatch(/Khata/i);
    expect(combinedDocs).toMatch(/UPI QR/i);
    expect(combinedDocs).toMatch(/CSV|PDF/i);

    // 3. Verified pricing & trial
    expect(VERIFIED_PRICING_TIERS.map((t) => t.monthlyInr)).toEqual([0, 999, 2499, 4999]);
    expect(combinedDocs).toContain('14-Day Free Trial');
    expect(combinedDocs).toContain('999');
    expect(combinedDocs).toContain('2499');
    expect(combinedDocs).toContain('4999');

    // 4. Honest limitations & support
    expect(VERIFIED_LIMITATIONS.length).toBeGreaterThanOrEqual(5);
    expect(VERIFIED_FAQ_ITEMS.length).toBeGreaterThanOrEqual(12);
    expect(combinedDocs).toContain('support@ellic.com');
    expect(combinedDocs).not.toMatch(/\b(SOC\s*2|ISO\s*27001|PCI\s*DSS)\s+(certified|compliant|accredited)/i);
    expect(combinedDocs).toMatch(/does not claim.*(SOC\s*2|ISO\s*27001|PCI\s*DSS)/i);
  });

  it('ships inline critical CSS, styled #root splash, and themed AuthLoadingScreen without unstyled flashing', async () => {
    const React = await import('react');
    const { renderToStaticMarkup } = await import('react-dom/server');
    const { AuthLoadingScreen } = await import('../context/AuthContext');

    expect(indexHtml).toContain('<style id="ellix-critical-ssr-style">');
    expect(indexHtml).toContain("localStorage.removeItem('ellix_theme')");
    expect(indexHtml).toContain('color-scheme: dark');
    expect(indexHtml).not.toContain('color-scheme: light');
    expect(indexHtml).toContain('--ellix-bg-level-0: #09090B');
    expect(indexHtml).not.toContain('--ellix-bg-level-0: #F1F5F9');
    expect(indexHtml).toContain("'Plus Jakarta Sans'");
    expect(indexHtml).not.toMatch(/<body[^>]*bg-\[#fafafa\]/);

    const staticRootInner = indexHtml.match(/<div id="root"[^>]*>([\s\S]*?)<\/div>/)?.[1] || '';
    expect(staticRootInner).toContain('ellix-ssr-shell');
    expect(staticRootInner).toContain('ellix-ssr-skeleton');
    expect(staticRootInner).not.toMatch(/<\/?div\b/i);

    for (const routePath of ['/', '/faq', '/privacy-policy', '/app']) {
      const rendered = renderPrerenderedAppHtml(routePath, CANONICAL_ORIGIN);
      expect(rendered).toContain('ellix-ssr-shell');
      expect(rendered).toContain('ellix-ssr-loading-status');
      expect(rendered).not.toContain('Loading interactive interface...');
      expect(rendered).not.toMatch(/<\/?div\b/i);
    }

    const homeHtml = injectSeoIntoHtml(indexHtml, '/', CANONICAL_ORIGIN);
    expect(homeHtml).toContain('ellix-ssr-header');
    expect(homeHtml).toContain('ellix-ssr-card');
    expect(homeHtml).toContain('ellix-ssr-footer');
    expect(homeHtml).not.toContain('Loading interactive interface...');

    const authSplashMarkup = renderToStaticMarkup(
      React.createElement(AuthLoadingScreen, { label: 'Restoring session...' })
    );
    expect(authSplashMarkup).toContain('ellix-auth-loading');
    expect(authSplashMarkup).toContain('ellix-ssr-skeleton');
    expect(authSplashMarkup).toContain('Plus_Jakarta_Sans');
    expect(authSplashMarkup).toContain('Restoring session...');

    const compactSplashMarkup = renderToStaticMarkup(
      React.createElement(AuthLoadingScreen, { label: 'Loading workspace...', compact: true })
    );
    expect(compactSplashMarkup).toContain('ellix-auth-loading-compact');

    expect(indexHtml).toContain('__ELLIX_SYNC_THEME__');
    expect(indexHtml).toContain('html.dark body');
    expect(indexHtml).not.toContain('html.light body');
    expect(indexHtml).toContain('.ellix-auth-loading-compact');

    const { applySynchronousThemeTokens } = await import('../context/AuthContext');
    expect(typeof applySynchronousThemeTokens).toBe('function');
    const themeContextSrc = fs.readFileSync(path.join(ROOT_DIR, 'src/context/ThemeContext.tsx'), 'utf-8');
    expect(themeContextSrc).toContain('useLayoutEffect');
  });
});
