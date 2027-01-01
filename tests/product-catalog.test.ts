import { describe, expect, it } from "vitest";
import { describeProduct, type Product } from "@/lib/catalog";
import { getProductListSchema, ORG_ID } from "@/lib/structured-data";
import JsonLd from "@/components/seo/JsonLd";

const inverter: Product = {
  id: "sample",
  name: "Fujitek 2.5 KVA 24 V MPPT PCU",
  category: "Inverter",
  price: 3000,
  imageUrl: "/example.png",
};

describe("Catalog specifications", () => {
  it.each(["en", "hi"] as const)("links offers to the %s catalog without guessing stock", locale => {
    const category = locale === "hi" ? "सोलर इन्वर्टर" : "Solar inverters";
    const list = getProductListSchema([describeProduct(inverter, category, locale)], locale);
    const { item } = list.itemListElement[0];
    expect(item.description).toBe(`${category} · 2.5 KVA · 24 V · MPPT`);
    expect(item.url).toBe(`https://www.fujiteksolar.com/${locale}/products#product-sample`);
    expect(item.offers).toEqual({
      "@type": "Offer", priceCurrency: "INR", price: inverter.price, url: item.url, seller: { "@id": ORG_ID },
    });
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

