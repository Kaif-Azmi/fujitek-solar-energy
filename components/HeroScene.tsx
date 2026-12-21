import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, BatteryCharging, Droplets, Factory, PanelsTopLeft, Sprout, Wrench, X, Zap } from "lucide-react";
import { useTranslation } from "./i18n-provider";
import { showProduct } from "./ProductsPreview";

// Keep the original promotional images as fallbacks. Custom uploads use the regular banner layout.
const scenes = {
  "/images/banner-installation.webp": {
    art: "/images/scene-installation.webp",
    alt: "installationScene",
    pins: [["panels", 27, 21], ["inverter", 17, 64], ["installation", 77, 25]],
    glint: [40, 38],
  },
  "/images/banner-equipment.webp": {
    art: "/images/scene-equipment.webp",
    alt: "equipmentScene",
    pins: [["panels", 49, 23], ["inverter", 23, 63], ["battery", 82, 59]],
    glint: [69, 26],
  },
  "/images/banner-irrigation.webp": {
    art: "/images/scene-irrigation.webp",
    alt: "farmScene",
    pins: [["panels", 25, 23], ["pump", 28, 63], ["irrigation", 79, 44]],
    glint: [41, 26],
  },
  "/images/banner-sunrise.webp": {
    art: "/images/scene-sunrise.webp",
    alt: "parkScene",
    pins: [["panels", 33, 32], ["inverter", 80, 52], ["park", 34, 72]],
    glint: [18, 36],
  },
} as const;

export function getHeroScene(image: string) {
  return Object.hasOwn(scenes, image) ? scenes[image as keyof typeof scenes] : undefined;
}

const targets = {
  panels: { icon: PanelsTopLeft, product: "range-panels" },
  inverter: { icon: Zap, product: "range-inverters" },
  battery: { icon: BatteryCharging, product: "range-batteries" },
  installation: { icon: Wrench, product: null },
  pump: { icon: Droplets, product: null },
  irrigation: { icon: Sprout, product: null },
  park: { icon: Factory, product: null },
};

type Guide = "installation" | "pump" | "irrigation" | "park";

interface SceneProps {
  scene: (typeof scenes)[keyof typeof scenes];
  href: string;
  cta: string;
  title: string;
  subtitle?: string;
  sizes: string;
  pause: () => void;
  onError: () => void;
}

export default function HeroScene({ scene, href, cta, title, subtitle, sizes, pause, onError }: SceneProps) {
  const { t } = useTranslation();
  const [loaded, setLoaded] = useState(false);
  const [active, setActive] = useState<Guide | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const label = (key: keyof typeof targets) => key === "panels"
    ? t("home.products.item1Title") : t(`home.hero.${key}`);

  useEffect(() => {
    if (active) dialog.current?.showModal();
  }, [active]);

  function explore(key: keyof typeof targets) {
    pause();
    if (key === "panels" || key === "inverter" || key === "battery") {
      showProduct(targets[key].product);
    } else {
      setActive(key);
    }
  }

  return (
    <div className="dawn-view home-model hero-scene" data-ready={loaded}>
      <Link className="scene-art" href={href} onClick={pause}>
        <Image src={scene.art} alt={t(`home.hero.${scene.alt}`)} fill sizes={sizes}
          loading="eager" draggable={false} onLoad={() => setLoaded(true)} onError={onError} />
        <span className="sr-only">{title} {subtitle} {cta}</span>
        <span aria-hidden className="scene-glint" style={{ left: scene.glint[0] + "%", top: scene.glint[1] + "%" }} />
      </Link>
      {scene.pins.map(([key, x, y]) => {
        const { icon: Icon, product } = targets[key];
        return (
          <button type="button" key={key} className="model-pin scene-pin"
            style={{ left: x + "%", top: y + "%" }}
            onClick={() => explore(key)} aria-haspopup="dialog" aria-controls={product ?? "scene-detail"}>
            <Icon size={16} aria-hidden />{label(key)}
          </button>
        );
      })}
      <dialog ref={dialog} id="scene-detail" className="product-detail scene-detail" aria-labelledby="scene-title"
        onClose={() => setActive(null)}
        onClick={event => { if (event.target === event.currentTarget) event.currentTarget.close(); }}>
        <div>
          <form method="dialog">
            <button aria-label={t("home.products.close")}><X size={20} /></button>
          </form>
          {active && <>
            <Image src={scene.art} alt="" width={280} height={210} sizes="280px" />
            <div className="detail-copy">
              <h2 id="scene-title">{label(active)}</h2>
              <p>{t(`home.hero.${active}Guide`)}</p>
              <div className="detail-actions">
                <Link className="energy-button" href={href}>{cta}<ArrowRight size={17} /></Link>
              </div>
            </div>
          </>}
        </div>
      </dialog>
    </div>
  );
}
