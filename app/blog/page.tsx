import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import Image from "next/image";
import { Sun } from "lucide-react";
import BlogTools from "@/components/blog/BlogTools";
import BlogCard, { BlogHelp } from "@/components/blog/BlogCard";
import { articlePath, blogHref, blogText, parseBlogQuery, type BlogQuery } from "@/lib/blog-display";
import { defaultLocale, type Locale } from "@/lib/i18n";
import "./blog.css";
import JsonLd from "@/components/seo/JsonLd";
import { BLOG_PAGE_SIZE, getPublishedBlogCategories, getPublishedBlogPage, toAbsoluteUrl } from "@/lib/blog";
import { siteSeo } from "@/lib/seo";
import { matchingGuides } from "@/lib/local-blog-preview";

type BlogPageProps = {
  searchParams: Promise<BlogQuery>;
  locale?: Locale;
};

function buildBlogPageUrl(page: number) {
  return page > 1 ? `/blog?page=${page}` : "/blog";
}

export async function generateMetadata({ searchParams }: BlogPageProps): Promise<Metadata> {
  const params = await searchParams;
  const requestedPage = parseBlogQuery(params).page;
  const { currentPage, totalPages } = await getPublishedBlogPage({
    page: requestedPage,
    limit: BLOG_PAGE_SIZE,
  });

  const canonicalPath = buildBlogPageUrl(currentPage);
  const canonicalUrl = toAbsoluteUrl(canonicalPath);
  const isOutOfRange = requestedPage > totalPages;
  const title =
    currentPage > 1
      ? `Solar Energy Blog & Insights - Page ${currentPage} | ${siteSeo.name}`
      : `Solar Energy Blog & Insights for Homes & Businesses | ${siteSeo.name}`;

  const description =
    "Explore expert guides on solar panel installation, inverter selection, cost planning, EV charging, and maintenance for residential and commercial projects.";

  const keywords = [
    "solar energy blog",
    "solar panel installation guide",
    "solar inverter guide",
    "solar maintenance tips",
    "solar cost planning",
    "residential solar solutions",
    "commercial solar solutions",
    "EV charger with solar",
    "Fujitek Solar Energy blog",
  ];

  return {
    title,
    description,
    keywords,
    alternates: {
      canonical: canonicalPath,
    },
    robots: isOutOfRange
      ? {
          index: false,
          follow: true,
        }
      : undefined,
    openGraph: {
      title,
      description,
      type: "website",
      url: canonicalUrl,
      siteName: siteSeo.name,
      images: [
        {
          url: toAbsoluteUrl("/images/solar-journal.png"),
          alt: "Solar energy blog insights by Fujitek Solar Energy",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [toAbsoluteUrl("/images/solar-journal.png")],
    },
  };
}

export const revalidate = 900;

export default async function BlogPage({ searchParams, locale = defaultLocale }: BlogPageProps) {
  const filters = parseBlogQuery(await searchParams);
  const [{ items: published, currentPage, totalPages, total }, categories, drafts] = await Promise.all([
    getPublishedBlogPage({ ...filters, locale, limit: BLOG_PAGE_SIZE }),
    getPublishedBlogCategories(),
    matchingGuides(locale, filters),
  ]);
  const items = [...published];
  if (filters.oldest && currentPage === totalPages) items.push(...drafts.items.reverse());
  if (!filters.oldest && currentPage === 1) items.unshift(...drafts.items);
  const topics = Array.from(new Set([...categories, ...drafts.topics]));
  const t = blogText[locale];
  const pageUrl = (page: number) => blogHref(locale, { ...filters, page });
  if (filters.page !== currentPage) redirect(pageUrl(currentPage));
  const collectionPageUrl = toAbsoluteUrl(pageUrl(currentPage));

  const blogCollectionSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${collectionPageUrl}#webpage`,
    name: "Solar Energy Blog & Insights",
    description:
      "Expert solar articles on installation, inverter planning, maintenance, and project economics for homes and businesses.",
    url: collectionPageUrl,
    isPartOf: {
      "@type": "WebSite",
      name: siteSeo.name,
      url: siteSeo.url,
    },
    mainEntity: {
      "@type": "ItemList",
      itemListElement: published.map((post, index) => ({
        "@type": "ListItem",
        position: (currentPage - 1) * BLOG_PAGE_SIZE + index + 1,
        url: toAbsoluteUrl(articlePath(post.slug, locale)),
        name: post.title,
      })),
    },
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: toAbsoluteUrl(`/${locale}`),
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Blog",
        item: toAbsoluteUrl(blogHref(locale)),
      },
      ...(currentPage > 1
        ? [
            {
              "@type": "ListItem",
              position: 3,
              name: `Page ${currentPage}`,
              item: collectionPageUrl,
            },
          ]
        : []),
    ],
  };

  return (
    <div className="journal">
      <JsonLd data={blogCollectionSchema} />
      <JsonLd data={breadcrumbSchema} />
      <section className="journal-hero">
        <div className="solar-horizon" aria-hidden />
        <div className="energy-container">
          <div>
            <p className="energy-kicker"><Sun size={17} aria-hidden />{t.badge}</p>
            <h1>{t.title} <span>{t.highlight}</span></h1>
            <p>{t.intro}</p>
          </div>
          <Image src="/images/solar-journal.png" width={1683} height={935} loading="eager"
            alt="" sizes="(max-width: 700px) 63vw, 490px" />
        </div>
      </section>
      <section className="energy-container">
        <BlogTools filters={filters} categories={topics} total={total + drafts.items.length} locale={locale} />
        {items.length > 0 && (
          <div className="journal-grid">
            {items.map((post, index) => (
              <BlogCard key={post.slug} post={post} locale={locale} eager={index < 2} />
            ))}
          </div>
        )}
        {totalPages > 1 && (
          <nav className="journal-pages" aria-label={t.pages}>
            {currentPage > 1 && <Link href={pageUrl(currentPage - 1)}>{t.previous}</Link>}
            {Array.from({ length: totalPages }, (_, index) => index + 1).map(page => (
              <Link key={page} href={pageUrl(page)} aria-current={page === currentPage ? "page" : undefined}>
                {page}
              </Link>
            ))}
            {currentPage < totalPages && <Link href={pageUrl(currentPage + 1)}>{t.next}</Link>}
          </nav>
        )}
        <BlogHelp locale={locale} />
      </section>
    </div>
  );
}
