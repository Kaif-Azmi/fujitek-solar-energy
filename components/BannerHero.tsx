'use client';

import { useCallback, useEffect, useState, useRef } from 'react';
import { useTranslation } from "@/components/i18n-provider";
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Pause, Play, Sun, PanelsTopLeft, Zap, PlugZap, Factory, Truck, Handshake, Headset } from 'lucide-react';
import { showProduct } from "./ProductsPreview";
import { pcuModels, pcuName } from "./solar3d/pcuModels";
import PcuShowcase from "./PcuShowcase";
import OverviewVideo from "./MarketingVideoSection";

type BannerHeroUiText = {
  badge: string;
  titleLine1: string;
  titleLine2: string;
  carouselLabel: string;
};

interface BannerHeroProps {
  uiText?: BannerHeroUiText;
}

const HERO_SIZES = "(max-width: 800px) 96vw, (max-width: 1400px) 49vw, 630px";
const SLIDE_MS = 8000;
const MODEL_IDLE_MS = 5000;

const DEFAULT_UI_TEXT: BannerHeroUiText = {
  badge: 'Fujitek Solar Energy',
  titleLine1: 'Sustainable Energy',
  titleLine2: 'Solutions for Tomorrow',
  carouselLabel: 'Featured solar promotions',
};

type Slides = { current: number; pending?: number; outgoing?: number };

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
  const [{ current, pending, outgoing }, setSlides] = useState<Slides>({ current: 0 });
  const [playing, setPlaying] = useState(true);
  const [visible, setVisible] = useState(false);
  const advanceTimer = useRef<number | undefined>(undefined);
  const modelHeld = useRef(false);
  const stage = useRef<HTMLDivElement>(null);
  const touch = useRef<React.Touch | null>(null);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const respectMotion = () => { if (motion.matches) setPlaying(false); };
    let inView = false;
    const update = () => setVisible(inView && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      update();
    });
    observer.observe(stage.current!);
    respectMotion();
    motion.addEventListener("change", respectMotion);
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", respectMotion);
      document.removeEventListener("visibilitychange", update);
    };
  }, []);

  // Reset the same timer on movement without re-rendering the 3D viewer.
  const scheduleAdvance = useCallback((delay: number) => {
    window.clearTimeout(advanceTimer.current);
    if (!playing || !visible || modelHeld.current) return;
    advanceTimer.current = window.setTimeout(() => {
      setSlides({ current, pending: (current + 1) % count });
    }, delay);
  }, [current, count, playing, visible]);

  useEffect(() => {
    scheduleAdvance(SLIDE_MS);
    return () => window.clearTimeout(advanceTimer.current);
  }, [scheduleAdvance]);

  function modelActivity(held = false) {
    modelHeld.current = held;
    if (!playing) return;
    if (pending !== undefined) setSlides({ current });
    scheduleAdvance(MODEL_IDLE_MS);
  }

  function openProduct(id: string) {
    if (id === "range-inverters") {
      const dialog = showProduct(id);
      if (dialog) {
        modelActivity(true);
        dialog.addEventListener("close", () => modelActivity(false), { once: true });
      }
    } else {
      pause();
      showProduct(id);
    }
  }

  function reveal(index: number) {
    setSlides(state => state.pending === index
      ? { current: index, outgoing: state.current }
      : state);
  }

  useEffect(() => {
    if (outgoing === undefined) return;
    const timer = window.setTimeout(() => setSlides({ current }), 550);
    return () => window.clearTimeout(timer);
  }, [current, outgoing]);

  function pause() {
    setPlaying(false);
    setSlides(state => state.pending === undefined ? state : { current: state.current });
  }

  function step(direction: number) {
    window.clearTimeout(advanceTimer.current);
    setSlides({ current, pending: (current + direction + count) % count });
  }

  function handleTouchEnd(event: React.TouchEvent<HTMLDivElement>) {
    const start = touch.current;
    touch.current = null;
    if (!start) return;
    const end = event.changedTouches[0];
    const dx = end.clientX - start.clientX;
    if (Math.abs(dx) > Math.max(45, Math.abs(end.clientY - start.clientY))) {
      step(dx < 0 ? 1 : -1);
    }
  }

  const banner = banners[current];
  const toggleLabel = playing ? t("home.hero.pause") : t("home.hero.play");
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
      <div className="dawn-stage energy-container" ref={stage}
        role="region" aria-roledescription="carousel" aria-label={uiText.carouselLabel}
        onFocusCapture={event => {
          if (!event.target.matches(":focus-visible:not(.dawn-playback)")) return;
          if (event.target.closest(".pcu-stage, .pin-power")) {
            if (!modelHeld.current) modelActivity();
          } else pause();
        }}
        onTouchStart={event => { touch.current = event.touches.length === 1 ? event.touches[0] : null; }}
        onTouchCancel={() => { touch.current = null; }}
        onTouchEnd={handleTouchEnd}>
        <div className="dawn-content">
          <div className="dawn-heading">
            <div className="energy-kicker"><Sun size={17} aria-hidden />{uiText.badge}</div>
            <button type="button" className="dawn-playback" title={toggleLabel} aria-label={toggleLabel}
              aria-keyshortcuts="ArrowLeft ArrowRight"
              onClick={() => { if (playing) pause(); else setPlaying(true); }}
              onKeyDown={event => {
                if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
                  event.preventDefault();
                  step(event.key === "ArrowLeft" ? -1 : 1);
                }
              }}>
              {playing ? <Pause size={15} aria-hidden /> : <Play size={15} aria-hidden />}
            </button>
          </div>
          <h1 key={current}>{pcu ? `${pcu} kVA` : uiText.titleLine1} <span>{pcu ? "MPPT PCU" : uiText.titleLine2}</span></h1>
          <p className="dawn-summary">
            <span aria-hidden="true">{pcu ? banners[0].subtitle : banners[1].subtitle}</span>
            <span key={current}>{banner.subtitle}</span>
          </p>
          <div className="dawn-links">
            <Link className="energy-button" href={pcu ? `/${locale}/contact` : "#product-range"}>
              {pcu ? t("productsPage.card.getQuote") : t("home.whyChoose.primaryCta")}<ArrowRight size={18} />
            </Link>
            <OverviewVideo onOpen={pause} />
          </div>
        </div>
        <div className="dawn-visual"
          onPointerMove={event => {
            if (pcu && event.pointerType === "mouse" && !modelHeld.current) {
              modelActivity();
            }
          }}>
          {[current, pending ?? outgoing].map(index => {
            if (index === undefined) return null;
            const capacity = banners[index].capacity;
            const waiting = index === pending;
            const ready = waiting ? () => reveal(index) : undefined;
            return (
              <div key={index} className="dawn-frame" inert={index !== current}
                data-phase={waiting ? "pending" : index === outgoing ? "outgoing" : "active"}>
                {capacity ? (
                  <PcuShowcase capacity={capacity} onInteract={modelActivity} onReady={ready} />
                ) : (
                  <div className="dawn-view home-model">
                    <Image src="/images/solar-home.png" alt={t("home.hero.model")}
                      fill loading="eager" fetchPriority="high" sizes={HERO_SIZES} onLoad={ready} onError={ready} />
                    {hotSpots.map(({name, id, position, icon: Icon}) => (
                      <button type="button" key={position} className={`model-pin pin-${position}`}
                        aria-controls={id} aria-haspopup="dialog" onClick={() => openProduct(id)}>
                        <Icon size={16} />{name}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
          <span className="sr-only" aria-live={playing ? "off" : "polite"}>{banner.title}</span>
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
