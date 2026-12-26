import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

describe('Ellic — Dark-Only Theme Enforcement Verification', () => {
  const cssPath = path.resolve(process.cwd(), 'src/index.css');
  const cssContent = fs.readFileSync(cssPath, 'utf8');
  const indexHtml = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');

  it('defaults :root design tokens to dark monochrome palette', () => {
    expect(cssContent).toContain('--background: #09090B;');
    expect(cssContent).toContain('--foreground: #FAFAFA;');
    expect(cssContent).toContain('--card: #111113;');
    expect(cssContent).toContain('--border: #27272A;');
  });

  it('removes all html.light and html.theme-light override blocks from stylesheet', () => {
    expect(cssContent).not.toContain('html.light');
    expect(cssContent).not.toContain('html.theme-light');
    expect(cssContent).not.toContain('color-scheme: light');
    expect(cssContent).not.toContain('HIGH-CONTRAST DAYLIGHT');
  });

  it('locks index.html to dark mode with no light theme meta or CSS rules', () => {
    expect(indexHtml).toContain('<html lang="en" class="dark');
    expect(indexHtml).not.toContain('prefers-color-scheme: light');
    expect(indexHtml).not.toContain('html.light');
    expect(indexHtml).not.toContain('color-scheme: light');
    expect(indexHtml).toContain("localStorage.removeItem('ellix_theme')");
  });

  it('removes ThemeToggle component and light theme controls from Settings and headers', () => {
    expect(fs.existsSync(path.resolve(process.cwd(), 'src/components/ThemeToggle.tsx'))).toBe(false);

    const settings = fs.readFileSync(path.resolve(process.cwd(), 'src/components/common/SettingsModal.tsx'), 'utf8');
    expect(settings).not.toContain('theme-card-light');
    expect(settings).not.toContain('btn-toggle-theme-switch');
    expect(settings).not.toContain('High-Contrast Light');
    expect(settings).not.toContain('toggleTheme');

    const landingHeader = fs.readFileSync(path.resolve(process.cwd(), 'src/components/landing/LandingHeader.tsx'), 'utf8');
    expect(landingHeader).not.toContain('ThemeToggle');

    const kbPage = fs.readFileSync(path.resolve(process.cwd(), 'src/components/landing/KnowledgeBasePage.tsx'), 'utf8');
    expect(kbPage).not.toContain('ThemeToggle');

    const legalHub = fs.readFileSync(path.resolve(process.cwd(), 'src/components/legal/LegalComplianceHub.tsx'), 'utf8');
    expect(legalHub).not.toContain('ThemeToggle');
  });

  it('locks ThemeContext, StoreContext, and AuthContext strictly to dark mode', () => {
    const themeCtx = fs.readFileSync(path.resolve(process.cwd(), 'src/context/ThemeContext.tsx'), 'utf8');
    expect(themeCtx).not.toContain('toggleTheme');
    expect(themeCtx).not.toContain("theme === 'light'");
    expect(themeCtx).toContain("localStorage.removeItem('ellix_theme')");

    const storeCtx = fs.readFileSync(path.resolve(process.cwd(), 'src/context/StoreContext.tsx'), 'utf8');
    expect(storeCtx).not.toContain('toggleTheme');
    expect(storeCtx).not.toContain("theme === 'light'");
    expect(storeCtx).toContain("localStorage.removeItem('ellix_theme')");

    const authCtx = fs.readFileSync(path.resolve(process.cwd(), 'src/context/AuthContext.tsx'), 'utf8');
    expect(authCtx).not.toContain('isLight');
    expect(authCtx).toContain("localStorage?.removeItem('ellix_theme')");
  });
});
