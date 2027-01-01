import type { MetadataRoute } from "next";
import { siteSeo } from "@/lib/seo";
import { getPublishedBlogSitemapEntries } from "@/lib/blog";
import { getActiveProducts } from "@/lib/catalog-server";
import { productPath } from "@/lib/catalog";
import { articlePath, isBilingual } from "@/lib/blog-display";
import { languageAlternates, locales, withLocalePath } from "@/lib/i18n";

export const revalidate = 900;

const STATIC_ROUTE_CONFIG: Array<{
  path: string;
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
  priority: number;
}> = [
  { path: "/", changeFrequency: "weekly", priority: 1 },
  { path: "/products", changeFrequency: "daily", priority: 0.9 },
  { path: "/services", changeFrequency: "weekly", priority: 0.85 },
  { path: "/about", changeFrequency: "monthly", priority: 0.7 },
  { path: "/contact", changeFrequency: "monthly", priority: 0.8 },
  { path: "/blog", changeFrequency: "weekly", priority: 0.85 },
];

// A stalled collection must not remove links from the other collection.
async function sitemapRows<T>(section: string, query: () => Promise<T[]>): Promise<T[]> {
  let deadline: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      query(),
      new Promise<never>((_, reject) => {
        deadline = setTimeout(() => reject(new Error("Sitemap query timeout")), 5000);
      }),
    ]);
  } catch (error) {
    console.error(`Sitemap: skipping ${section}`, error instanceof Error ? error.name : "Query failed");
    return [];
  } finally {
    clearTimeout(deadline);
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const localizedStaticEntries = STATIC_ROUTE_CONFIG.flatMap((route) =>
    locales.map((locale) => ({
      url: `${siteSeo.url}${withLocalePath(locale, route.path)}`,
      alternates: { languages: languageAlternates(route.path) },
      changeFrequency: route.changeFrequency,
      priority: route.priority,
    })),
  );

  const [products, posts] = await Promise.all([
    sitemapRows("products", getActiveProducts),
    sitemapRows("articles", getPublishedBlogSitemapEntries),
  ]);
  const productEntries: MetadataRoute.Sitemap = products.flatMap(({ slug }) =>
    locales.map(locale => ({
      url: siteSeo.url + productPath(slug, locale),
      alternates: { languages: languageAlternates(`/products/${slug}`) },
    })),
  );
  const articles: MetadataRoute.Sitemap = [];
  for (const post of posts) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(post.slug)) continue;
    const modified = new Date(post.updatedAt);
    const bilingual = isBilingual(post.slug);
    for (const locale of bilingual ? locales : ["en"] as const) {
      articles.push({
        url: siteSeo.url + articlePath(post.slug, locale),
        alternates: bilingual ? { languages: languageAlternates(`/blog/${post.slug}`) } : undefined,
        lastModified: Number.isFinite(modified.getTime()) ? modified : undefined,
        changeFrequency: "monthly",
        priority: 0.75,
      });
    }
  }
  return [...localizedStaticEntries, ...productEntries, ...articles];
}
