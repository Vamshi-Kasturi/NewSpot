export const SITE_URL = "https://newspot.vercel.app";
export const SITE_NAME = "NewSpot";
export const DEFAULT_OG_IMAGE = `${SITE_URL}/og-image.png`;
export const INDEX_ROBOTS =
  "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1";
export const NOINDEX_ROBOTS = "noindex, follow";

export const CATEGORY_SEO = {
  general: {
    label: "All News",
    path: "/",
    title: "NewSpot — Daily Global News & Breaking Headlines",
    description:
      "NewSpot delivers real-time verified global news across World, Business, Technology, Sports, Entertainment, Health, and Science with regional editions and instant search.",
    keywords:
      "NewSpot, daily news, breaking news, world news, global headlines, verified journalism",
  },
  business: {
    label: "Business",
    path: "/business",
    title: "Business & Markets News — NewSpot",
    description:
      "Stay ahead with real-time business headlines, global financial markets, inflation trends, startups, venture capital, and economic policy on NewSpot.",
    keywords:
      "business news, stock markets, global economy, finance, startups, NewSpot",
  },
  tech: {
    label: "Technology",
    path: "/tech",
    title: "Technology & AI News — NewSpot",
    description:
      "Explore breaking technology news covering artificial intelligence, open-source software, quantum computing, hardware launches, and cybersecurity on NewSpot.",
    keywords:
      "technology news, AI news, software, quantum computing, startups, cybersecurity, NewSpot",
  },
  sports: {
    label: "Sports",
    path: "/sports",
    title: "Sports News, Scores & Highlights — NewSpot",
    description:
      "Follow breaking sports news, cricket comebacks, football championships, match highlights, and international tournaments on NewSpot.",
    keywords:
      "sports news, cricket news, football news, championships, match highlights, NewSpot",
  },
  entertainment: {
    label: "Entertainment",
    path: "/entertainment",
    title: "Entertainment, Film & Culture News — NewSpot",
    description:
      "Read the latest entertainment headlines across cinema, streaming, music, film festivals, and global pop culture on NewSpot.",
    keywords:
      "entertainment news, movies, music, streaming, pop culture, NewSpot",
  },
  health: {
    label: "Health",
    path: "/health",
    title: "Health, Medicine & Wellness News — NewSpot",
    description:
      "Discover verified health news covering clinical breakthroughs, biotech, diagnostics, nutrition research, and public health policy on NewSpot.",
    keywords:
      "health news, medical breakthroughs, biotech, public health, wellness, NewSpot",
  },
  science: {
    label: "Science",
    path: "/science",
    title: "Science, Space & Climate News — NewSpot",
    description:
      "Read breaking science news on space exploration, astrophysics, climate discoveries, and peer-reviewed research on NewSpot.",
    keywords:
      "science news, space exploration, climate science, physics, research, NewSpot",
  },
};

export function getSeoMetadata({
  category = "general",
  searchQuery = "",
  isSaved = false,
  isSearch = false,
  isNotFound = false,
} = {}) {
  if (isSaved) {
    return {
      title: "Saved Articles — NewSpot",
      description:
        "View and manage your bookmarked news stories saved locally in your browser on NewSpot.",
      keywords: "saved articles, news bookmarks, NewSpot",
      canonicalUrl: `${SITE_URL}/saved`,
      robots: NOINDEX_ROBOTS,
      ogType: "website",
      image: DEFAULT_OG_IMAGE,
      imageAlt: "Saved Articles on NewSpot",
      breadcrumbs: [
        { name: "Home", url: `${SITE_URL}/` },
        { name: "Saved Articles", url: `${SITE_URL}/saved` },
      ],
    };
  }

  if (isSearch || searchQuery) {
    const cleanQuery = searchQuery.trim();
    return {
      title: cleanQuery
        ? `Search: "${cleanQuery}" — NewSpot`
        : "Search Global News — NewSpot",
      description: cleanQuery
        ? `Search results for "${cleanQuery}" across verified global news sources on NewSpot.`
        : "Search breaking global news headlines, topics, and keywords across verified sources on NewSpot.",
      keywords: cleanQuery
        ? `${cleanQuery}, news search, NewSpot`
        : "search news, breaking news search, NewSpot",
      canonicalUrl: `${SITE_URL}/search`,
      robots: NOINDEX_ROBOTS,
      ogType: "website",
      image: DEFAULT_OG_IMAGE,
      imageAlt: "Search News on NewSpot",
      breadcrumbs: [
        { name: "Home", url: `${SITE_URL}/` },
        { name: "Search", url: `${SITE_URL}/search` },
      ],
    };
  }

  if (isNotFound) {
    return {
      title: "NewSpot — Daily Global News & Breaking Headlines",
      description: CATEGORY_SEO.general.description,
      keywords: CATEGORY_SEO.general.keywords,
      canonicalUrl: `${SITE_URL}/`,
      robots: NOINDEX_ROBOTS,
      ogType: "website",
      image: DEFAULT_OG_IMAGE,
      imageAlt: "NewSpot — Daily Global News & Breaking Headlines",
      breadcrumbs: [{ name: "Home", url: `${SITE_URL}/` }],
    };
  }

  const catMeta = CATEGORY_SEO[category] || CATEGORY_SEO.general;
  const canonicalUrl =
    catMeta.path === "/" ? `${SITE_URL}/` : `${SITE_URL}${catMeta.path}`;

  const breadcrumbs = [{ name: "Home", url: `${SITE_URL}/` }];
  if (catMeta.path !== "/") {
    breadcrumbs.push({ name: catMeta.label, url: canonicalUrl });
  }

  return {
    title: catMeta.title,
    description: catMeta.description,
    keywords: catMeta.keywords,
    canonicalUrl,
    robots: INDEX_ROBOTS,
    ogType: "website",
    image: DEFAULT_OG_IMAGE,
    imageAlt: catMeta.title,
    breadcrumbs,
  };
}

export function buildStructuredData({ meta, articles = [] }) {
  const graph = [
    {
      "@type": "CollectionPage",
      "@id": `${meta.canonicalUrl}#webpage`,
      url: meta.canonicalUrl,
      name: meta.title,
      description: meta.description,
      isPartOf: { "@id": `${SITE_URL}/#website` },
      inLanguage: "en",
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: meta.breadcrumbs.map((crumb, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: crumb.name,
        item: crumb.url,
      })),
    },
  ];

  const validArticles = (articles || []).filter((a) => a && a.title).slice(0, 10);
  if (validArticles.length > 0 && meta.robots.startsWith("index")) {
    graph.push({
      "@type": "ItemList",
      name: meta.title,
      numberOfItems: validArticles.length,
      itemListElement: validArticles.map((article, index) => ({
        "@type": "ListItem",
        position: index + 1,
        item: {
          "@type": "NewsArticle",
          headline: article.title,
          description: article.description || article.snippet || article.title,
          url: article.url || meta.canonicalUrl,
          image: article.image_url || DEFAULT_OG_IMAGE,
          datePublished: article.published_at || new Date().toISOString(),
          publisher: {
            "@type": "Organization",
            name: article.source || SITE_NAME,
          },
        },
      })),
    });
  }

  return {
    "@context": "https://schema.org",
    "@graph": graph,
  };
}
