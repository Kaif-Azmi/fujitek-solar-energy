"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ArrowUpDown, ChevronDown, Columns2, LayoutGrid, Search, X } from "lucide-react";
import ProductCard, { describeProduct, QuoteLink, type Model, type Product } from "./ProductCard";
import { useTranslation } from "./i18n-provider";

const normalize = (text: string) => text.toLowerCase().replace(/\s+/g, "");

export default function ProductGrid({ products }: { products: Product[] }) {
  const { locale, t } = useTranslation();
  const [filter, setFilter] = useState("");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("newest");
  const [compare, setCompare] = useState(false);
  const [selected, setSelected] = useState<Model | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (selected) dialog.current?.showModal();
  }, [selected]);

  const labels = {
    Panel: t("productsPage.card.categoryPanel"),
    Inverter: t("productsPage.card.categoryInverter"),
    Battery: t("productsPage.card.categoryBattery"),
    "EV Charger": t("productsPage.card.categoryEvCharger"),
  };
  const models = products.map(product => describeProduct(product, labels[product.category], locale));
  const singleCategory = models.every(model => model.category === models[0].category);
  const byVoltage = singleCategory && models.some(model => model.voltage);
  const filterKey = (model: Model) => byVoltage ? model.voltage : model.categoryLabel;
  const options = [...new Set(models.map(filterKey).filter(Boolean))];
  if (byVoltage) options.sort((a, b) => parseFloat(a) - parseFloat(b));

  const search = normalize(query);
  const visible = models.filter(model =>
    (!filter || filterKey(model) === filter) &&
    normalize(model.name + " " + model.categoryLabel).includes(search)
  );
  if (sort === "low") visible.sort((a, b) => a.price - b.price);
  if (sort === "high") visible.sort((a, b) => b.price - a.price);

  const specs = [
    { key: "rating", label: t("productsPage.filters.rating") },
    { key: "voltage", label: t("productsPage.filters.voltage") },
    { key: "tech", label: t("productsPage.filters.tech") },
  ] as const;
  const columns = specs.filter(({ key }) => visible.some(model => model[key]));
  const heading = singleCategory ? models[0].categoryLabel : filter || t("productsPage.filters.products");

  return (
    <>
      <div className="catalog-tools">
        {options.length > 1 && (
          <div className="catalog-options">
            {["", ...options].map(option => (
              <button key={option} type="button" aria-pressed={option === filter}
                onClick={() => setFilter(option)}>
                {option || (byVoltage ? t("productsPage.filters.voltages") : t("productsPage.filters.all"))}
              </button>
            ))}
          </div>
        )}
        <label className="catalog-search">
          <Search size={18} aria-hidden />
          <input type="search" placeholder={t("productsPage.filters.search")}
            aria-label={t("productsPage.filters.search")} value={query}
            onChange={event => setQuery(event.target.value)} />
        </label>
        <label className="catalog-sort">
          <ArrowUpDown size={16} aria-hidden />
          <select aria-label={t("productsPage.filters.sort")} value={sort}
            onChange={event => setSort(event.target.value)}>
            <option value="newest">{t("productsPage.filters.newest")}</option>
            <option value="low">{t("productsPage.filters.low")}</option>
            <option value="high">{t("productsPage.filters.high")}</option>
          </select>
          <ChevronDown size={15} aria-hidden />
        </label>
      </div>
      <section className="catalog-results">
        <div className="catalog-heading">
          <h2 aria-live="polite">{heading} <span>{visible.length}</span></h2>
          <button type="button" className="energy-outline" onClick={() => setCompare(!compare)}>
            {compare ? <LayoutGrid size={17} /> : <Columns2 size={17} />}
            {compare ? t("productsPage.filters.grid") : t("productsPage.filters.compare")}
          </button>
        </div>
        {!visible.length ? (
          <div className="catalog-empty">
            <h3>{t("productsPage.filters.empty")}</h3>
            <button className="energy-outline" type="button" onClick={() => { setQuery(""); setFilter(""); }}>
              {t("productsPage.filters.reset")}
            </button>
          </div>
        ) : compare ? (
          <div className="catalog-comparison">
            <table aria-label={t("productsPage.filters.compare")}>
              <thead>
                <tr>
                  <th scope="col">{t("productsPage.filters.model")}</th>
                  {columns.map(({ key, label }) => <th key={key} scope="col">{label}</th>)}
                  <th scope="col">{t("productsPage.filters.price")}</th>
                  <th scope="col"><span className="sr-only">{t("productsPage.card.getQuote")}</span></th>
                </tr>
              </thead>
              <tbody>
                {visible.map(model => (
                  <tr key={model.id}>
                    <th scope="row">
                      <button type="button" aria-haspopup="dialog" onClick={() => setSelected(model)}>
                        {model.name}
                      </button>
                    </th>
                    {columns.map(({ key, label }) => (
                      <td key={key}><span>{label}</span>{model[key] || "—"}</td>
                    ))}
                    <td><strong>{model.displayPrice}</strong></td>
                    <td><QuoteLink model={model} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="catalog-grid">
            {visible.map(model => (
              <ProductCard key={model.id} model={model} onOpen={() => setSelected(model)} />
            ))}
          </div>
        )}
      </section>
      <dialog ref={dialog} className="product-detail catalog-detail" aria-labelledby="model-title"
        onClose={() => setSelected(null)}
        onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
        {selected && (
          <div>
            <form method="dialog">
              <button type="submit" aria-label={t("productsPage.card.close")}><X size={20} /></button>
            </form>
            <Image src={selected.imageUrl} alt={selected.name} width={960} height={960} quality={72} sizes="400px" />
            <div className="detail-copy">
              <p>{selected.categoryLabel}</p>
              <h2 id="model-title">{selected.name}</h2>
              <dl>
                {specs.map(({ key, label }) => selected[key] && (
                  <div key={key}><dt>{label}</dt><dd>{selected[key]}</dd></div>
                ))}
              </dl>
              <div className="model-actions">
                <strong>{selected.displayPrice}</strong>
                <QuoteLink model={selected} />
              </div>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
