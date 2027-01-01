import { afterEach, describe, expect, it, vi } from "vitest";
import { productionOrigin } from "@/lib/i18n";

async function setup(origin = productionOrigin, id = "G-TEST123") {
  vi.stubEnv("NODE_ENV", "production");
  vi.stubEnv("NEXT_PUBLIC_GA_ID", id);
  const queue: IArguments[] = [];
  const appendChild = vi.fn();
  vi.stubGlobal("window", { location: { origin }, dataLayer: queue });
  vi.stubGlobal("navigator", {});
  vi.stubGlobal("document", {
    createElement: () => ({}),
    head: { appendChild },
    referrer: "https://example.com/private?q=secret",
  });
  return { ...await import("@/lib/analytics"), queue, appendChild };
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.resetModules();
});

describe("Public analytics", () => {
  it("tracks localized model paths once and excludes query strings", async () => {
    const { startAnalytics, trackPage, queue } = await setup();
    startAnalytics();
    const path = "/hi/products/fujitek-2-5kva-24v-mppt-pcu";
    trackPage(path + "?product=private");
    trackPage(path);
    trackPage(path);
    const calls = queue.map(call => Array.from(call)).filter(call => call[0] === "set");
    expect(calls).toEqual([["set", { page_location: productionOrigin + path, page_referrer: "https://example.com" }]]);
  });

  it("skips previews, missing configuration and privacy opt-outs", async () => {
    const { startAnalytics, appendChild } = await setup("http://localhost:3000");
    expect(startAnalytics()).toBe(false);
    window.location.origin = productionOrigin;
    vi.stubGlobal("navigator", { globalPrivacyControl: true });
    expect(startAnalytics()).toBe(false);
    vi.stubGlobal("navigator", { doNotTrack: "1" });
    expect(startAnalytics()).toBe(false);
    vi.stubGlobal("navigator", {});
    vi.stubEnv("NEXT_PUBLIC_GA_ID", "");
    expect(startAnalytics()).toBe(false);
    expect(appendChild).not.toHaveBeenCalled();
  });

  it("defaults to denied storage, deduplicates page views and limits event data", async () => {
    const { startAnalytics, trackPage, trackInteraction, queue, appendChild } = await setup();
    startAnalytics();
    startAnalytics();
    trackPage("/en/products");
    trackPage("/en/products");
    trackPage("/admin/dashboard");
    trackInteraction({ name: "select_item", productId: "sample" });
    trackPage("/hi/contact");
    trackInteraction({ name: "quote_start" });
    trackInteraction({ name: "generate_lead", source: "contact_form" });
    expect(appendChild).toHaveBeenCalledOnce();
    const calls = queue.map(call => Array.from(call));
    expect(calls[0]).toMatchObject(["consent", "default", { analytics_storage: "denied", ad_storage: "denied" }]);
    expect(calls.filter(c => c[0] === "event").map(c => c[1])).toEqual([
      "page_view", "select_item", "page_view", "quote_start", "generate_lead",
    ]);
    expect(calls.at(-1)?.[2]).toEqual({ send_to: "G-TEST123", lead_source: "contact_form" });
    expect(JSON.stringify(calls)).not.toMatch(/private|secret|admin/);
    window.gtag = () => { throw new Error("blocked"); };
    expect(() => trackInteraction({ name: "generate_lead", source: "advisor" })).not.toThrow();
  });
});
