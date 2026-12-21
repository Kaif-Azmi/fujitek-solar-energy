import {
  DataTexture, DataUtils, EquirectangularReflectionMapping, HalfFloatType, RGBAFormat,
} from "three";

// A small linear HDR panorama. Soft boxes reflect in the enamel, glass and metal as
// the product turns. Three prefilters it once and shares it across all models.
export function studioMap() {
  const width = 256, height = 128;
  const data = new Uint16Array(width * height * 4);
  const lights = [
    // azimuth, elevation, width, height, intensity, blue tint
    [-.94, .44, .54, .24, 5, .03],
    [.78, .18, .09, .72, 8, .18],
    [2.4, .42, .72, .13, 7, .24],
    [-2.25, -.1, .14, .68, 4, .08],
    [.22, 1.15, 1.1, .16, 3, .06],
  ];
  for (let y = 0; y < height; y++) {
    const elevation = (y / height - .5) * Math.PI;
    for (let x = 0; x < width; x++) {
      const angle = (x / width - .75) * 2 * Math.PI;
      const azimuth = angle < -Math.PI ? angle + Math.PI * 2 : angle;
      let brightness = .11 + .07 * Math.sin(elevation);
      let blue = .04;
      for (const [a, e, w, h, intensity, tint] of lights) {
        const u = (azimuth - a) / w, v = (elevation - e) / h;
        if (Math.abs(u) > 1.6 || Math.abs(v) > 1.6) continue;
        const light = intensity * Math.exp(-(u ** 8 + v ** 8));
        brightness += light;
        blue += light * tint;
      }
      const i = (y * width + x) * 4;
      data[i] = DataUtils.toHalfFloat(brightness);
      data[i+1] = DataUtils.toHalfFloat(brightness + blue * .5);
      data[i+2] = DataUtils.toHalfFloat(brightness + blue);
      data[i+3] = DataUtils.toHalfFloat(1);
    }
  }
  const map = new DataTexture(data, width, height, RGBAFormat, HalfFloatType);
  map.mapping = EquirectangularReflectionMapping;
  map.needsUpdate = true;
  return map;
}
