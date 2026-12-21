"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function MobilePricing({ label, href }: { label: string; href: string }) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const hero = document.getElementById("service-hero");
    if (!hero) return;
    const observer = new IntersectionObserver(([entry]) => {
      setVisible(!entry.isIntersecting && entry.boundingClientRect.bottom <= 0);
    });
    observer.observe(hero);
    return () => observer.disconnect();
  }, []);

  if (!visible) return null;
  return (
    <div className="mobile-pricing fixed inset-x-0 bottom-0 z-40 border-t border-border bg-white py-3 pr-20 pl-4 md:hidden">
      <Link href={href} className="energy-button w-full">
        {label} <ArrowRight size={17} aria-hidden />
      </Link>
    </div>
  );
}
