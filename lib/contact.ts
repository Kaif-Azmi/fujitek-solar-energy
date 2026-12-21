export const inquiryTypes = {
  Panel: "Solar Panels",
  Inverter: "Solar Inverters",
  Battery: "Solar Batteries",
  "EV Charger": "EV Chargers",
  Controller: "Smart PWM Charge Controllers",
  Bulk: "Bulk / Dealer Inquiry",
  OEM: "OEM Partnership",
};

export function normalizePhone(value: string): string | null {
  if (!/^\+?[\d\s().-]+$/.test(value.trim())) return null;
  const digits = value.replace(/\D/g, "");
  if (digits.length === 10) return digits;
  if (digits.length === 12 && digits.startsWith("91")) return digits.slice(2);
  return null;
}

export function looksLikeEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

