import type { MetadataRoute } from "next";
import { siteSeo } from "@/lib/seo";
import { getPublishedBlogSitemapEntries } from "@/lib/blog";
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

async function publishedArticles() {
  // Do not let a database outage block the public pages during regeneration.
  let deadline: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      getPublishedBlogSitemapEntries(),
      new Promise<never>((_, reject) => {
        deadline = setTimeout(() => reject(new Error("Sitemap query timeout")), 5000);
      }),
    ]);
  } catch (error) {
    console.error("Sitemap: serving static URLs only", error instanceof Error ? error.name : "Blog query failed");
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

  const articles: MetadataRoute.Sitemap = [];
  for (const post of await publishedArticles()) {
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
  return [...localizedStaticEntries, ...articles];
}
