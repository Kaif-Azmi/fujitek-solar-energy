import Image from "next/image";
import Link from "next/link";
import { Card, CardContent, CardTitle } from "@/components/ui";
import SectionHeader from "@/components/ui/section-header";
import { ArrowUpRight } from "lucide-react";

interface Project {
  title: string;
  description: string;
  imageSrc: string;
  imageAlt?: string;
}

interface ProjectsPreviewProps {
  projects?: Project[];
  ariaLabel?: string;
  heading?: string;
  description?: string;
  badgeLabel?: string;
  ctaHref?: string;
  ctaLabel?: string;
}

const PROJECTS_PREVIEW_DEFAULTS = {
  ariaLabel: "Recent solar projects",
  heading: "Recent Solar Installations",
  description:
    "A snapshot of solar and inverter projects successfully delivered across residential, commercial, and industrial sites.",
  badgeLabel: "Projects",
  ctaHref: "/contact",
  ctaLabel: "Discuss a similar solar project",
};

const PROJECT_IMAGE_BLUR_DATA_URL =
  "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzIwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48bGluZWFyR3JhZGllbnQgaWQ9ImciIHgxPSIwIiB5MT0iMCIgeDI9IjAiIHkyPSIxIj48c3RvcCBvZmZzZXQ9IjAlIiBzdG9wLWNvbG9yPSIjZThlZWY2Ii8+PHN0b3Agb2Zmc2V0PSIxMDAlIiBzdG9wLWNvbG9yPSIjZDNlMmYwIi8+PC9saW5lYXJHcmFkaWVudD48cmVjdCB3aWR0aD0iMzIwIiBoZWlnaHQ9IjIwMCIgZmlsbD0idXJsKCNnKSIvPjwvc3ZnPg==";

export default function ProjectsPreview({
  projects = [],
  ariaLabel = PROJECTS_PREVIEW_DEFAULTS.ariaLabel,
  heading = PROJECTS_PREVIEW_DEFAULTS.heading,
  description = PROJECTS_PREVIEW_DEFAULTS.description,
  badgeLabel = PROJECTS_PREVIEW_DEFAULTS.badgeLabel,
  ctaHref = PROJECTS_PREVIEW_DEFAULTS.ctaHref,
  ctaLabel = PROJECTS_PREVIEW_DEFAULTS.ctaLabel,
}: ProjectsPreviewProps) {
  return (
    <section className="project-gallery relative w-full overflow-hidden py-section" aria-label={ariaLabel}>
      <div className="energy-container">
        <header className="mb-5">
          <SectionHeader
            badge={badgeLabel}
            title={heading}
            description={description}
          />
        </header>

        <div className="grid snap-x snap-mandatory auto-cols-[86%] grid-flow-col gap-4 overflow-x-auto py-3 md:grid-flow-row md:grid-cols-3 md:gap-5 md:overflow-visible [&>*]:snap-start">
          {projects.map((project, index) => (
            <article key={`${project.title}-${index}`}>
              <Card className="h-full overflow-hidden">
                <Link
                  href={ctaHref}
                  aria-label={`${project.title}: ${ctaLabel}`}
                  className="absolute inset-0 z-10 rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
                />

                <CardContent className="relative flex h-full flex-col p-5">
                  <div className="relative -mx-5 -mt-5 mb-5 overflow-hidden border border-border/60 bg-muted/30">
                    <div className="relative aspect-[16/10] w-full">
                      <Image
                        src={project.imageSrc}
                        alt={project.imageAlt ?? `${project.title} installation`}
                        fill
                        sizes="(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 360px"
                        quality={72}
                        placeholder="blur"
                        blurDataURL={PROJECT_IMAGE_BLUR_DATA_URL}
                        className="object-cover motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-[1.03]"
                      />
                    </div>
                  </div>
                  <CardTitle className="mb-2 text-lg">{project.title}</CardTitle>
                  <p className="flex-1 text-sm leading-relaxed text-secondary">
                    {project.description}
                  </p>

                  <p className="mt-5 flex items-center gap-2 text-sm font-semibold text-primary">{ctaLabel}<ArrowUpRight size={17} aria-hidden /></p>
                </CardContent>
              </Card>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
