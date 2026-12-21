"use client";

import Image from "next/image";

import { Testimonial } from "@/lib/types/testimonial";
import { useRef } from "react";
import { ArrowLeft, ArrowRight, Quote } from "lucide-react";
import SectionHeader from "@/components/ui/section-header";
import { useTranslation } from "@/components/i18n-provider";

const AVATAR_BLUR_DATA_URL =
  "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDQiIGhlaWdodD0iNDQiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGxpbmVhckdyYWRpZW50IGlkPSJnIiB4MT0iMCIgeTE9IjAiIHgyPSIwIiB5Mj0iMSI+PHN0b3Agb2Zmc2V0PSIwJSIgc3RvcC1jb2xvcj0iI2YyZjVmOSIvPjxzdG9wIG9mZnNldD0iMTAwJSIgc3RvcC1jb2xvcj0iI2U0ZWNmNiIvPjwvbGluZWFyR3JhZGllbnQ+PHJlY3Qgd2lkdGg9IjQ0IiBoZWlnaHQ9IjQ0IiBmaWxsPSJ1cmwoI2cpIi8+PC9zdmc+";

interface TestimonialSliderProps {
  testimonials: Testimonial[];
}

export default function TestimonialSlider({
  testimonials,
}: TestimonialSliderProps) {
  const { t } = useTranslation();

  const track = useRef<HTMLDivElement>(null);

  function move(direction: number) {
    const el = track.current;
    if (!el || el.children.length < 2) return;
    const step = el.children[1].getBoundingClientRect().left - el.children[0].getBoundingClientRect().left;
    const end = el.scrollWidth - el.clientWidth;
    let left = el.scrollLeft + direction * step;
    if (direction === 1 && el.scrollLeft >= end - 1) left = 0;
    if (direction === -1 && el.scrollLeft <= 1) left = end;
    el.scrollTo({ left });
  }

  return (
    <section className="bg-white py-section" aria-label={t("home.testimonials.badge")}>
      <div className="energy-container">
        <header className="mb-7 flex flex-wrap items-end justify-between gap-5">
          <SectionHeader
            badge={t("home.testimonials.badge")}
            title={t("home.testimonials.heading")}
            description={t("home.testimonials.description")}
          />
          <div className="review-controls flex gap-2">
            <button type="button" aria-label={t("home.hero.previousSlide")} onClick={() => move(-1)}>
              <ArrowLeft size={19} />
            </button>
            <button type="button" aria-label={t("home.hero.nextSlide")} onClick={() => move(1)}>
              <ArrowRight size={19} />
            </button>
          </div>
        </header>
        <div ref={track} className="review-track grid snap-x snap-mandatory grid-flow-col gap-5 overflow-x-auto">
          {testimonials.map(({ name, quote, role, imgSrc }) => (
            <figure key={name} className="flex snap-start flex-col gap-5 rounded-2xl border border-slate-200 bg-slate-50 p-6">
              <Quote size={24} className="text-primary" aria-hidden />
              <blockquote className="leading-relaxed">{quote}</blockquote>
              <figcaption className="mt-auto flex items-center gap-3 border-t border-slate-200 pt-5">
                <Image src={imgSrc} alt="" width={44} height={44} className="size-11 rounded-full object-cover"
                  placeholder="blur" blurDataURL={AVATAR_BLUR_DATA_URL} />
                <div className="text-sm">
                  <p className="font-semibold">{name}</p>
                  <p className="text-secondary">{role}</p>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
