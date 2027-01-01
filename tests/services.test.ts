import { describe, expect, it } from "vitest";
import { getServiceInquiry, getServicesContent } from "@/app/services/content";
import { getServiceListSchema, ORG_ID } from "@/lib/structured-data";

describe.each(["en", "hi"] as const)("Services in %s", locale => {
  const content = getServicesContent(locale);

  it("links the provider to the same services and sections displayed on the page", () => {
    const list = getServiceListSchema(content, locale);
    expect(list.itemListElement).toHaveLength(content.services.length);
    list.itemListElement.forEach(({ item }, index) => {
      const service = content.services[index];
      expect(item).toMatchObject({
        "@type": "Service", name: service.title, description: service.description,
        provider: { "@id": ORG_ID }, url: `https://www.fujiteksolar.com/${locale}/services#${service.id}`,
      });
    });
  });

  it("keeps the service anchors used by the homepage", () => {
    expect(content.services.map(service => service.id)).toEqual([
      "solar-inverters", "solar-panels", "ev-chargers", "charge-controllers", "oem-bulk-supply",
    ]);
  });

  it("carries the selected service and localized message to the quote form", () => {
    const categories = ["Inverter", "Panel", "EV Charger", "Controller", "OEM"];
    content.services.forEach((service, index) => {
      expect(getServiceInquiry(locale, service.id)).toEqual({
        category: categories[index],
        message: service.inquiry,
      });
    });
  });

  it("distinguishes dealer applications and bulk pricing", () => {
    expect(getServiceInquiry(locale, "dealer")?.message).toBe(content.dealerInquiry);
    expect(getServiceInquiry(locale, "bulk")?.message).toBe(content.bulkInquiry);
    expect(content.bulkInquiry).not.toBe(content.dealerInquiry);
  });

  it("uses the ordinary contact form for unknown services", () => {
    expect(getServiceInquiry(locale, "unrecognized")).toBeUndefined();
  });
});

