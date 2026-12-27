import { describe, expect, it } from "vitest";
import { articleBody, articleCover, articlePath, controllerGuideSlug, blogHref, parseBlogQuery } from "@/lib/blog-display";
import type { BlogDetailItem } from "@/lib/blog";

import { controllerHindi } from "@/lib/controller-hindi";
import { injectHeadingIds, sanitizeBlogHtml } from "@/lib/blog-sanitize";

describe("Controller guide", () => {
  it("links to both editions with unique sections, all comparison rows and sources", () => {
    expect(articlePath(controllerGuideSlug, "hi")).toBe("/hi/blog/" + controllerGuideSlug);
    expect(articlePath("other", "hi")).toBe("/en/blog/other");
    const { html, toc } = injectHeadingIds(sanitizeBlogHtml(controllerHindi.content, { allowTables: true }));
    expect(new Set(toc.map(item => item.id)).size).toBe(7);
    expect(html.match(/<tr>/g)).toHaveLength(5);
    expect(html.match(/href="https:/g)).toHaveLength(2);
    expect(html).toContain('href="/hi/products">MPPT PCU');
  });

  it("allows plain comparison tables only when enabled and strips table attributes", () => {
    const table = '<table style="color:red"><tr><th onclick="bad()">PWM</th></tr></table>';
    expect(sanitizeBlogHtml(table)).toBe("PWM");
    expect(sanitizeBlogHtml(table, { allowTables: true })).toBe("<table><tr><th>PWM</th></tr></table>");
  });

});

describe("Blog navigation", () => {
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
