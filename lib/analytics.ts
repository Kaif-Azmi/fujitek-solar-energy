import { productionOrigin } from "@/lib/i18n";

type Tag = (...args: unknown[]) => void;
declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: Tag;
  }
}

let lastPage = "";
let measurementId = "";

// Only the public production site should send data, never local builds or previews.
export function startAnalytics() {
  const id = process.env.NEXT_PUBLIC_GA_ID?.trim();
  if (process.env.NODE_ENV !== "production" || !id || !/^G-[A-Z0-9]+$/.test(id)
    || window.location.origin !== productionOrigin || navigator.doNotTrack === "1"
    || ("globalPrivacyControl" in navigator && navigator.globalPrivacyControl === true)) return false;
  if (measurementId) return true;

  window.dataLayer ??= [];
  window.gtag ??= function () {
    // The Google tag expects an Arguments object for each queued command.
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments);
  };
  window.gtag("consent", "default", {
    analytics_storage: "denied", ad_storage: "denied",
    ad_user_data: "denied", ad_personalization: "denied",
  });
  window.gtag("js", new Date());
  window.gtag("config", id, {
    send_page_view: false,
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  });
  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${id}`;
  document.head.appendChild(script);
  measurementId = id;
  return true;
}

export function trackPage(pathname: string) {
  if (!measurementId || !/^\/(en|hi)(\/(about|contact|services|(products|blog)(\/[a-z0-9-]+)?))?$/.test(pathname)) return;
  const page = productionOrigin + pathname;
  if (page === lastPage) return;
  // Exclude searches, quote parameters, hash fragments and external referrer paths.
  const referrer = lastPage || (document.referrer ? new URL(document.referrer).origin : "");
  window.gtag?.("set", { page_location: page, page_referrer: referrer });
  window.gtag?.("event", "page_view", { send_to: measurementId });
  lastPage = page;
}

type Interaction =
  | { name: "phone_click" | "whatsapp_click" | "quote_start" }
  | { name: "generate_lead"; source: "contact_form" | "advisor" }
  | { name: "select_item"; productId: string };

export function trackInteraction(event: Interaction) {
  if (!measurementId || !lastPage) return;
  const params = event.name === "generate_lead" ? { lead_source: event.source }
    : event.name === "select_item" ? { items: [{ item_id: event.productId }] } : {};
  try {
    window.gtag?.("event", event.name, { send_to: measurementId, ...params });
  } catch {
    // A blocked analytics tag must never interrupt a successful quote or callback.
  }
}
