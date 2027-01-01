import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ChevronRight, Headphones, Sun } from "lucide-react";
import { QuoteLink } from "@/components/ProductCard";
import JsonLd from "@/components/seo/JsonLd";
import { articlePath, controllerGuideSlug, inverterGuideSlug } from "@/lib/blog-display";
import { modelSpecs, productPath, relatedModels } from "@/lib/catalog";
import { getCatalog } from "@/lib/catalog-server";
import { buildLocalizedMetadata, isLocale } from "@/lib/i18n";
import { getTranslator } from "@/lib/i18n-server";
import { getBreadcrumbSchema, getProductSchema } from "@/lib/structured-data";
import "@/app/products/catalog.css";
import "./model.css";

export const revalidate = 300;

type Props = { params: Promise<{ locale: string; slug: string }> };

async function loadModel({ params }: Props) {
  const { locale, slug } = await params;
  if (!isLocale(locale) || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) notFound();
  const [models, t] = await Promise.all([getCatalog(locale), getTranslator(locale)]);
  const model = models.find(entry => entry.slug === slug);
  if (!model) notFound();

  const description = t("productsPage.detail.description", { name: model.name, price: model.displayPrice });
  return { locale, models, model, t, description };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { locale, model, t, description } = await loadModel(props);
  const title = t(model.category === "Inverter" ? "productsPage.detail.inverterTitle" : "productsPage.detail.title",
    { name: model.name });
  return {
    ...buildLocalizedMetadata({
      locale, pathname: `/products/${model.slug}`, title, description,
      image: { url: model.imageUrl, alt: model.name },
    }),
    title: { absolute: title },
  };
}

const serviceSections = {
  Inverter: "#solar-inverters", Panel: "#solar-panels", "EV Charger": "#ev-chargers", Battery: "",
};

export default async function ProductPage(props: Props) {
  const { locale, models, model, t, description } = await loadModel(props);
  const crumbs = [
    { name: t("common.nav.home"), href: `/${locale}` },
    { name: t("common.nav.products"), href: `/${locale}/products` },
    { name: model.name, href: productPath(model.slug, locale) },
  ];
  const specs = modelSpecs(t).filter(({ key }) => model[key])
    .map(({ key, label }) => ({ name: label, value: model[key] }));
  const related = relatedModels(model, models);
  const peer = related[0];
  const inverter = model.category === "Inverter";
  const { voltage, rating } = model;
  const guidance = inverter && voltage && rating
    ? t("productsPage.detail.inverter", { voltage, rating }) : description;
  const comparison = inverter && voltage && rating && peer?.voltage && peer.rating && peer.rating !== rating
    ? t(voltage === peer.voltage ? "productsPage.detail.sameVoltage" : "productsPage.detail.differentVoltage", {
        voltage, rating, otherVoltage: peer.voltage, otherRating: peer.rating,
        difference: `₹${Math.abs(peer.price - model.price).toLocaleString("en-IN")}`,
      }) : null;

  return (
    <article className="catalog product-page">
      <JsonLd data={getBreadcrumbSchema(crumbs)} />
      <JsonLd data={getProductSchema(model, locale, guidance, specs)} />
      <section className="catalog-hero">
        <div className="solar-horizon" aria-hidden />
        <nav className="model-crumbs" aria-label={t("productsPage.detail.breadcrumb")}>
          {crumbs.slice(0, -1).map(crumb => (
            <span key={crumb.href}><Link href={crumb.href}>{crumb.name}</Link><ChevronRight size={14} aria-hidden /></span>
          ))}
          <span aria-current="page">{model.name}</span>
        </nav>
        <div className="energy-container">
          <div className="model-overview">
            <p className="energy-kicker"><Sun size={17} aria-hidden />{model.categoryLabel}</p>
            <h1>{model.name}</h1>
            <p>{guidance}</p>
            {specs.length > 0 && (
              <dl>{specs.map(({ name, value }) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>
            )}
            <div className="model-actions">
              <strong><span className="sr-only">{t("productsPage.filters.price")} </span>{model.displayPrice}</strong>
              <QuoteLink model={model} />
            </div>
          </div>
          <Image className="model-photo" src={model.imageUrl} alt={model.name} width={960} height={960}
            sizes="(max-width: 700px) 72vw, (max-width: 1200px) 40vw, 480px"
            quality={72} loading="eager" fetchPriority="high" />
        </div>
      </section>
      <div className="energy-container">
        {related.length > 0 && (
          <section className="model-related">
            <div className="catalog-heading">
              <h2>{t("productsPage.detail.compare")}</h2>
              <Link className="energy-outline" href={crumbs[1].href}>
                {t("productsPage.filters.products")} <ArrowRight size={16} aria-hidden />
              </Link>
            </div>
            {comparison && <p>{comparison}</p>}
            <div className="catalog-grid">
              {related.map(other => (
                <Link className="catalog-card" key={other.id} href={productPath(other.slug, locale)}>
                  <div className="model-art">
                    <Image src={other.imageUrl} alt="" width={960} height={960} quality={72}
                      sizes="(max-width: 700px) 32vw, 290px" />
                  </div>
                  <h3>{other.name}</h3>
                  <div className="model-actions"><strong>{other.displayPrice}</strong><ArrowRight size={20} aria-hidden /></div>
                </Link>
              ))}
            </div>
          </section>
        )}
        <section className="catalog-help">
          <Headphones size={32} aria-hidden />
          <div>
            <h2>{t("productsPage.assistance.heading")}</h2>
            {inverter ? (
              <div className="model-guides">
                <Link href={articlePath(inverterGuideSlug, locale)}>{t("productsPage.detail.sizingGuide")}</Link>
                {model.tech && <Link href={articlePath(controllerGuideSlug, locale)}>{t("productsPage.detail.controllerGuide")}</Link>}
              </div>
            ) : <p>{t("productsPage.assistance.description")}</p>}
          </div>
          <div>
            <QuoteLink model={model} />
            <Link href={`/${locale}/services${serviceSections[model.category]}`}>{t("productsPage.assistance.linkLabel")}</Link>
          </div>
        </section>
      </div>
    </article>
  );
}
