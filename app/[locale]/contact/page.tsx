import type { Metadata } from "next";
import { getServiceInquiry } from "@/app/services/content";
import { ObjectId } from "mongodb";
import { getDb } from "@/lib/mongodb";
import { notFound } from "next/navigation";
import ContactPageView from "@/app/contact/ContactPageView";
import { buildLocalizedMetadata, isLocale } from "@/lib/i18n";
import { getTranslator } from "@/lib/i18n-server";

type LocalizedPageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: LocalizedPageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};

  const t = await getTranslator(locale);

  return buildLocalizedMetadata({
    locale,
    pathname: "/contact",
    title: t("meta.contact.title"),
    description: t("meta.contact.description"),
  });
}

export default async function LocalizedContactPage({ params, searchParams }: LocalizedPageProps & {
  searchParams: Promise<{ product?: string | string[]; service?: string | string[] }>;
}) {
  const { locale } = await params;

  if (!isLocale(locale)) {
    notFound();
  }

  const { product, service } = await searchParams;
  if (typeof product === "string" && ObjectId.isValid(product)) {
    const db = await getDb();
    const model = await db.collection("admin_products").findOne(
      { _id: new ObjectId(product), status: "active" },
      { projection: { name: 1, category: 1 } },
    );
    if (model) {
      const t = await getTranslator(locale);
      return <ContactPageView locale={locale} key={product} category={model.category}
        message={t("productsPage.card.inquiry", { name: model.name })} />;
    }
  }

  if (typeof service === "string") {
    const inquiry = getServiceInquiry(locale, service);
    if (inquiry) return <ContactPageView locale={locale} key={service} {...inquiry} />;
  }

  return <ContactPageView locale={locale} />;
}
