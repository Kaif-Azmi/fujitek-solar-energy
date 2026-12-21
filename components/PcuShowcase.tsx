"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { Maximize2, MoveHorizontal, Pause, Play, X } from "lucide-react";
import { capacities, loadPcuPhotos, pcuModels, pcuName, ROTATION_IDLE_MS, type Capacity } from "./solar3d/pcuModels";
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
  onReady?: () => void;
  onInteract?: (held?: boolean) => void;
  enlarged?: boolean;
  initialYaw?: number;
  onClose?: () => void;
  pausePreference?: RefObject<boolean>;
}

export default function PcuShowcase({ capacity, onReady, onInteract, enlarged, initialYaw, onClose, pausePreference }: Props) {
  const { locale } = useTranslation();
  const name = pcuName(capacity);
  const base = "/images/" + pcuModels[capacity].base;
  const hi = locale === "hi";
  const canvas = useRef<HTMLCanvasElement>(null);
  const viewer = useRef<PcuViewer | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const resumeTimer = useRef<number | undefined>(undefined);
  const dragging = useRef(false);
  const localPause = useRef(false);
  const pausedByUser = pausePreference ?? localPause;
  const [status, setStatus] = useState<"loading" | "ready" | "photo">("loading");
  const [moving, setMoving] = useState(false);
  const [rear, setRear] = useState(Math.cos(initialYaw ?? 0) < 0);
  const [expandedAngle, setExpandedAngle] = useState(0);
  const [open, setOpen] = useState(false);
  const drag = hi ? "घुमाने के लिए खींचें" : "Drag to rotate";
  const play = moving ? (hi ? "रोकें" : "Pause rotation") : (hi ? "घुमाएँ" : "Start rotation");
  const enlarge = enlarged ? (hi ? "बंद करें" : "Close large view") : (hi ? "बड़ा करें" : "Enlarge model");
  const ready = status === "ready";

  // The enlarged view and the inline model share the user's pause choice,
  // but only the visible viewer should restart after an interaction.
  const resumeAfterIdle = useCallback(() => {
    window.clearTimeout(resumeTimer.current);
    if (!viewer.current || pausedByUser.current || dragging.current || dialog.current?.open) return;
    resumeTimer.current = window.setTimeout(() => {
      resumeTimer.current = undefined;
      if (!viewer.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      viewer.current.play(true, false);
      setMoving(true);
    }, ROTATION_IDLE_MS);
  }, [pausedByUser]);

  useEffect(() => {
    if (status !== "loading") onReady?.();
  }, [status, onReady]);

  useEffect(() => {
    const element = canvas.current!;
    let cancelled = false;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    function adapt() {
      window.clearTimeout(resumeTimer.current);
      const animate = !motion.matches && !enlarged && !pausedByUser.current && !dragging.current && !dialog.current?.open;
      viewer.current?.play(animate, motion.matches);
      setMoving(animate);
      if (enlarged && !motion.matches) resumeAfterIdle();
    }
    const observer = new IntersectionObserver(async ([entry]) => {
      if (cancelled || !entry.isIntersecting) return;
      observer.disconnect();
      try {
        const [{ createPcuViewer }, photos] = await Promise.all([
          import("./solar3d/pcuViewer"), loadPcuPhotos(capacity),
        ]);
        if (cancelled) return;
        viewer.current = createPcuViewer(element, photos, initialYaw);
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
      window.clearTimeout(resumeTimer.current);
      observer.disconnect();
      motion.removeEventListener("change", adapt);
      viewer.current?.dispose();
      viewer.current = null;
    };
  }, [capacity, enlarged, initialYaw, pausedByUser, resumeAfterIdle]);

  function interact(held = false) {
    onInteract?.(held);
    setMoving(false);
    if (held) window.clearTimeout(resumeTimer.current);
    else resumeAfterIdle();
  }

  return (
    <div className="pcu-stage" data-mode={status} data-capacity={capacity} role="group" aria-label={name}
      onTouchStart={event => event.stopPropagation()} onTouchMove={event => event.stopPropagation()}
      onTouchEnd={event => event.stopPropagation()}>
      <canvas ref={canvas} aria-label={drag} tabIndex={ready ? 0 : -1}
        onKeyDown={event => {
          if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
          event.preventDefault();
          interact(dragging.current);
          viewer.current?.turn(event.key === "ArrowLeft" ? -1 : 1);
        }}
        onPointerDown={event => {
          if (event.button !== 0 || !event.isPrimary || !viewer.current) return;
          dragging.current = true;
          interact(true);
          viewer.current.down(event.nativeEvent);
        }}
        onPointerMove={event => viewer.current?.move(event.nativeEvent)}
        onLostPointerCapture={() => {
          dragging.current = false;
          viewer.current?.up();
          interact();
        }} />
      {status === "photo" && (
        <button type="button" className="pcu-photo" onClick={() => { interact(); setRear(value => !value); }}
          aria-label={hi ? "दूसरी तरफ़ देखें" : "Show other side"}>
          <Image src={base + (rear ? "back.webp" : "front.png")} alt={name} fill unoptimized />
        </button>
      )}
      {status === "loading" && <Image className="pcu-preview" src={base + "front.png"} alt={name} fill unoptimized />}
      {ready && <button type="button" className="pcu-motion" title={play} aria-label={play}
        onClick={() => {
          onInteract?.();
          window.clearTimeout(resumeTimer.current);
          pausedByUser.current = moving;
          viewer.current?.play(!moving, false);
          setMoving(!moving);
        }}>{moving ? <Pause size={17} /> : <Play size={17} />}</button>}
      <button type="button" className="pcu-size" title={enlarge} aria-label={enlarge}
        onClick={() => {
          if (enlarged) return onClose?.();
          interact(true);
          viewer.current?.play(false, window.matchMedia("(prefers-reduced-motion: reduce)").matches);
          setExpandedAngle(viewer.current?.angle() ?? (rear ? Math.PI : 0));
          setOpen(true);
          dialog.current?.showModal();
        }}>{enlarged ? <X size={19} /> : <Maximize2 size={17} />}</button>
      {ready && <span className="pcu-hint"><MoveHorizontal size={15} />{drag}</span>}
      {!enlarged && <dialog ref={dialog} className="pcu-dialog" aria-label={name}
        onClose={() => { setOpen(false); interact(); }}>
        {open && <PcuShowcase capacity={capacity} enlarged initialYaw={expandedAngle}
          pausePreference={pausedByUser} onClose={() => dialog.current?.close()} />}
      </dialog>}
    </div>
  );
}
