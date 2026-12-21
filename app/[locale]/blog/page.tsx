import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { parseBlogQuery, type BlogQuery } from "@/lib/blog-display";
import BlogPage from "@/app/blog/page";
import { buildLocalizedMetadata, isLocale } from "@/lib/i18n";
import { getTranslator } from "@/lib/i18n-server";

export const revalidate = 900;

type LocalizedBlogPageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<BlogQuery>;
};

export async function generateMetadata({ params, searchParams }: LocalizedBlogPageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};

  const t = await getTranslator(locale);

  const filters = parseBlogQuery(await searchParams);
  const metadata = buildLocalizedMetadata({
    locale,
    pathname: filters.page > 1 ? `/blog?page=${filters.page}` : "/blog",
    title: t("meta.blog.title"),
    description: t("meta.blog.description"),
  });
  if (filters.category || filters.search || filters.oldest) metadata.robots = { index: false, follow: true };
  return metadata;
}

export default async function LocalizedBlogPage({ params, searchParams }: LocalizedBlogPageProps) {
  const { locale } = await params;

  if (!isLocale(locale)) {
    notFound();
  }

  return <BlogPage locale={locale} searchParams={searchParams} />;
}
