"use client";

import { PcuRange } from "./PcuShowcase";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check, Plus, X } from "lucide-react";
import { useTranslation } from "./i18n-provider";

type Product = {
  id: string;
  name: string;
  description: string;
  href: string;
  options: string[];
  guidance: string;
};

type ProductsPreviewProps = {
  ariaLabel: string;
  heading: string;
  ctaLabel: string;
  ctaHref: string;
  products: Product[];
};

export function showProduct(id: string) {
  const dialog = document.getElementById(id);
  if (!(dialog instanceof HTMLDialogElement)) return;
  dialog.showModal();
  return dialog;
}

function ProductArt({ index }: { index: number }) {
  return (
    <span className="range-art">
      <Image src="/images/solar-components.png" alt="" width={1254} height={1254}
        sizes="(max-width: 600px) 78vw, 480px"
        style={{ left: index % 2 ? "-100%" : 0, top: index > 1 ? "-100%" : 0 }} />
    </span>
  );
}

export default function ProductsPreview({ ariaLabel, heading, ctaLabel, ctaHref, products }: ProductsPreviewProps) {
  const { locale, t } = useTranslation();
  return (
    <section className="range-section" id="product-range" aria-label={ariaLabel}>
      <div className="energy-container">
        <header>
          <h2>{heading}</h2>
          <Link href={ctaHref}>{ctaLabel} <ArrowRight size={18} /></Link>
        </header>
        <div className="range-grid">
          {products.map(({ name, id, description }, index) => (
            <button type="button" className="range-card" key={id} aria-haspopup="dialog"
              aria-controls={id} aria-labelledby={id + "-label"} aria-describedby={id + "-summary"}
              onClick={() => showProduct(id)}>
              <ProductArt index={index} />
              <Plus size={17} aria-hidden />
              <span className="range-copy">
                <strong id={id + "-label"}>{name}</strong>
                <span id={id + "-summary"}>{description}</span>
              </span>
            </button>
          ))}
        </div>
        {products.map(({ name, id, options, guidance, href }, index) => (
          <dialog key={id} id={id} className="product-detail" aria-labelledby={id + "-title"}
            onClick={event => { if (event.target === event.currentTarget) event.currentTarget.close(); }}>
            <div>
              <form method="dialog">
                <button aria-label={t("home.products.close")}><X size={20} /></button>
              </form>
              {id === "range-inverters" ? <PcuRange /> : <ProductArt index={index} />}
              <div className="detail-copy">
                <h2 id={id + "-title"}>{name}</h2>
                <p>{guidance}</p>
                <ul>
                  {options.map(option => <li key={option}><Check size={17} aria-hidden />{option}</li>)}
                </ul>
                <div className="detail-actions">
                  <Link className="energy-button" href={href}>{t("home.products.details")} <ArrowRight size={17} /></Link>
                  <Link className="energy-outline" href={`/${locale}/contact`}>{t("productsPage.card.getQuote")}</Link>
                </div>
              </div>
            </div>
          </dialog>
        ))}
      </div>
    </section>
  );
}
