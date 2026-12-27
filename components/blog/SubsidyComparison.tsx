"use client";

import { useState } from "react";
import { SunMedium } from "lucide-react";
import type { Locale } from "@/lib/i18n";

// Residential subsidy by capacity in kWp, capped at 3 kWp.
const tiers = [
  { capacity: "1", general: 30000, special: 33000 },
  { capacity: "2", general: 60000, special: 66000 },
  { capacity: "2.5", general: 69000, special: 75900 },
  { capacity: "3+", general: 78000, special: 85800 },
] as const;
const rupees = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

export default function SubsidyComparison({ locale }: { locale: Locale }) {
  const hi = locale === "hi";
  const [tier, setTier] = useState<(typeof tiers)[number]>(tiers[3]);
  const labels = {
    general: hi ? "सामान्य श्रेणी" : "Most states & UTs",
    special: hi ? "विशेष श्रेणी" : "Special category",
  };

  return (
    <section className="subsidy-panel" aria-labelledby="compare-subsidy">
      <h2 id="compare-subsidy">
        <SunMedium size={23} aria-hidden />
        {hi ? "आपको कितनी सब्सिडी मिल सकती है?" : "How much could you receive?"}
      </h2>
      <div className="capacity-options" role="group" aria-label={hi ? "पैनलों की क्षमता" : "Panel capacity"}>
        {tiers.map(item => (
          <button key={item.capacity} type="button" aria-pressed={tier === item} onClick={() => setTier(item)}>
            {item.capacity} <span>kWp</span>
          </button>
        ))}
      </div>
      <div className="subsidy-results" aria-live="polite" aria-atomic="true">
        {(["general", "special"] as const).map(category => (
          <div key={category}>
            <span>{labels[category]}</span>
            <strong key={tier.capacity}>{rupees.format(tier[category])}</strong>
            <div className="subsidy-track" aria-hidden>
              <div style={{ transform: `scaleX(${tier[category] / 85800})` }} />
            </div>
          </div>
        ))}
      </div>
      <p>{hi ? "पात्र घरों के लिए अधिकतम केंद्रीय सहायता। 3 kWp से ऊपर राशि नहीं बढ़ती।" : "Maximum central subsidy for eligible homes. The amount stops increasing at 3 kWp."}</p>
    </section>
  );
}
