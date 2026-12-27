import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { articleCover, isLocalDraft, localDraftSlugs, subsidySlug } from "@/lib/blog-display";
import { previewMetadata } from "@/lib/local-blog-preview";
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
  // The locale layout requires an explicit route even for a development preview.
  const published = await getPublishedBlogSlugs();

  return locales.flatMap((locale) =>
    [...published, ...localDraftSlugs()].map((slug) => ({
      locale,
      slug,
    })),
  );
}

export async function generateMetadata({ params }: LocalizedBlogPostPageProps): Promise<Metadata> {
  const { locale, slug } = await params;

  if (!isLocale(locale)) return {};
  if (isLocalDraft(slug)) return previewMetadata(locale, slug);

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
  const translated = post.slug === subsidySlug;
  const base = buildLocalizedMetadata({
    locale: translated ? locale : defaultLocale,
    pathname: `/blog/${post.slug}`,
    title,
    description,
    keywords: Array.from(new Set([...post.tags, post.category, "solar blog", "rooftop solar"])),
  });

  return {
    ...base,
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
