import type { FeatureItem } from "@/components/services/types";
import { Card, CardContent, CardTitle } from "@/components/ui";

type FeatureGridProps = {
  title?: string;
  items: FeatureItem[];
};

export default function FeatureGrid({ title, items }: FeatureGridProps) {
  return (
    <div data-reveal className="mt-9">
      {title ? <h3 className="text-xl font-semibold text-foreground sm:text-2xl">{title}</h3> : null}
      <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <Card
            key={item.title}
            className="h-full"
          >
            <CardContent className="p-4 sm:p-6">
              <div className="mr-3 inline-flex h-9 w-9 items-center justify-center rounded-lg bg-primary-soft text-primary">
                {item.icon}
              </div>
              <CardTitle className="inline text-base sm:mt-4 sm:block sm:text-lg font-semibold text-foreground">{item.title}</CardTitle>
              <p className="mt-2 text-sm leading-6 sm:text-base text-secondary">{item.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
