import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { articleCover, controllerGuideSlug } from "@/lib/blog-display";
import BlogPostPage from "@/app/blog/[slug]/page";
import { getPublishedBlogBySlug, getPublishedBlogSlugs, toAbsoluteUrl } from "@/lib/blog";
import { siteSeo } from "@/lib/seo";
import { buildLocalizedMetadata, defaultLocale, isLocale, locales } from "@/lib/i18n";

export const revalidate = 900;

type LocalizedBlogPostPageProps = {
  params: Promise<{
    locale: string;
    slug: string;
  }>;
};

export async function generateStaticParams() {
  const published = await getPublishedBlogSlugs();

  return locales.flatMap((locale) =>
    published.map((slug) => ({
      locale,
      slug,
    })),
  );
}

export async function generateMetadata({ params }: LocalizedBlogPostPageProps): Promise<Metadata> {
  const { locale, slug } = await params;

  if (!isLocale(locale)) return {};

  const post = await getPublishedBlogBySlug(slug, locale);

  if (!post) {
    return {
      ...buildLocalizedMetadata({
        locale,
        pathname: `/blog/${slug}`,
        title: `Blog Not Found | ${siteSeo.name}`,
        description: siteSeo.description,
      }),
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const title = post.metaTitle || `${post.title} | ${siteSeo.name}`;
  const description = post.metaDescription || post.excerpt;
  const imageUrl = toAbsoluteUrl(articleCover(post.featuredImage));
  const translated = post.slug === controllerGuideSlug;
  const base = buildLocalizedMetadata({
    locale: translated ? locale : defaultLocale,
    pathname: `/blog/${post.slug}`,
    title,
    description,
    keywords: Array.from(new Set([...post.tags, post.category, "solar blog", "rooftop solar"])),
  });

  return {
    ...base,
    title: translated ? { absolute: title } : base.title,
    alternates: translated ? base.alternates : { canonical: base.alternates?.canonical },
    authors: [{ name: post.author }],
    category: post.category,
    openGraph: {
      ...base.openGraph,
      ...(!translated && { alternateLocale: undefined }),
      type: "article",
      authors: [post.author],
      section: post.category,
      tags: post.tags,
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt,
      images: [
        {
          url: imageUrl,
          alt: `${post.title} featured image`,
        },
      ],
    },
    twitter: {
      ...base.twitter,
      images: [imageUrl],
    },
  };
}

export default async function LocalizedBlogPostPage({ params }: LocalizedBlogPostPageProps) {
  const { locale, slug } = await params;

  if (!isLocale(locale)) {
    notFound();
  }

  return <BlogPostPage params={Promise.resolve({ slug, locale })} />;
}
