import { describe, expect, it } from "vitest";
import { articlePath, costSlug, gridSlug, inverterGuideSlug, subsidySlug } from "@/lib/blog-display";
import { injectHeadingIds, sanitizeBlogHtml } from "@/lib/blog-sanitize";
import { guideUpdatedAt, reviseEnglishGuide } from "@/lib/guide-revisions";
import { prices, capacities, priceRange } from "@/lib/solar-costs";

function source(slug: string, updatedAt: string, content = "") {
  return {
    slug, updatedAt: new Date(updatedAt), content, title: "CMS title", excerpt: "Summary",
    metaTitle: "CMS title", metaDescription: "CMS description", featuredImage: "/cover.png",
  };
}

const grid = source(gridSlug, "2026-02-24T09:31:39.939Z");
const cost = source(costSlug, "2026-02-23T18:36:14.579Z");
const sizing = source(inverterGuideSlug, "2026-12-27T15:32:24.327Z",
  "<h2>How much spare capacity should you allow?</h2><p>Original example</p>");
const subsidy = source(subsidySlug, "2026-12-27T09:28:36.185Z",
  "<h2>Who is eligible for the rooftop solar subsidy?</h2><p>Eligibility</p><h2>PM Surya Ghar subsidy FAQs</h2>");

describe("Public buying guides", () => {
  it.each([grid, cost, sizing, subsidy])("keeps CMS publication data, respects subsequent edits to $slug", post => {
    const revision = reviseEnglishGuide(post);
    expect(revision.updatedAt).toEqual(guideUpdatedAt(post.slug, post.updatedAt));
    expect(revision.updatedAt.getTime()).toBeGreaterThan(post.updatedAt.getTime());
    expect(revision.featuredImage).toBe(post.featuredImage);
    expect(revision.metaTitle).not.toBe(post.metaTitle);
    expect(revision.metaDescription).not.toBe(post.metaDescription);
    expect(reviseEnglishGuide(revision)).toBe(revision);
    const edited = source(post.slug, "2027-01-08T12:21:01.000Z", "<p>New content</p>");
    expect(reviseEnglishGuide(edited)).toBe(edited);
  });

  it("preserves the comparison table, sizing links and English locale", () => {
    const post = reviseEnglishGuide(grid);
    const { html, toc } = injectHeadingIds(sanitizeBlogHtml(post.content, { allowTables: true }));
    expect(new Set(toc.map(item => item.id)).size).toBe(toc.length);
    expect(html.match(/<tr>/g)).toHaveLength(6);
    expect(html).toContain("600 Wh");
    for (const slug of [subsidySlug, costSlug, inverterGuideSlug]) {
      expect(html).toContain(`href="${articlePath(slug, "en")}"`);
    }
    expect(html).toContain('href="/en/products"');
  });

  it("keeps installed costs consistent with the 2025 interactive guide", () => {
    const page = reviseEnglishGuide(cost);
    for (const kw of capacities) {
      for (const range of prices[kw]) {
        if (range) expect(page.content).toContain(priceRange(range));
      }
    }
    for (const value of [page.title, page.excerpt, page.metaTitle, page.metaDescription]) {
      expect(value).toContain("2025");
    }
    expect(page.content).toContain(articlePath(subsidySlug));
    expect(page.content).toContain(articlePath(gridSlug));
  });

  it("adds the subsidy and load calculations without dropping existing guidance", () => {
    const amounts = reviseEnglishGuide(subsidy).content;
    expect(amounts).toContain("Eligibility");
    expect(amounts).toContain("₹1,80,000 − ₹78,000 = ₹1,02,000");
    expect(amounts).toContain("15 days");
    expect(amounts).toContain("mnre.gov.in/");
    expect(amounts).toContain(articlePath(costSlug));
    const example = reviseEnglishGuide(sizing).content;
    expect(example).toContain("Original example");
    expect(example).toContain("889 VA");
  });
});
