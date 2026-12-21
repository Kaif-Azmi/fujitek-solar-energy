"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowUpDown, ChevronDown, LoaderCircle, Search, X } from "lucide-react";
import { blogHref, blogText, topicName, type BlogFilters } from "@/lib/blog-display";
import type { Locale } from "@/lib/i18n";

type Props = { filters: BlogFilters; locale: Locale; categories: string[]; total: number };

export default function BlogTools({ filters, locale, categories, total }: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [query, setQuery] = useState(filters.search);
  const input = useRef<HTMLInputElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const t = blogText[locale];

  useEffect(() => {
    function restoreSearch() {
      clearTimeout(timer.current);
      setQuery(new URLSearchParams(location.search).get("q") ?? "");
    }
    window.addEventListener("popstate", restoreSearch);
    return () => {
      clearTimeout(timer.current);
      window.removeEventListener("popstate", restoreSearch);
    };
  }, []);

  function update(changes: Partial<BlogFilters>) {
    clearTimeout(timer.current);
    const href = blogHref(locale, { ...filters, page: 1, search: query.trim(), ...changes });
    startTransition(() => router.replace(href, { scroll: false }));
  }

  return (
    <>
      <div className="journal-tools">
        <div role="group" aria-label={t.topics}>
          {["", ...categories].map(category => (
            <button key={category} type="button" aria-pressed={category === filters.category}
              onClick={() => update({ category })}>
              {category ? topicName(category, locale) : t.all}
            </button>
          ))}
        </div>
        <form role="search" onSubmit={event => { event.preventDefault(); update({}); }}>
          <button aria-label={t.search} type="submit">
            {pending ? <LoaderCircle size={18} className="motion-safe:animate-spin" /> : <Search size={18} />}
          </button>
          <input ref={input} value={query} maxLength={100} type="search" aria-label={t.search}
            placeholder={t.search} onChange={event => {
              const value = event.target.value;
              setQuery(value);
              clearTimeout(timer.current);
              timer.current = setTimeout(() => update({ search: value.trim() }), 350);
            }} />
          {query && (
            <button type="button" aria-label={t.clear} onClick={() => {
              setQuery("");
              update({ search: "" });
              input.current?.focus();
            }}><X size={17} /></button>
          )}
        </form>
      </div>
      <div className="journal-heading">
        <h2 aria-live="polite">{filters.search ? t.results : t.articles} <span>{total}</span></h2>
        <label>
          <ArrowUpDown size={16} aria-hidden />
          <select aria-label={t.sort} value={filters.oldest ? "oldest" : "newest"}
            onChange={event => update({ oldest: event.target.value === "oldest" })}>
            <option value="newest">{t.newest}</option>
            <option value="oldest">{t.oldest}</option>
          </select>
          <ChevronDown size={15} aria-hidden />
        </label>
      </div>
      {total === 0 && (
        <div className="journal-empty">
          <h3>{filters.search || filters.category ? t.empty : t.unpublished}</h3>
          {(filters.search || filters.category) && (
            <button type="button" onClick={() => {
              setQuery("");
              update({ category: "", search: "" });
              input.current?.focus();
            }} className="energy-outline">{t.reset}</button>
          )}
        </div>
      )}
    </>
  );
}
