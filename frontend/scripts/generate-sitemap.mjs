import { writeFileSync } from "node:fs";
import { join } from "node:path";

const API_BASE = (process.env.VITE_API_URL || process.env.VITE_API_BASE_URL || "http://localhost:5000/api").replace(/\/+$/, "");
const SITE_URL = (process.env.VITE_SITE_URL || "https://example.com").replace(/\/+$/, "");

async function fetchAllArticles() {
  const articles = [];
  let page = 1;
  let totalPages = 1;

  do {
    const response = await fetch(`${API_BASE}/articles?page=${page}&limit=50`);
    if (!response.ok) {
      throw new Error(`Failed to fetch articles: ${response.status}`);
    }
    const data = await response.json();
    const batch = data?.data?.articles || data?.articles || [];
    articles.push(...batch);
    totalPages = data?.data?.pagination?.totalPages || data?.pagination?.totalPages || 1;
    page += 1;
  } while (page <= totalPages);

  return articles;
}

async function main() {
  const articles = await fetchAllArticles();

  const urls = [];
  urls.push(`${SITE_URL}/`);
  urls.push(`${SITE_URL}/about`);

  const categories = new Set();
  for (const article of articles) {
    urls.push(`${SITE_URL}/articles/${article.slug}`);
    if (article.category?.slug) {
      categories.add(article.category.slug);
    }
  }
  for (const slug of categories) {
    urls.push(`${SITE_URL}/category/${slug}`);
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (url) => `  <url>
    <loc>${url}</loc>
    <changefreq>weekly</changefreq>
    <priority>0.7</priority>
  </url>`
  )
  .join("\n")}
</urlset>
`;

  writeFileSync(join(process.cwd(), "dist", "sitemap.xml"), xml, "utf8");
  console.log(`Generated sitemap with ${urls.length} URLs.`);
}

main().catch((error) => {
  console.error("Sitemap generation failed:", error.message);
  process.exit(1);
});
