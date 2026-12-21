"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

export default function RevealObserver() {
  const path = usePathname();

  useEffect(() => {
    if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        // Leave the initial viewport and restored scroll positions fully painted.
        if (entry.boundingClientRect.top > window.innerHeight * 0.5) {
          entry.target.classList.add("reveal-once");
        }
      }
    });

    document.querySelectorAll(".energy-site [data-reveal]").forEach(node => {
      if (node.getBoundingClientRect().top >= window.innerHeight) observer.observe(node);
    });
    return () => observer.disconnect();
  }, [path]);

  return null;
}
