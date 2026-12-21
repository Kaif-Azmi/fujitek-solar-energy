import Link from "next/link";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface FinalCTAProps {
  heading?: string;
  supportingText?: string;
  ctaLabel?: string;
  ctaHref?: string;
  benefits?: string[];
  ariaLabel?: string;
  sectionClassName?: string;
  panelClassName?: string;
}

const FINAL_CTA_DEFAULTS = {
  heading: "Power Your Future with Fujitek Solar",
  supportingText:
    "Choose trusted solar systems built for long-term performance, savings, and dependable support.",
  ctaLabel: "Get Free Consultation",
  ctaHref: "/contact",
  ariaLabel: "Fujitek solar call to action",
};

const DEFAULT_BENEFITS = [
  "High-Efficiency Solar Panels",
  "Long-Term Cost Savings",
  "Certified Installation Experts",
  "Advanced Inverter Technology",
  "Reliable After-Sales Support",
];

export default function FinalCTA({
  heading = FINAL_CTA_DEFAULTS.heading,
  supportingText = FINAL_CTA_DEFAULTS.supportingText,
  ctaLabel = FINAL_CTA_DEFAULTS.ctaLabel,
  ctaHref = FINAL_CTA_DEFAULTS.ctaHref,
  benefits = DEFAULT_BENEFITS,
  ariaLabel = FINAL_CTA_DEFAULTS.ariaLabel,
  sectionClassName,
  panelClassName,
}: FinalCTAProps) {
  return (
    <section className={cn("energy-container py-section", sectionClassName)} aria-label={ariaLabel}>
      <div className={cn("consultation grid gap-8 rounded-3xl p-7 sm:p-12 lg:grid-cols-[1.3fr_1fr] lg:items-center lg:gap-16", panelClassName)}>
        <div>
          <h2 className="text-3xl font-semibold leading-tight tracking-tight text-white md:text-4xl">{heading}</h2>
          <p className="mt-4 max-w-xl leading-relaxed text-blue-100">{supportingText}</p>
          <Button asChild variant="exploreInverse" size="lg" className="mt-7">
            <Link href={ctaHref}>{ctaLabel}</Link>
          </Button>
        </div>
        <ul className="space-y-4 border-t border-white/20 pt-7 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-10">
          {benefits.map(benefit => (
            <li key={benefit} className="flex items-start gap-3 text-sm font-medium text-white sm:text-base">
              <Check aria-hidden className="mt-0.5 size-5 shrink-0 text-[var(--leaf)]" />
              {benefit}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
