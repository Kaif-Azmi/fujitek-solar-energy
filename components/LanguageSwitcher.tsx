"use client";

import { useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Select } from "@/components/ui/select";
import { useTranslation } from "@/components/i18n-provider";
import { Globe2, ChevronDown } from "lucide-react";
import {
  isLocale,
  localeCookieMaxAge,
  localeCookieName,
  locales,
  stripLocaleFromPathname,
  withLocalePath,
} from "@/lib/i18n";

const names = { en: "English", hi: "हिन्दी" } as const;

function setLocaleCookie(nextLocale: string) {
  const secure = window.location.protocol === "https:" ? ";Secure" : "";
  document.cookie = `${localeCookieName}=${nextLocale};Path=/;Max-Age=${localeCookieMaxAge};SameSite=Lax${secure}`;
}

export default function LanguageSwitcher({ asLink = false }: { asLink?: boolean }) {
  const router = useRouter();
  const pathname = usePathname() ?? "/";
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const { t, locale: currentLocale } = useTranslation();
  const path = stripLocaleFromPathname(pathname);
  const query = searchParams.toString();

  function localeHref(locale: typeof currentLocale) {
    const localized = withLocalePath(locale, path);
    return query ? `${localized}?${query}` : localized;
  }

  function handleLocaleChange(event: React.ChangeEvent<HTMLSelectElement>) {
    const nextLocale = event.target.value;

    if (!isLocale(nextLocale) || nextLocale === currentLocale) return;

    setLocaleCookie(nextLocale);

    startTransition(() => {
      router.replace(localeHref(nextLocale) + window.location.hash, { scroll: false });
    });
  }

  // Expose a real alternate link in the initial HTML. Individual articles
  // share one body, so keep the interface selector on those pages.
  if (asLink && !path.startsWith("/blog/")) {
    const other = currentLocale === "en" ? "hi" : "en";
    return (
      <a href={localeHref(other)} hrefLang={other} lang={other}
        onClick={event => { event.currentTarget.hash = window.location.hash; }}>
        <Globe2 size={16} aria-hidden />{names[other]}
      </a>
    );
  }

  return (
    <label className="language-switch">
      <span className="sr-only">{t("common.language.label")}</span>
      <Globe2 size={16} aria-hidden />
      <Select
        aria-label={t("common.language.label")}
        value={currentLocale}
        onChange={handleLocaleChange}
        disabled={isPending}
      >
        {locales.map((locale) => (
          <option key={locale} value={locale} lang={locale}>
            {names[locale]}
          </option>
        ))}
      </Select>
      <ChevronDown size={14} aria-hidden />
    </label>
  );
}
