import { describe, expect, it } from "vitest";
import { articleBody, articleCover, blogHref, parseBlogQuery } from "@/lib/blog-display";
import type { BlogDetailItem } from "@/lib/blog";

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

