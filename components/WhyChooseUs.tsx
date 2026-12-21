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
    <section className="solar-guide py-section" aria-label={t("home.whyChoose.badge")}>
      <div className="energy-container">
        <div className="guide-switch" role="group" aria-label={t("home.whyChoose.badge")}>
          <button type="button" aria-pressed={!showBenefits} onClick={() => setShowBenefits(false)}>
            {t("home.whyChoose.overview")}
          </button>
          <button type="button" aria-pressed={showBenefits} onClick={() => setShowBenefits(true)}>
            {t("home.whyChoose.benefits")}
          </button>
        </div>
        {showBenefits ? children : (
          <div className="guide-view grid items-center gap-8 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
            <div>
              <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">
                {t("home.whyChoose.titleLine1")} <span className="text-primary">{t("home.whyChoose.titleHighlight")}</span>
              </h2>
              <p className="mt-3 leading-7 text-secondary">{t("home.whyChoose.description")}</p>
              <ol className="my-7 grid gap-4 sm:grid-cols-2 sm:gap-7">
                {([1, 2, 3, 4] as const).map((step, i) => {
                  const Icon = icons[i];
                  return (
                    <li key={step} className="grid grid-cols-[auto_1fr] gap-x-3 sm:block">
                      <Icon size={21} className="row-span-2 mt-1 text-primary sm:mb-2" aria-hidden />
                      <h3 className="text-base font-semibold">{t(`home.whyChoose.reason${step}Title`)}</h3>
                      <p className="mt-1 text-sm leading-6 text-secondary">{t(`home.whyChoose.reason${step}Description`)}</p>
                    </li>
                  );
                })}
              </ol>
              <Link className="inline-flex min-h-11 items-center gap-2 font-semibold text-primary hover:underline" href={`/${locale}/products`}>
                {t("home.whyChoose.primaryCta")} <ArrowRight size={18} />
              </Link>
            </div>
            <PanelExplorer />
          </div>
        )}
      </div>
    </section>
  );
}
