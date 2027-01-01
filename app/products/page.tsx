import Link from "next/link";
import ProductGrid from "@/components/ProductGrid";
import Image from "next/image";
import { ArrowRight, Headphones, Sun } from "lucide-react";
import "./catalog.css";
import { ScrollReveal } from "@/components/ui/scroll-reveal";
import JsonLd from "@/components/seo/JsonLd";
import type { Metadata } from "next";
import { buildPageMetadata, pageSeo } from "@/lib/seo";
import { getDb } from "@/lib/mongodb";
import { ObjectId } from "mongodb";
import { getOptimizedCloudinaryUrl } from "@/lib/image";
import { getProductListSchema } from "@/lib/structured-data";
import { describeProduct, type Product } from "@/lib/catalog";
import { defaultLocale, withLocalePath, type Locale } from "@/lib/i18n";
import { getTranslator } from "@/lib/i18n-server";

type ProductDoc = {
  _id: ObjectId;
  name: string;
  category: Product["category"];
  price: number;
  imageUrl: string;
  publicId: string;
  status: "active" | "inactive";
  createdAt: Date;
};

export const metadata: Metadata = buildPageMetadata(pageSeo.products);
export const revalidate = 300;

async function getActiveProducts() {
  const db = await getDb();
  const docs = await db
    .collection<ProductDoc>("admin_products")
    .find({ status: "active" }, { projection: { name: 1, category: 1, price: 1, imageUrl: 1 } })
    .sort({ createdAt: -1 })
    .limit(120)
    .toArray();

  return docs.map((doc) => ({
    id: doc._id.toString(),
    name: doc.name,
    category: doc.category,
    price: doc.price,
    imageUrl: getOptimizedCloudinaryUrl(doc.imageUrl, { width: 960, quality: 72, crop: "fit" }),
  }));
}

type ProductsPageProps = {
  locale?: Locale;
};

export default async function ProductsPage({ locale = defaultLocale }: ProductsPageProps = {}) {
  const products = await getActiveProducts();
  const t = await getTranslator(locale);
  const labels = {
    Panel: t("productsPage.card.categoryPanel"),
    Inverter: t("productsPage.card.categoryInverter"),
    Battery: t("productsPage.card.categoryBattery"),
    "EV Charger": t("productsPage.card.categoryEvCharger"),
  };
  const models = products.map(product => describeProduct(product, labels[product.category], locale));

  return (
    <div className="catalog">
      {models.length ? <JsonLd data={getProductListSchema(models, locale)} /> : null}
      <section className="catalog-hero">
        <div className="solar-horizon" aria-hidden />
        <div className="energy-container">
          <div>
            <p className="energy-kicker"><Sun size={17} aria-hidden />{t("productsPage.hero.badge")}</p>
            <h1>{t("productsPage.hero.title")} <span>{t("productsPage.hero.highlight")}</span></h1>
            <p>{t("productsPage.hero.description")}</p>
          </div>
          <div className="catalog-lineup" aria-hidden>
            {["panels", "inverter", "battery"].map((item, index) => (
              <span key={item} className={`lineup-${item}`}>
                <Image src="/images/solar-components.png" width={1254} height={1254} alt=""
                  loading="eager" sizes="(max-width: 600px) 56vw, 520px"
                  style={{ left: index === 1 ? "-100%" : 0, top: index === 2 ? "-100%" : 0 }} />
              </span>
            ))}
          </div>
        </div>
      </section>

      <div className="energy-container">
        {models.length ? <ProductGrid models={models} /> : (
          <div className="catalog-empty">
            <h2>{t("productsPage.empty.title")}</h2>
            <p>{t("productsPage.empty.description")}</p>
          </div>
        )}

        <ScrollReveal>
          <section className="catalog-help">
            <Headphones size={32} aria-hidden />
            <div>
              <h2>{t("productsPage.assistance.heading")}</h2>
              <p>{t("productsPage.assistance.description")}</p>
            </div>
            <div>
              <Link className="energy-button" href={withLocalePath(locale, "/contact")}>
                {t("productsPage.assistance.buttonLabel")} <ArrowRight size={17} />
              </Link>
              <Link href={withLocalePath(locale, "/services")}>{t("productsPage.assistance.linkLabel")}</Link>
            </div>
          </section>
        </ScrollReveal>
      </div>
    </div>
  );
}
