import fs from "fs";
import path from "path";

const ROOT = path.resolve(__dirname, "../..");
const PUBLIC_DIR = path.join(ROOT, "public");
const SITE_URL = "https://newspot.vercel.app";

describe("Static SEO, OG, GSC & LLM discoverability assets", () => {
  test("preserves Google Search Console HTML file and verification meta tag", () => {
    const gscHtml = fs.readFileSync(
      path.join(PUBLIC_DIR, "google4ac77d5cd2517e91.html"),
      "utf8"
    );
    expect(gscHtml).toContain("google-site-verification: google4ac77d5cd2517e91.html");

    const indexHtml = fs.readFileSync(path.join(PUBLIC_DIR, "index.html"), "utf8");
    expect(indexHtml).toContain(
      'name="google-site-verification" content="aunBF53NWr6CPR5dD2e9Wz6POlvXVC95Ht2zsKnfNls"'
    );
  });

  test("public/index.html contains OG, Twitter, canonical, llms.txt link, and JSON-LD", () => {
    const indexHtml = fs.readFileSync(path.join(PUBLIC_DIR, "index.html"), "utf8");
    expect(indexHtml).toContain('property="og:image" content="https://newspot.vercel.app/og-image.png"');
    expect(indexHtml).toContain('name="twitter:card" content="summary_large_image"');
    expect(indexHtml).toContain('rel="canonical" href="https://newspot.vercel.app/"');
    expect(indexHtml).toContain('href="https://newspot.vercel.app/llms.txt"');
    expect(indexHtml).toContain('type="application/ld+json"');
    expect(indexHtml).toContain("NewsMediaOrganization");
  });

  test("robots.txt allows search engines and AI/LLM crawlers and declares sitemap", () => {
    const robots = fs.readFileSync(path.join(PUBLIC_DIR, "robots.txt"), "utf8");
    expect(robots).toContain("User-agent: Googlebot");
    expect(robots).toContain("User-agent: GPTBot");
    expect(robots).toContain("User-agent: OAI-SearchBot");
    expect(robots).toContain("User-agent: ClaudeBot");
    expect(robots).toContain("User-agent: PerplexityBot");
    expect(robots).toContain("Disallow: /saved");
    expect(robots).toContain(`Sitemap: ${SITE_URL}/sitemap.xml`);
  });

  test("sitemap.xml contains canonical category routes and excludes private/search routes", () => {
    const sitemap = fs.readFileSync(path.join(PUBLIC_DIR, "sitemap.xml"), "utf8");
    const routes = ["/", "/business", "/tech", "/sports", "/entertainment", "/health", "/science"];
    routes.forEach((route) => {
      const url = route === "/" ? `${SITE_URL}/` : `${SITE_URL}${route}`;
      expect(sitemap).toContain(`<loc>${url}</loc>`);
    });
    expect(sitemap).not.toContain("/saved</loc>");
    expect(sitemap).not.toContain("/search</loc>");
  });

  test("llms.txt and llms-full.txt follow llmstxt.org conventions", () => {
    const llms = fs.readFileSync(path.join(PUBLIC_DIR, "llms.txt"), "utf8");
    const llmsFull = fs.readFileSync(path.join(PUBLIC_DIR, "llms-full.txt"), "utf8");
    expect(llms.startsWith("# NewSpot")).toBe(true);
    expect(llms).toContain("> ");
    expect(llms).toContain(`${SITE_URL}/business`);
    expect(llms).toContain(`${SITE_URL}/llms-full.txt`);
    expect(llmsFull).toContain("## Complete Category Index");
    expect(llmsFull).toContain(`${SITE_URL}/search?q=`);
  });

  test("vercel.json configures SPA rewrites and MIME headers", () => {
    const vercel = JSON.parse(fs.readFileSync(path.join(ROOT, "vercel.json"), "utf8"));
    expect(vercel.cleanUrls).not.toBe(true);
    expect(vercel.rewrites).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ source: "/(.*)", destination: "/index.html" }),
      ])
    );
    const sources = vercel.headers.map((h) => h.source);
    expect(sources).toContain("/llms.txt");
    expect(sources).toContain("/sitemap.xml");
  });
});
