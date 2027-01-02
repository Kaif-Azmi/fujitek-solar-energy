"use client";

import { ChevronDown } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { cn } from "@/lib/utils";

export type FaqAccordionItem = {
  question: string;
  answer: string;
  link?: { href: string; label: string };
};

type FaqAccordionProps = {
  items: FaqAccordionItem[];
  className?: string;
  itemClassName?: string;
  defaultOpenIndex?: number;
  singleOpen?: boolean;
};

export default function FaqAccordion({
  items,
  className,
  itemClassName,
  defaultOpenIndex = 0,
  singleOpen = true,
}: FaqAccordionProps) {
  const [openIndexes, setOpenIndexes] = useState<number[]>(
    items.length > 0 && defaultOpenIndex >= 0 ? [defaultOpenIndex] : [],
  );

  const toggleItem = (index: number) => {
    setOpenIndexes((current) => {
      const isOpen = current.includes(index);
      if (singleOpen) {
        return isOpen ? [] : [index];
      }
      return isOpen ? current.filter((i) => i !== index) : [...current, index];
    });
  };

  return (
    <div className={cn("space-y-3", className)}>
      {items.map((item, index) => {
        const isOpen = openIndexes.includes(index);
        const panelId = `faq-panel-${index}`;
        const triggerId = `faq-trigger-${index}`;

        return (
          <article
            key={item.question}
            className={cn(
              "rounded-xl border border-border bg-white transition-colors hover:border-blue-300",
              isOpen ? "border-blue-300 bg-blue-50/40" : "",
              itemClassName,
            )}
          >
            <button
              id={triggerId}
              type="button"
              className="flex w-full items-start justify-between gap-4 rounded-xl p-5 text-left"
              onClick={() => toggleItem(index)}
              aria-expanded={isOpen}
              aria-controls={panelId}
            >
              <span className="text-base font-semibold leading-7 text-foreground">
                {item.question}
              </span>
              <ChevronDown aria-hidden className={cn("mt-1 size-5 shrink-0 text-primary transition-transform", isOpen && "rotate-180")} />
            </button>

            <div
              id={panelId}
              role="region"
              aria-hidden={!isOpen}
              aria-labelledby={triggerId}
              className={cn(
                "grid transition-[grid-template-rows,opacity] duration-200 ease-out",
                isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
              )}
            >
              <div className="overflow-hidden">
                <p className="px-5 pb-5 text-[15px] leading-7 text-secondary">
                  {item.answer}
                  {item.link && <> <Link href={item.link.href} tabIndex={isOpen ? 0 : -1}
                    className="underline underline-offset-2">{item.link.label}</Link></>}
                </p>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
