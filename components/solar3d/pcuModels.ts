export const capacities = [1, 2.5, 3.5, 5] as const;
export type Capacity = typeof capacities[number];
export const ROTATION_IDLE_MS = 3000;

export const pcuModels = {
  1: { voltage: 12, base: "1kva_12_mppt_pcu_", portraitWidth: 5.68, viewHeight: 4.14 },
  2.5: { voltage: 24, base: "2.5kva_24_mppt_pcu_", portraitWidth: 4.28, viewHeight: 4.45 },
  3.5: { voltage: 24, base: "fujitek-pcu-", portraitWidth: 3.36, viewHeight: 4.48 },
  5: { voltage: 48, base: "5kva_48_mppt_pcu_", portraitWidth: 3.96, viewHeight: 4.52 },
} as const;

export function pcuName(capacity: Capacity) {
  return `Fujitek ${capacity} kVA MPPT PCU`;
}

export async function loadPcuPhotos(capacity: Capacity) {
  const [front, back] = await Promise.all(["front.png", "back.webp"].map(async suffix => {
    const image = new Image();
    image.src = "/images/" + pcuModels[capacity].base + suffix;
    await image.decode();
    return image;
  }));
  return { capacity, front, back };
}

export type PcuPhotos = Awaited<ReturnType<typeof loadPcuPhotos>>;
