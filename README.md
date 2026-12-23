# NewSpot — Daily Global News & Breaking Headlines

Live Site: [https://newspot.vercel.app/](https://newspot.vercel.app/)

NewSpot is a responsive React news aggregation web application delivering real-time headlines across **World**, **Business**, **Technology**, **Sports**, **Entertainment**, **Health**, and **Science** for five regional editions (`in`, `us`, `gb`, `ca`, `au`), complete with instant keyword search, local bookmarks, dark/light themes, and full SEO & LLM search discoverability.

## Features

- **7 News Categories**: General/World (`/`), Business (`/business`), Technology (`/tech`), Sports (`/sports`), Entertainment (`/entertainment`), Health (`/health`), and Science (`/science`).
- **Multi-Region Editions**: Switch live news locales between India, United States, United Kingdom, Canada, and Australia.
- **Instant Search & Bookmarks**: Search across English-language global news (`/search?q=...`) and save articles locally (`/saved`).
- **SEO & Open Graph**: Static and dynamic per-route `<title>`, `<meta name="description">`, canonical URLs, Open Graph (`og:*`) + Twitter Cards (`summary_large_image`), `1200x630` share preview (`public/og-image.png`), `sitemap.xml`, `robots.txt`, and Schema.org JSON-LD (`NewsMediaOrganization`, `WebSite`, `CollectionPage`, `BreadcrumbList`, `ItemList`).
- **LLM / AI Search Optimization (GEO)**: Standards-compliant [`public/llms.txt`](public/llms.txt) and [`public/llms-full.txt`](public/llms-full.txt), explicit AI crawler allowances in [`public/robots.txt`](public/robots.txt), and semantic `<noscript>` fallback links in [`public/index.html`](public/index.html).
- **Vercel SPA & Header Configuration**: [`vercel.json`](vercel.json) handles SPA route rewrites, security headers, and proper MIME/cache headers for `llms.txt`, `sitemap.xml`, and `robots.txt`.

## Getting Started

### Prerequisites

- Node.js 18+ (tested on Node 22)
- An API token from [TheNewsAPI](https://www.thenewsapi.com/) set in `.env`:

```env
REACT_APP_API=your_api_token_here
```

### Scripts

| Command | Description |
| --- | --- |
| `npm start` | Start local development server at `http://localhost:3000` |
| `npm test` | Run Jest in interactive watch mode |
| `npm run test:ci` | Run all unit, integration, and SEO asset tests once |
| `npm run build` | Build production bundle into `build/` |
| `npm run verify:seo` | Validate SEO, OG, GSC, sitemap, robots, and `llms.txt` in `public/` |
| `npm run verify:build` | Validate `public/` plus production output in `build/` |
| `npm run check` | Run `test:ci`, `build`, and `verify:build` end-to-end |

## Documentation

- [SEO, Google Search Console & LLM Discoverability Guide](docs/SEO_AND_LLM_GUIDE.md)
