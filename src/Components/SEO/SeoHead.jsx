import { useEffect } from "react";
import { buildStructuredData, getSeoMetadata, SITE_NAME } from "../../utils/seo";

function upsertMetaTag(selector, attrName, attrValue, content) {
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function upsertLinkTag(rel, href) {
  let el = document.head.querySelector(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement("link");
    el.setAttribute("rel", rel);
    document.head.appendChild(el);
  }
  el.setAttribute("href", href);
}

export default function SeoHead({
  category = "general",
  searchQuery = "",
  isSaved = false,
  isSearch = false,
  isNotFound = false,
  articles = [],
}) {
  useEffect(() => {
    const meta = getSeoMetadata({
      category,
      searchQuery,
      isSaved,
      isSearch,
      isNotFound,
    });

    document.title = meta.title;

    // Standard SEO tags
    upsertMetaTag('meta[name="title"]', "name", "title", meta.title);
    upsertMetaTag('meta[name="description"]', "name", "description", meta.description);
    upsertMetaTag('meta[name="keywords"]', "name", "keywords", meta.keywords);
    upsertMetaTag('meta[name="robots"]', "name", "robots", meta.robots);
    upsertMetaTag('meta[name="googlebot"]', "name", "googlebot", meta.robots);

    // Canonical URL
    upsertLinkTag("canonical", meta.canonicalUrl);

    // Open Graph tags
    upsertMetaTag('meta[property="og:type"]', "property", "og:type", meta.ogType);
    upsertMetaTag('meta[property="og:site_name"]', "property", "og:site_name", SITE_NAME);
    upsertMetaTag('meta[property="og:title"]', "property", "og:title", meta.title);
    upsertMetaTag(
      'meta[property="og:description"]',
      "property",
      "og:description",
      meta.description
    );
    upsertMetaTag('meta[property="og:url"]', "property", "og:url", meta.canonicalUrl);
    upsertMetaTag('meta[property="og:image"]', "property", "og:image", meta.image);
    upsertMetaTag('meta[property="og:image:alt"]', "property", "og:image:alt", meta.imageAlt);

    // Twitter Card tags
    upsertMetaTag(
      'meta[name="twitter:card"]',
      "name",
      "twitter:card",
      "summary_large_image"
    );
    upsertMetaTag('meta[name="twitter:url"]', "name", "twitter:url", meta.canonicalUrl);
    upsertMetaTag('meta[name="twitter:title"]', "name", "twitter:title", meta.title);
    upsertMetaTag(
      'meta[name="twitter:description"]',
      "name",
      "twitter:description",
      meta.description
    );
    upsertMetaTag('meta[name="twitter:image"]', "name", "twitter:image", meta.image);
    upsertMetaTag(
      'meta[name="twitter:image:alt"]',
      "name",
      "twitter:image:alt",
      meta.imageAlt
    );

    // Dynamic JSON-LD structured data
    const scriptId = "newspot-dynamic-jsonld";
    let scriptEl = document.getElementById(scriptId);
    if (!scriptEl) {
      scriptEl = document.createElement("script");
      scriptEl.id = scriptId;
      scriptEl.type = "application/ld+json";
      document.head.appendChild(scriptEl);
    }
    scriptEl.textContent = JSON.stringify(buildStructuredData({ meta, articles }));
  }, [category, searchQuery, isSaved, isSearch, isNotFound, articles]);

  return null;
}
