import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Sun } from "lucide-react";
import type { Locale } from "@/lib/i18n";
import type { ServicesContent } from "@/app/services/content";

type Props = Pick<ServicesContent, "hero" | "labels"> & { locale: Locale };

export default function ServiceHero({ hero, labels, locale }: Props) {
  return (
    <section id="service-hero" className="service-mast">
      <div className="solar-horizon" aria-hidden />
      <div className="energy-container">
        <div>
          <p className="energy-kicker"><Sun size={17} aria-hidden />{hero.badge}</p>
          <h1>{hero.title} <span>{hero.highlight}</span></h1>
          <p>{hero.intro}</p>
          <div className="supply-actions">
            <Link className="energy-button" href={`/${locale}/contact?service=bulk`}>
              {labels.pricing} <ArrowRight size={17} aria-hidden />
            </Link>
            <Link className="energy-outline" href={`/${locale}/products`}>{labels.catalog}</Link>
          </div>
        </div>
        <Image src="/images/solar-factory.png" loading="eager" alt="" width={1536} height={1024}
          sizes="(max-width: 700px) 66vw, (max-width: 1200px) 44vw, 540px" />
      </div>
    </section>
  );
}



