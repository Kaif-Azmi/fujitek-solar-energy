"use client";

import { useState } from "react";
import { BatteryFull, GitCompareArrows, House, Lightbulb, Snowflake, Sun, Zap } from "lucide-react";
import type { Locale } from "@/lib/i18n";
import "./controller-comparison.css";

const scenarios = [
  {
    icon: House,
    en: {
      label: "Small system",
      pwm: "A lower-cost option when the panel and battery voltages are well matched.",
      mppt: "Can collect more energy, but a small, well-matched array may see little extra benefit.",
      tip: "Compare the extra cost with the energy your battery can actually store.",
    },
    hi: {
      label: "छोटा सिस्टम",
      pwm: "पैनल और बैटरी के वोल्टेज मेल खाते हैं तो PWM कम खर्च वाला विकल्प हो सकता है।",
      mppt: "ज़्यादा ऊर्जा मिल सकती है, लेकिन छोटे ऐरे में वोल्टेज का मेल अच्छा हो तो फ़ायदा कम हो सकता है।",
      tip: "अतिरिक्त खर्च की तुलना उस ऊर्जा से करें जो आपकी बैटरी सच में जमा कर सकती है।",
    },
  },
  {
    icon: Zap,
    en: {
      label: "Higher voltage",
      pwm: "The array runs near battery voltage in bulk charging. A higher-voltage string may be unsuitable.",
      mppt: "Can convert a compatible string’s higher voltage to the charging voltage the battery needs.",
      tip: "Check the full PV operating range and the maximum input voltage for the exact model.",
    },
    hi: {
      label: "अधिक वोल्टेज",
      pwm: "बल्क चार्जिंग में ऐरे बैटरी के वोल्टेज के करीब चलता है। अधिक वोल्टेज वाली स्ट्रिंग अनुपयुक्त हो सकती है।",
      mppt: "अनुकूल स्ट्रिंग के अधिक वोल्टेज को बैटरी की चार्जिंग के लिए ज़रूरी वोल्टेज में बदल सकता है।",
      tip: "अपने मॉडल की पूरी PV ऑपरेटिंग रेंज और अधिकतम इनपुट वोल्टेज जाँचें।",
    },
  },
  {
    icon: Snowflake,
    en: {
      label: "Cold weather",
      pwm: "As panels cool, their best operating voltage can rise further above the battery voltage.",
      mppt: "Tracks that higher operating point and may capture more energy when the battery can accept it.",
      tip: "Check the array’s open-circuit voltage (Voc) at the lowest expected temperature.",
    },
    hi: {
      label: "ठंडा मौसम",
      pwm: "पैनल ठंडे होने पर अधिकतम पावर देने वाले वोल्टेज और बैटरी के वोल्टेज में अंतर बढ़ सकता है।",
      mppt: "बढ़े हुए वोल्टेज पर भी अधिकतम पावर का बिंदु खोजता है। बैटरी चार्ज ले सके तो ज़्यादा ऊर्जा मिल सकती है।",
      tip: "सबसे कम संभावित तापमान पर ऐरे का ओपन-सर्किट वोल्टेज (Voc) जाँचें।",
    },
  },
  {
    icon: BatteryFull,
    en: {
      label: "Nearly full",
      pwm: "Charging slows as the battery approaches full charge, even in bright sunlight.",
      mppt: "Extra panel power may add little stored energy once the battery limits how much it can accept.",
      tip: "Check the battery’s charging settings and any battery management system limits.",
    },
    hi: {
      label: "बैटरी लगभग फुल",
      pwm: "बैटरी लगभग पूरी चार्ज हो जाए तो तेज़ धूप में भी चार्जिंग धीमी हो जाती है।",
      mppt: "अगर बैटरी बहुत कम चार्ज ले सकती है, तो पैनल की अतिरिक्त पावर से भी कम ही ऊर्जा जमा होगी।",
      tip: "बैटरी की चार्जिंग सेटिंग और बैटरी मैनेजमेंट सिस्टम की सीमाएँ जाँचें।",
    },
  },
];

export default function ControllerComparison({ locale }: { locale: Locale }) {
  const [selected, setSelected] = useState(0);
  const current = scenarios[selected][locale];
  const hindi = locale === "hi";

  return (
    <section className="subsidy-panel controller-comparison" aria-labelledby="compare-title">
      <h2 id="compare-title"><GitCompareArrows aria-hidden />
        {hindi ? "आपके लिए कौन सा कंट्रोलर सही है?" : "Which controller suits your setup?"}
      </h2>
      <p>{hindi ? "एक स्थिति चुनें और दोनों कंट्रोलर का फ़र्क देखें।" : "Choose a situation to see how PWM and MPPT compare."}</p>
      <div className="capacity-options" role="group" aria-label={hindi ? "स्थिति चुनें" : "Choose a situation"}>
        {scenarios.map(({ icon: Icon, ...copy }, index) => (
          <button type="button" key={copy.en.label} aria-pressed={selected === index}
            onClick={() => setSelected(index)}>
            <Icon size={21} aria-hidden />{copy[locale].label}
          </button>
        ))}
      </div>
      <div role="status" aria-atomic="true">
        <div className="controller-results" key={selected}>
          {(["pwm", "mppt"] as const).map(type => (
            <div className="controller-result" key={type}>
              <div className="controller-flow">
                <Sun size={20} aria-hidden /><i aria-hidden />
                <strong>{type.toUpperCase()}</strong>
                <i aria-hidden /><BatteryFull size={22} aria-hidden />
              </div>
              <p>{current[type]}</p>
            </div>
          ))}
          <p className="controller-tip"><Lightbulb size={19} aria-hidden />{current.tip}</p>
        </div>
      </div>
    </section>
  );
}
