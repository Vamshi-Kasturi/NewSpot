const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const PUBLIC_DIR = path.join(ROOT, "public");
const BUILD_DIR = path.join(ROOT, "build");
const SITE_URL = "https://newspot.vercel.app";

const requireBuild = process.argv.includes("--require-build");
const errors = [];
const passes = [];

function check(condition, message) {
  if (condition) {
    passes.push(message);
  } else {
    errors.push(message);
  }
}

function readText(filePath) {
  return fs.readFileSync(filePath, "utf8");
}

function fileExistsNonEmpty(filePath) {
  return fs.existsSync(filePath) && fs.statSync(filePath).size > 0;
}

// 1. Google Search Console verification files & tags
const gscFile = path.join(PUBLIC_DIR, "google4ac77d5cd2517e91.html");
check(
  fileExistsNonEmpty(gscFile) &&
    readText(gscFile).includes("google-site-verification: google4ac77d5cd2517e91.html"),
  "GSC HTML verification file public/google4ac77d5cd2517e91.html is intact"
);

// 2. public/index.html checks
const indexHtmlPath = path.join(PUBLIC_DIR, "index.html");
check(fileExistsNonEmpty(indexHtmlPath), "public/index.html exists");
const indexHtml = readText(indexHtmlPath);

const requiredMetaSnippets = [
  'name="google-site-verification" content="aunBF53NWr6CPR5dD2e9Wz6POlvXVC95Ht2zsKnfNls"',
  "<title>",
  'name="description"',
  'name="robots"',
  'rel="canonical" href="https://newspot.vercel.app/"',
  'rel="sitemap"',
  'href="https://newspot.vercel.app/llms.txt"',
  'property="og:type"',
  'property="og:site_name" content="NewSpot"',
  'property="og:title"',
  'property="og:description"',
  'property="og:url" content="https://newspot.vercel.app/"',
  'property="og:image" content="https://newspot.vercel.app/og-image.png"',
  'property="og:image:width" content="1200"',
  'property="og:image:height" content="630"',
  'name="twitter:card" content="summary_large_image"',
  'name="twitter:title"',
  'name="twitter:description"',
  'name="twitter:image" content="https://newspot.vercel.app/og-image.png"',
  "<noscript>",
];

for (const snippet of requiredMetaSnippets) {
  check(indexHtml.includes(snippet), `public/index.html contains ${snippet}`);
}

const jsonLdMatch = indexHtml.match(
  /<script type="application\/ld\+json">([\s\S]*?)<\/script>/
);
check(Boolean(jsonLdMatch), "public/index.html contains JSON-LD script");
if (jsonLdMatch) {
  try {
    const parsed = JSON.parse(jsonLdMatch[1]);
    const types = (parsed["@graph"] || []).map((item) => item["@type"]);
    check(types.includes("NewsMediaOrganization"), "JSON-LD defines NewsMediaOrganization");
    check(types.includes("WebSite"), "JSON-LD defines WebSite");
    check(types.includes("CollectionPage"), "JSON-LD defines CollectionPage");
  } catch (err) {
    check(false, `JSON-LD in public/index.html is valid JSON (${err.message})`);
  }
}

// 3. Static image & manifest assets
for (const asset of ["og-image.png", "logo192.png", "logo512.png", "favicon.ico"]) {
  check(
    fileExistsNonEmpty(path.join(PUBLIC_DIR, asset)),
    `public/${asset} exists and is non-empty`
  );
}

const manifestPath = path.join(PUBLIC_DIR, "manifest.json");
check(fileExistsNonEmpty(manifestPath), "public/manifest.json exists");
try {
  const manifest = JSON.parse(readText(manifestPath));
  check(manifest.short_name === "NewSpot", 'manifest.json short_name is "NewSpot"');
  check(
    Array.isArray(manifest.icons) && manifest.icons.length >= 3,
    "manifest.json defines favicon, 192px, and 512px icons"
  );
} catch (err) {
  check(false, `manifest.json is valid JSON (${err.message})`);
}

// 4. robots.txt checks
const robotsPath = path.join(PUBLIC_DIR, "robots.txt");
check(fileExistsNonEmpty(robotsPath), "public/robots.txt exists");
const robotsTxt = readText(robotsPath);
for (const required of [
  "User-agent: Googlebot",
  "User-agent: GPTBot",
  "User-agent: OAI-SearchBot",
  "User-agent: ClaudeBot",
  "User-agent: PerplexityBot",
  "User-agent: Google-Extended",
  "Disallow: /saved",
  `Sitemap: ${SITE_URL}/sitemap.xml`,
]) {
  check(robotsTxt.includes(required), `public/robots.txt includes "${required}"`);
}

// 5. sitemap.xml checks
const sitemapPath = path.join(PUBLIC_DIR, "sitemap.xml");
check(fileExistsNonEmpty(sitemapPath), "public/sitemap.xml exists");
const sitemapXml = readText(sitemapPath);
check(sitemapXml.includes("<urlset"), "public/sitemap.xml contains <urlset>");
const expectedSitemapPaths = [
  "/",
  "/business",
  "/tech",
  "/sports",
  "/entertainment",
  "/health",
  "/science",
];
for (const route of expectedSitemapPaths) {
  const fullUrl = route === "/" ? `${SITE_URL}/` : `${SITE_URL}${route}`;
  check(sitemapXml.includes(`<loc>${fullUrl}</loc>`), `sitemap.xml includes ${fullUrl}`);
}
check(!sitemapXml.includes("/saved</loc>"), "sitemap.xml excludes private /saved route");
check(!sitemapXml.includes("/search</loc>"), "sitemap.xml excludes /search route");

// 6. llms.txt & llms-full.txt checks
const llmsPath = path.join(PUBLIC_DIR, "llms.txt");
const llmsFullPath = path.join(PUBLIC_DIR, "llms-full.txt");
check(fileExistsNonEmpty(llmsPath), "public/llms.txt exists");
check(fileExistsNonEmpty(llmsFullPath), "public/llms-full.txt exists");

const llmsTxt = readText(llmsPath);
check(llmsTxt.startsWith("# NewSpot"), "llms.txt starts with H1 '# NewSpot'");
check(llmsTxt.includes("\n> "), "llms.txt includes blockquote summary");
for (const route of expectedSitemapPaths) {
  const fullUrl = route === "/" ? `${SITE_URL}/` : `${SITE_URL}${route}`;
  check(llmsTxt.includes(fullUrl), `llms.txt references ${fullUrl}`);
}
check(
  llmsTxt.includes(`${SITE_URL}/llms-full.txt`),
  "llms.txt links to llms-full.txt"
);

// 7. vercel.json checks
const vercelPath = path.join(ROOT, "vercel.json");
check(fileExistsNonEmpty(vercelPath), "vercel.json exists");
try {
  const vercelConfig = JSON.parse(readText(vercelPath));
  check(
    Array.isArray(vercelConfig.rewrites) &&
      vercelConfig.rewrites.some(
        (r) => r.source === "/(.*)" && r.destination === "/index.html"
      ),
    'vercel.json defines catch-all SPA rewrite "/(.*)" -> "/index.html"'
  );
  check(
    vercelConfig.cleanUrls !== true,
    "vercel.json omits cleanUrls so SPA rewrites resolve cleanly"
  );
  const headerSources = (vercelConfig.headers || []).map((h) => h.source);
  check(headerSources.includes("/llms.txt"), "vercel.json configures headers for /llms.txt");
  check(headerSources.includes("/sitemap.xml"), "vercel.json configures headers for /sitemap.xml");
} catch (err) {
  check(false, `vercel.json is valid JSON (${err.message})`);
}

// 8. Build output checks (when build/ exists or --require-build is passed)
if (requireBuild || fs.existsSync(BUILD_DIR)) {
  const buildFiles = [
    "index.html",
    "robots.txt",
    "sitemap.xml",
    "llms.txt",
    "llms-full.txt",
    "og-image.png",
    "logo192.png",
    "logo512.png",
    "manifest.json",
    "google4ac77d5cd2517e91.html",
  ];
  for (const file of buildFiles) {
    check(
      fileExistsNonEmpty(path.join(BUILD_DIR, file)),
      `build/${file} exists in production build`
    );
  }
}

console.log(`SEO & LLM Verification: ${passes.length} passed, ${errors.length} failed.`);
if (errors.length > 0) {
  console.error("\nFailures:");
  for (const err of errors) {
    console.error(`  - ${err}`);
  }
  process.exit(1);
}
