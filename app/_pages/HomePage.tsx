import BannerHero from "@/components/BannerHero";
import SolarGuide from "@/components/WhyChooseUs";
import SolarBenefits from "@/components/SolarBenefits";
import ProductsPreview from "@/components/ProductsPreview";
import ServicesPreview from "@/components/ServicesPreview";
import ProjectsPreview from "@/components/ProjectsPreview";
import FaqSection from "@/components/FaqSection";
import TestimonialSlider from "@/components/TestimonialSlider";
import { ScrollReveal } from "@/components/ui/scroll-reveal";
import { withLocalePath, type Locale } from "@/lib/i18n";
import { getTranslator } from "@/lib/i18n-server";
import { articlePath, costSlug, gridSlug } from "@/lib/blog-display";
import type { Testimonial } from "@/lib/types/testimonial";
import "@/app/home-sections.css";

export const revalidate = 300;

export default async function HomePage({ locale }: { locale: Locale }) {
  const t = await getTranslator(locale);

  const products = [
    {
      id: "range-panels",
      name: t("home.products.item1Title"),
      guidance: t("home.products.guide1"),
      options: [t("home.products.roof"), t("home.products.ground")],
      href: withLocalePath(locale, "/services#solar-panels"),
      description: t("home.products.item1Description"),
    },
    {
      id: "range-inverters",
      name: t("home.products.item2Title"),
      guidance: t("home.products.guide2"),
      options: [t("home.marquee.item1"), t("home.marquee.item2"), t("home.marquee.item3")],
      href: withLocalePath(locale, "/products"),
      description: t("home.products.item2Description"),
    },
    {
      id: "range-batteries",
      name: t("home.products.item3Title"),
      guidance: t("home.products.guide3"),
      options: [t("home.marquee.item5"), t("home.marquee.item6"), t("home.marquee.item7")],
      href: withLocalePath(locale, "/services#charge-controllers"),
      description: t("home.products.item3Description"),
    },
    {
      id: "range-chargers",
      name: t("home.products.item4Title"),
      guidance: t("home.products.guide4"),
      options: [t("home.marquee.item8"), t("home.marquee.item9")],
      href: withLocalePath(locale, "/services#ev-chargers"),
      description: t("home.products.item4Description"),
    },
  ];

  const services = [
    {
      title: t("home.services.item1Title"),
      description: t("home.services.item1Description"),
    },
    {
      title: t("home.services.item2Title"),
      description: t("home.services.item2Description"),
    },
    {
      title: t("home.services.item3Title"),
      description: t("home.services.item3Description"),
    },
    {
      title: t("home.services.item4Title"),
      description: t("home.services.item4Description"),
    },
    {
      title: t("home.services.item5Title"),
      description: t("home.services.item5Description"),
    },
    {
      title: t("home.services.item6Title"),
      description: t("home.services.item6Description"),
    },
  ];

  const projects = [
    {
      title: t("home.projects.item1Title"),
      description: t("home.projects.item1Description"),
      imageSrc: "/images/projects/project_residential.webp",
      imageAlt: "Residential rooftop solar installation",
    },
    {
      title: t("home.projects.item2Title"),
      description: t("home.projects.item2Description"),
      imageSrc: "/images/projects/project_commercial.webp",
      imageAlt: "Commercial rooftop solar installation",
    },
    {
      title: t("home.projects.item3Title"),
      description: t("home.projects.item3Description"),
      imageSrc: "/images/projects/project_ev_charger.webp",
      imageAlt: "EV charging infrastructure installation",
    },
  ];

  const faqItems = [
    {
      question: t("home.faq.item1Question"), answer: t("home.faq.item1Answer"),
      link: { href: articlePath(gridSlug, locale), label: t("home.faq.compareSystems") },
    },
    {
      question: t("home.faq.item2Question"), answer: t("home.faq.item2Answer"),
      link: { href: articlePath(costSlug, locale), label: t("home.faq.installationCosts") },
    },
    { question: t("home.faq.item3Question"), answer: t("home.faq.item3Answer") },
    { question: t("home.faq.item4Question"), answer: t("home.faq.item4Answer") },
    { question: t("home.faq.item5Question"), answer: t("home.faq.item5Answer") },
    { question: t("home.faq.item6Question"), answer: t("home.faq.item6Answer") },
  ];

  const testimonials: (Testimonial & { language: Locale })[] = [
    {
      name: "Amit Kapoor",
      language: "en",
      role: locale === "hi" ? "संचालन प्रबंधक" : "Operations Manager",
      quote:
        "Fujitek delivered right on schedule — communication was clear, and the end result felt genuinely well thought out.",
      imgSrc: "/images/avatars/avatar_male_1.webp",
    },
    {
      name: "Priya Reddy",
      language: "en",
      role: locale === "hi" ? "व्यवसाय विश्लेषक" : "Business Analyst",
      quote:
        "Quality and support stayed consistent throughout. It was easy for our team to move forward with confidence.",
      imgSrc: "/images/avatars/avatar_female_1.webp",
    },
    {
      name: "Vikram Singh",
      language: "en",
      role: locale === "hi" ? "कार्यक्रम प्रमुख" : "Program Lead",
      quote:
        "From planning to rollout, the team stayed proactive, quick, and reliable.",
      imgSrc: "/images/avatars/avatar_male_2.webp",
    },
    {
      name: "Kaif",
      language: "hi",
      role: locale === "hi" ? "सुविधा पर्यवेक्षक" : "Facilities Supervisor",
      quote:
        "काम बहुत सहज रहा और सहायता टीम हमेशा उपलब्ध रही।",
      imgSrc: "/images/avatars/avatar_male_3.webp",
    },
    {
      name: "Divyansh Pratap Singh",
      language: "hi",
      role: locale === "hi" ? "परियोजना समन्वयक" : "Project Coordinator",
      quote:
        "गुणवत्ता और समयसीमा दोनों संतोषजनक रहीं, काम समय पर पूरा हुआ।",
      imgSrc: "/images/avatars/avatar_male_4.webp",
    },
    {
      name: "Suman Singh",
      language: "hi",
      role: locale === "hi" ? "साझेदारी प्रबंधक" : "Partner Manager",
      quote:
        "उपलब्धता और मार्गदर्शन से हमें ग्राहक साइटों पर जल्दी सहायता देने में मदद मिली।",
      imgSrc: "/images/avatars/avatar_female_2.webp",
    },
  ];

  return (
    <div className="landing">
      <BannerHero
        uiText={{
          badge: t("home.hero.badge"),
          titleLine1: t("home.hero.titleLine1"),
          titleLine2: t("home.hero.titleLine2"),
          carouselLabel: t("home.hero.carouselLabel"),
        }}
      />

      <ScrollReveal delay={0.04}>
        <ProductsPreview
          ariaLabel={t("home.products.ariaLabel")}
          heading={t("home.products.heading")}
          ctaLabel={t("home.products.cta")}
          ctaHref={withLocalePath(locale, "/products")}
          products={products}
        />
      </ScrollReveal>

      <ScrollReveal>
        <SolarGuide>
          <SolarBenefits
            copy={{
              heading: t("home.solarBenefits.heading"),
              description: t("home.solarBenefits.description"),
              previewCaption: t("home.solarBenefits.previewCaption"),
              paybackValue: t("home.solarBenefits.paybackValue"),
              paybackLabel: t("home.solarBenefits.paybackLabel"),
              lifespanValue: t("home.solarBenefits.lifespanValue"),
              lifespanLabel: t("home.solarBenefits.lifespanLabel"),
            }}
            benefits={[
              { title: t("home.solarBenefits.item1Title"), description: t("home.solarBenefits.item1Description") },
              { title: t("home.solarBenefits.item2Title"), description: t("home.solarBenefits.item2Description") },
              { title: t("home.solarBenefits.item3Title"), description: t("home.solarBenefits.item3Description") },
              { title: t("home.solarBenefits.item4Title"), description: t("home.solarBenefits.item4Description") },
              { title: t("home.solarBenefits.item5Title"), description: t("home.solarBenefits.item5Description") },
              { title: t("home.solarBenefits.item6Title"), description: t("home.solarBenefits.item6Description") },
            ]}
          />
        </SolarGuide>
      </ScrollReveal>

      <ScrollReveal delay={0.1}>
        <ProjectsPreview
          ariaLabel={t("home.projects.ariaLabel")}
          badgeLabel={t("home.projects.badge")}
          heading={t("home.projects.heading")}
          description={t("home.projects.description")}
          ctaLabel={t("home.projects.cta")}
          ctaHref={withLocalePath(locale, "/contact")}
          projects={projects}
        />
      </ScrollReveal>

      <ScrollReveal delay={0.08}>
        <ServicesPreview
          ariaLabel={t("home.services.ariaLabel")}
          badgeLabel={t("home.services.badge")}
          heading={t("home.services.heading")}
          description={t("home.services.description")}
          ctaLabel={t("home.services.cta")}
          ctaHref={withLocalePath(locale, "/services")}
          services={services}
        />
      </ScrollReveal>

      <ScrollReveal delay={0.08}>
        <TestimonialSlider testimonials={[
          ...testimonials.filter(story => story.language === locale),
          ...testimonials.filter(story => story.language !== locale),
        ]} />
      </ScrollReveal>

      <ScrollReveal delay={0.14}>
        <FaqSection
          badgeLabel={t("home.faq.badge")}
          heading={t("home.faq.heading")}
          description={t("home.faq.description")}
          items={faqItems}
          supportCopy={{
            title: t("home.faq.supportTitle"),
            description: t("home.faq.supportDescription"),
            ctaLabel: t("home.faq.supportCta"),
            ctaHref: withLocalePath(locale, "/contact"),
            scheduleOne: t("home.faq.supportSchedule1"),
            scheduleTwo: t("home.faq.supportSchedule2"),
          }}
        />
      </ScrollReveal>
    </div>
  );
}
