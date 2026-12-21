import { BatteryCharging, IndianRupee, Leaf, ShieldCheck, TrendingUp, Wallet } from "lucide-react";

type SolarBenefitsProps = {
  copy: {
    heading: string;
    description: string;
    previewCaption: string;
    paybackValue: string;
    paybackLabel: string;
    lifespanValue: string;
    lifespanLabel: string;
  };
  benefits: { title: string; description: string }[];
};

const icons = [Wallet, IndianRupee, TrendingUp, BatteryCharging, Leaf, ShieldCheck];

export default function SolarBenefits({ copy, benefits }: SolarBenefitsProps) {
  return (
    <>
      <header className="guide-intro">
        <h2>{copy.heading}</h2>
        <p>{copy.description}</p>
      </header>
      <div className="guide-media">
        <video controls muted playsInline preload="none" poster="/images/solar-dawn.png" aria-label={copy.previewCaption}>
          <source src="/videos/solar_system_types_ongrid_offgrid_hybrid.mp4" type="video/mp4" />
        </video>
        <p>{copy.previewCaption}</p>
        <dl>
          {[[copy.paybackLabel, copy.paybackValue], [copy.lifespanLabel, copy.lifespanValue]].map(([label, value]) => (
            <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
          ))}
        </dl>
      </div>
      <ul className="guide-details guide-benefits">
        {benefits.map(({ title, description }, index) => {
          const Icon = icons[index % icons.length];
          return (
            <li key={title}>
              <Icon size={20} aria-hidden />
              <h3>{title}</h3>
              <p>{description}</p>
            </li>
          );
        })}
      </ul>
    </>
  );
}
