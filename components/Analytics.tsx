"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { startAnalytics, trackInteraction, trackPage } from "@/lib/analytics";

export default function Analytics() {
  const pathname = usePathname();
  useEffect(() => {
    try {
      if (!startAnalytics()) return;
      trackPage(pathname);
    } catch {
      // Keep the page usable when a privacy extension blocks the tag.
      return;
    }

    function onClick(event: MouseEvent) {
      const link = event.target instanceof Element && event.target.closest<HTMLAnchorElement>("a[href]");
      if (!link) return;
      if (link.protocol === "tel:") trackInteraction({ name: "phone_click" });
      if (link.origin === "https://wa.me") trackInteraction({ name: "whatsapp_click" });
    }
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [pathname]);
  return null;
}
