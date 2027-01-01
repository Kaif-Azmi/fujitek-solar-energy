import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarDays, Clock3, Headphones } from "lucide-react";
import { formatBlogDate, type BlogListItem } from "@/lib/blog";
import {
  articleCover, articlePath, blogText, controllerGuideSlug, gridSlug, inverterGuideSlug, isBilingual, topicName,
} from "@/lib/blog-display";
import type { Service } from "@/app/services/content";
import type { Locale } from "@/lib/i18n";

type Props = { post: BlogListItem; locale: Locale };

export function ArticleMeta({ post, locale }: Props) {
  return (
    <div className="journal-meta">
      <time dateTime={post.publishedAt}>
        <CalendarDays size={15} aria-hidden />{formatBlogDate(post.publishedAt, locale)}
      </time>
      <span><Clock3 size={15} aria-hidden />{parseInt(post.readTime, 10)} {blogText[locale].min}</span>
    </div>
  );
}

export default function BlogCard({ post, locale, eager }: Props & { eager?: boolean }) {
  return (
    <article className={isBilingual(post.slug) ? "blog-card subsidy-card" : "blog-card"}>
      <div className="journal-cover">
        <Image src={articleCover(post.featuredImage)} alt="" fill sizes="(max-width: 760px) 90vw, 600px"
          quality={72} loading={eager ? "eager" : "lazy"} />
        <span className="journal-topic">{topicName(post.category, locale)}</span>
      </div>
      <div className="journal-summary">
        <ArticleMeta post={post} locale={locale} />
        <h3>
          <Link href={articlePath(post.slug, locale)}>{post.title}</Link>
        </h3>
        <p>{post.excerpt}</p>
        <span>{blogText[locale].read} <ArrowRight size={17} aria-hidden /></span>
      </div>
    </article>
  );
}

const guideServices: Partial<Record<string, Service["id"]>> = {
  [gridSlug]: "solar-inverters",
  [inverterGuideSlug]: "solar-inverters",
  [controllerGuideSlug]: "charge-controllers",
};

export function BlogHelp({ locale, slug }: { locale: Locale; slug?: string }) {
  const t = blogText[locale];
  const section = slug && guideServices[slug];
  return (
    <section className="journal-help">
      <Headphones size={32} aria-hidden />
      <h2>{t.help}</h2>
      <div>
        <Link className="energy-button" href={`/${locale}/contact`}>
          {t.contact} <ArrowRight size={17} aria-hidden />
        </Link>
        <Link href={`/${locale}/products`}>{t.products}</Link>
        <Link href={`/${locale}/services${section ? "#" + section : ""}`}>{t.services}</Link>
      </div>
    </section>
  );
}
