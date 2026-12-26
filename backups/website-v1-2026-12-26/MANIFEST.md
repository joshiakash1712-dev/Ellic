# Website Backup — `website-v1-2026-12-26`

- **Created:** 2026-12-26 (before website redesign)
- **Backed-up files:** 94 files (~2.5 MB)
- **Integrity manifest:** `SHA256SUMS.txt`

## What Is Backed Up
- `src/components/landing/` — all landing page sections, header, footer, modals, guide, and spiral showcase
- `src/components/legal/` — legal compliance hub & pages
- `src/components/branding/` — brand logo components
- `src/components/ui/` — UI primitives inside `src/`
- `components/ui/` — shadcn UI components (including `receipt-printer.tsx`, `app-1.tsx`, etc.)
- `src/shaders/` — custom shader & visual effects
- `src/config/` — SEO, knowledge base, and legal configs
- `src/index.css`, `src/App.tsx`, `src/main.tsx`
- `index.html`, `metadata.json`, `package.json`
- `public/robots.txt`, `public/sitemap.xml`, `public/llms.txt`, `public/llms-full.txt`

> Note: Binary media in `public/assets/` is not duplicated to keep the repository lightweight; keep existing image files in place during redesign.

## How to Restore This Exact Version
Ask in chat: *"Restore the website from `backups/website-v1-2026-12-26`"* — or run locally from the project root:

```bash
cp -a backups/website-v1-2026-12-26/src/. src/
cp -a backups/website-v1-2026-12-26/components/. components/
cp -a backups/website-v1-2026-12-26/public/. public/
cp -a backups/website-v1-2026-12-26/index.html index.html
```

To verify file integrity against this snapshot:

```bash
(cd backups/website-v1-2026-12-26 && sha256sum -c SHA256SUMS.txt)
```
