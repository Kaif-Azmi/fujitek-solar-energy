import { BatteryCharging, Cable, Cpu, PanelsTopLeft, Zap } from "lucide-react";

interface ProductStripProps {
  items?: string[];
  ariaLabel?: string;
  srOnlyTitle?: string;
}

const DEFAULT_PRODUCTS = [
  "On-Grid Solar Inverters",
  "Off-Grid Solar Inverters",
  "Hybrid Solar Inverters",
  "Solar Panels",
  "Solar Batteries",
  "Smart PWM Charge Controllers",
  "Low-Cost Smart PWM Controllers (OEM)",
  "Lithium E-Rickshaw Chargers",
  "Electric Scooty Chargers",
];

export default function ProductStrip({
  items = DEFAULT_PRODUCTS,
  ariaLabel = "Solar inverters, batteries, charge controllers and EV charger manufacturing",
  srOnlyTitle = "Solar Inverter, Battery and EV Charger Manufacturer in India",
}: ProductStripProps) {
  const icons = [Zap, Zap, Zap, PanelsTopLeft, BatteryCharging, Cpu, Cpu, Cable, Cable];
  return (
    <section className="bg-[var(--midnight)] py-9" aria-label={ariaLabel}>
      <h2 className="sr-only">{srOnlyTitle}</h2>
      <ul className="energy-container grid gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item, index) => {
          const Icon = icons[index] ?? Zap;
          return (
            <li key={item} className="flex items-center gap-3 text-sm font-medium text-slate-100">
              <Icon size={17} aria-hidden className="shrink-0 text-[var(--leaf)]" />{item}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
