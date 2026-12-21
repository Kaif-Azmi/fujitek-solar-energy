import {
  BoxGeometry, CanvasTexture, CatmullRomCurve3, CylinderGeometry, Group, Material, Mesh,
  MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, SRGBColorSpace, TubeGeometry, Vector3,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

export const finish = (color: string, metalness = .12, roughness = .42) =>
  new MeshStandardMaterial({ color, metalness, roughness });

export function part(parent: Group, x = 0, y = 0, z = 0) {
  const group = new Group();
  group.position.set(x, y, z);
  parent.add(group);
  return group;
}

export function box(parent: Group, material: Material, w: number, h: number, d: number,
  x: number, y: number, z: number, bevel = 0) {
  const geo = bevel ? new RoundedBoxGeometry(w, h, d, 2, bevel) : new BoxGeometry(w, h, d);
  const mesh = new Mesh(geo, material);
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}

export function disk(parent: Group, material: Material, radius: number, depth: number,
  x: number, y: number, z: number) {
  const mesh = new Mesh(new CylinderGeometry(radius, radius, depth, 32), material);
  mesh.position.set(x, y, z);
  mesh.rotation.x = Math.PI / 2;
  parent.add(mesh);
  return mesh;
}

export function cable(parent: Group, material: Material, points: number[][], radius = .028) {
  const curve = new CatmullRomCurve3(points.map(p => new Vector3(...p)));
  parent.add(new Mesh(new TubeGeometry(curve, Math.max(24, (points.length - 1) * 7), radius, 10), material));
}

type Paint = (ctx: CanvasRenderingContext2D, w: number, h: number) => void;

export function texture(w: number, h: number, paint: Paint) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  paint(canvas.getContext("2d")!, w, h);
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

export function decal(parent: Group, w: number, h: number, x: number, y: number, z: number, paint: Paint) {
  const map = texture(512, Math.round(512 * h / w), paint);
  const face = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ map, toneMapped: false, transparent: true, depthWrite: false }));
  face.position.set(x, y, z);
  parent.add(face);
  return face;
}

export function productBadge(parent: Group, logo: HTMLImageElement, title: string,
  w: number, x: number, y: number, z: number) {
  return decal(parent, w, w * .146, x, y, z, (ctx, width, height) => {
    ctx.fillStyle = "#f6f8fa";
    ctx.beginPath();
    ctx.roundRect(0, 0, width, height, 9);
    ctx.fill();
    ctx.fillStyle = "#164e92";
    if (logo.naturalWidth) ctx.drawImage(logo, 380, 508, 3060, 800, 14, 11, 194, 51);
    else {
      ctx.font = "bold 28px Arial";
      ctx.fillText("Fujitek Solar", 14, 48);
    }
    ctx.fillStyle = "#b7c4d0";
    ctx.fillRect(223, 14, 2, height - 28);
    ctx.fillStyle = "#1a314a";
    ctx.font = "bold 21px Arial";
    ctx.textAlign = "center";
    ctx.fillText(title, 366, 45, 259);
  });
}

// Bake the small stationary fittings together, leaving moving groups independent.
export function batch(parent: Group) {
  const sets = new Map<Material, Mesh[]>();
  for (const child of parent.children) {
    if (child instanceof Group) batch(child);
    if (!(child instanceof Mesh) || child.material.transparent) continue;
    if (!sets.has(child.material)) sets.set(child.material, []);
    sets.get(child.material)!.push(child);
  }
  for (const [material, meshes] of sets) {
    if (meshes.length < 2) continue;
    const geometries = meshes.map(mesh => {
      mesh.updateMatrix();
      const geo = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry;
      if (geo !== mesh.geometry) mesh.geometry.dispose();
      return geo.applyMatrix4(mesh.matrix);
    });
    const merged = mergeGeometries(geometries);
    parent.remove(...meshes);
    parent.add(new Mesh(merged, material));
    geometries.forEach(g => g.dispose());
  }
}

export function release(root: Group) {
  const materials = new Set<Material>();
  root.traverse(object => {
    if (object instanceof Mesh) {
      object.geometry.dispose();
      materials.add(object.material);
    }
  });
  for (const material of materials) {
    if (material instanceof MeshBasicMaterial || material instanceof MeshStandardMaterial) material.map?.dispose();
    material.dispose();
  }
}
