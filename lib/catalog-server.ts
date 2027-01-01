import "server-only";
import { cache } from "react";
import type { ObjectId } from "mongodb";
import { catalogPaths, categoryName, describeProduct, type Product } from "@/lib/catalog";
import { getDb } from "@/lib/mongodb";
import { getOptimizedCloudinaryUrl } from "@/lib/image";
import { getTranslator } from "@/lib/i18n-server";
import type { Locale } from "@/lib/i18n";

type ProductDoc = Omit<Product, "id"> & {
  _id: ObjectId;
  status: "active" | "inactive";
  createdAt: Date;
};

// Request-local memoization keeps metadata, schema and visible prices in sync.
export const getActiveProducts = cache(async () => {
  const db = await getDb();
  const docs = await db.collection<ProductDoc>("admin_products")
    .find({ status: "active" }, { projection: { name: 1, slug: 1, category: 1, price: 1, imageUrl: 1 } })
    .sort({ createdAt: -1, _id: -1 })
    .toArray();

  return catalogPaths(docs.map(({ _id, name, category, slug, price, imageUrl }) => ({
    id: _id.toString(), name, category, price,
    slug: slug && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) ? slug : undefined,
    imageUrl: getOptimizedCloudinaryUrl(imageUrl, { width: 960, quality: 72, crop: "fit" }),
  })));
});

export const getCatalog = cache(async (locale: Locale) => {
  const [products, t] = await Promise.all([getActiveProducts(), getTranslator(locale)]);
  return products.map(product => describeProduct(product, categoryName(product.category, t), locale));
});
