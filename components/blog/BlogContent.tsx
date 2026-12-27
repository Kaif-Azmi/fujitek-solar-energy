"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type MouseEvent } from "react";
import { Check, ChevronDown, Link2, List } from "lucide-react";
import type { Locale } from "@/lib/i18n";
import { blogText, controllerGuideSlug, costSlug, gridSlug, inverterGuideSlug, isBilingual, subsidySlug } from "@/lib/blog-display";
import dynamic from "next/dynamic";
import SubsidyComparison from "./SubsidyComparison";
import type { BlogDetailItem } from "@/lib/blog";
import { cn } from "@/lib/utils";

const InverterExample = dynamic(() => import("./InverterExample"));
const ControllerComparison = dynamic(() => import("./ControllerComparison"));
const SystemComparison = dynamic(() => import("./SystemComparison"));

type BlogContentProps = {
  post: BlogDetailItem;
  locale: Locale;
};

export function CopyArticleLink({ locale, canonicalUrl }: { locale: Locale; canonicalUrl: string }) {
  const t = blogText[locale];
  const [status, setStatus] = useState<"copy" | "copied" | "failed">("copy");
  useEffect(() => {
    if (status === "copy") return;
    const timer = setTimeout(() => setStatus("copy"), 3000);
    return () => clearTimeout(timer);
  }, [status]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(canonicalUrl);
      setStatus("copied");
    } catch {
      setStatus("failed");
    }
  }

  return (
    <button type="button" onClick={copy} aria-live="polite">
      {status === "copied" ? <Check size={16} /> : <Link2 size={16} />}{t[status]}
    </button>
  );
}

export default function BlogContent({ post, locale }: BlogContentProps) {
  const t = blogText[locale];
  const articleRef = useRef<HTMLElement | null>(null);
  // Preserve article DOM while the active heading changes.
  const articleHtml = useMemo(() => ({ __html: post.contentHtml }), [post.contentHtml]);
  const articleMetricsRef = useRef({ offset: 0, top: 0, height: 0, headings: [] as { id: string; y: number }[] });
  const tocIds = useMemo(() => post.toc.map((item) => item.id), [post.toc]);
  const [activeHeadingId, setActiveHeadingId] = useState<string>(tocIds[0] ?? "");
  const activeId = useRef(activeHeadingId);
  const progressRef = useRef<HTMLDivElement>(null);
  const [isTocOpen, setIsTocOpen] = useState(false);

  const updateReadingProgress = useCallback(() => {
    const { top, height, headings, offset } = articleMetricsRef.current;
    if (!height) return;
    const start = top - offset;
    const distance = Math.max(1, height - window.innerHeight + offset);
    const ratio = Math.min(1, Math.max(0, (window.scrollY - start) / distance));
    if (progressRef.current) progressRef.current.style.transform = `scaleX(${ratio})`;

    // Use cached offsets so scrolling only reads scrollY, even in long articles.
    const cursor = window.scrollY + offset + 8;
    let current = headings[0]?.id;
    for (const heading of headings) {
      if (heading.y > cursor) break;
      current = heading.id;
    }
    if (current && current !== activeId.current) {
      activeId.current = current;
      setActiveHeadingId(current);
    }
  }, []);

  const updateArticleMetrics = useCallback(() => {
    const articleElement = articleRef.current;
    if (!articleElement) return;
    const rect = articleElement.getBoundingClientRect();
    articleMetricsRef.current = {
      offset: window.innerWidth <= 900 && tocIds.length ? 146 : 104,
      top: rect.top + window.scrollY,
      height: rect.height,
      headings: tocIds.flatMap(id => {
        const heading = document.getElementById(id);
        return heading ? [{ id, y: heading.getBoundingClientRect().top + window.scrollY }] : [];
      }),
    };
    updateReadingProgress();
  }, [tocIds, updateReadingProgress]);

  useEffect(() => {
    const articleElement = articleRef.current;
    if (!articleElement) return;

    const updateMetrics = () => updateArticleMetrics();
    updateMetrics();

    const resizeObserver =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => {
            updateMetrics();
          })
        : null;

    if (resizeObserver) {
      resizeObserver.observe(articleElement);
    }

    window.addEventListener("resize", updateMetrics);

    return () => {
      resizeObserver?.disconnect();
      window.removeEventListener("resize", updateMetrics);
    };
  }, [updateArticleMetrics, isTocOpen]);

  useEffect(() => {
    let frame: number | null = null;
    const onFrame = () => {
      frame = null;
      updateReadingProgress();
    };

    const onScroll = () => {
      if (frame !== null) return;
      frame = window.requestAnimationFrame(onFrame);
    };

    onScroll();

    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      if (frame !== null) {
        window.cancelAnimationFrame(frame);
      }
      window.removeEventListener("scroll", onScroll);
    };
  }, [updateReadingProgress]);

  const handleTocNavigate = useCallback((event: MouseEvent<HTMLAnchorElement>, id: string) => {
    if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    event.preventDefault();

    setIsTocOpen(false);
    requestAnimationFrame(() => {
      const heading = document.getElementById(id);
      if (!heading) return;
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
      heading.scrollIntoView({
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
      });
      window.history.replaceState(null, "", `#${id}`);
    });
  }, []);

  useEffect(() => {
    const nav = document.getElementById("blog-toc-nav");
    const link = nav?.querySelector<HTMLElement>("[aria-current]");
    if (!nav || !link || nav.clientHeight === 0) return;
    if (isTocOpen && nav.getBoundingClientRect().bottom > window.innerHeight) {
      nav.parentElement?.scrollIntoView({ block: "start" });
    }
    if (link.offsetTop < nav.scrollTop || link.offsetTop + link.offsetHeight > nav.scrollTop + nav.clientHeight) {
      nav.scrollTop = link.offsetTop - nav.clientHeight / 3;
    }
  }, [activeHeadingId, isTocOpen]);

  return (
    <div className="story-layout">
      {post.toc.length > 0 && (
        <aside className="story-toc" onKeyDown={event => {
          if (event.key === "Escape" && isTocOpen) {
            setIsTocOpen(false);
            event.currentTarget.querySelector("button")?.focus();
          }
        }}>
          <button type="button" onClick={() => setIsTocOpen(value => !value)}
            aria-expanded={isTocOpen} aria-controls="blog-toc-nav">
            <List size={18} aria-hidden />{t.contents}
            <ChevronDown size={17} aria-hidden className={cn(isTocOpen && "rotate-180")} />
          </button>
          <h2><List size={19} aria-hidden />{t.contents}</h2>
          <nav id="blog-toc-nav" aria-label={t.contents}>
            <ol>
              {post.toc.map(item => (
                <li key={item.id}>
                  <a href={`#${item.id}`} data-level={item.level}
                    onClick={event => handleTocNavigate(event, item.id)}
                    aria-current={activeHeadingId === item.id ? "location" : undefined}>
                    {item.text}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        </aside>
      )}
      <div aria-hidden ref={progressRef} className="story-progress" style={{ transform: "scaleX(0)" }} />
      {isBilingual(post.slug) ? (
        <article ref={articleRef} className={cn("guide-article", post.slug === inverterGuideSlug && "inverter-article",
          post.slug === gridSlug && "grid-article", post.slug === costSlug && "cost-article")}>
          {(post.slug === gridSlug || post.slug === costSlug) && (
            <SystemComparison locale={locale} cost={post.slug === costSlug} />
          )}
          {post.slug === subsidySlug && <SubsidyComparison locale={locale} />}
          {post.slug === inverterGuideSlug && <InverterExample locale={locale} />}
          {post.slug === controllerGuideSlug && <ControllerComparison locale={locale} />}
          <div className="blog-rich-content" dangerouslySetInnerHTML={articleHtml} />
        </article>
      ) : (
        <article ref={articleRef} className="blog-rich-content" dangerouslySetInnerHTML={articleHtml} />
      )}
    </div>
  );
}
