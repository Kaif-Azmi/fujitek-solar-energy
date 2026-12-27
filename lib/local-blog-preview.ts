import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { cache } from "react";
import type { Metadata } from "next";
import type { BlogDetailItem } from "@/lib/blog";
import { controllerGuideSlug, isLocalDraft, localDraftSlugs, type BlogFilters } from "@/lib/blog-display";
import { calculateReadTime, injectHeadingIds, sanitizeBlogHtml } from "@/lib/blog-sanitize";
import type { Locale } from "@/lib/i18n";

async function draftDetails(slug: string, locale: Locale) {
  const hindi = locale === "hi";
  if (slug === controllerGuideSlug) {
    const { default: cover } = await import("@/docs/drafts/mppt-vs-pwm.webp");
    return {
      category: "Charge Controllers",
      title: hindi ? "MPPT या PWM सोलर चार्ज कंट्रोलर कौन सा चुनें?" : "MPPT vs PWM Solar Charge Controller: Which Is Right?",
      metaTitle: hindi ? "MPPT vs PWM सोलर चार्ज कंट्रोलर की तुलना | Fujitek Solar" : "MPPT vs PWM Solar Charge Controller | Fujitek Solar",
      metaDescription: hindi
        ? "MPPT और PWM सोलर चार्ज कंट्रोलर के काम, कीमत और उपयोग की तुलना करें। जानें कि पैनल और बैटरी के लिए सही कंट्रोलर चुनने से पहले डेटाशीट में क्या देखें।"
        : "MPPT vs PWM solar charge controllers compared: how they work, cost, best uses and what to check on datasheets before you buy.",
      tags: hindi
        ? ["MPPT vs PWM", "सोलर चार्ज कंट्रोलर", "MPPT चार्ज कंट्रोलर", "PWM चार्ज कंट्रोलर", "MPPT सोलर PCU"]
        : ["MPPT vs PWM", "solar charge controller", "MPPT charge controller", "PWM charge controller", "MPPT solar PCU"],
      excerpt: hindi
        ? "कीमत, पैनल वोल्टेज और मौसम के हिसाब से जानें कि आपकी बैटरी के लिए कौन सा कंट्रोलर सही है।"
        : "Compare MPPT and PWM by cost, panel voltage and climate, then check which suits your battery.",
      featuredImage: cover.src,
    };
  }
  const { default: cover } = await import("@/docs/drafts/home-inverter-sizing.webp");
  return {
    category: "Inverter Systems",
    tags: ["solar inverter sizing", "home backup", "watts vs VA", "battery backup", "rooftop solar"],
    title: hindi ? "घर के लिए सही क्षमता का सोलर इन्वर्टर कैसे चुनें?" : "How to Choose the Right Solar Inverter Size for Your Home",
    excerpt: hindi
      ? "क्या 1 kVA का इन्वर्टर काफ़ी है? 550 W के उदाहरण से लोड, सर्ज और बैटरी बैकअप समझें।"
      : "Will a 1 kVA inverter be enough? Try a 550 W example to check running load, startup demand and backup time.",
    metaTitle: hindi ? "घर के लिए कितने kVA का सोलर इन्वर्टर चाहिए? | Fujitek Solar" : "Solar Inverter Size for Home: How to Choose (India Guide)",
    metaDescription: hindi
      ? "550 W के घरेलू लोड के उदाहरण से जानें कि सोलर इन्वर्टर चुनते समय वाट, VA, स्टार्टिंग सर्ज, बैटरी वोल्टेज और बैकअप समय की गणना कैसे करें।"
      : "Choose the right solar inverter size for your home: running load, watts vs VA, starting surge, battery voltage and backup, with a worked example.",
    featuredImage: cover.src,
  };
}

// Only read a known draft in a supported language during local development.
export const localGuide = cache(async (locale: Locale, slug: string): Promise<BlogDetailItem | null> => {
  if (!isLocalDraft(slug)) return null;
  const filename = slug + (locale === "hi" ? ".hi.html" : ".html");
  const source = await readFile(join(process.cwd(), "docs", "drafts", filename), "utf8");
  const body = source.match(/<article>([\s\S]*?)<\/article>/)?.[1]?.trim();
  if (!body) throw new Error(`Missing draft article in ${filename}`);
  const clean = sanitizeBlogHtml(body.replaceAll("https://www.fujiteksolar.com/", "/"), { allowTables: true });
  const { html, toc } = injectHeadingIds(clean);
  return {
    id: slug,
    slug,
    author: "Fujitek Solar",
    ...await draftDetails(slug, locale),
    publishedAt: "",
    updatedAt: "",
    readTime: calculateReadTime(html),
    contentHtml: html,
    toc,
  };
});

export async function previewMetadata(locale: Locale, slug: string): Promise<Metadata> {
  const post = await localGuide(locale, slug);
  return {
    title: { absolute: post?.metaTitle || "Local draft" },
    description: post?.metaDescription,
    keywords: post?.tags,
    robots: { index: false, follow: false },
    alternates: null,
    openGraph: null,
    twitter: null,
  };
}

export async function matchingGuides(locale: Locale, { category, search }: BlogFilters) {
  const drafts = await Promise.all(localDraftSlugs().map(slug => localGuide(locale, slug)));
  const posts = drafts.filter((post): post is BlogDetailItem => post !== null);
  return {
    topics: posts.map(post => post.category),
    items: posts.filter(post => {
      if (category && category !== post.category) return false;
      const fields = [post.title, post.excerpt, post.category, ...post.tags];
      return fields.join(" ").toLowerCase().includes(search.toLowerCase());
    }),
  };
}
