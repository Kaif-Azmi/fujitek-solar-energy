import { describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import sitemap from "@/app/sitemap";
import robots from "@/app/robots";
import { getPublishedBlogSitemapEntries } from "@/lib/blog";
import { getActiveProducts } from "@/lib/catalog-server";
import { buildLocalizedMetadata, getSiteUrl } from "@/lib/i18n";
import { middleware } from "@/middleware";

vi.mock("@/lib/blog", () => ({ getPublishedBlogSitemapEntries: vi.fn() }));
vi.mock("@/lib/catalog-server", () => ({ getActiveProducts: vi.fn(async () => []) }));
const origin = "https://www.fujiteksolar.com";
const published = vi.mocked(getPublishedBlogSitemapEntries);
const staticUrls = ["", "/about", "/products", "/services", "/contact", "/blog"]
  .flatMap(path => ["en", "hi"].map(locale => origin + "/" + locale + path));

describe("public discovery", () => {
  it("normalizes the production aliases consistently", () => {
    try {
      for (const url of ["http://fujiteksolar.com", "https://fujiteksolar.com/", origin + "/"]) {
        vi.stubEnv("NEXT_PUBLIC_SITE_URL", url);
        expect(getSiteUrl()).toBe(origin);
      }
    } finally {
      vi.unstubAllEnvs();
    }
  });

  it("preserves query strings and locale preference when redirecting", async () => {
    const bare = await middleware(new NextRequest("http://fujiteksolar.com/blog?page=2", {
      headers: { host: "fujiteksolar.com", "x-forwarded-proto": "http" },
    }));
    expect(bare.status).toBe(308);
    expect(bare.headers.get("location")).toBe(origin + "/blog?page=2");
    const blog = await middleware(new NextRequest(origin + "/blog?page=2", {
      headers: { cookie: "NEXT_LOCALE=hi", "accept-language": "en" },
    }));
    expect(blog.headers.get("location")).toBe(origin + "/hi/blog?page=2");
  });

  it("lists only localized pages and one canonical URL per published article", async () => {
    const post = { slug: "solar-guide", updatedAt: "2026-02-01T10:00:00.000Z" };
    published.mockResolvedValueOnce([post]);
    const entries = await sitemap();
    expect(entries.map(e => e.url).sort()).toEqual([...staticUrls, origin + "/en/blog/solar-guide"].sort());
    expect(entries.find(e => e.url.endsWith(post.slug))?.lastModified).toEqual(new Date(post.updatedAt));
    expect(entries.find(e => e.url.endsWith(post.slug))?.alternates).toBeUndefined();
    for (const entry of entries.filter(e => staticUrls.includes(e.url))) {
      const path = new URL(entry.url).pathname.slice(3);
      expect(entry.alternates?.languages).toEqual({
        "en-IN": origin + "/en" + path, "hi-IN": origin + "/hi" + path, "x-default": origin + "/en" + path,
      });
    }
    expect(entries.filter(e => staticUrls.includes(e.url)).every(e => !e.lastModified)).toBe(true);
    expect(robots().sitemap).toBe(origin + "/sitemap.xml");
  });

  it.each([
    "pm-surya-ghar-solar-subsidy",
    "how-to-choose-solar-inverter-size-for-home",
    "mppt-vs-pwm-solar-charge-controller",
    "on-grid-vs-off-grid-vs-hybrid-solar-inverter-difference",
    "solar-system-installation-cost-in-india-2025-on-grid-off-grid-and-hybrid-complete-price-guide-1kw-to-10kw",
  ])("includes both editions for %s", async slug => {
    const updatedAt = "2026-12-27T09:28:36.185Z";
    published.mockResolvedValueOnce([{ slug, updatedAt }, { slug: "other", updatedAt }]);
    const articles = (await sitemap()).filter(item => item.url.includes("/blog/"));
    const en = origin + "/en/blog/" + slug;
    const hi = origin + "/hi/blog/" + slug;
    expect(articles.map(item => item.url)).toEqual([en, hi, origin + "/en/blog/other"]);
    for (const entry of articles.slice(0, 2)) {
      expect(entry.alternates?.languages).toEqual({ "en-IN": en, "hi-IN": hi, "x-default": en });
    }
    expect(articles[2].alternates).toBeUndefined();
  });

  it("publishes both product editions even when the article query fails", async () => {
    vi.mocked(getActiveProducts).mockResolvedValueOnce([{
      id: "a", name: "PCU", slug: "pcu", category: "Inverter", price: 3000, imageUrl: "/model.webp",
    }]);
    published.mockRejectedValueOnce(new Error("database unavailable"));
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      const entries = await sitemap();
      const en = origin + "/en/products/pcu";
      const hi = origin + "/hi/products/pcu";
      expect(entries.map(e => e.url).sort()).toEqual([...staticUrls, en, hi].sort());
      for (const entry of entries.filter(e => e.url.endsWith("/pcu"))) {
        expect(entry.alternates?.languages).toEqual({ "en-IN": en, "hi-IN": hi, "x-default": en });
      }
      expect(log).toHaveBeenCalled();
    } finally {
      log.mockRestore();
    }
  });

  it("keeps the articles when the catalog is unavailable", async () => {
    vi.mocked(getActiveProducts).mockRejectedValueOnce(new Error("database unavailable"));
    published.mockResolvedValueOnce([{ slug: "guide", updatedAt: "2026-02-01" }]);
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      expect((await sitemap()).map(e => e.url).sort()).toEqual([...staticUrls, origin + "/en/blog/guide"].sort());
    } finally {
      log.mockRestore();
    }
  });

  it("bounds a stalled article query and recovers on regeneration", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    vi.useFakeTimers();
    try {
      published.mockReturnValueOnce(new Promise(() => {}));
      const response = sitemap();
      await vi.advanceTimersByTimeAsync(5000);
      expect(await response).toHaveLength(staticUrls.length);
      published.mockResolvedValueOnce([
        { slug: "real-post", updatedAt: "2026-02-01" },
        { slug: "../contact", updatedAt: "2026-02-01" },
      ]);
      const recovered = (await sitemap()).map(entry => entry.url);
      expect(recovered.sort()).toEqual([...staticUrls, origin + "/en/blog/real-post"].sort());
      expect(vi.getTimerCount()).toBe(0);
    } finally {
      vi.useRealTimers();
      log.mockRestore();
    }
  });

  it.each(["/", "/contact", "/blog", "/services", "/products", "/about"])("keeps %s language negotiation and reciprocal metadata", async path => {
    const suffix = path === "/" ? "" : path;
    for (const locale of ["en", "hi"] as const) {
      const response = await middleware(new NextRequest(origin + path, { headers: { "accept-language": locale } }));
      const url = origin + "/" + locale + suffix;
      expect(response.status).toBe(307);
      expect(response.headers.get("location")).toBe(url);
      const page = await middleware(new NextRequest(url));
      expect(page.headers.get("location")).toBeNull();
      expect(page.headers.get("x-robots-tag")).toBeNull();
      const meta = buildLocalizedMetadata({ locale, pathname: path, title: "Page", description: "Details" });
      expect(meta.alternates).toEqual({ canonical: url, languages: {
        "en-IN": origin + "/en" + suffix, "hi-IN": origin + "/hi" + suffix, "x-default": origin + "/en" + suffix,
      } });
    }
  });

  it.each(["/sitemap.xml", "/robots.txt", "/favicon.ico", "/favicon-96x96.png", "/apple-touch-icon.png", "/manifest.webmanifest"])("does not localize %s", async path => {
    const result = await middleware(new NextRequest(origin + path));
    expect(result.headers.get("location")).toBeNull();
    expect(result.headers.get("set-cookie")).toBeNull();
  });
});
