"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import type { NavItem } from "@/components/services/types";

type StickySectionNavProps = {
  items: NavItem[];
};

export default function StickySectionNav({ items }: StickySectionNavProps) {
  const [activeId, setActiveId] = useState(items[0]?.id ?? "");
  const nav = useRef<HTMLElement>(null);

  useEffect(() => {
    const sections = items.map(item => document.getElementById(item.id));
    let observer: IntersectionObserver;
    function observe() {
      observer?.disconnect();
      // Track a narrow band below the site header and service links, even for tall sections.
      const offset = Math.min(196, window.innerHeight - 4);
      observer = new IntersectionObserver(entries => {
        const current = entries.find(entry => entry.isIntersecting);
        if (current) setActiveId(current.target.id);
      }, { rootMargin: `-${offset}px 0px -${window.innerHeight - offset - 2}px 0px` });
      sections.forEach(section => { if (section) observer.observe(section); });
    }
    observe();
    window.addEventListener("resize", observe);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", observe);
    };
  }, [items]);

  useEffect(() => {
    const el = nav.current;
    const link = el?.querySelector<HTMLElement>("[aria-current]");
    if (!el || !link || el.scrollWidth <= el.clientWidth) return;
    el.scrollTo({
      left: link.offsetLeft - (el.clientWidth - link.offsetWidth) / 2,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  }, [activeId]);

  return (
    <div className="sticky top-[73px] z-30 border-b border-border bg-white max-[601px]:top-[65px]">
      <nav ref={nav} aria-label="Services" className="energy-container relative flex gap-2 overflow-x-auto py-2.5 [scrollbar-width:none] xl:justify-center">
        {items.map(item => (
          <a key={item.id} href={`#${item.id}`}
            onClick={event => {
              if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
              const section = document.getElementById(item.id);
              if (!section) return;
              event.preventDefault();
              section.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
              history.replaceState(null, "", `#${item.id}`);
            }}
            className={cn(
              "flex min-h-11 shrink-0 items-center rounded-lg px-3 text-sm font-medium focus-visible:outline-offset-[-3px]",
              activeId === item.id ? "bg-blue-50 text-primary" : "text-secondary hover:bg-slate-50 hover:text-primary",
            )}
            aria-current={activeId === item.id ? "location" : undefined}
          >
            {item.label}
          </a>
        ))}
      </nav>
    </div>
  );
}


