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

export default function LanguageSwitcher() {
  const router = useRouter();
  const pathname = usePathname() ?? "/";
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const { t, locale: currentLocale } = useTranslation();

  function setLocaleCookie(nextLocale: string) {
    const secure =
      typeof window !== "undefined" && window.location.protocol === "https:"
        ? ";Secure"
        : "";

    document.cookie = `${localeCookieName}=${nextLocale};Path=/;Max-Age=${localeCookieMaxAge};SameSite=Lax${secure}`;
  }

  function handleLocaleChange(event: React.ChangeEvent<HTMLSelectElement>) {
    const nextLocale = event.target.value;

    if (!isLocale(nextLocale) || nextLocale === currentLocale) return;

    const pathnameWithoutLocale = stripLocaleFromPathname(pathname);
    const localizedPath = withLocalePath(nextLocale, pathnameWithoutLocale);
    const query = searchParams.toString();
    const href = query ? `${localizedPath}?${query}` : localizedPath;

    setLocaleCookie(nextLocale);

    startTransition(() => {
      router.replace(href + window.location.hash, { scroll: false });
    });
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
