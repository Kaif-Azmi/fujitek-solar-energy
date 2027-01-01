import { siteSeo } from "@/lib/seo";
import { withLocalePath, type Locale } from "@/lib/i18n";
import type { ServicesContent } from "@/app/services/content";
import { productAnchor, type Model } from "@/lib/catalog";

export const ORG_ID = `${siteSeo.url}#organization`;
export const WEBSITE_ID = `${siteSeo.url}#website`;
const LOCAL_BUSINESS_ID = `${siteSeo.url}#local-business`;

function getSameAsLinks() {
  return [siteSeo.social.facebook, siteSeo.social.instagram, siteSeo.social.x].filter(
    (url): url is string => Boolean(url && /^https?:\/\//.test(url)),
  );
}

export function getOrganizationSchema() {
  const sameAs = getSameAsLinks();

  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": ORG_ID,
    name: siteSeo.name,
    url: siteSeo.url,
    logo: `${siteSeo.url}/images/logos/fujitek-logo-tab.svg`,
    contactPoint: [
      {
        "@type": "ContactPoint",
        contactType: "customer support",
        areaServed: siteSeo.business.areaServed,
        telephone: siteSeo.business.phone,
        email: siteSeo.business.email,
        availableLanguage: ["English", "Hindi"],
      },
    ],
    ...(sameAs.length > 0 ? { sameAs } : {}),
  };
}

export function getLocalBusinessSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": LOCAL_BUSINESS_ID,
    name: siteSeo.name,
    image: `${siteSeo.url}/images/logos/fujitek-logo-tab.svg`,
    url: siteSeo.url,
    telephone: siteSeo.business.phone,
    email: siteSeo.business.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: siteSeo.business.address,
      addressLocality: siteSeo.business.city,
      addressRegion: siteSeo.business.state,
      postalCode: siteSeo.business.postalCode,
      addressCountry: siteSeo.business.country,
    },
    areaServed: {
      "@type": "Country",
      name: "India",
    },
    parentOrganization: {
      "@id": ORG_ID,
    },
  };
}

export function getWebsiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    url: siteSeo.url,
    name: siteSeo.name,
    publisher: {
      "@id": ORG_ID,
    },
    inLanguage: ["en-IN", "hi-IN"],
  };
}

export function getServiceListSchema({ hero, services }: ServicesContent, locale: Locale) {
  const url = siteSeo.url + withLocalePath(locale, "/services");
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    url,
    name: `${hero.title} ${hero.highlight}`,
    itemListElement: services.map((service, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: {
        "@type": "Service",
        "@id": `${url}#${service.id}`,
        url: `${url}#${service.id}`,
        name: service.title,
        description: service.description,
        provider: { "@id": ORG_ID },
        areaServed: siteSeo.business.areaServed,
      },
    })),
  };
}

export function getProductListSchema(products: Model[], locale: Locale) {
  const url = siteSeo.url + withLocalePath(locale, "/products");
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    url,
    name: locale === "hi" ? "फुजीटेक सोलर उत्पाद" : "Fujitek Solar Products",
    itemListElement: products.map((product, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: {
        "@type": "Product",
        "@id": `${siteSeo.url}#${productAnchor(product.id)}`,
        url: `${url}#${productAnchor(product.id)}`,
        name: product.name,
        category: product.categoryLabel,
        description: [product.categoryLabel, product.rating, product.voltage, product.tech].filter(Boolean).join(" · "),
        image: product.imageUrl,
        brand: {
          "@type": "Brand",
          name: siteSeo.name,
        },
        offers: {
          "@type": "Offer",
          priceCurrency: "INR",
          price: product.price,
          seller: { "@id": ORG_ID },
          url: `${url}#${productAnchor(product.id)}`,
        },
      },
    })),
  };
}
