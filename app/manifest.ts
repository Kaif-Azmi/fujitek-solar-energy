import type { MetadataRoute } from "next";
import { siteSeo } from "@/lib/seo";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: siteSeo.name,
    short_name: "Fujitek Solar",
    start_url: "/",
    display: "browser",
    icons: [
      { src: "/icon-192x192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512x512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
