import { describe, expect, it } from "vitest";
import {
  articleBody, articleCover, articlePath, controllerGuideSlug, costSlug, inverterGuideSlug,
  subsidySlug, blogHref, parseBlogQuery, publicArticleMetadata,
} from "@/lib/blog-display";
import type { BlogDetailItem } from "@/lib/blog";

import { subsidyHindi } from "@/lib/subsidy-hindi";
import { inverterHindi } from "@/lib/inverter-hindi";
import { controllerHindi } from "@/lib/controller-hindi";
import { injectHeadingIds, sanitizeBlogHtml } from "@/lib/blog-sanitize";
import { costHindi } from "@/lib/cost-hindi";
import { gridHindi, restoreGridTable } from "@/lib/grid-hindi";
import { capacities, priceRange, prices } from "@/lib/solar-costs";

describe("System comparisons", () => {
  it("matches the historical cost guide and respects subsequent editorial changes", () => {
    const guide = {
      title: "Solar System Installation Cost in India 2025", slug: costSlug,
      metaTitle: "Solar System Cost in India 2026 – Full Price Guide",
      metaDescription: "Solar system cost in India 2026: On-grid ₹82K–5.25L",
    };
    const en = publicArticleMetadata(guide);
    expect(en.metaTitle).toContain("2025");
    expect(en.metaDescription).toContain("2025");
    expect(publicArticleMetadata({ ...guide, ...costHindi }).metaTitle).toBe(costHindi.metaTitle);
    const edited = { metaTitle: "Edited guide", metaDescription: "2025 estimates vs 2026 quotes" };
    expect(publicArticleMetadata({ ...guide, ...edited })).toEqual(edited);
    expect(publicArticleMetadata({ ...guide, title: "New 2026 edition" }).metaTitle).toBe(guide.metaTitle);
  });

  it("keeps the original historical price coverage and Indian number formatting", () => {
    expect(capacities).toEqual([1, 2, 3, 5, 8, 10]);
    expect(prices[8]).toEqual([[395, 440], null, null]);
    expect(priceRange(prices[3][0])).toBe("₹1,65,000 – ₹1,85,000");
    for (const kw of capacities) {
      for (const range of prices[kw]) {
        if (range) expect(costHindi.content).toContain(priceRange(range));
      }
    }
  });

  it("repairs only the flattened English table and leaves a replacement alone", () => {
    const raw = "Feature On-Grid Off-Grid Hybrid Battery Required No Yes Optional Power Backup No Yes Yes Net Metering Yes No Yes Cost Low Medium High Best Use Case City Homes Remote Areas Smart Energy Users";
    const repaired = restoreGridTable(raw);
    expect(repaired.match(/<tr>/g)).toHaveLength(6);
    expect(restoreGridTable(repaired)).toBe(repaired);
    expect(restoreGridTable("New table")).toBe("New table");
  });

  it("preserves Hindi headings, navigation and comparison rows", () => {
    for (const guide of [gridHindi, costHindi]) {
      const { toc, html } = injectHeadingIds(sanitizeBlogHtml(guide.content, { allowTables: true }));
      expect(toc.filter(item => item.level === 2)).toHaveLength(guide === gridHindi ? 7 : 9);
      expect(new Set(toc.map(item => item.id)).size).toBe(toc.length);
      expect(html).toContain('href="/hi/blog/');
      if (guide === gridHindi) expect(html.match(/<tr>/g)).toHaveLength(6);
    }
  });
});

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
  it("serves the inverter guide with distinct Hindi headings and a worked kVA example", () => {
    expect(articlePath(inverterGuideSlug, "hi")).toBe("/hi/blog/" + inverterGuideSlug);
    const { html, toc } = injectHeadingIds(sanitizeBlogHtml(inverterHindi.content));
    expect(new Set(toc.map(item => item.id)).size).toBe(17);
    expect(html).toContain("889 VA");
    expect(html).toContain("850 W");
    expect(html).toContain("765 Wh");
    expect(html).toContain("बैटरी मैनेजमेंट सिस्टम");
  });

  it("links only translated posts to their Hindi edition", () => {
    expect(articlePath(subsidySlug, "hi")).toBe("/hi/blog/pm-surya-ghar-solar-subsidy");
    expect(articlePath("solar-guide", "hi")).toBe("/en/blog/solar-guide");
    expect(articlePath(subsidySlug)).toBe("/en/blog/pm-surya-ghar-solar-subsidy");
  });

  it("keeps the Hindi guide navigable with eight questions and all four sources", () => {
    const { toc, html } = injectHeadingIds(sanitizeBlogHtml(subsidyHindi.content));
    expect(toc.filter(item => item.level === 3)).toHaveLength(8);
    expect(new Set(toc.map(item => item.id)).size).toBe(17);
    expect(new Set(html.match(/href="https:[^"]+"/g)).size).toBe(4);
    expect(html).toContain("₹85,800");
    expect(html).toContain("₹1,02,000");
    expect(html).toContain("15 दिनों");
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
