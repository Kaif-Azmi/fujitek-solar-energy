import { describe, expect, it } from "vitest";
import { describeProduct, type Product } from "@/components/ProductCard";

const inverter: Product = {
  id: "sample",
  name: "Fujitek 2.5 KVA 24 V MPPT PCU",
  category: "Inverter",
  price: 3000,
  imageUrl: "/example.png",
};

describe("Catalog specifications", () => {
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

