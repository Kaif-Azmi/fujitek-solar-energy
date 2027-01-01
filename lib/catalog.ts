import type { Locale, Translator } from "@/lib/i18n";

export type Product = {
  id: string;
  slug?: string;
  name: string;
  category: "Panel" | "Inverter" | "Battery" | "EV Charger";
  price: number;
  imageUrl: string;
};

export function productSlug(name: string, id: string) {
  const slug = name.normalize("NFKD").toLowerCase()
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/(\d)\s+(kva|va|kw|w|v|ah|kwh)\b/g, "$1$2")
    .replace(/[^a-z0-9]+/g, "-").slice(0, 110).replace(/^-+|-+$/g, "");
  return slug || `product-${id}`;
}

// Assign the clean path to the earliest listing, independent of the display order.
export function catalogPaths(products: Product[]) {
  const used = new Set<string>();
  const slugs = new Map<string, string>();
  for (const product of [...products].sort((a, b) => a.id.localeCompare(b.id))) {
    const base = product.slug || productSlug(product.name, product.id);
    let slug = base;
    while (used.has(slug)) slug += `-${product.id}`;
    used.add(slug);
    slugs.set(product.id, slug);
  }
  return products.map(product => ({ ...product, slug: slugs.get(product.id)! }));
}

export function productPath(slug: string, locale: Locale) {
  return `/${locale}/products/${slug}`;
}

export function categoryName(category: Product["category"], t: Translator) {
  return t(({
    Panel: "productsPage.card.categoryPanel",
    Inverter: "productsPage.card.categoryInverter",
    Battery: "productsPage.card.categoryBattery",
    "EV Charger": "productsPage.card.categoryEvCharger",
  } as const)[category]);
}

// The catalog has no separate specifications. Only show values stated in the model name.
export function describeProduct(product: Product, categoryLabel: string, locale: Locale) {
  const voltage = product.name.match(/\b(\d+(?:\.\d+)?)\s*V\b/i);
  const rating = product.name.match(/\b(\d+(?:\.\d+)?)\s*(kVA|VA|kW|W|Ah|kWh)\b/i);
  return {
    ...product,
    slug: product.slug || productSlug(product.name, product.id),
    categoryLabel,
    voltage: voltage ? `${voltage[1]} V` : "",
    rating: rating ? `${rating[1]} ${rating[2]}` : "",
    tech: product.name.match(/\b(MPPT|PWM)\b/i)?.[0] ?? "",
    displayPrice: `₹${product.price.toLocaleString(locale === "hi" ? "hi-IN" : "en-IN")}`,
  };
}

export type Model = ReturnType<typeof describeProduct>;

export function modelSpecs(t: Translator) {
  return [
    { key: "rating", label: t("productsPage.filters.rating") },
    { key: "voltage", label: t("productsPage.filters.voltage") },
    { key: "tech", label: t("productsPage.filters.tech") },
  ] as const;
}

export function relatedModels(model: Model, models: Model[]) {
  const sameVoltage = (other: Model) => Number(!!model.voltage && model.voltage === other.voltage);
  return models.filter(other => other.id !== model.id && other.category === model.category)
    .sort((a, b) => sameVoltage(b) - sameVoltage(a) ||
      Math.abs(a.price - model.price) - Math.abs(b.price - model.price))
    .slice(0, 3);
}

export function productAnchor(id: string) {
  return `product-${id}`;
}
