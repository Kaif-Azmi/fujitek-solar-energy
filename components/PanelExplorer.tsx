"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import type { Viewer, View } from "./solar3d/scene";
import { Box, ChevronDown, Layers, Maximize2, Minimize2, MoveHorizontal, Pause, Play, RotateCcw, RotateCw } from "lucide-react";
import { capacities, loadPcuPhotos, pcuName, type Capacity, type PcuPhotos } from "./solar3d/pcuModels";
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
      "Illustrative view of the power board, heat sink and cooling fan. Internal layouts vary by model."],
    ["Charger", "Solar charge controller", "The controller regulates the power flowing from the solar panels to the battery.",
      "The control board manages charging. The terminals connect the panels, battery and DC load."],
    ["Panel", "Solar panel", "The solar cells convert sunlight into DC power. Open the panel to explore its layers."],
  ],
  hi: [
    ["इन्वर्टर", "सोलर इन्वर्टर", "इन्वर्टर पैनल या बैटरी से मिलने वाली डीसी बिजली को घरेलू उपकरणों के लिए एसी में बदलता है।",
      "यह पावर बोर्ड, हीट सिंक और पंखे का उदाहरण है। अलग-अलग मॉडल में इनकी बनावट अलग हो सकती है।"],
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
  const [compact, setCompact] = useState(false);
  const tapStart = useRef<{ x: number; y: number } | null>(null);
  const [capacity, setCapacity] = useState<Capacity>(3.5);
  const [photos, setPhotos] = useState<PcuPhotos | null>(null);
  const [loadError, setLoadError] = useState(false);
  const figure = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const viewer = useRef<Viewer | null>(null);
  const { model, expanded, layer, paused } = view;
  const ready = status === "ready";
  const items = equipment[locale];
  const current = items[model];
  const loadingModel = photos && photos.capacity !== capacity;
  const pauseLabel = paused ? (hi ? "एनीमेशन चलाएँ" : "Play animation") : (hi ? "एनीमेशन रोकें" : "Pause animation");
  const inspect = expanded ? (hi ? "जोड़ें" : "Assemble") : (hi ? "अंदर देखें" : "See inside");
  const sizeLabel = large ? (hi ? "छोटा करें" : "Close large view") : (hi ? "बड़ा करें" : "Enlarge model");
  const hint = hi ? "घुमाने के लिए खींचें" : "Drag to rotate";
  const tapEnabled = compact && ready && !large;
  const toggleInside = () => setView(v => ({ ...v, expanded: !v.expanded }));
  const tapHint = hi
    ? (expanded ? "जोड़ने के लिए टैप करें" : "अंदर देखने के लिए टैप करें")
    : (expanded ? "Tap to assemble" : "Tap to see inside");

  useEffect(() => {
    const mobile = window.matchMedia("(max-width: 800px), (pointer: coarse) and (max-width: 1024px)");
    const sync = () => setCompact(mobile.matches);
    sync();
    mobile.addEventListener("change", sync);
    return () => mobile.removeEventListener("change", sync);
  }, []);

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
        const [{ createViewer }, first] = await Promise.all([
          import("./solar3d/scene"), loadPcuPhotos(3.5), logo.decode().catch(() => null),
        ]);
        if (cancelled) return;
        viewer.current = createViewer(element, { ...initial, reduced: media.matches, paused: media.matches }, logo, first);
        setPhotos(first);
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

  // Keep the previous cabinet visible while the newly selected photos decode.
  useEffect(() => {
    if (!photos || photos.capacity === capacity) return;
    let cancelled = false;
    loadPcuPhotos(capacity).then(next => {
      if (!cancelled) setPhotos(next);
    }).catch(() => {
      if (cancelled) return;
      setCapacity(photos.capacity);
      setLoadError(true);
    });
    return () => { cancelled = true; };
  }, [capacity, photos]);

  useEffect(() => {
    if (photos) viewer.current?.update(view, photos);
  }, [view, photos]);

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
        {model === 0 && ready ? (
          <label className="inverter-capacity">
            <Box size={18} aria-hidden />
            <select value={capacity} aria-label={hi ? "इन्वर्टर क्षमता" : "Inverter capacity"}
              onChange={event => { setLoadError(false); setCapacity(Number(event.target.value) as Capacity); }}>
              {capacities.map(value => <option key={value} value={value}>Fujitek {value} kVA</option>)}
            </select>
            <ChevronDown size={16} aria-hidden />
          </label>
        ) : <><Box size={20} aria-hidden /><span>{current[1]}</span></>}
        {ready && !tapEnabled && <>
          <button type="button" className="inspect-model" onClick={toggleInside}>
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
        <canvas ref={canvas} aria-label={model === 0 && photos ? pcuName(photos.capacity) : current[1]} role="img"
          {...(tapEnabled && {
            role: "button",
            tabIndex: 0,
            "aria-expanded": expanded,
            "aria-label": `${model === 0 && photos ? pcuName(photos.capacity) : current[1]}, ${inspect}`,
            onPointerDown: event => {
              tapStart.current = event.isPrimary && event.button === 0 ? { x: event.clientX, y: event.clientY } : null;
            },
            onPointerMove: event => {
              const start = tapStart.current;
              if (start && Math.hypot(event.clientX - start.x, event.clientY - start.y) > 8) tapStart.current = null;
            },
            onPointerCancel: () => { tapStart.current = null; },
            onClick: event => {
              if (event.detail === 0 || tapStart.current) toggleInside();
              tapStart.current = null;
            },
            onKeyDown: event => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                if (!event.repeat) toggleInside();
              }
            },
          })} />
        {!ready && (
          <span className="range-art" aria-hidden>
            <Image src={model === 1 ? "/images/charging-equipment.png" : "/images/solar-components.png"}
              width={1254} height={model === 1 ? 627 : 1254} alt="" sizes="560px"
              style={{ left: model === 2 ? 0 : "-100%", top: 0 }} />
          </span>
        )}
        {ready && !tapEnabled && <>
          <button className="turn-left" type="button" aria-label={hi ? "बाएँ घुमाएँ" : "Rotate left"}
            onClick={() => viewer.current?.turn(-1)}><RotateCcw size={18} aria-hidden /></button>
          <button className="turn-right" type="button" aria-label={hi ? "दाएँ घुमाएँ" : "Rotate right"}
            onClick={() => viewer.current?.turn(1)}><RotateCw size={18} aria-hidden /></button>
        </>}
      </div>
      {ready && <div className="panel-hint" role="status">
        {model === 0 && loadingModel ? (hi ? "मॉडल लोड हो रहा है…" : "Loading model…")
          : model === 0 && loadError ? (hi ? "मॉडल लोड नहीं हुआ" : "Model unavailable")
          : tapEnabled ? `${tapHint} · ${hint}` : <><MoveHorizontal size={16} aria-hidden />{hint}</>}
      </div>}
      <div className="model-options">
        {items.map(([name], i) => (
          <button key={name} type="button" aria-pressed={model === i}
            onClick={() => { if (model !== i) setView({ ...view, model: i, expanded: false }); }}>{name}</button>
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
