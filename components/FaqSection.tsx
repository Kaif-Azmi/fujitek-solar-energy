import Link from "next/link";
import { Button, FaqAccordion, SectionHeader } from "./ui";
import { Headphones } from "lucide-react";

interface FaqItem {
  question: string;
  answer: string;
}

type FaqSupportCopy = {
  title: string;
  description: string;
  ctaLabel: string;
  ctaHref: string;
  scheduleOne: string;
  scheduleTwo: string;
};

interface FaqSectionProps {
  items?: FaqItem[];
  badgeLabel?: string;
  heading?: string;
  description?: string;
  supportCopy?: FaqSupportCopy;
}

const FAQS: FaqItem[] = [
  {
    question: "What types of inverters does Fujitek manufacture?",
    answer:
      "We manufacture on-grid, off-grid, and hybrid solar inverters engineered for stable power conversion under Indian grid conditions.",
  },
  {
    question: "Do you provide installation services?",
    answer:
      "Fujitek Solar Energy focuses on manufacturing and product supply. Installation is handled by authorized dealers or third-party system integrators.",
  },
  {
    question: "What warranties do your products include?",
    answer:
      "All Fujitek products are backed by manufacturer warranties along with structured after-sales technical support.",
  },
  {
    question: "Do your inverters support remote monitoring?",
    answer:
      "Selected inverter models support real-time monitoring and system diagnostics depending on configuration.",
  },
  {
    question: "Do you supply products in bulk?",
    answer:
      "Yes. We supply solar inverters, EV chargers, batteries, and charge controllers to dealers, distributors, and institutional buyers across India.",
  },
  {
    question: "What EV charging products do you offer?",
    answer:
      "We manufacture lithium e-rickshaw chargers and electric scooty chargers designed for safe and efficient electric mobility charging.",
  },
];

const DEFAULT_SUPPORT_COPY: FaqSupportCopy = {
  title: "Still need clarity?",
  description:
    "Connect with our team for inverter selection, EV charger details, bulk supply inquiries, and dealership opportunities.",
  ctaLabel: "Contact Sales",
  ctaHref: "/contact",
  scheduleOne: "Monday-Saturday",
  scheduleTwo: "Response within 24-48 hours",
};

export default function FaqSection({
  items = FAQS,
  badgeLabel = "FAQs",
  heading = "Frequently Asked Questions About Our Solar and EV Products",
  description = "Clear answers about our solar inverters, EV chargers, batteries, and renewable energy hardware.",
  supportCopy = DEFAULT_SUPPORT_COPY,
}: FaqSectionProps) {
  return (
    <section className="landing-faq py-section">
      <div className="energy-container grid items-start gap-9 lg:grid-cols-[1.65fr_1fr] lg:gap-16">
        <div>
          <SectionHeader badge={badgeLabel} title={heading} description={description} className="mb-8" />
          <FaqAccordion items={items} />
        </div>
        <aside className="rounded-2xl p-7 sm:p-9 lg:self-center">
          <Headphones size={32} aria-hidden className="text-primary" />
          <h3 className="mt-6 text-2xl font-semibold tracking-tight">{supportCopy.title}</h3>
          <p className="mt-3 leading-relaxed text-secondary">{supportCopy.description}</p>
          <Button asChild variant="exploreInverse" className="mt-6">
            <Link href={supportCopy.ctaHref}>{supportCopy.ctaLabel}</Link>
          </Button>
          <p className="mt-6 border-t pt-4 text-sm leading-6">
            {supportCopy.scheduleOne}<br />{supportCopy.scheduleTwo}
          </p>
        </aside>
      </div>
    </section>
  );
}
