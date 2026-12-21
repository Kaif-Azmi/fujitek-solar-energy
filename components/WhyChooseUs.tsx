"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, BatteryCharging, House, Sun, Zap } from "lucide-react";
import { useTranslation } from "./i18n-provider";
import PanelExplorer from "./PanelExplorer";
import "@/app/panel.css";

const icons = [Sun, Zap, BatteryCharging, House];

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
              <ol className="guide-steps">
                {([1, 2, 3, 4] as const).map((step, i) => {
                  const Icon = icons[i];
                  return (
                    <li key={step}>
                      <span><Icon size={21} aria-hidden /></span>
                      <div>
                        <h3>{t(`home.whyChoose.reason${step}Title`)}</h3>
                        <p>{t(`home.whyChoose.reason${step}Description`)}</p>
                      </div>
                    </li>
                  );
                })}
              </ol>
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
