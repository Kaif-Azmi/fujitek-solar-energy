export type Product = {
  id: string;
  name: string;
  category: "Panel" | "Inverter" | "Battery" | "EV Charger";
  price: number;
  imageUrl: string;
};

// The catalog has no separate specifications. Only show values stated in the model name.
export function describeProduct(product: Product, categoryLabel: string, locale: string) {
  const voltage = product.name.match(/\b(\d+(?:\.\d+)?)\s*V\b/i);
  const rating = product.name.match(/\b(\d+(?:\.\d+)?)\s*(kVA|VA|kW|W|Ah|kWh)\b/i);
  return {
    ...product,
    categoryLabel,
    voltage: voltage ? `${voltage[1]} V` : "",
    rating: rating ? `${rating[1]} ${rating[2]}` : "",
    tech: product.name.match(/\b(MPPT|PWM)\b/i)?.[0] ?? "",
    displayPrice: `₹${product.price.toLocaleString(locale === "hi" ? "hi-IN" : "en-IN")}`,
  };
}

export type Model = ReturnType<typeof describeProduct>;

export function productAnchor(id: string) {
  return `product-${id}`;
}
