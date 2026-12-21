import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowDown, ArrowRight, CalendarDays, ChevronDown, Handshake, Leaf, Lightbulb,
  PackageCheck, ShieldCheck, Sun, Target, Users, View, Zap,
} from "lucide-react";
import { defaultLocale, type Locale } from "@/lib/i18n";
import { getMessages } from "@/lib/i18n-server";
import { buildPageMetadata, pageSeo } from "@/lib/seo";
import "./about.css";

export const metadata: Metadata = buildPageMetadata(pageSeo.about);

export default async function About({ locale = defaultLocale }: { locale?: Locale } = {}) {
  const { aboutPage: t } = await getMessages(locale);
  const stats = [
    { icon: CalendarDays, value: "2015", label: t.founded },
    { icon: PackageCheck, value: "500+", label: t.units },
    { icon: Users, value: "10K+", label: t.customers },
    { icon: Zap, value: "5 MWh", label: t.energy },
  ];
  const journey = [
    { year: "2015", ...t.foundation },
    { year: "2017", ...t.inverters },
    { year: "2021", ...t.charging },
    { year: "2023", ...t.partners },
  ];
  const values = [
    { icon: Leaf, ...t.sustainability },
    { icon: ShieldCheck, ...t.quality },
    { icon: Handshake, ...t.trust },
    { icon: Lightbulb, ...t.innovation },
  ];

  return (
    <div className="company">
      <section className="about-hero">
        <div className="solar-horizon" aria-hidden />
        <div className="energy-container">
          <div>
            <p className="energy-kicker"><Sun size={17} aria-hidden />{t.badge}</p>
            <h1>{t.brand} <span>{t.highlight}</span></h1>
            <p>{t.intro}</p>
            <div className="about-links">
              <Link className="energy-button" href={`/${locale}/products`}>
                {t.products} <ArrowRight size={17} aria-hidden />
              </Link>
              <a className="energy-outline" href="#story">
                {t.story} <ArrowDown size={16} aria-hidden />
              </a>
            </div>
          </div>
          <Image src="/images/solar-team.png" alt="" width={1659} height={948}
            sizes="(max-width: 700px) 74vw, (max-width: 1250px) 43vw, 550px" loading="eager" />
        </div>
      </section>

      <div className="energy-container">
        <dl className="company-stats" aria-label={t.stats}>
          {stats.map(({ icon: Icon, value, label }) => (
            <div key={label}>
              <dt><Icon size={23} aria-hidden />{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>

        <section id="story" className="company-feature" aria-labelledby="story-heading" tabIndex={-1}>
          <div className="company-photo">
            <Image src="/images/solar_engineer.webp" alt={t.storyImage} fill
              sizes="(max-width: 760px) 90vw, 560px" quality={72} />
          </div>
          <div className="company-copy">
            <p className="energy-kicker">{t.story}</p>
            <h2 id="story-heading">{t.storyTitle}</h2>
            <p>{t.storyText}</p>
            <div className="company-goal">
              <Target size={22} aria-hidden />
              <div><h3>{t.mission}</h3><p>{t.missionText}</p></div>
            </div>
            <div className="company-goal">
              <View size={22} aria-hidden />
              <div><h3>{t.vision}</h3><p>{t.visionText}</p></div>
            </div>
          </div>
        </section>

        <section className="company-journey" aria-labelledby="journey-heading">
          <div>
            <h2 id="journey-heading">{t.journey}</h2>
            <Link href={`/${locale}/services`}>{t.services} <ArrowRight size={17} aria-hidden /></Link>
          </div>
          <ol>
            {journey.map(({ year, title, text }) => (
              <li key={year} data-reveal>
                <time dateTime={year}>{year}</time>
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="company-feature company-values" aria-labelledby="values-heading" data-reveal>
          <div className="company-copy">
            <p className="energy-kicker">{t.values}</p>
            <h2 id="values-heading">{t.valuesTitle}</h2>
            {values.map(({ icon: Icon, title, text }, index) => (
              <details key={title} name="company-values" open={index === 0}>
                <summary>
                  <Icon size={20} aria-hidden />{title}<ChevronDown size={18} aria-hidden />
                </summary>
                <p>{text}</p>
              </details>
            ))}
          </div>
          <div className="company-photo">
            <Image src="/images/projects/project_commercial.webp" alt={t.valuesImage} fill
              sizes="(max-width: 760px) 90vw, 560px" quality={72} />
          </div>
        </section>

        <section className="company-contact" data-reveal>
          <Handshake size={34} aria-hidden />
          <h2>{t.cta}</h2>
          <div className="about-links">
            <Link className="energy-button" href={`/${locale}/contact`}>
              {t.contact} <ArrowRight size={17} aria-hidden />
            </Link>
            <Link href={`/${locale}/contact?service=dealer`}>{t.dealer}</Link>
          </div>
        </section>
      </div>
    </div>
  );
}
