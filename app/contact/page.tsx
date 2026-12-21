import type { Metadata } from "next";
import { buildPageMetadata, pageSeo } from "@/lib/seo";
import ContactPageView from "./ContactPageView";

export const metadata: Metadata = buildPageMetadata(pageSeo.contact);

export default function ContactPage() {
  return <ContactPageView />;
}
