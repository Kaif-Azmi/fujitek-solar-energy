"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Expand, Zap } from "lucide-react";
import { useTranslation } from "./i18n-provider";
import { productAnchor, productPath, type Model } from "@/lib/catalog";
import { trackInteraction } from "@/lib/analytics";

export function ModelLink({ model }: { model: Model }) {
  const { locale } = useTranslation();
  return (
    <Link className="model-open" href={productPath(model.slug, locale)}
      onClick={() => trackInteraction({ name: "select_item", productId: model.id })}>
      {model.name}
    </Link>
  );
}

export function QuoteLink({ model }: { model: Model }) {
  const { locale, t } = useTranslation();
  const label = t("productsPage.card.getQuote");
  return (
    <Link className="energy-button" href={`/${locale}/contact?product=${model.id}`}
      prefetch={false} aria-label={`${label} — ${model.name}`}>
      {label} <ArrowRight size={16} aria-hidden />
    </Link>
  );
}

export default function ProductCard({ model, onOpen }: { model: Model; onOpen: () => void }) {
  const { t } = useTranslation();
  return (
    <article id={productAnchor(model.id)} className="catalog-card">
      <button className="model-art" type="button" onClick={onOpen} aria-haspopup="dialog"
        aria-label={`${t("productsPage.card.details")} — ${model.name}`}>
        <span><Zap size={14} aria-hidden />{model.voltage || model.categoryLabel}</span>
        <Expand size={17} aria-hidden />
        <Image src={model.imageUrl} alt={model.name} width={960} height={960} quality={72}
          sizes="(max-width: 1023px) 44vw, 290px" />
      </button>
      <h3><ModelLink model={model} /></h3>
      <div className="model-actions">
        <strong>{model.displayPrice}</strong>
        <QuoteLink model={model} />
      </div>
    </article>
  );
}
