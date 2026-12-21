"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, type KeyboardEvent } from "react";
import {
  ArrowDown, ArrowRight, BatteryCharging, Boxes, Check, PlugZap, SolarPanel, Zap,
} from "lucide-react";
import type { Service, ServicesContent } from "@/app/services/content";
import type { Locale } from "@/lib/i18n";

type Props = Pick<ServicesContent, "services" | "labels"> & { locale: Locale };

const equipment = {
  "solar-inverters": { icon: Zap, art: [1] },
  "solar-panels": { icon: SolarPanel, art: [0] },
  "ev-chargers": { icon: PlugZap, art: [0] },
  "charge-controllers": { icon: BatteryCharging, art: [1] },
  "oem-bulk-supply": { icon: Boxes, art: [0, 2, 1] },
};

function ServiceArt({ id }: { id: Service["id"] }) {
  const charging = id === "ev-chargers" || id === "charge-controllers";
  return (
    <div className="supply-art" aria-hidden>
      {equipment[id].art.map(index => (
        <span className="range-art" key={index}>
          <Image src={charging ? "/images/charging-equipment.png" : "/images/solar-components.png"}
            width={charging ? 1774 : 1254} height={charging ? 887 : 1254} alt=""
            sizes="(max-width: 700px) 110vw, 740px"
            style={{ left: index % 2 ? "-100%" : 0, top: index > 1 ? "-100%" : 0 }} />
        </span>
      ))}
    </div>
  );
}

export default function ServiceSection({ services, labels, locale }: Props) {
  const [active, setActive] = useState(services[0].id);

  useEffect(() => {
    function readHash() {
      const match = services.find(service => service.id === window.location.hash.slice(1));
      if (match) setActive(match.id);
    }
    readHash();
    window.addEventListener("hashchange", readHash);
    return () => window.removeEventListener("hashchange", readHash);
  }, [services]);

  function selectService(id: Service["id"]) {
    setActive(id);
    window.history.replaceState(null, "", `#${id}`);
    if (window.matchMedia("(max-width: 700px)").matches) {
      document.getElementById(id)?.scrollIntoView({
        block: "start",
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
      });
    }
  }

  function moveFocus(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const count = services.length;
    const keys: Record<string, number> = {
      Home: 0,
      End: count - 1,
      ArrowRight: (index + 1) % count,
      ArrowLeft: (index + count - 1) % count,
    };
    if (!Object.hasOwn(keys, event.key)) return;
    event.preventDefault();
    const next = services[keys[event.key]];
    selectService(next.id);
    document.getElementById(next.id)?.focus({ preventScroll: true });
  }

  return (
    <section className="supply-explorer" aria-label={labels.services}>
      <div className="supply-tabs" role="tablist" aria-label={labels.services}>
        {services.map(({ id, label }, index) => {
          const Icon = equipment[id].icon;
          return (
            <button key={id} id={id} type="button" role="tab" aria-selected={active === id}
              aria-controls={`panel-${id}`} tabIndex={active === id ? 0 : -1}
              onClick={() => selectService(id)} onKeyDown={event => moveFocus(event, index)}>
              <Icon size={21} aria-hidden />{label}
            </button>
          );
        })}
      </div>
      {services.map(({ id, title, description, features }) => (
        <div key={id} id={`panel-${id}`} className="supply-panel" role="tabpanel"
          aria-labelledby={id} hidden={active !== id}>
          <ServiceArt id={id} />
          <div className="supply-copy">
            <h2>{title}</h2>
            <p>{description}</p>
            <ul>
              {features.map(feature => (
                <li key={feature}><Check size={18} aria-hidden />{feature}</li>
              ))}
            </ul>
            <div className="supply-actions">
              <Link className="energy-button" href={`/${locale}/contact?service=${id}`} prefetch={false}>
                {labels.quote} <ArrowRight size={17} aria-hidden />
              </Link>
              {id === "oem-bulk-supply" ? (
                <Link href={`/${locale}/contact?service=dealer`}>{labels.dealer} <ArrowRight size={16} aria-hidden /></Link>
              ) : (
                <a href="#process">{labels.process} <ArrowDown size={16} aria-hidden /></a>
              )}
            </div>
          </div>
        </div>
      ))}
    </section>
  );
}

