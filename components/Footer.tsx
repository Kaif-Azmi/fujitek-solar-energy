import Image from "next/image";
import Link from "next/link";
import { ArrowUp, Facebook, Instagram, Mail, MapPin, Phone, Twitter } from "lucide-react";
import { getServicesContent } from "@/app/services/content";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { mapLink, NAV_ITEMS, phoneDisplay, whatsappLink, WhatsAppIcon } from "@/components/SiteLinks";
import { siteSeo } from "@/lib/seo";
import { defaultLocale, withLocalePath, type Locale } from "@/lib/i18n";
import { getTranslator } from "@/lib/i18n-server";

export default async function Footer({ locale = defaultLocale }: { locale?: Locale }) {
  const t = await getTranslator(locale);
  const { business, social } = siteSeo;
  const { services } = getServicesContent(locale);
  const profiles = [
    { href: social.facebook, name: "Facebook", Icon: Facebook },
    { href: social.instagram, name: "Instagram", Icon: Instagram },
    { href: social.x, name: "X", Icon: Twitter },
  ];

  return (
    <footer className="site-footer">
      <div className="energy-container">
        <div className="footer-columns">
          <div className="footer-brand">
            <Link href={withLocalePath(locale, "/")} className="brand-link" aria-label={t("footer.homeAria")}>
              <Image src="/images/logos/fujitek-solar-energy-logo-inverse.svg" alt={siteSeo.name}
                width={220} height={110} />
            </Link>
            <p>{t("footer.description")}</p>
            {profiles.some(({ href }) => href) && (
              <div className="footer-social">
                {profiles.map(({ href, name, Icon }) => href && (
                  <a key={name} href={href} target="_blank" rel="noopener noreferrer"
                    aria-label={name}><Icon size={18} aria-hidden /></a>
                ))}
              </div>
            )}
          </div>

          <nav aria-labelledby="footer-pages">
            <h2 id="footer-pages">{t("footer.quickLinks")}</h2>
            {NAV_ITEMS.map(({ id, href, labelKey }) => (
              <Link key={id} href={withLocalePath(locale, href)}>{t(labelKey)}</Link>
            ))}
          </nav>

          <nav aria-labelledby="footer-services">
            <h2 id="footer-services">{t("footer.solutions")}</h2>
            {services.map(({ id, label }) => (
              <a key={id} href={withLocalePath(locale, "/services") + "#" + id}>{label}</a>
            ))}
          </nav>

          <section className="footer-contact" aria-labelledby="footer-contact">
            <h2 id="footer-contact">{t("footer.contact")}</h2>
            <a href={`tel:${business.phone}`}><Phone size={17} aria-hidden />{phoneDisplay}</a>
            <a href={`mailto:${business.email}`}><Mail size={17} aria-hidden />{business.email}</a>
            <a href={whatsappLink(t("contactPage.whatsappIntro"))} target="_blank" rel="noopener noreferrer">
              <WhatsAppIcon width={17} height={17} />{t("footer.whatsApp")}
            </a>
            <a href={mapLink} target="_blank" rel="noopener noreferrer">
              <MapPin size={17} aria-hidden />{business.address}
            </a>
          </section>
        </div>

        <div className="footer-base">
          <small>© {new Date().getFullYear()} {siteSeo.name}. {t("footer.rights")}</small>
          <LanguageSwitcher asLink />
          <a href="#top">{t("footer.top")}<ArrowUp size={16} aria-hidden /></a>
        </div>
      </div>
    </footer>
  );
}
