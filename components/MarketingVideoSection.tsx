"use client";

import { useRef } from "react";
import { Play, X } from "lucide-react";
import { useTranslation } from "./i18n-provider";

export default function OverviewVideo({ onOpen }: { onOpen: () => void }) {
  const { t } = useTranslation();
  const dialog = useRef<HTMLDialogElement>(null);
  const video = useRef<HTMLVideoElement>(null);

  function open() {
    onOpen();
    dialog.current?.showModal();
    // Native controls remain available if the browser blocks playback.
    video.current?.play().catch(() => {});
  }

  return (
    <>
      <button type="button" className="energy-outline" aria-haspopup="dialog" onClick={open}>
        <Play size={16} fill="currentColor" />{t("home.hero.watch")}
      </button>
      <dialog ref={dialog} className="overview-video" aria-labelledby="overview-title"
        onClose={() => video.current?.pause()}
        onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
        <div>
          <header>
            <h2 id="overview-title">{t("home.video.badge")}</h2>
            <button type="button" aria-label={t("home.hero.close")} onClick={() => dialog.current?.close()}>
              <X size={21} />
            </button>
          </header>
          <video ref={video} controls playsInline preload="none" aria-label={t("home.video.videoLabel")}
            src="/videos/Solar_Energy_Empowers_Indian_Homes.mp4" />
        </div>
      </dialog>
    </>
  );
}
