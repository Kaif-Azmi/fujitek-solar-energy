import { CatmullRomCurve3, Group, Mesh, TorusGeometry, TubeGeometry, Vector3 } from "three";
import { batch, box, cable, disk, finish, part } from "./parts";
import { cabinet } from "./cabinet";
import type { PcuPhotos } from "./pcuModels";

function ring(parent: Group, material: Mesh["material"], radius: number, thickness: number, x: number, y: number, z: number) {
  const mesh = new Mesh(new TorusGeometry(radius, thickness, 6, 48), material);
  mesh.position.set(x, y, z);
  parent.add(mesh);
}

// A conceptual board with a wound toroidal inductor, heat sink and capacitor bank.
export function circuit(parent: Group) {
  const board = part(parent);
  const copper = finish("#ff893e", .73, .24);
  const metal = finish("#cedbea", .72, .25);
  const dark = finish("#101f30");
  const traces = finish("#69ad7b");
  box(board, finish("#086452"), 2.98, .07, 2.12, 0, 0, 0, .03);
  for (let i = 0; i < 14; i++) {
    box(board, traces, 2.83, .005, .011, 0, .037, -.91 + .14 * i);
    box(board, traces, .011, .005, 1.86, -1.3 + .2 * i, .037, 0);
  }
  for (const x of [-1.36, 1.36]) {
    for (const z of [-.92, .92]) disk(board, metal, .055, .14, x, .01, z).rotation.x = 0;
  }
  const core = part(board, -.72, .26, .12);
  core.rotation.x = Math.PI / 2;
  ring(core, dark, .408, .18, 0, 0, 0);
  const turns = 34;
  const wire = Array.from({ length: turns * 12 }, (_, i) => {
    const v = i * Math.PI / 6, u = v / turns;
    const r = .408 + .189 * Math.cos(v);
    return new Vector3(r * Math.cos(u), r * Math.sin(u), .189 * Math.sin(v));
  });
  core.add(new Mesh(new TubeGeometry(new CatmullRomCurve3(wire, true), wire.length, .026, 6, true), copper));
  box(board, metal, 1.1, .08, .95, .73, .08, -.37);
  for (let i = 0; i < 11; i++) box(board, metal, .036, .5, .95, .21 + .104 * i, .36, -.37);
  for (let i = 0; i < 3; i++) {
    const x = .28 + i * .42;
    disk(board, dark, .18, .5, x, .29, .58).rotation.x = 0;
    disk(board, metal, .15, .014, x, .542, .58).rotation.x = 0;
    box(board, metal, .07, .426, .013, x, .29, .756);
    for (const angle of [-.7,.7]) box(board, dark, .24, .005, .01, x, .55, .58).rotation.y = angle;
  }
  for (let i = 0; i < 5; i++) {
    const x = -1.21 + i * .26;
    box(board, dark, .18, .12, .32, x, .105, -.69);
    for (let pin = 0; pin < 4; pin++) box(board, metal, .24, .05, .024, x, .066, -.8 + pin * .07);
  }
  cable(board, finish("#ff5635"), [[-1.35,.07,.5],[-1.4,.5,.68],[-.56,.36,.93],[.08,.05,.86]]);
  cable(board, dark, [[-1.31,.07,.42],[-1.33,.48,.54],[-.55,.35,.85],[.04,.05,.78]]);
  return board;
}

function coolingFan(parent: Group, x: number, y: number, z: number) {
  const mount = part(parent, x, y, z);
  const frame = finish("#121d2d", .46, .27);
  const graphite = finish("#334459", .58, .26);
  const steel = finish("#a7bcd4", .77, .23);
  disk(mount, finish("#020509"), .66, .028, 0, 0, 0);
  ring(mount, frame, .63, .04, 0, 0, .035);
  const rotor = part(mount, 0, 0, .04);
  for (let i = 0; i < 7; i++) {
    const a = i * Math.PI * 2 / 7;
    const blade = disk(rotor, graphite, .244, .022, -.35 * Math.sin(a), .35 * Math.cos(a), 0);
    blade.scale.z = .49;
    blade.rotation.set(Math.PI/2, 0, a + 1.13, "ZXY");
  }
  disk(mount, frame, .19, .07, 0, 0, .05);
  disk(mount, steel, .099, .01, 0, 0, .085);
  for (let i = 0; i < 6; i++) ring(mount, graphite, .16 + .088 * i, .014, 0, 0, .09);
  for (const s of [-1,1]) {
    box(mount, graphite, 1.58, .036, .025, 0, 0, .105).rotation.z = s * Math.PI / 4;
    for (const t of [-1,1]) {
      disk(mount, frame, .074, .107, s * .565, t * .565, .055);
      disk(mount, steel, .05, .015, s * .565, t * .565, .113);
      box(mount, frame, .069, .012, .01, s * .565, t * .565, .12).rotation.z = t;
    }
  }
  return rotor;
}

// The enclosures use the original product photographs. The removable electronics
// are illustrative, scaled to fit the four cabinets rather than service diagrams.
export function inverter(photos: PcuPhotos) {
  const { root, frontPanel, width: w, height: h, depth: d } = cabinet(photos);
  const compact = photos.capacity === 1;
  const inside = part(root, 0, 0, d/2);
  const tray = part(inside);
  const board = circuit(inside);
  const backing = part(frontPanel);
  const steel = finish("#a3b4c7", .65, .31);
  const dark = finish("#192939", .32);
  const copper = finish("#cc672c", .6);

  // Keep the electronics in portrait orientation in the tower cabinets.
  const short = Math.min(w, h), long = Math.max(w, h);
  const scale = Math.min(short / 2.48, long / 3.28);
  board.scale.setScalar(scale);
  board.rotation.set(Math.PI/2, 0, compact ? 0 : -Math.PI/2, "ZXY");
  if (compact) tray.rotation.z = Math.PI/2;
  box(backing, steel, w - .034, h - .034, .065, 0, 0, -.035, .025);
  box(backing, dark, w - .13, h - .13, .035, 0, 0, -.074, .016);
  box(tray, steel, short - .045, long - .045, .06, 0, 0, .025, .024);
  box(tray, dark, short - .14, long - .14, .035, 0, 0, .064, .016);
  const mount = part(tray, 0, long * .21, .09);
  mount.scale.setScalar(Math.min(short * .53, long * .34));
  const fan = coolingFan(mount, 0, 0, 0);
  for (const side of [-1, 1]) {
    for (const end of [-1, 1]) {
      disk(tray, steel, .045, .14, side * (short/2 - .14), end * (long/2 - .14), .09);
    }
    const x = side * short * .16;
    box(tray, steel, short * .29, long * .29, .11, x, -long * .225, .14, .025);
    for (let i = -4; i <= 4; i++) {
      box(tray, side > 0 ? steel : copper, .03, long * .26, .16, x + i * short * .029, -long * .225, .26);
    }
    const edge = side * short * .39;
    cable(tray, side > 0 ? dark : finish("#df402d"), [
      [edge, long * .32, .08], [edge, 0, .23], [edge, -long * .36, .22], [x, -long * .39, .1],
    ], .035);
  }
  batch(inside);
  batch(backing);

  return { root, animate(open: number, time: number) {
    // Stack the wide desktop unit vertically. The tower faces slide out sideways
    // so the front artwork, board and cooling assembly remain visible together.
    const x = compact ? 0 : -1.08 * w * open;
    const y = compact ? -3.42 * open : 0;
    const z = (compact ? 1.48 : 1.28 * w) * open;
    frontPanel.position.set(x, y, d/2 + z);
    root.position.set(-x/2, -y/2, -z/2);
    inside.visible = backing.visible = open > .001;
    tray.scale.z = open;
    board.scale.y = scale * open;
    board.position.set(x * .51, y * .5, z * .5);
    fan.rotation.z = time * 3;
  }};
}
