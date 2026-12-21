import { BatteryCharging, CircleDollarSign, Leaf, ShieldCheck, TrendingUp, Wallet } from "lucide-react";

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

const icons = [Wallet, CircleDollarSign, TrendingUp, BatteryCharging, Leaf, ShieldCheck];

export default function SolarBenefits({ copy, benefits }: SolarBenefitsProps) {
  return (
    <div className="guide-view">
      <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">{copy.heading}</h2>
      <p className="mt-3 text-secondary">{copy.description}</p>
      <div className="mt-8 grid items-center gap-8 lg:grid-cols-[.9fr_1.1fr] lg:gap-14">
        <div>
          <video className="aspect-video w-full rounded-2xl bg-slate-900" controls muted playsInline
            preload="none" poster="/images/solar-dawn.png" aria-label={copy.previewCaption}>
            <source src="/videos/solar_system_types_ongrid_offgrid_hybrid.mp4" type="video/mp4" />
          </video>
          <p className="mt-2 text-center text-sm text-secondary">{copy.previewCaption}</p>
          <dl className="mt-5 grid grid-cols-2 divide-x divide-border rounded-2xl border border-border bg-white py-4">
            {[[copy.paybackLabel, copy.paybackValue], [copy.lifespanLabel, copy.lifespanValue]].map(([label, value]) => (
              <div className="flex flex-col-reverse gap-1 px-4 text-center" key={label}>
                <dt className="text-sm text-secondary">{label}</dt>
                <dd className="text-2xl font-semibold text-primary">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <ul className="grid gap-6 sm:grid-cols-2 lg:gap-8">
          {benefits.map(({ title, description }, index) => {
            const Icon = icons[index % icons.length];
            return (
              <li key={title} className="grid grid-cols-[auto_1fr] gap-x-3 sm:block">
                <Icon size={22} className="row-span-2 text-primary sm:mb-3" />
                <h3 className="text-lg font-semibold">{title}</h3>
                <p className="mt-1 text-sm leading-6 text-secondary">{description}</p>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
