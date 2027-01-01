import { describe, expect, it, vi } from "vitest";
import ProductPage, { generateMetadata } from "@/app/[locale]/products/[slug]/page";
import { describeProduct, productPath } from "@/lib/catalog";
import { getCatalog } from "@/lib/catalog-server";
import { productionOrigin } from "@/lib/i18n";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/catalog-server", () => ({ getCatalog: vi.fn() }));

const model = describeProduct({
  id: "123", category: "Inverter", name: "Fujitek 2.5 KVA 24 V MPPT PCU",
  price: 3000, imageUrl: "https://res.cloudinary.com/example/image/upload/model.webp",
}, "Solar inverters", "en");

describe("Product detail discovery", () => {
  it.each(["en", "hi"] as const)("uses the %s model name, price, image and language links", async locale => {
    vi.mocked(getCatalog).mockResolvedValueOnce([model]);
    const metadata = await generateMetadata({ params: Promise.resolve({ locale, slug: model.slug }) });
    const url = (language: "en" | "hi") => productionOrigin + productPath(model.slug, language);
    expect(metadata.title).toEqual({ absolute: expect.stringContaining(model.name) });
    expect(metadata.description).toContain(model.displayPrice);
    expect(metadata.description).toContain(locale === "hi" ? "कीमत" : "listed");
    expect(metadata.alternates).toEqual({
      canonical: url(locale),
      languages: { "en-IN": url("en"), "hi-IN": url("hi"), "x-default": url("en") },
    });
    expect(metadata.openGraph).toMatchObject({ url: url(locale), images: [{ url: model.imageUrl, alt: model.name }] });
  });

  it("returns a 404 for missing or inactive products in both the page and metadata", async () => {
    vi.mocked(getCatalog).mockResolvedValue([]);
    const props = { params: Promise.resolve({ locale: "en", slug: model.slug }) };
    await expect(ProductPage(props)).rejects.toThrow(/404/);
    await expect(generateMetadata(props)).rejects.toThrow(/404/);
  });
});
