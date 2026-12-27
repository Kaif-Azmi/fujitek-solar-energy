---
title: "How to Choose the Right Solar Inverter Size for Your Home"
author: "Fujitek Solar"
category: "Inverter Systems"
slug: "how-to-choose-solar-inverter-size-for-home"
proposedPath: "/blog/how-to-choose-solar-inverter-size-for-home"
canonicalPath: "/en/blog/how-to-choose-solar-inverter-size-for-home"
metaTitle: "Solar Inverter Size for Home: How to Choose (India Guide)"
metaDescription: "Choose the right solar inverter size for your home: running load, watts vs VA, starting surge, battery voltage and backup, with a worked example."
excerpt: "Will a 1 kVA inverter run a fridge, fans, lights and a TV? Follow a 550 W household example to check running power, starting surge and battery backup time."
tags: ["solar inverter sizing", "home backup", "watts vs VA", "battery backup", "rooftop solar"]
isPublished: false
---

# How to Choose the Right Solar Inverter Size for Your Home

By Fujitek Solar

Your fans, lights and TV are running smoothly during a power cut. Then the fridge compressor starts and the inverter trips. How can that happen when the appliances add up to just 550 W?

**To size a home solar inverter for backup, add the loads that run together, check both watts and VA, then allow for the biggest likely starting surge.** Check that the inverter can deliver that output in summer heat. Work out battery capacity separately for the hours of backup you need.

Here’s how to do it for a small home in India, including what to look for if you’re considering a 1 kVA inverter.

## Which appliances do you want to run during a power cut?

Picture a typical evening without grid power. Would you keep the fridge and all the fans on? Could the water pump start while they’re running? Write down the busiest combination you expect to use.

Read the electrical input rating on each appliance or in its manual. Multiply by the number you’ll use at once. If the load varies, ask your installer to measure it. A monthly electricity bill tells you how much energy you used over time, but it can’t tell you which appliances were on together.

### Worked example for a 550 W home load

- **Fans** — 240 W combined
- **Lights** — 60 W combined
- **TV** — 100 W
- **Refrigerator** — 150 W while the compressor is running

**Total running load = 240 + 60 + 100 + 150 = 550 W.**

These are illustrative figures. Replace them with your own appliance ratings. If you can leave the geyser, iron, induction cooktop or air conditioner off the backup circuit, you may be able to choose a smaller inverter.

## How do you convert watts to VA and kVA?

Watts (W) measure real power. Volt-amperes (VA) measure the apparent power the inverter must supply. **1 kVA = 1,000 VA.** The link between the two ratings is the load’s power factor.

> **Apparent power (VA) = real power (W) ÷ power factor**

For the same 550 W of appliances, changing the assumed power factor changes the answer.

- **At a power factor of 0.9** — 550 ÷ 0.9 ≈ **611 VA**
- **At a power factor of 0.8** — 550 ÷ 0.8 ≈ **688 VA**

These are two assumptions for the combined load. The actual power factor depends on which appliances are running. If you’re choosing between two models, ask your installer to measure the combined load in both W and VA.

A **1 kVA** label tells you the apparent power rating. It doesn’t promise 1,000 W of continuous output. Check the model’s continuous watt and VA limits in backup mode. Your load must fit within both.

## Can the inverter start your refrigerator or pump?

In our example, the fans, lights and TV already draw **400 W**. Suppose the fridge briefly needs three times its 150 W running power to start. That puts the fridge alone at 450 W during startup.

> **Starting demand = 400 W + 450 W = 850 W** for that moment.

During startup, use 450 W in place of the fridge’s usual 150 W. Adding it to the full 550 W would count the fridge twice.

The three-times multiplier is just an example. Actual starting current and duration vary. A motor’s power factor can also change as it starts, so the 850 W estimate alone cannot establish the required surge VA. Ask for the appliance’s starting current or VA and how long it lasts. Compare those figures, along with the other running loads, against the inverter’s surge rating **and its duration**. Include overlapping starts if the pump and fridge could restart together.

## How much spare capacity should you allow?

If you’re planning to add a second fridge or a pump, include it in the load list now. Then ask how much continuous power the inverter can supply at the temperature where it will be installed.

For example, [Victron’s inverter/charger guide](https://www.victronenergy.com/inverters-chargers/help-me-choose) describes full continuous output up to 25 °C for its own units, with output decreasing at higher temperatures. Other models can behave differently. Check the exact model’s temperature derating chart and the ventilation clearances in its manual, especially for Indian summers.

For a rough first estimate, inverter manufacturer PRAFLUX suggests multiplying the estimated VA by **1.2 to 1.5** for mixed loads. Using the unrounded 550 ÷ 0.8 calculation, that gives roughly **825 to 1,031 VA**. This is a planning shortcut. It isn’t a universal sizing standard and cannot confirm motor starting performance or replace the temperature check.

## Should you choose a 12 V, 24 V or 48 V inverter?

For a battery-based system, the inverter’s DC input must match the battery bank. Common nominal voltages include 12 V, 24 V and 48 V. Higher voltage reduces the current needed for the same output power at the same efficiency.

Assume the inverter is 85% efficient while supplying our 550 W load from the battery alone.

- **12 V bank** — 550 ÷ (12 × 0.85) ≈ **54 A**
- **24 V bank** — 550 ÷ (24 × 0.85) ≈ **27 A**

These are estimates at nominal voltage. Current can rise as battery voltage falls and when a motor starts. Have a qualified installer check the battery’s discharge limits, its battery management system where fitted, the charger settings, cables and protective devices for running and surge conditions.

## How long will a 150 Ah battery last at 550 W?

The inverter may start the fridge easily, yet the battery could run down before the power returns. To estimate backup time, use the usable energy of the whole battery bank.

> **Backup hours ≈ voltage × amp-hours × usable fraction × inverter efficiency ÷ average load in watts**

Take a 12 V, 150 Ah battery. For illustration, assume you can use 50% of its nominal energy, the inverter is 85% efficient and the load stays at 550 W with no solar contribution.

1. **Nominal energy** — 12 V × 150 Ah = 1,800 Wh.
2. **Usable battery energy** — 1,800 × 0.50 = 900 Wh.
3. **Estimated energy delivered to appliances** — 900 × 0.85 = 765 Wh.
4. **Estimated backup** — 765 ÷ 550 ≈ **1.4 hours**, or about 1 hour 23 minutes.

If you need two hours at that same load, your appliances need about **1,100 Wh**. That’s more than the 765 Wh in this example. You could reduce the backup load or ask your installer about a battery bank with more usable energy.

The 50% usable fraction and 85% efficiency are illustrative assumptions. Check the battery maker’s recommended discharge limit and [capacity at the expected discharge rate](https://www.victronenergy.com/media/pg/BMV-702/en/battery-capacity-and-peukert-exponent.html). Battery chemistry, age, temperature, inverter losses and the fridge cycling on and off all affect actual backup time.

## Will rooftop solar work when the grid goes down?

A conventional grid-tied system generally shuts down during an outage for safety, even in bright sunlight. If you want power during cuts, ask which circuits the system can supply while safely isolated from the grid. For backup after sunset, you’ll also need compatible storage or another energy source.

The [US Department of Energy’s guide to solar inverters](https://www.energy.gov/cmei/systems/solar-integration-inverters-and-grid-services-basics) explains the technical principle. In India, ask your electricity distribution company (DISCOM) and a qualified installer which connection, net-metering, safety and product certification requirements apply to your home.

If your main goal is to reduce bills while the grid is available, the 550 W backup calculation won’t size your entire rooftop system. Your installer should also consider the solar array, local conditions and permitted grid connection. See [how on-grid, off-grid and hybrid solar inverters differ](https://www.fujiteksolar.com/en/blog/on-grid-vs-off-grid-vs-hybrid-solar-inverter-difference).

## What should you check on a solar inverter datasheet?

Before comparing prices, ask for the exact model number and datasheet. Take these questions to the supplier.

- **Continuous output** — Can it supply your simultaneous load in both W and VA at the expected operating temperature?
- **Starting surge** — How much power and current can it supply, and for how long?
- **Battery compatibility** — Does it support your bank voltage, battery chemistry, charging requirements and discharge current?
- **Solar input** — Do the proposed panel strings stay within the maximum DC voltage, operating current, short-circuit current and permitted PV power limits? Ask the installer to check cold-weather open-circuit voltage and the operating voltage range of each maximum power point tracker (MPPT).
- **Backup operation** — Which outlets stay live during a power cut, and what limits apply to the backup output?

When you [compare Fujitek solar inverters](https://www.fujiteksolar.com/en/products), use the kVA, battery voltage and MPPT details to narrow your shortlist. Ask for the remaining specifications before choosing a model.

## Frequently asked questions

### What size solar inverter do I need for my home?

Start with the largest group of appliances you’ll run together. Check the continuous W and VA, motor starting demand and available output in hot weather. For backup, also check the battery’s power and energy limits.

### Is a 1 kVA inverter enough for a 550 W load?

It may be. Both illustrative running loads, 611 VA and 688 VA, are below 1,000 VA. You still need to confirm the inverter’s usable watt rating, startup capacity, surge duration and performance at the installation temperature.

### Can I run an air conditioner or water pump on a solar inverter?

Only if the system can handle the exact appliance’s running and starting demand alongside your other loads. For battery backup, confirm that the battery can supply the required current too.

### Does a bigger inverter give longer backup?

A higher kVA rating alone won’t extend backup time. More usable battery energy or a lower average load can extend runtime. Some larger inverters also draw more power when idle.

### Is 24 V better than 12 V for home backup?

At the same power and efficiency, moving from 12 V to 24 V halves the estimated current. The right choice depends on the inverter, charger and battery bank being compatible with each other.

## Need help sizing your system?

Write down the appliances you want to keep running, their input ratings, which ones might start together and the backup hours you need. If you already own panels or batteries, include photos of their labels.

[Share your appliance list with Fujitek Solar](https://www.fujiteksolar.com/en/contact) for help comparing options. Have a qualified professional confirm the final system design and wiring.
