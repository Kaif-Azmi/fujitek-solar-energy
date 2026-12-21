"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  ArrowRight, Building2, ChevronRight, House, Layers, Menu, Newspaper, Phone,
  Send, Wrench, X,
} from "lucide-react";
import AIAssistantLazy from "@/components/AIAssistantLazy";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { NAV_ITEMS, WhatsAppIcon, whatsappLink } from "@/components/SiteLinks";
import { useTranslation } from "@/components/i18n-provider";
import { stripLocaleFromPathname, withLocalePath } from "@/lib/i18n";
import { siteSeo } from "@/lib/seo";

const icons = { home: House, products: Layers, services: Wrench, blog: Newspaper, about: Building2, contact: Send };

export default function Header() {
  const { locale, t } = useTranslation();
  const page = stripLocaleFromPathname(usePathname() ?? "/");
  const menuButton = useRef<HTMLButtonElement>(null);
  const [panel, setPanel] = useState<"menu" | "chat" | null>(null);
  const menuOpen = panel === "menu";
  const closeMenu = () => setPanel(current => current === "menu" ? null : current);

  useEffect(() => {
    if (!menuOpen) return;
    const desktop = window.matchMedia("(min-width: 1024px)");
    const dismiss = () => setPanel(null);
    desktop.addEventListener("change", dismiss);
    window.addEventListener("popstate", dismiss);
    return () => {
      desktop.removeEventListener("change", dismiss);
      window.removeEventListener("popstate", dismiss);
    };
  }, [menuOpen]);

  function links(mobile = false) {
    return NAV_ITEMS.map(({ id, href, labelKey }) => {
      const active = page === href || page.startsWith(href + "/");
      const Icon = icons[id];
      return (
        <Link key={id} href={withLocalePath(locale, href)}
          aria-current={active ? "page" : undefined} onClick={closeMenu}>
          {mobile && <Icon size={19} aria-hidden />}
          {t(labelKey)}
          {mobile && <ChevronRight size={17} aria-hidden />}
        </Link>
      );
    });
  }

  const contacts = (
    <div className="nav-contacts">
      <a href={`tel:${siteSeo.business.phone}`} aria-label={t("common.header.callAria")}
        title={t("common.header.callAria")} onClick={closeMenu}>
        <Phone size={18} aria-hidden /><span>{t("contactPage.call")}</span>
      </a>
      <a href={whatsappLink(t("contactPage.whatsappIntro"))} target="_blank" rel="noopener noreferrer"
        aria-label={t("common.header.whatsappAria")} title={t("common.header.whatsappAria")} onClick={closeMenu}>
        <WhatsAppIcon width={19} height={19} /><span>{t("contactPage.whatsapp")}</span>
      </a>
    </div>
  );

  return (
    <header className="site-bar sticky top-0 z-50"
      onBlur={event => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) closeMenu();
      }}
      onKeyDown={event => {
        if (menuOpen && event.key === "Escape") {
          closeMenu();
          menuButton.current?.focus();
        }
      }}>
      <div className="energy-container">
        <Link className="brand-link" href={withLocalePath(locale, "/")} onClick={closeMenu}
          aria-label={t("footer.homeAria")}>
          <Image src="/images/logos/fujitek-solar-energy-logo.svg" alt={siteSeo.name}
            width={188} height={94} loading="eager" className="wordmark" />
        </Link>
        <nav className="site-nav" aria-label={t("common.header.primary")}>{links()}</nav>
        <div className="site-actions">
          <LanguageSwitcher />
          {contacts}
          <Link className="energy-button" href={page === "/contact" ? "#quote" : withLocalePath(locale, "/contact")}
            onClick={closeMenu}>
            {t("productsPage.card.getQuote")}<ArrowRight size={17} aria-hidden />
          </Link>
          <AIAssistantLazy open={panel === "chat"} onOpenChange={open => setPanel(open ? "chat" : null)} />
          <button className="menu-toggle" type="button" ref={menuButton}
            aria-label={t("common.header.toggleMenu")} aria-controls="mobile-navigation"
            aria-expanded={menuOpen} onClick={() => setPanel(menuOpen ? null : "menu")}>
            {menuOpen ? <X size={21} aria-hidden /> : <Menu size={22} aria-hidden />}
          </button>
        </div>
      </div>

      {menuOpen && <div className="menu-shade" aria-hidden onClick={closeMenu} />}
      <div id="mobile-navigation" hidden={!menuOpen}>
        <nav aria-label={t("common.header.mobileAria")}>{links(true)}</nav>
        <div className="menu-language">{t("common.language.label")}<LanguageSwitcher /></div>
        {contacts}
      </div>
    </header>
  );
}
