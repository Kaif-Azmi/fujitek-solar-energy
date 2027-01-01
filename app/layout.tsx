import "./globals.css";
import "./motion.css";
import type { Metadata } from "next";
import { headers } from "next/headers";
import { Geist, Geist_Mono } from "next/font/google";
import JsonLd from "@/components/seo/JsonLd";
import { defaultLocale, hrefLangByLocale, normalizeLocale } from "@/lib/i18n";
import { siteSeo } from "@/lib/seo";
import { getLocalBusinessSchema, getOrganizationSchema, getWebsiteSchema } from "@/lib/structured-data";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: `${siteSeo.name} | Solar & Inverter Solutions`,
    template: `%s | ${siteSeo.name}`,
  },
  description: siteSeo.description,
  keywords: siteSeo.keywords,
  metadataBase: new URL(siteSeo.url),
  icons: {
    // Serve the ICO from public so the URL stays stable across Next.js builds.
    icon: [
      { url: "/favicon-96x96.png", sizes: "96x96", type: "image/png" },
      { url: "/favicon.ico", sizes: "16x16 32x32 48x48 256x256", type: "image/x-icon" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const requestHeaders = await headers();
  const localeFromHeader = normalizeLocale(requestHeaders.get("x-locale"));
  const lang = hrefLangByLocale[localeFromHeader ?? defaultLocale];
  const organizationSchema = getOrganizationSchema();
  const webSiteSchema = getWebsiteSchema();
  const localBusinessSchema = getLocalBusinessSchema();

  return (
    <html lang={lang} suppressHydrationWarning>
      <body id="top" className={`bg-app ${geistSans.variable} ${geistMono.variable} antialiased`}>
        <JsonLd data={organizationSchema} />
        <JsonLd data={webSiteSchema} />
        <JsonLd data={localBusinessSchema} />
        {children}
      </body>
    </html>
  );
}
