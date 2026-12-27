import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import BlogCard, { ArticleMeta, BlogHelp } from "@/components/blog/BlogCard";
import BlogContent, { CopyArticleLink } from "@/components/blog/BlogContent";
import { ArrowLeft, Languages } from "lucide-react";
import { articleBody, articleCover, articlePath, blogHref, blogText, isLocalDraft, subsidySlug, topicName } from "@/lib/blog-display";
import { localGuide, previewMetadata } from "@/lib/local-blog-preview";
import { defaultLocale, type Locale } from "@/lib/i18n";
import "../blog.css";
import JsonLd from "@/components/seo/JsonLd";
import {
  getPublishedBlogBySlug,
  getPublishedBlogSlugs,
  getRelatedPublishedBlogs,
  toAbsoluteUrl,
} from "@/lib/blog";
import { siteSeo } from "@/lib/seo";

const HERO_BLUR_DATA_URL =
  "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAiIGhlaWdodD0iMTIiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGxpbmVhckdyYWRpZW50IGlkPSJnIiB4MT0iMCIgeTE9IjAiIHgyPSIwIiB5Mj0iMSI+PHN0b3Agb2Zmc2V0PSIwJSIgc3RvcC1jb2xvcj0iI2YxZjVmOSIvPjxzdG9wIG9mZnNldD0iMTAwJSIgc3RvcC1jb2xvcj0iI2U2ZWZmNyIvPjwvbGluZWFyR3JhZGllbnQ+PHJlY3Qgd2lkdGg9IjIwIiBoZWlnaHQ9IjEyIiBmaWxsPSJ1cmwoI2cpIi8+PC9zdmc+";

type BlogPostPageProps = {
  params: Promise<{
    slug: string;
    locale?: Locale;
  }>;
};

export async function generateStaticParams() {
  const slugs = await getPublishedBlogSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params;
  if (isLocalDraft(slug)) return previewMetadata(defaultLocale, slug);
  const post = await getPublishedBlogBySlug(slug);

  if (!post) {
    return {
      title: `Blog Not Found | ${siteSeo.name}`,
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const canonicalPath = articlePath(post.slug);
  const canonicalUrl = toAbsoluteUrl(canonicalPath);
  const imageUrl = toAbsoluteUrl(articleCover(post.featuredImage));
  const title = post.metaTitle || `${post.title} | ${siteSeo.name}`;
  const description = post.metaDescription || post.excerpt;
  const keywords = Array.from(new Set([...post.tags, post.category, "solar blog", "rooftop solar"]));

  return {
    title,
    description,
    keywords,
    authors: [{ name: post.author }],
    category: post.category,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      title,
      description,
      type: "article",
      url: canonicalUrl,
      siteName: siteSeo.name,
      locale: "en_IN",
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
      card: "summary_large_image",
      title,
      description,
      images: [imageUrl],
    },
  };
}

export const revalidate = 900;

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug, locale = defaultLocale } = await params;
  const t = blogText[locale];
  const preview = isLocalDraft(slug);
  const post = preview ? await localGuide(locale, slug) : await getPublishedBlogBySlug(slug, locale);

  if (!post) {
    notFound();
  }

  const body = articleBody(post);
  const isGuide = post.slug === subsidySlug || preview;
  const other = locale === "en" ? "hi" : "en";
  const canonicalUrl = toAbsoluteUrl(articlePath(post.slug, locale));
  const imageUrl = toAbsoluteUrl(articleCover(post.featuredImage));
  const relatedPosts = await getRelatedPublishedBlogs(post.category, post.slug, 3, locale);

  const blogPostingSchema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${canonicalUrl}#blogposting`,
    headline: post.title,
    inLanguage: isGuide ? locale : defaultLocale,
    description: post.excerpt,
    articleSection: post.category,
    keywords: post.tags.length > 0 ? post.tags.join(", ") : undefined,
    author: {
      "@type": "Person",
      name: post.author,
    },
    publisher: {
      "@type": "Organization",
      name: siteSeo.name,
      logo: {
        "@type": "ImageObject",
        url: toAbsoluteUrl("/images/logos/fujitek-logo-tab.svg"),
      },
    },
    image: imageUrl,
    datePublished: post.publishedAt,
    dateModified: post.updatedAt,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": canonicalUrl,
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
      {
        "@type": "ListItem",
        position: 3,
        name: post.title,
        item: canonicalUrl,
      },
    ],
  };

  return (
    <div className={isGuide ? "journal journal-post subsidy-guide" : "journal journal-post"}>
      {!preview && <JsonLd data={blogPostingSchema} />}
      {!preview && <JsonLd data={breadcrumbSchema} />}
      <section className="story-hero">
        <div className="solar-horizon" aria-hidden />
        <div className="energy-container">
          <div>
            <div className="story-actions">
              <Link href={blogHref(locale)}><ArrowLeft size={17} aria-hidden />{t.back}</Link>
              {!preview && <CopyArticleLink locale={locale} canonicalUrl={canonicalUrl} />}
            </div>
            <Link className="journal-topic" href={blogHref(locale, { category: post.category })}>
              {topicName(post.category, locale)}
            </Link>
            <h1 id={body.titleId}>{post.title}</h1>
            <ArticleMeta post={post} locale={locale} />
            {isGuide && (
              <Link className="guide-language" href={articlePath(post.slug, other)} hrefLang={other} lang={other}>
                <Languages size={17} aria-hidden />{other === "hi" ? "हिंदी में पढ़ें" : "Read in English"}
              </Link>
            )}
          </div>
          <div className="journal-cover">
            <Image src={articleCover(post.featuredImage)} alt="" fill
              sizes="(max-width: 760px) 90vw, 530px" quality={72}
              loading="eager" fetchPriority="high" placeholder="blur" blurDataURL={HERO_BLUR_DATA_URL} />
          </div>
        </div>
      </section>

      <div className="energy-container">
        <BlogContent key={post.slug} post={body.post} locale={locale} />
        <BlogHelp locale={locale} />
        {relatedPosts.length > 0 && (
          <section className="journal-related">
            <div className="journal-heading">
              <h2>{t.related}</h2>
              <Link href={blogHref(locale)}>{t.back}</Link>
            </div>
            <div className="journal-grid">
              {relatedPosts.map(related => (
                <BlogCard key={related.slug} post={related} locale={locale} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
