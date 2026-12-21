"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import type { Viewer, View } from "./solar3d/scene";
import { Box, Layers, Maximize2, Minimize2, MoveHorizontal, Pause, Play, RotateCcw, RotateCw } from "lucide-react";
import { useTranslation } from "./i18n-provider";

const layers = {
  en: [
    ["Glass", "The transparent cover lets sunlight reach the cells and protects them from weather."],
    ["Solar cells", "The cells convert sunlight into direct current. An inverter turns that into AC power."],
    ["Backsheet", "The rear layer insulates the module and helps keep moisture out."],
  ],
  hi: [
    ["काँच", "पारदर्शी काँच सूरज की रोशनी को सेल तक पहुँचाता है और उन्हें मौसम से बचाता है।"],
    ["सोलर सेल", "सेल धूप को डीसी बिजली में बदलते हैं। इन्वर्टर इस बिजली को एसी में बदलता है।"],
    ["बैकशीट", "पिछली परत मॉड्यूल को विद्युत इन्सुलेशन देती है और नमी से बचाती है।"],
  ],
};

const equipment = {
  en: [
    ["Inverter", "Solar inverter", "The inverter converts DC power from solar panels or a battery into AC power for appliances.",
      "The circuit board converts power. The metal fins and fan help carry heat away."],
    ["Charger", "Solar charge controller", "The controller regulates the power flowing from the solar panels to the battery.",
      "The control board manages charging. The terminals connect the panels, battery and DC load."],
    ["Panel", "Solar panel", "The solar cells convert sunlight into DC power. Open the panel to explore its layers."],
  ],
  hi: [
    ["इन्वर्टर", "सोलर इन्वर्टर", "इन्वर्टर पैनल या बैटरी से मिलने वाली डीसी बिजली को घरेलू उपकरणों के लिए एसी में बदलता है।",
      "सर्किट बोर्ड बिजली को बदलता है। धातु की प्लेटें और पंखा गर्मी बाहर निकालते हैं।"],
    ["चार्जर", "सोलर चार्ज कंट्रोलर", "चार्ज कंट्रोलर पैनल से बैटरी में जाने वाली बिजली को नियंत्रित करता है।",
      "सर्किट बोर्ड चार्जिंग नियंत्रित करता है। टर्मिनल पैनल, बैटरी और डीसी उपकरण को जोड़ते हैं।"],
    ["पैनल", "सोलर पैनल", "सोलर सेल धूप को डीसी बिजली में बदलते हैं। अलग-अलग परतों को देखने के लिए पैनल खोलें।"],
  ],
};

const initial: View = { model: 0, expanded: false, layer: 1, paused: false, reduced: false };

export default function PanelExplorer() {
  const { locale } = useTranslation();
  const hi = locale === "hi";
  const [view, setView] = useState(initial);
  const [status, setStatus] = useState<"loading" | "ready" | "static">("loading");
  const [large, setLarge] = useState(false);
  const figure = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const viewer = useRef<Viewer | null>(null);
  const { model, expanded, layer, paused } = view;
  const ready = status === "ready";
  const items = equipment[locale];
  const current = items[model];
  const pauseLabel = paused ? (hi ? "एनीमेशन चलाएँ" : "Play animation") : (hi ? "एनीमेशन रोकें" : "Pause animation");
  const inspect = expanded ? (hi ? "जोड़ें" : "Assemble") : (hi ? "अंदर देखें" : "See inside");
  const sizeLabel = large ? (hi ? "छोटा करें" : "Close large view") : (hi ? "बड़ा करें" : "Enlarge model");
  const hint = hi ? "घुमाने के लिए खींचें" : "Drag to rotate";

  useEffect(() => {
    const element = canvas.current!;
    let cancelled = false;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const change = () => setView(v => ({ ...v, reduced: media.matches, paused: media.matches }));
    media.addEventListener("change", change);
    const observer = new IntersectionObserver(async ([entry]) => {
      if (!entry.isIntersecting || cancelled) return;
      observer.disconnect();
      try {
        const logo = new window.Image();
        logo.src = "/images/logos/fujitek-solar-energy-logo.svg";
        const [{ createViewer }] = await Promise.all([import("./solar3d/scene"), logo.decode().catch(() => null)]);
        if (cancelled) return;
        viewer.current = createViewer(element, { ...initial, reduced: media.matches, paused: media.matches }, logo);
        change();
        setStatus("ready");
      } catch {
        if (!cancelled) setStatus("static");
      }
    }, { rootMargin: "300px" });
    observer.observe(element);
    return () => {
      cancelled = true;
      observer.disconnect();
      media.removeEventListener("change", change);
      viewer.current?.dispose();
      viewer.current = null;
    };
  }, []);

  useEffect(() => { viewer.current?.update(view); }, [view]);

  useEffect(() => {
    if (!large) return;
    const hidden: HTMLElement[] = [];
    let node = figure.current!;
    while (node.parentElement && node !== document.body) {
      for (const sibling of Array.from(node.parentElement.children)) {
        if (sibling instanceof HTMLElement && sibling !== node && !sibling.inert) {
          sibling.inert = true;
          hidden.push(sibling);
        }
      }
      node = node.parentElement;
    }
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") setLarge(false);
    };
    document.addEventListener("keydown", close);
    return () => {
      hidden.forEach(el => { el.inert = false; });
      document.removeEventListener("keydown", close);
    };
  }, [large]);

  return (
    <figure id="solar-explorer" ref={figure} className={large ? "panel-explorer is-large" : "panel-explorer"}
      role={large ? "dialog" : undefined} aria-modal={large || undefined} aria-label={hi ? "सोलर उपकरण" : "Solar equipment"}>
      <figcaption>
        <Box size={20} aria-hidden />
        <span>{current[1]}</span>
        {ready && <>
          <button type="button" className="inspect-model" onClick={() => setView({ ...view, expanded: !expanded })}>
            <Layers size={16} aria-hidden />{inspect}
          </button>
          <button type="button" className="size-model" aria-label={sizeLabel} title={sizeLabel}
            onClick={() => setLarge(!large)}>
            {large ? <Minimize2 size={17} aria-hidden /> : <Maximize2 size={17} aria-hidden />}
          </button>
          <button type="button" aria-label={pauseLabel} title={pauseLabel}
            onClick={() => setView({ ...view, paused: !paused, reduced: !paused && window.matchMedia("(prefers-reduced-motion: reduce)").matches })}>
            {paused ? <Play size={16} aria-hidden /> : <Pause size={16} aria-hidden />}
          </button>
        </>}
      </figcaption>
      <div className="panel-space">
        <canvas ref={canvas} aria-label={current[1]} role="img" />
        {!ready && (
          <span className="range-art" aria-hidden>
            <Image src={model === 1 ? "/images/charging-equipment.png" : "/images/solar-components.png"}
              width={1254} height={model === 1 ? 627 : 1254} alt="" sizes="560px"
              style={{ left: model === 2 ? 0 : "-100%", top: 0 }} />
          </span>
        )}
        {ready && <>
          <button className="turn-left" type="button" aria-label={hi ? "बाएँ घुमाएँ" : "Rotate left"}
            onClick={() => viewer.current?.turn(-1)}><RotateCcw size={18} aria-hidden /></button>
          <button className="turn-right" type="button" aria-label={hi ? "दाएँ घुमाएँ" : "Rotate right"}
            onClick={() => viewer.current?.turn(1)}><RotateCw size={18} aria-hidden /></button>
        </>}
      </div>
      {ready && <div className="panel-hint"><MoveHorizontal size={16} aria-hidden />{hint}</div>}
      <div className="model-options">
        {items.map(([name], i) => (
          <button key={name} type="button" aria-pressed={model === i}
            onClick={() => { if (model !== i) setView({ ...view, model: i, expanded: i === 2 && ready }); }}>{name}</button>
        ))}
      </div>
      {expanded && model === 2 && (
        <div className="layer-options">
          {layers[locale].map(([name], i) => (
            <button key={name} type="button" aria-pressed={layer === i}
              onClick={() => setView({ ...view, layer: i })}>{name}</button>
          ))}
        </div>
      )}
      <p aria-live="polite">{expanded ? model === 2 ? layers[locale][layer][1] : current[3] : current[2]}</p>
    </figure>
  );
}
