import Image from "next/image";
import Link from "next/link";
import SectionHeader from "@/components/ui/section-header";
import { ArrowRight, ArrowUpRight, Building2, House, PlugZap } from "lucide-react";

const icons = [House, Building2, PlugZap];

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
    <section className="project-gallery" aria-label={ariaLabel}>
      <div className="energy-container">
        <header className="home-section-head">
          <SectionHeader badge={badgeLabel} title={heading} description={description} />
          <Link href={ctaHref} className="home-text-link">{ctaLabel}<ArrowRight size={18} aria-hidden /></Link>
        </header>
        <div className="application-grid">
          {projects.map((project, index) => {
            const Icon = icons[index % icons.length];
            return (
              <Link key={project.title} href={ctaHref} aria-label={`${project.title} — ${ctaLabel}`}>
                <Image src={project.imageSrc} alt={project.imageAlt ?? project.title} fill
                  sizes="(max-width: 767px) 94vw, (max-width: 1386px) 30vw, 394px"
                  quality={80} placeholder="blur" blurDataURL={PROJECT_IMAGE_BLUR_DATA_URL} />
                <span className="application-arrow"><ArrowUpRight size={19} aria-hidden /></span>
                <div>
                  <Icon size={24} aria-hidden />
                  <h3>{project.title}</h3>
                  <p>{project.description}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
