"use client";

import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import { MessageCircleMore, X } from "lucide-react";
import { useTranslation } from "@/components/i18n-provider";

const AIAssistant = dynamic(() => import("./AIAssistant"), { ssr: false });

type Props = { open: boolean; onOpenChange: (open: boolean) => void };

export default function AIAssistantLazy({ open, onOpenChange }: Props) {
  const { t } = useTranslation();
  const [enabled, setEnabled] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const label = t(open ? "common.header.closeAdvisor" : "common.header.openAdvisor");

  function close() {
    onOpenChange(false);
    trigger.current?.focus({ preventScroll: true });
  }

  return (
    <>
      <div className="advisor-launcher">
        <button type="button" ref={trigger} aria-label={label} title={label}
          aria-expanded={open} aria-haspopup="dialog"
          onClick={() => {
            setEnabled(true);
            onOpenChange(!open);
          }}
          onKeyDown={event => {
            if (open && event.key === "Escape") close();
          }}>
          {open ? <X aria-hidden /> : <MessageCircleMore aria-hidden />}
        </button>
      </div>
      {enabled && <AIAssistant open={open} onClose={close} />}
    </>
  );
}
