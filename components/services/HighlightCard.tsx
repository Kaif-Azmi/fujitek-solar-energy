import type { HighlightItem } from "@/components/services/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui";
import { Check } from "lucide-react";

type HighlightCardProps = {
  title: string;
  description?: string;
  items: HighlightItem[];
};

export default function HighlightCard({ title, description, items }: HighlightCardProps) {
  return (
    <Card className="support-panel border-blue-100 shadow-none">
      <CardHeader className="border-border/60 px-5 pb-4 pt-5 sm:px-6 sm:pt-6">
        <CardTitle className="text-xl font-semibold text-foreground">{title}</CardTitle>
        {description ? <p className="text-base leading-7 text-secondary">{description}</p> : null}
      </CardHeader>
      <CardContent className="px-5 pb-5 pt-5 sm:px-6 sm:pb-6">
        <ul className="space-y-3">
          {items.map((item) => (
            <li key={item.label} className="flex items-start gap-3">
              <Check aria-hidden className="mt-1 size-5 shrink-0 text-primary" />
              <p className="text-[0.98rem] leading-7 text-secondary">
                <span className="font-semibold text-foreground">{item.label}: </span>
                {item.value}
              </p>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
