import { articlePath, costSlug, gridSlug, inverterGuideSlug, subsidySlug } from "./blog-display";
import { gridComparisonTable } from "./grid-hindi";
import { installedPrices } from "./solar-costs";

// These are revisions of specific published editions. Never replace an editor's later work.
const editions = new Map([
  [gridSlug, "2026-02-24T09:31:39.939Z"],
  [costSlug, "2026-02-23T18:36:14.579Z"],
  [inverterGuideSlug, "2026-12-27T15:32:24.327Z"],
  [subsidySlug, "2026-12-27T09:28:36.185Z"],
]);

// Both languages were revised together. Keep modification dates stable across builds.
const revisedAt = "2027-01-01T20:24:00.000Z";
export function guideUpdatedAt(slug: string, original: Date) {
  return editions.get(slug) === original.toISOString() ? new Date(revisedAt) : original;
}

const gridGuide = {
  title: "On-grid vs off-grid vs hybrid solar systems for your home",
  metaTitle: "On-Grid vs Off-Grid Solar Systems | When to Choose Hybrid",
  metaDescription: "Compare on-grid, off-grid and hybrid solar inverters for an Indian home. See which can run during a power cut and how to estimate battery needs.",
  excerpt: "What happens to the lights when the grid goes down? Compare three solar setups for a home with a reliable grid, frequent cuts or no connection.",
  content: `
<p><strong>An on-grid solar system draws from the electricity grid when the panels fall short. An off-grid system has to supply the entire load locally.</strong> A hybrid system can keep the grid connection and supply selected appliances during a power cut if the installation includes a suitable backup output and energy source.</p>
<h2>On-grid vs off-grid vs hybrid solar inverter comparison</h2>
${gridComparisonTable}
<p>Start with two questions. Can you rely on a grid connection at the property? Which appliances need to keep running when it fails?</p>
<h2>On-grid solar inverter (grid-tied system)</h2>
<p>At noon, a home using 1 kW while its panels supply 1.5 kW has 0.5 kW of surplus power. The system may export that surplus if the local electricity distributor permits it. The credit on your bill depends on the metering agreement.</p>
<h3>Will on-grid solar work during a power cut?</h3>
<p>A standard grid-tied inverter shuts down when the grid fails, even on a sunny afternoon. If your main goal is a lower daytime bill and you already have separate backup, ask for an on-grid quote first.</p>
<h2>Off-grid solar inverter (battery-based system)</h2>
<p>Consider a farmhouse without a grid connection. The pump may run mainly in daylight, while the fridge and lights need power after sunset. Size the panels for daily use and battery charging, then check how long stored energy will last through cloudy weather.</p>
<p>Include battery replacement in the budget. Compare <a href="${articlePath(costSlug)}">historical installed costs for 1 to 10 kW systems</a> before requesting fresh local quotes.</p>
<h2>Hybrid solar inverter and battery backup</h2>
<p>In a grid-connected home with evening outages, a hybrid inverter can serve a separate set of backup circuits. Ask the installer to identify the sockets on that output. A model that accepts a battery may still need additional equipment to supply those circuits during an outage.</p>
<h3>Off-grid vs hybrid for a two-hour outage</h3>
<p>Suppose the fans, router and lights use 300 W together. Two hours of backup requires <strong>300 W × 2 h = 600 Wh</strong> at the appliances. Battery capacity must also account for conversion losses and the usable share of its stored energy.</p>
<p>For a hybrid quote, check that the selected circuits can run for those two hours. For an off-grid quote, count the rest of the night too. The same 300 W load over eight hours needs 2.4 kWh before losses. Check motor starting demand separately with the <a href="${articlePath(inverterGuideSlug)}">home inverter sizing example</a>.</p>
<h2>Which solar inverter is best for you?</h2>
<ul>
<li><strong>Reliable grid and high daytime use.</strong> Compare an on-grid design with your current daytime consumption and export rules.</li>
<li><strong>No grid connection.</strong> Ask how an off-grid design covers overnight loads and recharges the battery after a low-sun day.</li>
<li><strong>Grid connection and essential backup.</strong> Ask for the hybrid inverter’s continuous and surge limits in backup mode and the usable battery capacity.</li>
</ul>
<p>For residential projects, check the <a href="${articlePath(subsidySlug)}">PM Surya Ghar eligibility rules</a> before including a subsidy in your budget. When you <a href="/en/products">compare solar inverter models and prices</a>, ask the supplier to confirm grid compatibility and backup capability for the exact model. An MPPT label alone describes charge control.</p>`,
};

const costGuide = {
  title: "Solar panel installation cost in India in 2025, from 1 to 10 kW",
  metaTitle: "Solar Panel Installation Cost in India (2025) | 1–10 kW",
  metaDescription: "A 3 kW on-grid system was estimated at ₹1,65,000 to ₹1,85,000 in North India in 2025. Compare installed prices, batteries and the cost after subsidy.",
  excerpt: "Compare 2025 installed prices in North India for on-grid, off-grid and hybrid solar. See what a 3 kW quote included and how to compare a new offer.",
  content: `
<p>In 2025, a 3 kW on-grid rooftop solar installation in North India was estimated at <strong>₹1,65,000 to ₹1,85,000 before subsidy</strong>. The estimates below cover Delhi, Haryana, Rajasthan and Uttar Pradesh. Use them as historical examples and get a new site-specific quote before budgeting.</p>
<h2>1. On-grid solar system cost in India (2025)</h2>
<p>These estimates included panels, the inverter, mounting structure, wiring, earthing, protection boxes and installation.</p>
${installedPrices(0)}
<h3>What would a 3 kW solar system cost after subsidy?</h3>
<p>Subtracting an approved ₹78,000 from the historical range gives <strong>₹87,000 to ₹1,07,000</strong>. Check <a href="${articlePath(subsidySlug)}">PM Surya Ghar eligibility, amounts and payment timing</a>. Ask for the full invoice price and the amount due before any subsidy arrives.</p>
<h2>2. Off-grid solar system cost in India (2025)</h2>
${installedPrices(1)}
<p>Battery storage accounted for much of the difference. The guide recorded ₹19,000–₹22,000 for a 150 Ah tubular battery and ₹22,000–₹24,000 for a 200 Ah unit. Lithium examples ranged from ₹35,000 to ₹60,000 per unit. Compare usable watt-hours at the specified voltage and the number of batteries in the quote.</p>
<h2>3. Hybrid solar system cost in India (2025)</h2>
${installedPrices(2)}
<p>The original estimates did not include 8 kW off-grid or hybrid installations. Check how much storage and which backup circuits each proposal includes. <a href="${articlePath(gridSlug)}">Compare on-grid, off-grid and hybrid systems</a> for your power supply.</p>
<h2>4. Solar panel price per watt in India (2025)</h2>
<p>The 2025 panel estimates were ₹24–₹28 per watt for polycrystalline, ₹28–₹34 for mono PERC and ₹32–₹38 for TOPCon. For example, 3,000 W at ₹30 per watt works out to ₹90,000 for panels alone. Add the other equipment and installation when comparing with a complete system.</p>
<h2>5. Inverter cost in India (2025)</h2>
<ul><li>1 kW on-grid inverter ₹18,000–₹22,000</li><li>3 kW on-grid inverter ₹28,000–₹35,000</li><li>5 kW hybrid inverter ₹65,000–₹80,000</li><li>10 kW hybrid inverter ₹1,10,000–₹1,35,000</li></ul>
<p>For backup, <a href="${articlePath(inverterGuideSlug)}">calculate the inverter size for your appliances</a>. Verify the battery voltage, continuous output and motor starting limits before comparing models.</p>
<h2>6. How to estimate payback from your own bills</h2>
<p>Use twelve months of bills to estimate how much generation you could consume at home. Value exports separately under your local tariff. Subtract annual maintenance from estimated bill savings, then divide the net installation cost by that annual saving for simple payback. Account for financing and future battery replacements separately.</p>
<h2>7. What changes the installed price?</h2>
<p>Ask each supplier to specify roof structure, cable runs, protection, metering, labour, taxes and warranty coverage. Check whether a shaded roof needs extra work and whether installation and approvals are separate charges.</p>
<h2>8. How to compare two solar quotes</h2>
<p>Place the two prices before subsidy side by side. Match panel capacity, inverter model, usable battery energy and included work. A lower quote that leaves out mounting or wiring can cost more once those items are added.</p>
<p><a href="/en/contact">Request current equipment pricing</a> with your location, proposed system size and backup needs. Confirm installation charges with the installer.</p>`,
};

type PublishedEdition = { slug: string; updatedAt: Date; content: string };

export function reviseEnglishGuide<T extends PublishedEdition>(post: T) {
  const updatedAt = guideUpdatedAt(post.slug, post.updatedAt);
  if (updatedAt === post.updatedAt) return post;
  switch (post.slug) {
    case gridSlug: return { ...post, ...gridGuide, updatedAt };
    case costSlug: return { ...post, ...costGuide, updatedAt };
    case inverterGuideSlug: return {
      ...post, updatedAt,
      metaTitle: "What Size Solar Inverter Do I Need? 1 kVA Load Example",
      metaDescription: "Can a 1 kVA inverter run a fridge, fans, lights and TV? Work through a 550 W home load, starting surge and backup time for a 150 Ah battery.",
      content: post.content.replace("<h2>How much spare capacity should you allow?</h2>", `
<h3>How much load can a 1 kVA inverter run?</h3>
<p>Imagine two 1,000 VA inverters with continuous limits of 700 W and 900 W. At a power factor of 0.9, an 800 W load draws about 889 VA. It exceeds the first unit’s watt limit. It fits both continuous limits of the second, although a starting motor still needs a separate surge check.</p>
<p>These are illustrative ratings. When comparing models, ask for the continuous limits in both W and VA in backup mode.</p>
<h2>How much spare capacity should you allow?</h2>`),
    };
    case subsidySlug: return {
      ...post, updatedAt,
      metaTitle: "PM Surya Ghar Subsidy | 1–3 kW Amounts and Net Cost",
      metaDescription: "Check PM Surya Ghar eligibility and subsidy amounts for 1, 2 and 3 kW. See a ₹1,80,000 quote worked out after subsidy and when claim processing starts.",
      content: post.content.replace("<h2>Who is eligible for the rooftop solar subsidy?</h2>", `
<h2>How much do you pay after the PM Surya Ghar subsidy?</h2>
<p>Suppose a vendor quotes ₹1,80,000 for a 3 kWp system. If the full general-category central subsidy is approved, your net cost is <strong>₹1,80,000 − ₹78,000 = ₹1,02,000</strong>. This example excludes loan interest, extra work and any state assistance.</p>
<p>Ask for a payment schedule showing how much you owe before the subsidy arrives. Use the <a href="${articlePath(costSlug)}">2025 installation cost guide</a> to compare sizes and get a current quote for your roof.</p>
<h2>Who is eligible for the rooftop solar subsidy?</h2>`)
        .replace("<h2>PM Surya Ghar subsidy FAQs</h2>", `<h2>PM Surya Ghar subsidy FAQs</h2>
<h3>How long does the subsidy take after approval?</h3>
<p>The <a href="https://mnre.gov.in/static/uploads/2025/07/fa89c9df8a171d9bfb30e3c7124fd12e.pdf">MNRE guidelines</a> allow 15 days for claim processing after approval by the electricity distributor (DISCOM). Bank credit dates may vary. Check the claim status and account details on the <a href="https://www.pmsuryaghar.gov.in/">National Portal</a>.</p>`),
    };
    default: return post;
  }
}
