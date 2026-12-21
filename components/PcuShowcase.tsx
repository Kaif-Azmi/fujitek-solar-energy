"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Maximize2, MoveHorizontal, Pause, Play, Rotate3D, X } from "lucide-react";
import { capacities, pcuModels, pcuName, type Capacity } from "./solar3d/pcuModels";
import type { PcuViewer } from "./solar3d/pcuViewer";
import { useTranslation } from "./i18n-provider";
import "./pcu.css";

export function PcuRange() {
  const [capacity, setCapacity] = useState<Capacity>(3.5);
  const { locale } = useTranslation();
  return <>
    <PcuShowcase key={capacity} capacity={capacity} />
    <div className="pcu-range" role="group" aria-label={locale === "hi" ? "इन्वर्टर क्षमता" : "Inverter capacity"}>
      {capacities.map(value => (
        <button key={value} type="button" aria-pressed={capacity === value}
          onClick={() => setCapacity(value)}>{value} kVA</button>
      ))}
    </div>
  </>;
}

interface Props {
  capacity: Capacity;
  onInteract?: () => void;
  enlarged?: boolean;
  initialYaw?: number;
  onClose?: () => void;
}

export default function PcuShowcase({ capacity, onInteract, enlarged, initialYaw, onClose }: Props) {
  const { locale } = useTranslation();
  const name = pcuName(capacity);
  const base = "/images/" + pcuModels[capacity].base;
  const hi = locale === "hi";
  const canvas = useRef<HTMLCanvasElement>(null);
  const viewer = useRef<PcuViewer | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "photo">("loading");
  const [moving, setMoving] = useState(false);
  const [rear, setRear] = useState(Math.cos(initialYaw ?? 0) < 0);
  const [expandedAngle, setExpandedAngle] = useState(0);
  const [open, setOpen] = useState(false);
  const drag = hi ? "घुमाने के लिए खींचें" : "Drag to rotate";
  const play = moving ? (hi ? "रोकें" : "Pause rotation") : (hi ? "घुमाएँ" : "Start rotation");
  const enlarge = enlarged ? (hi ? "बंद करें" : "Close large view") : (hi ? "बड़ा करें" : "Enlarge model");
  const ready = status === "ready";

  useEffect(() => {
    const element = canvas.current!;
    let cancelled = false;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    function adapt() {
      const animate = !motion.matches && !enlarged;
      viewer.current?.play(animate, motion.matches);
      setMoving(animate);
    }
    const observer = new IntersectionObserver(async ([entry]) => {
      if (cancelled || !entry.isIntersecting) return;
      observer.disconnect();
      try {
        const sources = ["front.png", "back.webp"].map(src => {
          const image = new window.Image();
          image.src = base + src;
          return image;
        });
        const [{ createPcuViewer }] = await Promise.all([
          import("./solar3d/pcuViewer"), ...sources.map(image => image.decode()),
        ]);
        if (cancelled) return;
        viewer.current = createPcuViewer(element, sources[0], sources[1], capacity, initialYaw);
        adapt();
        if (!enlarged && motion.matches) viewer.current.face(false);
        motion.addEventListener("change", adapt);
        setStatus("ready");
      } catch {
        if (!cancelled) setStatus("photo");
      }
    });
    observer.observe(element);
    return () => {
      cancelled = true;
      observer.disconnect();
      motion.removeEventListener("change", adapt);
      viewer.current?.dispose();
      viewer.current = null;
    };
  }, [base, capacity, enlarged, initialYaw]);

  function interact() {
    onInteract?.();
    setMoving(false);
  }

  function showFace(back: boolean) {
    interact();
    setRear(back);
    viewer.current?.face(back);
  }

  return (
    <div className="pcu-stage" data-mode={status} data-capacity={capacity} role="group" aria-label={name}
      onTouchStart={event => event.stopPropagation()} onTouchMove={event => event.stopPropagation()}
      onTouchEnd={event => event.stopPropagation()}>
      <canvas ref={canvas} aria-label={drag} tabIndex={ready ? 0 : -1}
        onKeyDown={event => {
          if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
          event.preventDefault();
          interact();
          viewer.current?.turn(event.key === "ArrowLeft" ? -1 : 1);
        }}
        onPointerDown={event => {
          if (event.button !== 0 || !event.isPrimary) return;
          interact();
          viewer.current?.down(event.nativeEvent);
        }}
        onPointerMove={event => viewer.current?.move(event.nativeEvent)}
        onLostPointerCapture={() => viewer.current?.up()} />
      {!ready && <Image className="pcu-photo" src={base + (rear ? "back.webp" : "front.png")} alt={name}
        fill unoptimized />}
      {ready && <button type="button" className="pcu-motion" title={play} aria-label={play}
        onClick={() => {
          onInteract?.();
          viewer.current?.play(!moving, false);
          setMoving(!moving);
        }}>{moving ? <Pause size={17} /> : <Play size={17} />}</button>}
      <button type="button" className="pcu-size" title={enlarge} aria-label={enlarge}
        onClick={() => {
          if (enlarged) return onClose?.();
          interact();
          viewer.current?.play(false, window.matchMedia("(prefers-reduced-motion: reduce)").matches);
          setExpandedAngle(viewer.current?.angle() ?? (rear ? Math.PI : 0));
          setOpen(true);
          dialog.current?.showModal();
        }}>{enlarged ? <X size={19} /> : <Maximize2 size={17} />}</button>
      <button type="button" className="pcu-front" onClick={() => showFace(false)}>
        <Rotate3D size={17} />{hi ? "सामने" : "Front"}
      </button>
      <button type="button" className="pcu-back" onClick={() => showFace(true)}>
        <Rotate3D size={17} />{hi ? "पीछे" : "Rear"}
      </button>
      {ready && <span className="pcu-hint"><MoveHorizontal size={15} />{drag}</span>}
      {!enlarged && <dialog ref={dialog} className="pcu-dialog" aria-label={name}
        onClose={() => setOpen(false)}>
        {open && <PcuShowcase capacity={capacity} enlarged initialYaw={expandedAngle} onClose={() => dialog.current?.close()} />}
      </dialog>}
    </div>
  );
}
