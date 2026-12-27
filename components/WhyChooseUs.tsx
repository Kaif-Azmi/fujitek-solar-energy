"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, BatteryCharging, HousePlug, IndianRupee, Sun } from "lucide-react";
import { useTranslation } from "./i18n-provider";
import PanelExplorer from "./PanelExplorer";
import "@/app/panel.css";

const stages = [
  [Sun, "home.whyChoose.reason1Title"],
  [HousePlug, "home.whyChoose.reason2Title"],
  [BatteryCharging, "home.whyChoose.reason3Title"],
  [IndianRupee, "home.whyChoose.reason4Title"],
] as const;

export default function SolarGuide({ children }: { children: ReactNode }) {
  const { t, locale } = useTranslation();
  const [showBenefits, setShowBenefits] = useState(false);

  return (
    <section className="solar-guide" aria-label={t("home.whyChoose.badge")}>
      <div className="energy-container guide-layout">
        <div className="guide-switch" role="group" aria-label={t("home.whyChoose.badge")}>
          <button type="button" aria-pressed={!showBenefits} onClick={() => setShowBenefits(false)}>
            {t("home.whyChoose.overview")}
          </button>
          <button type="button" aria-pressed={showBenefits} onClick={() => setShowBenefits(true)}>
            {t("home.whyChoose.benefits")}
          </button>
        </div>
        {showBenefits ? children : (
          <>
            <header className="guide-intro">
              <h2>{t("home.whyChoose.titleLine1")} <span>{t("home.whyChoose.titleHighlight")}</span></h2>
              <p>{t("home.whyChoose.description")}</p>
            </header>
            <PanelExplorer />
            <div className="guide-details">
              <ul className="guide-steps">
                {stages.map(([Icon, caption]) => (
                  <li key={caption}>
                    <Icon size={42} strokeWidth={1.65} aria-hidden />
                    <span>{t(caption)}</span>
                  </li>
                ))}
              </ul>
              <Link className="home-text-link" href={`/${locale}/products`}>
                {t("home.whyChoose.primaryCta")} <ArrowRight size={18} aria-hidden />
              </Link>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
