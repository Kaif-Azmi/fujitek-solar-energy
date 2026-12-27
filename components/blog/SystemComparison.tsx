"use client";

import { useState } from "react";
import { BatteryCharging, Cable, House, IndianRupee, Moon, PlugZap, PowerOff, Sun, Unplug, Zap } from "lucide-react";
import type { Locale } from "@/lib/i18n";
import { capacities, prices, priceRange, type Capacity } from "@/lib/solar-costs";
import "./system-comparison.css";

const names = {
  en: ["On-grid", "Off-grid", "Hybrid"],
  hi: ["ऑन-ग्रिड", "ऑफ-ग्रिड", "हाइब्रिड"],
};
const systems = [Cable, BatteryCharging, PlugZap];

const situations = [
  {
    icon: Sun, source: [Sun, Sun, Sun],
    en: ["Daylight", "Solar runs the home. Approved surplus can go to the grid.", "Solar runs the home and charges the battery.", "Solar can supply loads, charge storage and export if approved."],
    hi: ["दिन में", "पैनल घर चलाते हैं। मंज़ूरी हो तो बची बिजली ग्रिड में जाती है।", "पैनल घर चलाते हैं और बैटरी चार्ज करते हैं।", "पैनल घर और बैटरी को बिजली देते हैं। मंज़ूरी हो तो अतिरिक्त बिजली ग्रिड में जा सकती है।"],
  },
  {
    icon: Moon, source: [Cable, BatteryCharging, PlugZap],
    en: ["At night", "The grid supplies the home after sunset.", "The battery supplies loads until its usable charge runs out.", "The home uses stored energy or grid power, depending on settings."],
    hi: ["रात में", "सूर्यास्त के बाद ग्रिड से बिजली मिलती है।", "बैटरी में उपयोग योग्य चार्ज रहने तक उपकरण चलते हैं।", "सेटिंग के अनुसार घर को बैटरी या ग्रिड से बिजली मिलती है।"],
  },
  {
    icon: Unplug, source: [PowerOff, BatteryCharging, BatteryCharging],
    en: ["Power cut", "A standard grid-tied inverter shuts down, even in sunlight.", "The grid outage has no effect. Solar and stored energy still limit the load.", "A compatible backup output can power selected circuits when isolated from the grid."],
    hi: ["बिजली कटने पर", "सामान्य ऑन-ग्रिड इन्वर्टर धूप में भी बंद हो जाता है।", "ग्रिड की कटौती का असर नहीं पड़ता। उपलब्ध धूप और बैटरी के अनुसार उपकरण चलते हैं।", "ग्रिड से सुरक्षित रूप से अलग होने पर अनुकूल बैकअप आउटपुट चुने हुए सर्किट चला सकता है।"],
  },
];

function PowerFlow({ locale }: { locale: Locale }) {
  const [mode, setMode] = useState(0);
  const hi = locale === "hi";
  const scenario = situations[mode];
  return (
    <>
      <div className="capacity-options" role="group" aria-label={hi ? "स्थिति चुनें" : "Choose grid conditions"}>
        {situations.map(({ icon: Icon, ...option }, index) => (
          <button type="button" key={index} aria-pressed={mode === index} onClick={() => setMode(index)}>
            <Icon aria-hidden size={19} />{option[locale][0]}
          </button>
        ))}
      </div>
      <div aria-live="polite" aria-atomic="true">
        <div className="system-flows" key={mode}>
          {names[locale].map((label, index) => {
            const Source = scenario.source[index];
            return (
              <div key={label} className={Source === PowerOff ? "flow-off" : ""}>
                <strong>{label}</strong>
                <div className="system-line" aria-hidden><Source size={20} /><i /><House size={20} /></div>
                <p>{scenario[locale][index + 1]}</p>
              </div>
            );
          })}
        </div>
      </div>
      <p>{hi ? "बैकअप का समय बैटरी के चार्ज और लोड पर निर्भर है। इंस्टॉलर से पूछें कि कटौती में कौन से सॉकेट चलेंगे।" :
        "Backup time depends on battery charge and load. Ask which outlets stay powered during a cut."}</p>
    </>
  );
}

function InstalledCosts({ locale }: { locale: Locale }) {
  const [capacity, setCapacity] = useState<Capacity>(3);
  const hi = locale === "hi";
  const ranges = prices[capacity];
  const ceiling = Math.max(...ranges.map(range => range?.[1] ?? 0));
  return (
    <>
      <div className="capacity-options cost-options" role="group" aria-label={hi ? "सिस्टम की क्षमता" : "System capacity"}>
        {capacities.map(kw => (
          <button key={kw} type="button" aria-pressed={kw === capacity} onClick={() => setCapacity(kw)}>{kw} kW</button>
        ))}
      </div>
      <div className="system-prices" aria-live="polite" aria-atomic="true">
        {ranges.map((range, index) => {
          const Icon = systems[index];
          return (
            <div key={index}>
              <div className="price-heading">
                <span><Icon size={18} aria-hidden />{names[locale][index]}</span>
                <strong key={capacity}>{range ? priceRange(range) : hi ? "कीमत उपलब्ध नहीं" : "Not listed"}</strong>
              </div>
              <div className="subsidy-track" aria-hidden>
                <div style={{ transform: `scaleX(${range ? range[1] / ceiling : 0})` }} />
              </div>
            </div>
          );
        })}
      </div>
      <p>{hi ? "पट्टियाँ चुनी हुई क्षमता की ऊपरी कीमत दिखाती हैं। ये उत्तर भारत के 2025 के अनुमान हैं। आज की कीमत के लिए नया कोटेशन लें।" :
        "Bars compare the upper estimates for this size. These North India figures are from 2025. Ask for a current quote before budgeting."}</p>
    </>
  );
}

export default function SystemComparison({ locale, cost }: { locale: Locale; cost: boolean }) {
  const hi = locale === "hi";
  const Icon = cost ? IndianRupee : Zap;
  return (
    <section className="subsidy-panel system-comparison" aria-labelledby="system-title">
      <h2 id="system-title"><Icon aria-hidden />
        {cost ? (hi ? "2025 में सोलर लगाने का खर्च" : "Solar installation costs in 2025")
          : (hi ? "घर को बिजली कहाँ से मिलेगी?" : "What powers your home?")}
      </h2>
      <p>{cost ? (hi ? "सब्सिडी से पहले की कीमतें देखने के लिए क्षमता चुनें।" : "Choose a size to compare installed prices before subsidies.")
        : (hi ? "स्थिति बदलकर देखिए कि तीनों सिस्टम कैसे काम करते हैं।" : "Switch conditions to compare the three systems.")}</p>
      {cost ? <InstalledCosts locale={locale} /> : <PowerFlow locale={locale} />}
    </section>
  );
}
