import Link from "next/link";
import ProductGrid from "@/components/ProductGrid";
import Image from "next/image";
import { ArrowRight, Headphones, Sun } from "lucide-react";
import "./catalog.css";
import { ScrollReveal } from "@/components/ui/scroll-reveal";
import JsonLd from "@/components/seo/JsonLd";
import type { Metadata } from "next";
import { buildPageMetadata, pageSeo } from "@/lib/seo";
import { getProductListSchema } from "@/lib/structured-data";
import { getCatalog } from "@/lib/catalog-server";
import { defaultLocale, withLocalePath, type Locale } from "@/lib/i18n";
import { getTranslator } from "@/lib/i18n-server";

export const metadata: Metadata = buildPageMetadata(pageSeo.products);
export const revalidate = 300;

type ProductsPageProps = {
  locale?: Locale;
};

export default async function ProductsPage({ locale = defaultLocale }: ProductsPageProps = {}) {
  const [models, t] = await Promise.all([getCatalog(locale), getTranslator(locale)]);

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
