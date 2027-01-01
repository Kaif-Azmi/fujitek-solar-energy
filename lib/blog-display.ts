import { defaultLocale, withLocalePath, type Locale } from "@/lib/i18n";
import type { BlogDetailItem } from "@/lib/blog";

export type BlogQuery = { page?: string; topic?: string; q?: string; sort?: string };

export function parseBlogQuery(params: BlogQuery) {
  const page = Number(params.page);
  return {
    page: Number.isFinite(page) && page > 1 ? Math.floor(page) : 1,
    category: typeof params.topic === "string" ? params.topic.trim() : "",
    search: typeof params.q === "string" ? params.q.trim().slice(0, 100) : "",
    oldest: params.sort === "oldest",
  };
}

export type BlogFilters = ReturnType<typeof parseBlogQuery>;

export const subsidySlug = "pm-surya-ghar-solar-subsidy";
export const inverterGuideSlug = "how-to-choose-solar-inverter-size-for-home";
export const controllerGuideSlug = "mppt-vs-pwm-solar-charge-controller";

export const gridSlug = "on-grid-vs-off-grid-vs-hybrid-solar-inverter-difference";
export const costSlug = "solar-system-installation-cost-in-india-2025-on-grid-off-grid-and-hybrid-complete-price-guide-1kw-to-10kw";
export const bilingualSlugs = [subsidySlug, inverterGuideSlug, controllerGuideSlug, gridSlug, costSlug] as const;

export function isBilingual(slug: string) {
  return bilingualSlugs.some(value => value === slug);
}

// The original cost guide still quotes 2025 prices. Keep new editorial metadata intact.
export function publicArticleMetadata(post: Pick<BlogDetailItem, "slug" | "title" | "metaTitle" | "metaDescription">) {
  const { metaTitle, metaDescription } = post;
  if (post.slug !== costSlug || !post.title.includes("2025")) return { metaTitle, metaDescription };
  return {
    metaTitle: metaTitle === "Solar System Cost in India 2026 – Full Price Guide"
      ? "Solar System Cost in India (2025) | 1 kW to 10 kW"
      : metaTitle,
    metaDescription: metaDescription?.startsWith("Solar system cost in India 2026: On-grid ₹82K")
      ? "Compare 2025 installation estimates for on-grid, off-grid and hybrid solar systems in India, from 1 kW to 10 kW. Request a current quote before buying."
      : metaDescription,
  };
}

// Only route to a Hindi article when its full translation is available.
export function articlePath(slug: string, locale: Locale = defaultLocale) {
  const translated = isBilingual(slug);
  return withLocalePath(translated ? locale : defaultLocale, `/blog/${slug}`);
}

export function blogHref(locale: Locale, filters: Partial<BlogFilters> = {}) {
  const params = new URLSearchParams();
  if (filters.category) params.set("topic", filters.category);
  if (filters.search) params.set("q", filters.search);
  if (filters.oldest) params.set("sort", "oldest");
  if (filters.page && filters.page > 1) params.set("page", String(filters.page));
  return `/${locale}/blog${params.size ? "?" + params.toString() : ""}`;
}

// Substitute only these legacy uploads. Any new cover chosen in the editor takes precedence.
export function articleCover(source: string) {
  if (source.endsWith("/fujitek/blog/pm-surya-ghar-solar-subsidy.webp")) return "/images/surya-ghar-rooftop.webp";
  if (source.endsWith("/kwah2jm2fdglnjabtrhl.webp")) return "/images/solar-grid-guide.webp";
  if (source.endsWith("/pq70tblvxmy3w8zg8a3i.webp")) return "/images/solar-cost-guide.webp";
  return source;
}

// Move a repeated opening title's anchor to the hero, preserving old section links.
export function articleBody(post: BlogDetailItem) {
  const first = post.toc[0];
  if (first?.level !== 1 || !post.contentHtml.trimStart().startsWith(`<h1 id="${first.id}">`)) {
    return { post, titleId: undefined };
  }
  const repeated = first.text === post.title || [
    "on-grid-vs-off-grid-vs-hybrid-solar-inverter-complete-comparison-guide",
    "solar-system-cost-in-india-2025-complete-price-guide-on-grid-off-grid-and-hybrid",
  ].includes(first.id);
  if (!repeated) return { post, titleId: undefined };
  return {
    titleId: first.id,
    post: {
      ...post,
      contentHtml: post.contentHtml.replace(/^\s*<h1 [^>]*>[\s\S]*?<\/h1>/i, ""),
      toc: post.toc.slice(1),
    },
  };
}

export const blogText = {
  en: {
    badge: "Fujitek blog", title: "Solar", highlight: "guides & insights",
    intro: "Compare inverters, plan your budget and find the right solar setup for your home or business.",
    all: "All topics", topics: "Filter by topic", search: "Search articles", clear: "Clear search",
    articles: "Articles", results: "Search results", sort: "Sort articles", newest: "Newest first", oldest: "Oldest first",
    empty: "No articles found", reset: "Clear filters", unpublished: "New articles coming soon",
    read: "Read article", min: "min read", previous: "Previous", next: "Next", pages: "Blog pages",
    back: "All articles", contents: "In this article", related: "Keep reading",
    copy: "Copy link", copied: "Link copied", failed: "Copy the URL from your address bar",
    help: "Planning a solar project?", contact: "Talk to our team", products: "View products", services: "Explore services",
  },
  hi: {
    badge: "फुजीटेक ब्लॉग", title: "सोलर", highlight: "गाइड और सुझाव",
    intro: "इन्वर्टर की तुलना करें, बजट बनाएं और अपने घर या व्यवसाय के लिए सही सोलर सिस्टम चुनें।",
    all: "सभी विषय", topics: "विषय चुनें", search: "लेख खोजें", clear: "खोज हटाएं",
    articles: "लेख", results: "खोज के नतीजे", sort: "लेखों का क्रम", newest: "नए पहले", oldest: "पुराने पहले",
    empty: "कोई लेख नहीं मिला", reset: "फ़िल्टर हटाएं", unpublished: "नए लेख जल्द आएंगे",
    read: "लेख पढ़ें", min: "मिनट का लेख", previous: "पिछला", next: "अगला", pages: "ब्लॉग के पेज",
    back: "सभी लेख", contents: "इस लेख में", related: "आगे पढ़ें",
    copy: "लिंक कॉपी करें", copied: "लिंक कॉपी हुआ", failed: "ब्राउज़र के एड्रेस बार से लिंक कॉपी करें",
    help: "सोलर प्रोजेक्ट की योजना बना रहे हैं?", contact: "टीम से बात करें", products: "प्रोडक्ट्स देखें", services: "सेवाएं देखें",
  },
};

export function topicName(category: string, locale: Locale) {
  if (locale === "hi") {
    if (category === "Inverter Systems") return "इन्वर्टर सिस्टम";
    if (category === "Charge Controllers") return "चार्ज कंट्रोलर";
    if (category === "Cost Planning") return "लागत का अनुमान";
  }
  return category;
}
