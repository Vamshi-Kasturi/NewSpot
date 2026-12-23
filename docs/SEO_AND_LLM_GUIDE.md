# NewSpot SEO, Google Search Console & LLM Discoverability Guide

This guide documents all Search Engine Optimization (SEO), Open Graph (OG), Google Search Console (GSC), and Large Language Model (LLM) discoverability mechanisms implemented for **NewSpot** (`https://newspot.vercel.app/`).

---

## 1. Architecture Overview

| Asset / Module | Purpose |
| --- | --- |
| `public/index.html` | Base SEO meta tags, Google Search Console verification tag, canonical URL, Open Graph, Twitter Cards, Schema.org `@graph` JSON-LD, `llms.txt` alternate link, and `<noscript>` crawler fallback |
| `public/google4ac77d5cd2517e91.html` | Google Search Console HTML file verification (must remain untouched) |
| `public/og-image.png` | `1200x630` Open Graph & Twitter Card preview image |
| `public/logo192.png`, `public/logo512.png` | App icons referenced by `public/manifest.json` and Organization JSON-LD |
| `public/robots.txt` | Crawler permissions for Googlebot, Bingbot, and AI search bots (`GPTBot`, `OAI-SearchBot`, `ChatGPT-User`, `ClaudeBot`, `PerplexityBot`, `Google-Extended`, etc.), disallowing private `/saved` |
| `public/sitemap.xml` | Canonical XML sitemap listing all 7 public indexable routes |
| `public/llms.txt` | Concise `llmstxt.org` entry point for AI models and search assistants |
| `public/llms-full.txt` | Expanded machine-readable reference with category topics, search URL template, and citation rules |
| `src/utils/seo.js` | Per-route SEO metadata generator and Schema.org structured data builder |
| `src/Components/SEO/SeoHead.jsx` | Dynamic `<head>` synchronizer updating title, description, robots, canonical, OG, Twitter, and JSON-LD on route/article changes |
| `vercel.json` | Vercel SPA rewrites (preserving static `.txt`/`.xml`/`.html`/image files), security headers, and MIME `Content-Type` headers |
| `scripts/verify-seo.js` | Automated verification script checking `public/`, `vercel.json`, and `build/` |

---

## 2. Dynamic Per-Route SEO & Indexing Policy

Each route dynamically updates `<head>` via `SeoHead`:

| Route | Index Policy | Canonical URL |
| --- | --- | --- |
| `/` | `index, follow` | `https://newspot.vercel.app/` |
| `/general` | `index, follow` | `https://newspot.vercel.app/` (deduplicated to root) |
| `/business` | `index, follow` | `https://newspot.vercel.app/business` |
| `/tech` | `index, follow` | `https://newspot.vercel.app/tech` |
| `/sports` | `index, follow` | `https://newspot.vercel.app/sports` |
| `/entertainment` | `index, follow` | `https://newspot.vercel.app/entertainment` |
| `/health` | `index, follow` | `https://newspot.vercel.app/health` |
| `/science` | `index, follow` | `https://newspot.vercel.app/science` |
| `/search` | `noindex, follow` | `https://newspot.vercel.app/search` |
| `/saved` | `noindex, follow` | `https://newspot.vercel.app/saved` |
| `*` (unknown) | `noindex, follow` | `https://newspot.vercel.app/` |

Why `/saved` and `/search` are `noindex, follow`:
- `/saved` reads private user bookmarks from `localStorage` and has no shared content for searchers.
- `/search?q=...` generates unbounded parameter combinations that Google classifies as thin/crawl-budget waste.

---

## 3. Google Search Console Post-Deploy Checklist

After deploying these changes to Vercel (`https://newspot.vercel.app/`):

1. **Verify Live Static Endpoints**:
   - `https://newspot.vercel.app/robots.txt`
   - `https://newspot.vercel.app/sitemap.xml`
   - `https://newspot.vercel.app/llms.txt`
   - `https://newspot.vercel.app/llms-full.txt`
   - `https://newspot.vercel.app/og-image.png`
   - `https://newspot.vercel.app/google4ac77d5cd2517e91.html`
2. **Submit Sitemap in Google Search Console**:
   - Open GSC -> **Sitemaps** -> enter `sitemap.xml` -> click **Submit**.
3. **Request Indexing for Key Pages**:
   - Use **URL Inspection** on `/`, `/business`, `/tech`, `/sports`, `/entertainment`, `/health`, `/science` and verify **Test Live URL** shows rendered `<h1>`, canonical URL, and no Soft 404.
4. **Validate Rich Results & Social Previews**:
   - [Google Rich Results Test](https://search.google.com/test/rich-results) against `https://newspot.vercel.app/`
   - [OpenGraph.xyz](https://www.opengraph.xyz/) or LinkedIn Post Inspector / Facebook Sharing Debugger to verify `og:image` (`1200x630`), `og:title`, and `og:description`.

---

## 4. How LLMs Read & Cite NewSpot

- **Discovery**: AI search engines (`ChatGPT Search / OAI-SearchBot`, `PerplexityBot`, `ClaudeBot`, `Google-Extended`) check `/robots.txt` and `/llms.txt`.
- **Reading**:
  - `https://newspot.vercel.app/llms.txt` gives models a fast Markdown map of NewSpot's purpose, categories, search URL format (`https://newspot.vercel.app/search?q={query}`), and citation instructions.
  - `https://newspot.vercel.app/llms-full.txt` provides complete topical coverage and structured guidance.
  - Non-JS crawlers reading raw HTML receive both the Schema.org `@graph` JSON-LD and the semantic `<noscript>` directory with category links.

---

## 5. Ranking & Growth Considerations

Technical SEO (`sitemap.xml`, `robots.txt`, canonicals, OG tags, structured data, fast Vercel delivery, semantic `<h1>`->`<h2>` hierarchy) ensures **crawlability and index eligibility**. Actual Google search ranking also depends on off-page and architectural factors:
- **Backlinks & Authority**: Share NewSpot on developer/product directories, GitHub, LinkedIn, and relevant communities so search engines see external citations.
- **Unique Editorial Value**: Aggregated headline sites compete with major news publishers. Adding original topic summaries, country/category landing copy, or server-side rendering (SSR/SSG via Next.js or pre-rendering) further boosts ranking competitiveness for competitive news keywords.

---

## 6. Automated Verification Commands

Run locally or in CI (`.github/workflows/ci.yml`) before every release:

```bash
npm run test:ci      # Jest unit, React integration, and static SEO tests
npm run build        # Production CRA build
npm run verify:build # Verifies public/, vercel.json, and build/ artifacts
npm run check        # Runs all three sequentially
```
