"use client";

import { ChevronDown } from "lucide-react";
import { useState } from "react";
import Button from "@/components/ui/button";
import { cn } from "@/lib/utils";

type ExpandableContentProps = {
  contentId: string;
  summary: string;
  children: React.ReactNode;
  className?: string;
  expandLabel?: string;
  collapseLabel?: string;
};

function splitSummaryIntoParagraphs(text: string) {
  const normalized = text.trim();
  if (!normalized) {
    return [];
  }
  const sentences = normalized.split(/(?<=[.?!])\s+/).filter(Boolean);
  if (sentences.length <= 2) {
    return [normalized];
  }
  const chunkA: string[] = [];
  const chunkB: string[] = [];
  let count = 0;
  sentences.forEach((sentence) => {
    const words = sentence.split(/\s+/).filter(Boolean).length;
    if (count < 75 || chunkB.length === 0) {
      chunkA.push(sentence);
      count += words;
    } else {
      chunkB.push(sentence);
    }
  });
  return [chunkA.join(" ").trim(), chunkB.join(" ").trim()].filter(Boolean);
}

export default function ExpandableContent({
  contentId,
  summary,
  children,
  className,
  expandLabel = "Read more",
  collapseLabel = "Show less",
}: ExpandableContentProps) {
  const [isExpanded, setIsExpanded] = useState(false);


  return (
    <div className={cn("mt-4", className)}>
      <div className="space-y-4">
        {splitSummaryIntoParagraphs(summary).map((paragraph) => (
          <p key={paragraph.slice(0, 52)} className="max-w-3xl text-base leading-8 text-secondary">
            {paragraph}
          </p>
        ))}
      </div>

      <div
        id={contentId}
        aria-hidden={!isExpanded}
        className={cn(
          "grid transition-[grid-template-rows,opacity,margin] duration-200 ease-out",
          isExpanded ? "mt-4 grid-rows-[1fr] opacity-100" : "mt-0 grid-rows-[0fr] opacity-90",
        )}
      >
        <div className="overflow-hidden">
          <div className="space-y-4 text-base leading-8 text-secondary [&>p]:max-w-4xl">{children}</div>
        </div>
      </div>


      <Button
        type="button"
        aria-expanded={isExpanded}
        aria-controls={contentId}
        onClick={() => setIsExpanded((prev) => !prev)}
        variant="secondary"
        className="mt-4 gap-2 bg-white text-primary"
      >
        {isExpanded ? collapseLabel : expandLabel}
        <ChevronDown size={16} aria-hidden className={cn("transition-transform", isExpanded && "rotate-180")} />
      </Button>
    </div>
  );
}
