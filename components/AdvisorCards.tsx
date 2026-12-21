import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight, Calculator, ChevronRight, Headphones, MapPin, Phone, Sun, TrendingUp,
} from "lucide-react";
import { useTranslation } from "./i18n-provider";
import { WhatsAppIcon, whatsappLink, phoneDisplay } from "./SiteLinks";
import { siteSeo } from "@/lib/seo";
import { callbackName, callbackPhone, stateNames } from "@/lib/advisor";
import { normalizePhone } from "@/lib/contact";
import type { SolarProjectionResult } from "@/lib/solar-calculator";

export type Topic = "estimate" | "subsidy" | "expert";

export function Topics({ choose }: { choose: (topic: Topic) => void }) {
  const { t } = useTranslation();
  const items = [
    ["estimate", Calculator], ["subsidy", MapPin], ["expert", Headphones],
  ] as const;
  return (
    <div className="advisor-topics">
      {items.map(([key, Icon]) => (
        <button key={key} type="button" onClick={() => choose(key)}>
          <span><Icon size={20} aria-hidden /></span>
          {t(`advisor.${key}`)}
          <ChevronRight size={18} aria-hidden />
        </button>
      ))}
    </div>
  );
}

export function Welcome({ children }: { children: React.ReactNode }) {
  const { t } = useTranslation();
  return (
    <div className="advisor-welcome">
      <div className="advisor-scene">
        <div>
          <h3>{t("advisor.hello")}</h3>
          <p>{t("advisor.intro")}</p>
        </div>
        <Image src="/images/solar-home.png" alt="" width={180} height={135} sizes="185px" loading="eager" />
      </div>
      {children}
    </div>
  );
}

export function ExpertLinks({ onClose }: { onClose: () => void }) {
  const { locale, t } = useTranslation();
  return (
    <div className="advisor-card advisor-expert">
      <h3>{t("advisor.expert")}</h3>
      <a href={`tel:${siteSeo.business.phone}`}><Phone size={17} aria-hidden />{phoneDisplay}</a>
      <a href={whatsappLink(t("contactPage.whatsappIntro"))} target="_blank" rel="noopener noreferrer">
        <WhatsAppIcon width={18} height={18} />{t("footer.whatsApp")}
      </a>
      <Link href={`/${locale}/contact`} onClick={onClose}>{t("advisor.contact")}<ArrowRight size={17} aria-hidden /></Link>
    </div>
  );
}

export function StatePicker({ onPick, selected }: {
  onPick: (value: string, label: string) => void; selected?: string;
}) {
  const { locale, t } = useTranslation();
  return (
    <form className="advisor-states" onSubmit={event => {
      event.preventDefault();
      const select = event.currentTarget.elements.namedItem("state") as HTMLSelectElement;
      onPick(select.value, select.selectedOptions[0].text);
    }}>
      <select required name="state" defaultValue={selected ?? ""} aria-label={t("advisor.chooseState")}>
        <option value="" disabled>{t("advisor.chooseState")}</option>
        {Object.entries(stateNames).map(([state, hindi]) => (
          <option key={state} value={state}>{locale === "hi" ? hindi : state}</option>
        ))}
      </select>
      <button aria-label={t("advisor.sendState")}><ArrowRight size={19} aria-hidden /></button>
    </form>
  );
}

const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

export function Projection({ data }: { data: SolarProjectionResult }) {
  const { t } = useTranslation();
  const rows = [
    [t("advisor.size"), data.systemSizeKW + " kW"],
    [t("advisor.cost"), inr.format(data.estimatedSystemCost)],
    [t("advisor.grant"), inr.format(data.subsidyAmount)],
    [t("advisor.effective"), inr.format(data.effectiveCost)],
    [t("advisor.payback"), data.paybackYears + " " + t("advisor.years")],
    [t("advisor.net"), inr.format(data.netProfit)],
  ];
  return (
    <div className="advisor-card advisor-result">
      <h3><Sun size={18} aria-hidden />{t("advisor.result")}</h3>
      <div>
        {t("advisor.savings")}
        <strong>{inr.format(data.totalSavings)}<TrendingUp size={26} aria-hidden /></strong>
      </div>
      <dl>
        {rows.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
      </dl>
    </div>
  );
}

export type Contact = { name: string; phone: string };

export function CallbackForm({ initial, onReview, onBack }: {
  initial: Contact; onReview: (details: Contact) => void; onBack: () => void;
}) {
  const { t } = useTranslation();
  const [invalid, setInvalid] = useState<"name" | "phone" | null>(null);
  return (
    <form className="advisor-card advisor-callback" noValidate onSubmit={event => {
      event.preventDefault();
      const form = event.currentTarget;
      const values = new FormData(form);
      const name = String(values.get("name")).trim();
      const phone = normalizePhone(String(values.get("phone"))) ?? "";
      const field = !callbackName.test(name) ? "name" : !callbackPhone.test(phone) ? "phone" : null;
      setInvalid(field);
      if (field) form.querySelector<HTMLInputElement>(`[name="${field}"]`)?.focus();
      else onReview({ name, phone });
    }}>
      <h3>{t("advisor.request")}</h3>
      <p>{t("advisor.callback")}</p>
      <label>{t("contactPage.name")}
        <input name="name" autoComplete="name" defaultValue={initial.name} required maxLength={61}
          aria-invalid={invalid === "name"} placeholder={t("contactPage.nameHint")} />
      </label>
      <label>{t("advisor.phone")}
        <input name="phone" type="tel" autoComplete="tel" defaultValue={initial.phone} required
          aria-invalid={invalid === "phone"} placeholder={t("contactPage.phoneHint")} />
      </label>
      {invalid && <p role="alert">{t(invalid === "name" ? "advisor.nameError" : "advisor.mobileError")}</p>}
      <div className="advisor-buttons">
        <button type="button" onClick={onBack}>{t("advisor.back")}</button>
        <button className="advisor-primary">{t("advisor.review")}<ArrowRight size={16} aria-hidden /></button>
      </div>
    </form>
  );
}
