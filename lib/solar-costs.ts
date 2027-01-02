// Historical installed prices from the 2025 North India guide, in thousands of rupees.
// Each row is on-grid, off-grid, hybrid. Only an on-grid quote was given for 8 kW.
export const prices = {
  1: [[75, 85], [85, 95], [110, 125]],
  2: [[135, 150], [155, 175], [185, 210]],
  3: [[165, 185], [215, 240], [240, 270]],
  5: [[255, 285], [360, 400], [390, 430]],
  8: [[395, 440], null, null],
  10: [[485, 535], [600, 670], [690, 760]],
} as const;

export type Capacity = keyof typeof prices;
export const capacities = Object.keys(prices).map(Number) as Capacity[];
const rupees = new Intl.NumberFormat("en-IN");
export function priceRange([low, high]: readonly [number, number]) {
  return `₹${rupees.format(low * 1000)} – ₹${rupees.format(high * 1000)}`;
}

export function installedPrices(index: 0 | 1 | 2) {
  return "<ul>" + capacities.map(kw => {
    const range = prices[kw][index];
    return range ? `<li><strong>${kw} kW</strong> ${priceRange(range)}</li>` : "";
  }).join("") + "</ul>";
}
