type HeroSectionProps = {
  badge: string;
  title: string;
  highlight: string;
  description: string;
};

export default function HeroSection({
  badge,
  title,
  highlight,
  description,
}: HeroSectionProps) {
  return (
    <section className="inner-mast">
      <div className="energy-container py-9 md:py-14">
        <p className="energy-kicker mb-3">
          {badge}
        </p>

        <h1 className="mb-3 text-balance text-3xl font-semibold leading-tight tracking-tight text-foreground md:text-5xl">
          {title} <span>{highlight}</span>
        </h1>

        <p className="max-w-xl text-pretty text-base text-secondary md:text-lg">{description}</p>
      </div>
    </section>
  );
}

