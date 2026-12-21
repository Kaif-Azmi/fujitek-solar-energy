import type { Metadata } from "next";
import Link from "next/link";
import JsonLd from "@/components/seo/JsonLd";
import { ArrowRight, Headphones } from "lucide-react";
import { FAQAccordion, ProcessTimeline, ServiceHero, ServiceSection } from "@/components/services";
import { getServicesContent } from "./content";
import "./services.css";
import { defaultLocale, type Locale } from "@/lib/i18n";
import { buildPageMetadata, pageSeo, siteSeo } from "@/lib/seo";

/* ================= SCHEMA ================= */

const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: siteSeo.name,
  url: `${siteSeo.url}/services`,
  contactPoint: {
    "@type": "ContactPoint",
    telephone: siteSeo.business.phone,
    contactType: "sales",
  },
};

export const metadata: Metadata = buildPageMetadata(pageSeo.services);

export default function ServicesPage({ locale = defaultLocale }: { locale?: Locale } = {}) {
  const { hero, services, labels, steps, processTitle, faqHeading, faqs } = getServicesContent(locale);
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };

  return (
    <div className="services">
      <JsonLd data={organizationSchema} />
      <JsonLd data={faqSchema} />
      <ServiceHero hero={hero} labels={labels} locale={locale} />

      <div className="energy-container">
        <ServiceSection services={services} labels={labels} locale={locale} />

        <section id="process" className="supply-process">
          <div className="supply-heading">
            <h2>{processTitle}</h2>
            <a href="#faqs">{labels.faq} <ArrowRight size={17} aria-hidden /></a>
          </div>
          <ProcessTimeline steps={steps} />
        </section>

        <section id="faqs" className="supply-faq">
          <div>
            <h2>{faqHeading}</h2>
            <Link href={`/${locale}/contact`}>{labels.support} <ArrowRight size={17} aria-hidden /></Link>
          </div>
          <FAQAccordion items={faqs} />
        </section>

        <section className="supply-help">
          <Headphones size={32} aria-hidden />
          <h2>{labels.help}</h2>
          <div>
            <Link className="energy-button" href={`/${locale}/contact?service=bulk`}>
              {labels.pricing} <ArrowRight size={17} aria-hidden />
            </Link>
            <Link href={`/${locale}/contact?service=dealer`}>{labels.dealer}</Link>
          </div>
        </section>
      </div>
    </div>
  );
}
