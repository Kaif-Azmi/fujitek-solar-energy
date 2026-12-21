"use client";

import Image from "next/image";

import { Testimonial } from "@/lib/types/testimonial";
import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Quote } from "lucide-react";
import SectionHeader from "@/components/ui/section-header";
import { useTranslation } from "@/components/i18n-provider";

const AVATAR_BLUR_DATA_URL =
  "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDQiIGhlaWdodD0iNDQiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGxpbmVhckdyYWRpZW50IGlkPSJnIiB4MT0iMCIgeTE9IjAiIHgyPSIwIiB5Mj0iMSI+PHN0b3Agb2Zmc2V0PSIwJSIgc3RvcC1jb2xvcj0iI2YyZjVmOSIvPjxzdG9wIG9mZnNldD0iMTAwJSIgc3RvcC1jb2xvcj0iI2U0ZWNmNiIvPjwvbGluZWFyR3JhZGllbnQ+PHJlY3Qgd2lkdGg9IjQ0IiBoZWlnaHQ9IjQ0IiBmaWxsPSJ1cmwoI2cpIi8+PC9zdmc+";

interface TestimonialSliderProps {
  testimonials: (Testimonial & { language: string })[];
}

export default function TestimonialSlider({
  testimonials,
}: TestimonialSliderProps) {
  const { t } = useTranslation();
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  function move(direction: number) {
    const el = track.current;
    if (!el || testimonials.length < 2) return;
    const next = (active + direction + testimonials.length) % testimonials.length;
    el.scrollTo({ left: next * el.clientWidth, behavior: Math.abs(next - active) > 1 ? "instant" : "auto" });
  }

  return (
    <section className="partner-stories" aria-label={t("home.testimonials.badge")}>
      <div className="energy-container">
        <SectionHeader
          badge={t("home.testimonials.badge")}
          title={t("home.testimonials.heading")}
          description={t("home.testimonials.description")}
        />
        <div className="review-controls">
          <button type="button" aria-label={t("home.hero.previousSlide")} aria-controls="partner-quotes" onClick={() => move(-1)}>
            <ArrowLeft size={19} aria-hidden />
          </button>
          <span aria-live="polite" aria-atomic="true">
            <b>{active + 1}</b> / {testimonials.length}
            <span className="sr-only"> {testimonials[active]?.name}</span>
          </span>
          <button type="button" aria-label={t("home.hero.nextSlide")} aria-controls="partner-quotes" onClick={() => move(1)}>
            <ArrowRight size={19} aria-hidden />
          </button>
        </div>
        <div className="review-window">
          <Quote size={38} strokeWidth={1.5} aria-hidden />
          <div ref={track} id="partner-quotes" className="review-track"
            onScroll={({ currentTarget }) => {
              const index = Math.round(currentTarget.scrollLeft / currentTarget.clientWidth);
              if (index >= 0 && index < testimonials.length) setActive(index);
            }}>
            {testimonials.map(({ name, quote, role, imgSrc, language }, i) => (
              <figure key={name} aria-hidden={i !== active}>
                <blockquote lang={language}>{quote}</blockquote>
                <figcaption>
                  <Image src={imgSrc} alt="" width={52} height={52} placeholder="blur" blurDataURL={AVATAR_BLUR_DATA_URL} />
                  <div><strong>{name}</strong><p>{role}</p></div>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
