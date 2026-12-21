import { BadgeCheck } from "lucide-react";

export default function TrustMetricsStrip({ items }: {
  items: { value: string; label: string }[];
}) {
  return (
    <ul className="energy-container grid grid-cols-2 gap-5 py-8 lg:grid-cols-4">
      {items.map(item => (
        <li key={item.label} className="border-l border-blue-200 pl-4">
          <span className="flex items-center gap-2 text-sm font-semibold text-primary">
            <BadgeCheck size={17} />{item.value}
          </span>
          <p className="mt-2 text-sm leading-6 text-foreground">{item.label}</p>
        </li>
      ))}
    </ul>
  );
}

