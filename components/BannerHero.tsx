'use client';

import { useEffect, useState, useRef } from 'react';
import { useTranslation } from "@/components/i18n-provider";
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, Pause, Play, Sun, PanelsTopLeft, Zap, PlugZap, Factory, Truck, Handshake, Headset } from 'lucide-react';
import { showProduct } from "./ProductsPreview";
import { pcuModels, pcuName } from "./solar3d/pcuModels";
import PcuShowcase from "./PcuShowcase";
import OverviewVideo from "./MarketingVideoSection";

type BannerHeroUiText = {
  badge: string;
  titleLine1: string;
  titleLine2: string;
  carouselLabel: string;
  previousSlide: string;
  nextSlide: string;
  goToSlide: string;
};

interface BannerHeroProps {
  uiText?: BannerHeroUiText;
}

const HERO_SIZES = "(max-width: 800px) 96vw, (max-width: 1400px) 49vw, 630px";

const DEFAULT_UI_TEXT: BannerHeroUiText = {
  badge: 'Fujitek Solar Energy',
  titleLine1: 'Sustainable Energy',
  titleLine2: 'Solutions for Tomorrow',
  carouselLabel: 'Featured solar promotions',
  previousSlide: 'Previous slide',
  nextSlide: 'Next slide',
  goToSlide: 'Go to slide {index}',
};

function buildSlideLabel(template: string, index: number) {
  return template.includes('{index}')
    ? template.replace('{index}', String(index))
    : `${template} ${index}`;
}

export default function BannerHero({
  uiText = DEFAULT_UI_TEXT,
}: BannerHeroProps) {
  const { locale, t } = useTranslation();
  // Retain the original PCU as the first product after the interactive home.
  const pcuBanners = ([3.5, 2.5, 5, 1] as const).map(capacity => {
    const { voltage } = pcuModels[capacity];
    return {
      capacity,
      title: pcuName(capacity),
      subtitle: locale === "hi"
        ? `फ़ुजिटेक के ${voltage} V सोलर पीसीयू को घुमाकर इसका कंट्रोल पैनल और पीछे के कनेक्शन देखें।`
        : `Rotate the Fujitek ${voltage} V solar power conditioning unit to explore the controls and rear connections.`,
    };
  });
  const banners = [
    { capacity: undefined, title: uiText.badge, subtitle: t("home.hero.intro") },
    ...pcuBanners,
  ];
  const count = banners.length;
  const [currentIndex, setCurrentIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const touchStartXRef = useRef<number | null>(null);
  const touchStartYRef = useRef<number | null>(null);
  const touchEndXRef = useRef<number | null>(null);
  const touchEndYRef = useRef<number | null>(null);

  useEffect(() => {
    if (!playing || count <= 1) return;
    const timer = setInterval(() => setCurrentIndex(i => (i + 1) % count), 8000);
    return () => clearInterval(timer);
  }, [playing, count]);

  const goToPrev = () => {
    setPlaying(false);
    setCurrentIndex((prev) => (prev - 1 + banners.length) % banners.length);
  };

  const goToNext = () => {
    setPlaying(false);
    setCurrentIndex((prev) => (prev + 1) % banners.length);
  };

  const handleTouchStart = (event: React.TouchEvent<HTMLDivElement>) => {
    const touch = event.changedTouches[0];
    touchStartXRef.current = touch.clientX;
    touchStartYRef.current = touch.clientY;
    touchEndXRef.current = touch.clientX;
    touchEndYRef.current = touch.clientY;
  };

  const handleTouchMove = (event: React.TouchEvent<HTMLDivElement>) => {
    const touch = event.changedTouches[0];
    touchEndXRef.current = touch.clientX;
    touchEndYRef.current = touch.clientY;
  };

  const handleTouchEnd = () => {
    if (
      touchStartXRef.current === null ||
      touchStartYRef.current === null ||
      touchEndXRef.current === null ||
      touchEndYRef.current === null
    ) {
      return;
    }

    const deltaX = touchEndXRef.current - touchStartXRef.current;
    const deltaY = touchEndYRef.current - touchStartYRef.current;
    const minSwipeDistance = 45;

    if (Math.abs(deltaX) > minSwipeDistance && Math.abs(deltaX) > Math.abs(deltaY)) {
      if (deltaX > 0) {
        goToPrev();
      } else {
        goToNext();
      }
    }

    touchStartXRef.current = null;
    touchStartYRef.current = null;
    touchEndXRef.current = null;
    touchEndYRef.current = null;
  };

  const banner = banners[currentIndex] ?? banners[0];
  const pcu = banner.capacity;
  const hotSpots = [
    { name: t("home.products.item1Title"), id: "range-panels", icon: PanelsTopLeft, position: "roof" },
    { name: t("home.hero.inverter"), id: "range-inverters", icon: Zap, position: "power" },
    { name: t("home.hero.charger"), id: "range-chargers", icon: PlugZap, position: "ev" },
  ];
  const benefits = [
    [Factory, t("home.hero.factory"), t("home.hero.factoryDetail"), `/${locale}/about`],
    [Truck, t("home.hero.delivery"), t("home.hero.deliveryDetail"), `/${locale}/services#process`],
    [Handshake, t("home.hero.oem"), t("home.hero.oemDetail"), `/${locale}/services#oem-bulk-supply`],
    [Headset, t("home.hero.support"), t("home.hero.supportDetail"), `/${locale}/contact`],
  ] as const;

  return (
    <section className="dawn-hero">
      <div aria-hidden className="solar-horizon" />
      <div className="dawn-stage energy-container">
        <div className="dawn-content">
          <div className="energy-kicker"><Sun size={17} aria-hidden />{uiText.badge}</div>
          <h1>{pcu ? `${pcu} kVA` : uiText.titleLine1} <span>{pcu ? "MPPT PCU" : uiText.titleLine2}</span></h1>
          <p>{banner.subtitle}</p>
          <div className="dawn-links">
            <Link className="energy-button" href={pcu ? `/${locale}/contact` : "#product-range"}>
              {pcu ? t("productsPage.card.getQuote") : t("home.whyChoose.primaryCta")}<ArrowRight size={18} />
            </Link>
            <OverviewVideo onOpen={() => setPlaying(false)} />
          </div>
        </div>
        <div className="dawn-visual" role="region" aria-roledescription="carousel" aria-label={uiText.carouselLabel}
          onFocusCapture={event => { if (event.target.matches(":focus-visible")) setPlaying(false); }}
          onTouchStart={handleTouchStart} onTouchMove={handleTouchMove} onTouchEnd={handleTouchEnd}>
          {pcu ? (
            <PcuShowcase key={pcu} capacity={pcu} onInteract={() => setPlaying(false)} />
          ) : (
            <div className="dawn-view home-model">
              <Image src="/images/solar-home.png" alt={t("home.hero.model")}
                fill loading="eager" fetchPriority="high" sizes={HERO_SIZES} />
              {hotSpots.map(({name, id, position, icon: Icon}) => (
                <button type="button" key={position} className={`model-pin pin-${position}`}
                  aria-controls={id} aria-haspopup="dialog" onClick={() => { setPlaying(false); showProduct(id); }}>
                  <Icon size={16} />{name}
                </button>
              ))}
            </div>
          )}
          <span className="sr-only" aria-live={playing ? "off" : "polite"}>{banner.title}</span>
          <div className="dawn-controls">
            <button aria-label={uiText.previousSlide} onClick={goToPrev}><ArrowLeft size={17} /></button>
            <div className="dawn-pages">
              {banners.map((slide, i) => (
                <button key={i} aria-current={i === currentIndex}
                  title={slide.title} aria-label={buildSlideLabel(uiText.goToSlide, i + 1) + " · " + slide.title} onClick={() => { setPlaying(false); setCurrentIndex(i); }} />
              ))}
            </div>
            <button aria-label={uiText.nextSlide} onClick={goToNext}><ArrowRight size={17} /></button>
            <button aria-pressed={playing} aria-label={playing ? t('home.hero.pause') : t('home.hero.play')} onClick={() => setPlaying(active => !active)}>
              {playing ? <Pause size={14} /> : <Play size={14} />}
            </button>
          </div>
        </div>
      </div>
      <ul className="benefit-row energy-container">
        {benefits.map(([Icon, label, detail, href]) => (
          <li key={label}>
            <Link href={href}>
              <span><Icon size={23} strokeWidth={1.85} /></span>
              <div><strong>{label}</strong><small>{detail}</small></div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
