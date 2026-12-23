import React from "react";
import { render } from "@testing-library/react";
import SeoHead from "../Components/SEO/SeoHead";
import {
  buildStructuredData,
  DEFAULT_OG_IMAGE,
  getSeoMetadata,
  INDEX_ROBOTS,
  NOINDEX_ROBOTS,
  SITE_URL,
} from "./seo";

describe("SEO utilities & SeoHead", () => {
  test("returns indexable metadata and canonical URL for home and categories", () => {
    const homeMeta = getSeoMetadata({ category: "general" });
    expect(homeMeta.canonicalUrl).toBe(`${SITE_URL}/`);
    expect(homeMeta.robots).toBe(INDEX_ROBOTS);
    expect(homeMeta.image).toBe(DEFAULT_OG_IMAGE);

    const techMeta = getSeoMetadata({ category: "tech" });
    expect(techMeta.canonicalUrl).toBe(`${SITE_URL}/tech`);
    expect(techMeta.title).toMatch(/Technology/i);
    expect(techMeta.robots).toBe(INDEX_ROBOTS);
    expect(techMeta.breadcrumbs).toHaveLength(2);
  });

  test("marks saved, search, and 404 routes as noindex, follow", () => {
    const savedMeta = getSeoMetadata({ isSaved: true });
    expect(savedMeta.robots).toBe(NOINDEX_ROBOTS);
    expect(savedMeta.canonicalUrl).toBe(`${SITE_URL}/saved`);

    const searchMeta = getSeoMetadata({ isSearch: true, searchQuery: "quantum" });
    expect(searchMeta.robots).toBe(NOINDEX_ROBOTS);
    expect(searchMeta.title).toContain("quantum");

    const notFoundMeta = getSeoMetadata({ isNotFound: true });
    expect(notFoundMeta.robots).toBe(NOINDEX_ROBOTS);
    expect(notFoundMeta.canonicalUrl).toBe(`${SITE_URL}/`);
  });

  test("builds Schema.org CollectionPage, BreadcrumbList, and ItemList structured data", () => {
    const meta = getSeoMetadata({ category: "business" });
    const structured = buildStructuredData({
      meta,
      articles: [
        {
          title: "Global Markets Rally",
          description: "Equities touch record highs.",
          url: "https://www.bloomberg.com",
          published_at: "2026-12-23T10:00:00.000Z",
          source: "bloomberg.com",
        },
      ],
    });

    const types = structured["@graph"].map((node) => node["@type"]);
    expect(types).toContain("CollectionPage");
    expect(types).toContain("BreadcrumbList");
    expect(types).toContain("ItemList");
  });

  test("SeoHead updates document head tags and JSON-LD dynamically", () => {
    render(
      <SeoHead
        category="sports"
        articles={[{ title: "Final Over Victory", source: "espncricinfo.com" }]}
      />
    );

    expect(document.title).toBe("Sports News, Scores & Highlights — NewSpot");
    expect(
      document.head.querySelector('link[rel="canonical"]')?.getAttribute("href")
    ).toBe(`${SITE_URL}/sports`);
    expect(
      document.head.querySelector('meta[property="og:url"]')?.getAttribute("content")
    ).toBe(`${SITE_URL}/sports`);
    expect(
      document.head.querySelector('meta[name="twitter:card"]')?.getAttribute("content")
    ).toBe("summary_large_image");

    const jsonLdEl = document.getElementById("newspot-dynamic-jsonld");
    expect(jsonLdEl).toBeInTheDocument();
    const parsed = JSON.parse(jsonLdEl.textContent);
    expect(parsed["@graph"].some((n) => n["@type"] === "ItemList")).toBe(true);
  });
});
