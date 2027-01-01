import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Expand, Zap } from "lucide-react";
import { useTranslation } from "./i18n-provider";
import { productAnchor, type Model } from "@/lib/catalog";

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
      <div className="model-art">
        <span><Zap size={14} aria-hidden />{model.voltage || model.categoryLabel}</span>
        <Expand size={17} aria-hidden />
        <Image src={model.imageUrl} alt={model.name} width={960} height={960} quality={72}
          sizes="(max-width: 1023px) 44vw, 290px" />
      </div>
      <h3>
        <button className="model-open" type="button" onClick={onOpen} aria-haspopup="dialog"
          aria-label={`${t("productsPage.card.details")} — ${model.name}`}>
          {model.name}
        </button>
      </h3>
      <div className="model-actions">
        <strong>{model.displayPrice}</strong>
        <QuoteLink model={model} />
      </div>
    </article>
  );
}
