import { ClipboardList, PackageCheck, Settings2, Truck } from "lucide-react";
import type { ProcessStep } from "./types";

const icons = [ClipboardList, Settings2, PackageCheck, Truck];

export default function ProcessTimeline({ steps }: { steps: ProcessStep[] }) {
  return (
    <ol className="supply-steps">
      {steps.map((step, index) => {
        const Icon = icons[index];
        return (
          <li key={step.title} data-reveal>
            <span><Icon size={23} aria-hidden /></span>
            <h3>{step.title}</h3>
            <p>{step.description}</p>
          </li>
        );
      })}
    </ol>
  );
}
