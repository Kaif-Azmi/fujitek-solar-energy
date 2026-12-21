import Link from "next/link";
import { ArrowUpRight, Boxes, Cog, Headphones, LifeBuoy, PlugZap, Truck } from "lucide-react";

type ServicesPreviewProps = {
  services: { title: string; description: string }[];
  ariaLabel: string;
  heading: string;
  description: string;
  badgeLabel: string;
  ctaHref: string;
  ctaLabel: string;
};

const icons = [Boxes, Cog, Headphones, LifeBuoy, PlugZap, Truck];

const sections = ["oem-bulk-supply", "oem-bulk-supply", "solar-inverters", "faqs", "ev-chargers", "process"];

export default function ServicesPreview({
  services, ariaLabel, heading, description, badgeLabel, ctaHref, ctaLabel,
}: ServicesPreviewProps) {
  return (
    <section className="service-list" aria-label={ariaLabel}>
      <div className="energy-container">
        <header>
          <div>
            <p className="energy-kicker">{badgeLabel}</p>
            <h2>{heading}</h2>
            <p>{description}</p>
          </div>
          <Link href={ctaHref} className="energy-button">{ctaLabel}<ArrowUpRight size={18} /></Link>
        </header>
        <div className="service-grid">
          {services.map((service, i) => {
            const Icon = icons[i % icons.length];
            return (
              <Link key={service.title} href={`${ctaHref}#${sections[i]}`}>
                <Icon size={23} aria-hidden />
                <div><h3>{service.title}</h3><p>{service.description}</p></div>
                <ArrowUpRight size={19} />
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
