import Link from "next/link";
import { Button, FaqAccordion, SectionHeader } from "./ui";
import type { FaqAccordionItem } from "./ui/faq-accordion";
import Image from "next/image";
import { CalendarDays, Clock3 } from "lucide-react";

type FaqSupportCopy = {
  title: string;
  description: string;
  ctaLabel: string;
  ctaHref: string;
  scheduleOne: string;
  scheduleTwo: string;
};

interface FaqSectionProps {
  items?: FaqAccordionItem[];
  badgeLabel?: string;
  heading?: string;
  description?: string;
  supportCopy?: FaqSupportCopy;
}

const FAQS: FaqAccordionItem[] = [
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
    <section className="landing-faq">
      <div className="energy-container">
        <SectionHeader badge={badgeLabel} title={heading} description={description} />
        <FaqAccordion items={items} className="home-questions" />
        <aside>
          <Image src="/images/solar-contact.png" width={210} height={115} alt="" sizes="(max-width: 767px) 31vw, 160px" />
          <h3>{supportCopy.title}</h3>
          <p>{supportCopy.description}</p>
          <Button asChild variant="exploreInverse">
            <Link href={supportCopy.ctaHref}>{supportCopy.ctaLabel}</Link>
          </Button>
          <div>
            <span><CalendarDays size={16} aria-hidden />{supportCopy.scheduleOne}</span>
            <span><Clock3 size={16} aria-hidden />{supportCopy.scheduleTwo}</span>
          </div>
        </aside>
      </div>
    </section>
  );
}
