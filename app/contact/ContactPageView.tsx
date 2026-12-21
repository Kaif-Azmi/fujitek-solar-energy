import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Facebook, Instagram, Mail, MapPin, Phone, Sun, X } from "lucide-react";
import { defaultLocale, type Locale } from "@/lib/i18n";
import { getMessages } from "@/lib/i18n-server";
import { siteSeo } from "@/lib/seo";
import { mapLink, phoneDisplay, whatsappLink, WhatsAppIcon } from "@/components/SiteLinks";
import InquiryForm from "./ContactPageClient";
import "./contact.css";

type ContactProps = { locale?: Locale; message?: string; category?: string };

export default async function ContactPageView({ locale = defaultLocale, category, message }: ContactProps) {
  const { contactPage: t } = await getMessages(locale);
  const { business, social } = siteSeo;
  const chat = whatsappLink(message || t.whatsappIntro);
  const methods = [
    { label: t.call, value: phoneDisplay, href: `tel:${business.phone}`, icon: Phone },
    { label: t.whatsapp, value: t.chat, href: chat, icon: WhatsAppIcon },
    { label: t.email, value: business.email, href: `mailto:${business.email}`, icon: Mail },
    { label: t.office, value: business.address, href: mapLink, icon: MapPin },
  ];
  const profiles = [
    { label: "Instagram", href: social.instagram, icon: Instagram },
    { label: "Facebook", href: social.facebook, icon: Facebook },
    { label: "X", href: social.x, icon: X },
  ];

  return (
    <div className="contact-page">
      <section className="contact-hero">
        <div className="solar-horizon" aria-hidden />
        <div className="energy-container">
          <div>
            <p className="energy-kicker"><Sun size={17} aria-hidden />{t.badge}</p>
            <h1>{t.title} <span>{t.highlight}</span></h1>
            <p>{t.intro}</p>
          </div>
          <Image src="/images/solar-contact.png" alt="" width={1706} height={922}
            sizes="(max-width: 700px) 52vw, 390px" loading="eager" />
          <div className="contact-shortcuts">
            <a href={`tel:${business.phone}`}><Phone size={17} aria-hidden />{t.call}</a>
            <a href={chat} target="_blank" rel="noopener noreferrer">
              <WhatsAppIcon width={19} height={19} />{t.whatsapp}
            </a>
          </div>
        </div>
      </section>

      <div className="energy-container contact-layout">
        <InquiryForm category={category} message={message} t={t} />
        <aside>
          <section className="sales-panel contact-methods">
            <h2>{t.direct}</h2>
            {methods.map(({ label, value, href, icon: Icon }) => (
              <a key={href} href={href} className="contact-row"
                target={href.startsWith("https:") ? "_blank" : undefined} rel="noopener noreferrer">
                <span><Icon width={21} height={21} aria-hidden /></span>
                <span><strong>{label}</strong>{value}</span>
                <ArrowUpRight size={18} aria-hidden />
              </a>
            ))}
            {profiles.some(item => item.href) && (
              <div className="contact-social">
                {profiles.map(({ label, href, icon: Icon }) => href && (
                  <a href={href} key={label} target="_blank" rel="noopener noreferrer" aria-label={label}>
                    <Icon size={18} aria-hidden />
                  </a>
                ))}
              </div>
            )}
          </section>
          <Link className="contact-products" href={`/${locale}/products`}>
            <span><strong>{t.browse}</strong><span>{t.catalog} <ArrowRight size={17} aria-hidden /></span></span>
            <span className="range-art" aria-hidden>
              <Image src="/images/solar-components.png" alt="" width={1254} height={1254} sizes="250px" />
            </span>
          </Link>
        </aside>
      </div>
    </div>
  );
}

