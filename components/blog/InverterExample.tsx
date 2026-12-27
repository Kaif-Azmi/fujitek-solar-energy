"use client";

import { useState } from "react";
import { BatteryCharging, Check, Fan, Lightbulb, Refrigerator, Tv, Zap } from "lucide-react";
import type { Locale } from "@/lib/i18n";

const appliances = [
  { en: "Fans", hi: "पंखे", icon: Fan, watts: 240 },
  { en: "Lights", hi: "लाइटें", icon: Lightbulb, watts: 60 },
  { en: "TV", hi: "टीवी", icon: Tv, watts: 100 },
  { en: "Fridge", hi: "फ्रिज", icon: Refrigerator, watts: 150, start: 450 },
];

function duration(load: number, locale: Locale) {
  if (!load) return "—";
  const minutes = Math.round((12 * 150 * 0.5 * 0.85 * 60) / load);
  const hours = Math.floor(minutes / 60);
  return locale === "hi"
    ? `≈ ${hours} ${hours === 1 ? "घंटा" : "घंटे"} ${minutes % 60} मिनट`
    : `≈ ${hours} h ${minutes % 60} min`;
}

export default function InverterExample({ locale }: { locale: Locale }) {
  const hi = locale === "hi";
  const [selected, setSelected] = useState(() => appliances.map(() => true));
  const loads = appliances.filter((_, index) => selected[index]);
  const running = loads.reduce((total, item) => total + item.watts, 0);
  // Substitute compressor startup power for its running power, never add both.
  const startup = loads.reduce((total, item) => total + (item.start ?? item.watts), 0);
  const results = [
    { label: hi ? "रनिंग लोड" : "Running load", watts: running },
    { label: hi ? "शुरुआती माँग" : "Startup demand", watts: startup },
  ];

  return (
    <section className="subsidy-panel load-example" aria-labelledby="load-title">
      <h2 id="load-title"><Zap aria-hidden />{hi ? "बिजली जाने पर क्या चलाएँगे?" : "What will you run in a power cut?"}</h2>
      <p>{hi ? "उपकरण चालू या बंद करके देखें कि लोड और बैकअप कैसे बदलते हैं।" :
        "Switch appliances on or off to see how the load and backup time change."}</p>
      <div className="capacity-options" role="group" aria-label={hi ? "उपकरण" : "Appliances"}>
        {appliances.map(({ en, icon: Icon, watts, ...item }, index) => (
          <button key={en} type="button" aria-pressed={selected[index]}
            onClick={() => setSelected(previous => previous.map((on, i) => index === i ? !on : on))}>
            <Icon size={23} aria-hidden />
            {hi ? item.hi : en}
            <span>{watts} W</span>
            <i aria-hidden>{selected[index] && <Check size={12} strokeWidth={3} />}</i>
          </button>
        ))}
      </div>
      <div role="status" aria-atomic="true">
        <div className="subsidy-results">
          {results.map(({ label, watts }) => (
            <div key={label}>
              <span>{label}</span>
              <strong key={watts}>{watts} W</strong>
              <div className="subsidy-track" aria-hidden>
                <div style={{ transform: `scaleX(${watts / 850})` }} />
              </div>
            </div>
          ))}
        </div>
        <div className="load-runtime">
          <BatteryCharging size={21} aria-hidden />
          {hi ? "अनुमानित बैकअप" : "Estimated backup"}
          <strong key={running}>{duration(running, locale)}</strong>
        </div>
      </div>
      <p>{hi
        ? "उदाहरण में फ्रिज शुरू होते समय 450 W लेता है। 12 V, 150 Ah की बैटरी, 50% उपयोग, 85% दक्षता, स्थिर लोड और सोलर से शून्य आपूर्ति मानी गई है। VA और सर्ज की अवधि अलग से जाँचें।"
        : "This example assumes a 450 W fridge start, a 12 V, 150 Ah battery with 50% usable energy, 85% inverter efficiency, a steady load and no solar input. Check VA and surge duration separately."}</p>
    </section>
  );
}
