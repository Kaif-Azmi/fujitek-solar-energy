import { afterEach, describe, expect, it, vi } from "vitest";
import { articleBody, articleCover, articlePath, blogHref, controllerGuideSlug, inverterGuideSlug, isLocalDraft, localDraftSlugs, parseBlogQuery, subsidySlug } from "@/lib/blog-display";
import { localGuide, matchingGuides, previewMetadata } from "@/lib/local-blog-preview";
import { injectHeadingIds, sanitizeBlogHtml } from "@/lib/blog-sanitize";
import { subsidyHindi } from "@/lib/subsidy-hindi";
import type { BlogDetailItem } from "@/lib/blog";

describe("Local blog drafts", () => {
  afterEach(() => { vi.unstubAllEnvs(); });

  it("keeps all previews out of production", async () => {
    vi.stubEnv("NODE_ENV", "production");
    expect(isLocalDraft(inverterGuideSlug)).toBe(false);
    expect(localDraftSlugs()).toEqual([]);
    expect(await localGuide("hi", controllerGuideSlug)).toBeNull();
    expect(await localGuide("hi", inverterGuideSlug)).toBeNull();
    expect(await localGuide("en", inverterGuideSlug)).toBeNull();
    expect(await localGuide("en", controllerGuideSlug)).toBeNull();
  });

  it.each(["en", "hi"] as const)("keeps the %s controller guide local with its comparison and source links", async locale => {
    vi.stubEnv("NODE_ENV", "development");
    expect(articlePath(controllerGuideSlug, locale)).toBe(`/${locale}/blog/${controllerGuideSlug}`);
    expect(await localGuide("en", "../other")).toBeNull();
    const draft = await localGuide(locale, controllerGuideSlug);
    expect(draft?.toc).toHaveLength(7);
    expect(new Set(draft?.toc.map(item => item.id)).size).toBe(7);
    expect(draft?.contentHtml.match(/<tr>/g)).toHaveLength(5);
    expect(draft?.contentHtml.match(/href="https:/g)).toHaveLength(2);
    expect(draft?.contentHtml).toContain(`href="/${locale}/products">MPPT PCU`);
    expect(draft?.contentHtml).toContain("Voc");
    expect(draft?.contentHtml).toContain("BMS");
    expect(draft?.contentHtml).not.toMatch(/SEO settings|Claude|Title tag|Primary keyword/);
    expect(await previewMetadata(locale, controllerGuideSlug)).toMatchObject({
      title: { absolute: locale === "hi" ? "MPPT vs PWM सोलर चार्ज कंट्रोलर की तुलना | Fujitek Solar" : "MPPT vs PWM Solar Charge Controller | Fujitek Solar" },
      robots: { index: false, follow: false }, alternates: null,
    });
    const results = await matchingGuides(locale, parseBlogQuery({ q: locale === "hi" ? "सोलर चार्ज कंट्रोलर" : "MPPT vs PWM" }));
    expect(results.items.map(post => post.slug)).toEqual([controllerGuideSlug]);
  });

  it("allows plain comparison tables only when enabled and strips table attributes", () => {
    const table = '<table style="color:red"><tr><th onclick="bad()">PWM</th></tr></table>';
    expect(sanitizeBlogHtml(table)).toBe("PWM");
    expect(sanitizeBlogHtml(table, { allowTables: true })).toBe("<table><tr><th>PWM</th></tr></table>");
  });

  it.each(["en", "hi"] as const)("provides a complete non-indexable %s preview", async locale => {
    vi.stubEnv("NODE_ENV", "development");
    expect(articlePath(inverterGuideSlug, locale)).toBe(`/${locale}/blog/${inverterGuideSlug}`);
    const draft = await localGuide(locale, inverterGuideSlug);
    expect(draft?.toc.filter(entry => entry.level === 2)).toHaveLength(10);
    expect(new Set(draft?.toc.map(entry => entry.id)).size).toBe(16);
    expect(draft?.contentHtml.match(/href="/g)).toHaveLength(6);
    expect(draft?.contentHtml).toContain("850 W");
    expect(draft?.contentHtml).toContain("765 Wh");
    expect(await previewMetadata(locale, inverterGuideSlug)).toMatchObject({
      robots: { index: false, follow: false }, alternates: null,
    });
    expect((await matchingGuides(locale, parseBlogQuery({ topic: "Cost Planning" }))).items).toEqual([]);
    expect((await matchingGuides(locale, parseBlogQuery({ q: "550 W" }))).items).toMatchObject([{ slug: inverterGuideSlug }]);
  });
});

describe("Blog navigation", () => {
  it("links only translated posts to their Hindi edition", () => {
    expect(articlePath(subsidySlug, "hi")).toBe("/hi/blog/pm-surya-ghar-solar-subsidy");
    expect(articlePath("solar-guide", "hi")).toBe("/en/blog/solar-guide");
    expect(articlePath(subsidySlug)).toBe("/en/blog/pm-surya-ghar-solar-subsidy");
  });

  it("keeps the Hindi guide navigable with seven questions and all four sources", () => {
    const { toc, html } = injectHeadingIds(sanitizeBlogHtml(subsidyHindi.content));
    expect(toc.filter(item => item.level === 3)).toHaveLength(7);
    expect(new Set(toc.map(item => item.id)).size).toBe(15);
    expect(new Set(html.match(/href="https:[^"]+"/g)).size).toBe(4);
    expect(html).toContain("₹85,800");
  });

  it("retains locale, topic and special characters across result pages", () => {
    const url = new URL(blogHref("hi", {
      page: 3, category: "EV & solar", search: "cost + subsidy", oldest: true,
    }), "https://example.com");
    expect(url.pathname).toBe("/hi/blog");
    expect(parseBlogQuery(Object.fromEntries(url.searchParams))).toEqual({
      page: 3, category: "EV & solar", search: "cost + subsidy", oldest: true,
    });
  });

  it("defaults to the first page and newest posts", () => {
    expect(parseBlogQuery({ page: "-2", sort: "other", q: " solar " }))
      .toEqual({ page: 1, search: "solar", oldest: false, category: "" });
    expect(blogHref("en", { page: 1 })).toBe("/en/blog");
  });
});

describe("Article presentation", () => {
  const post = {
    title: "Solar guide",
    contentHtml: '<h1 id="solar-guide">Solar guide</h1><p>Introduction</p><h2 id="cost">Cost</h2>',
    toc: [{ text: "Solar guide", level: 1, id: "solar-guide" }, { text: "Cost", level: 2, id: "cost" }],
  } as BlogDetailItem;

  it("moves a duplicate title anchor to the hero without changing the published post", () => {
    const result = articleBody(post);
    expect(result.titleId).toBe("solar-guide");
    expect(result.post.contentHtml).toBe('<p>Introduction</p><h2 id="cost">Cost</h2>');
    expect(result.post.toc).toEqual([post.toc[1]]);
    expect(post.toc).toHaveLength(2);
  });

  it("keeps a distinct opening section and newly selected artwork", () => {
    const different = { ...post, title: "Planning costs" };
    expect(articleBody(different).post).toBe(different);
    expect(articleCover("/custom/roof.webp")).toBe("/custom/roof.webp");
  });
});

