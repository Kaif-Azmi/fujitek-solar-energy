import {
  Group, Mesh, PlaneGeometry, SRGBColorSpace, Texture, TorusGeometry,
} from "three";
import { batch, box, disk, finish, part } from "./parts";

const width = 2.26, height = 3.41, depth = 1.72;

// Coordinates below are in pixels on the supplied original photographs. A patch
// can sit on, project from, or recess into the cabinet using its own depth profile.
type Bounds = [number, number, number, number];
type Profile = (u: number, v: number) => number;

function face(root: Group, photo: Texture, rear: boolean) {
  const side = part(root, 0, 0, (rear ? -1 : 1) * depth / 2);
  if (rear) side.rotation.y = Math.PI;
  const [top, bottom] = rear ? [214, 1385] : [86, 943];
  const material = finish("#f6f6f6", .015, .57);
  photo.colorSpace = SRGBColorSpace;
  photo.anisotropy = 4;
  photo.needsUpdate = true;
  material.map = photo;
  // The front photograph tapers at the bottom. Use the inside of both green
  // returns as reference lines to keep the lettering square on the metalwork.
  const yAt = (y: number) => (y - top) / (bottom - top);
  const left = (y: number) => rear ? 141 : 215 + 23 * yAt(y);
  const right = (y: number) => rear ? 885 : 807 - 24 * yAt(y);
  const localX = (x: number, y: number) => ((x - left(y)) / (right(y) - left(y)) - .5) * width;
  const localY = (y: number) => (.5 - yAt(y)) * height;

  function patch([x1,y1,x2,y2]: Bounds, z: number, profile?: Profile, columns = 1, rows = 1) {
    const geo = new PlaneGeometry(1, 1, columns, rows);
    const { position, uv } = geo.attributes;
    for (let i = 0; i < position.count; i++) {
      const u = uv.getX(i), v = 1 - uv.getY(i);
      const y = y1 + v * (y2 - y1);
      const x = x1 + u * (x2 - x1);
      const sx = x1 === 0 ? left(y) + u * (right(y) - left(y)) : x;
      position.setXYZ(i, localX(sx, y), localY(y), z + (profile?.(u, v) ?? 0));
      uv.setXY(i, sx / photo.image.width, 1 - y / photo.image.height);
    }
    geo.computeVertexNormals();
    side.add(new Mesh(geo, material));
  }

  if (!rear) {
    patch([0,top,0,bottom], 0, undefined, 8, 18);
    patch([280,164,737,356], .006, bevel(.012), 32, 18);
    patch([330,209,365,257], .019, bevel(.045), 8, 8);
    for (const [x,y] of [[670,220],[633,257],[707,257],[670,293]]) {
      patch([x-9,y-9,x+9,y+9], .019, dome(.011), 8, 8);
    }
    for (const x of [325,693]) {
      for (let i = 0; i < 10; i++) {
        const y = 586 + 27.25 * i;
        patch([x-39,y-9,x+39,y+9], .001, bevel(.026), 10, 6);
      }
    }
    patch([441,632,584,676], .001, dome(.013), 18, 8);
    return side;
  }

  // Four strips leave a physical opening for the breaker and terminal bay.
  patch([0,top,0,816], 0);
  patch([141,816,230,1258], 0);
  patch([780,816,885,1258], 0);
  patch([0,1258,0,bottom], 0);
  patch([230,816,780,1258], 0, bevel(-.092), 34, 28);
  for (const x of [302,450,583,712]) {
    patch([x-25,864,x+25,984], -.09, bevel(.081), 10, 12);
    patch([x-22,934,x+22,982], -.007, bevel(.046), 8, 8);
  }
  for (const x of [287,333,426,470,558,602,686,730]) {
    patch([x-15,1083,x+15,1189], -.09, bevel(.099), 8, 12);
    for (const y of [1106,1163]) patch([x-10,y-10,x+10,y+10], .01, dome(.012), 8, 8);
  }
  patch([185,282,222,332], .002, bevel(.043), 8, 8);
  patch([220,403,374,550], .001, bevel(.058), 18, 18);
  patch([248,430,337,521], .061, dome(.067), 20, 20);
  patch([276,425,308,546], .063, bevel(.125), 10, 16);
  const guard = part(side, localX(666,600), localY(600), .019);
  const chrome = finish("#dce2ec", .79, .23);
  for (const r of [130,116,100,85,70,53,37,20]) {
    const wire = new Mesh(new TorusGeometry(r * width / 744, .006, 6, 64), chrome);
    wire.scale.y = (height / 1171) / (width / 744);
    guard.add(wire);
  }
  for (const s of [-1,1]) {
    box(guard, chrome, 1.023, .011, .012, 0, 0, .009).rotation.z = s * .771;
    for (const t of [-1,1]) {
      disk(guard, chrome, .026, .024, s * .365, t * .354, 0);
      box(guard, finish("#475568"), .025, .005, .004, s * .365, t * .354, .013).rotation.z = s;
    }
  }
  return side;
}

function bevel(rise: number): Profile {
  return (u,v) => Math.min(1, 16 * Math.min(u, 1-u, v, 1-v)) * rise;
}

function dome(rise: number): Profile {
  return (u,v) => Math.sqrt(Math.max(0, 1 - (2*u-1)**2 - (2*v-1)**2)) * rise;
}

export function pcu(front: Texture, back: Texture) {
  const root = new Group();
  const green = finish("#45af53", .28, .33);
  const silver = finish("#bec9d3", .68, .28);
  const seam = finish("#215b34", .3);
  const rubber = finish("#475259");

  box(root, green, width + .052, height + .032, depth - .23, 0, 0, 0, .032);
  box(root, green, width + .06, .044, depth + .016, 0, height/2 + .012, 0, .014);
  for (const s of [-1,1]) {
    const flank = part(root, s * width/2, 0, 0);
    flank.rotation.y = s * Math.PI/2;
    box(flank, green, depth, height + .01, .052, 0, 0, 0, .014);
    box(flank, seam, depth - .014, .009, .008, 0, .072, .025);
    for (const edge of [-1,1]) {
      const z = edge * (depth/2 - .075);
      box(flank, green, .151, height + .016, .047, z, 0, .012, .014);
      for (const y of [-1.55, .18, 1.55]) {
        disk(flank, silver, .027, .013, z, y, .039);
        box(flank, seam, .031, .006, .005, z, y, .046).rotation.z = s * edge;
      }
      disk(root, rubber, .093, .099, s * .918, -height/2 - .045, edge * .675).rotation.x = 0;
    }
  }
  const frontPanel = face(root, front, false);
  face(root, back, true);
  batch(root);
  return { root, frontPanel, width, height, depth };
}
