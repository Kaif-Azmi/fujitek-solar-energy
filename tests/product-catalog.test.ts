import { describe, expect, it } from "vitest";
import { catalogPaths, describeProduct, productSlug, relatedModels, type Product } from "@/lib/catalog";
import { getBreadcrumbSchema, getProductListSchema, getProductSchema, ORG_ID } from "@/lib/structured-data";
import { buildLocalizedMetadata, productionOrigin } from "@/lib/i18n";
import JsonLd from "@/components/seo/JsonLd";

const inverter: Product = {
  id: "sample",
  name: "Fujitek 2.5 KVA 24 V MPPT PCU",
  category: "Inverter",
  price: 3000,
  imageUrl: "/example.png",
};

describe("Catalog specifications", () => {
  it.each(["en", "hi"] as const)("links the %s catalog, offer and breadcrumbs to one model URL", locale => {
    const category = locale === "hi" ? "सोलर इन्वर्टर" : "Solar inverters";
    const model = describeProduct(inverter, category, locale);
    const list = getProductListSchema([model], locale);
    const href = `/${locale}/products/fujitek-2-5kva-24v-mppt-pcu`;
    const url = productionOrigin + href;
    expect(list.itemListElement).toEqual([{ "@type": "ListItem", name: model.name, url, position: 1 }]);
    const item = getProductSchema(model, locale, "Details", [{ name: "Voltage", value: model.voltage }]);
    expect(item).toMatchObject({
      "@type": "Product", "@id": url + "#product", category, url, mainEntityOfPage: url,
      image: productionOrigin + inverter.imageUrl, name: inverter.name, description: "Details",
      additionalProperty: [{ "@type": "PropertyValue", name: "Voltage", value: "24 V" }],
    });
    expect(item.offers).toEqual({
      "@type": "Offer", priceCurrency: "INR", price: inverter.price, url: item.url, seller: { "@id": ORG_ID },
    });
    const crumbs = getBreadcrumbSchema([{ name: category, href: `/${locale}/products` }, { name: model.name, href }]);
    expect(crumbs.itemListElement[1]).toEqual({ "@type": "ListItem", position: 2, name: model.name, item: url });
    const meta = buildLocalizedMetadata({
      locale, pathname: `/products/${model.slug}`, title: model.name, description: "Details",
      image: { url: model.imageUrl, alt: model.name },
    });
    expect(meta.alternates?.canonical).toBe(url);
    expect(meta.openGraph?.images).toEqual([{ url: item.image, alt: model.name }]);
  });

  it("keeps distinct paths in display order and preserves a saved slug after a rename", () => {
    const first = { ...inverter, id: "a" };
    const second = { ...inverter, id: "b", name: "Fujitek 2.5KVA 24V MPPT PCU" };
    const base = "fujitek-2-5kva-24v-mppt-pcu";
    expect(catalogPaths([second, first]).map(p => p.slug)).toEqual([base + "-b", base]);
    expect(catalogPaths([first, second]).map(p => p.slug)).toEqual([base, base + "-b"]);
    expect(catalogPaths([{ ...first, slug: base, name: "New model" }])[0].slug).toBe(base);
    expect(productSlug("बैटरी", "abc")).toBe("product-abc");
  });

  it("compares other models in the category, prioritizing matching voltage", () => {
    const subject = describeProduct(inverter, "Inverter", "en");
    const related = relatedModels(subject, [
      subject, { ...subject, id: "a", voltage: "12 V" }, { ...subject, id: "b", price: 4000 },
      { ...subject, id: "c", category: "Battery" },
    ]);
    expect(related.map(p => p.id)).toEqual(["b", "a"]);
  });

  it("preserves CMS text without allowing it to close a JSON-LD script", () => {
    const data = { name: "Model </script><b>2</b>" };
    const html = JsonLd({ data }).props.dangerouslySetInnerHTML.__html;
    expect(html).not.toContain("<");
    expect(JSON.parse(html)).toEqual(data);
  });

  it("separates a decimal power rating from the battery voltage", () => {
    expect(describeProduct(inverter, "Solar inverters", "en")).toMatchObject({
      voltage: "24 V",
      rating: "2.5 KVA",
      tech: "MPPT",
      displayPrice: "₹3,000",
    });
  });

  it("accepts compact units without inferring a technology", () => {
    const battery = { ...inverter, name: "12V 150Ah", category: "Battery" as const };
    expect(describeProduct(battery, "बैटरी", "hi")).toMatchObject({
      voltage: "12 V",
      rating: "150 Ah",
      tech: "",
      categoryLabel: "बैटरी",
    });
  });

  it("leaves missing specs blank and does not read VA as voltage", () => {
    const model = { ...inverter, name: "Series 2000 VA" };
    expect(describeProduct(model, "Solar inverters", "en").voltage).toBe("");
    expect(describeProduct({ ...model, name: "Series 48" }, "Solar inverters", "en"))
      .toMatchObject({ voltage: "", rating: "", tech: "" });
  });
});

