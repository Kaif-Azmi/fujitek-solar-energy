import { DirectionalLight, Group, HemisphereLight, Texture } from "three";
import { pcu } from "./pcu";
import { photoCabinet } from "./photoCabinet";
import type { PcuPhotos } from "./pcuModels";

// Each viewer owns its textures, even when both are showing the same photos.
export function cabinet({ capacity, front, back }: PcuPhotos) {
  return capacity === 3.5
    ? pcu(new Texture(front), new Texture(back))
    : photoCabinet(capacity, new Texture(front), new Texture(back));
}

export function cabinetLights() {
  const lights = new Group();
  const key = new DirectionalLight(0xfffcfa, 1.63);
  key.position.set(-4, 5, 7);
  const rim = new DirectionalLight(0xd3edff, 1.8);
  rim.position.set(3, 4, -4);
  lights.add(key, rim, new HemisphereLight(0xffffff, 0xc7d4ef, 1.32));
  return lights;
}

// Linger on the photographed faces and turn past the narrower sides.
export function turnSpeed(yaw: number) {
  return .245 + 1.58 * Math.sin(yaw) ** 4;
}
