import { CatmullRomCurve3, Group, Mesh, MeshBasicMaterial, TorusGeometry, TubeGeometry, Vector3 } from "three";
import { batch, box, cable, decal, disk, finish, part } from "./parts";

const led = (color: string) => new MeshBasicMaterial({ color, toneMapped: false });

function ring(parent: Group, material: Mesh["material"], radius: number, thickness: number, x: number, y: number, z: number) {
  const mesh = new Mesh(new TorusGeometry(radius, thickness, 6, 48), material);
  mesh.position.set(x, y, z);
  parent.add(mesh);
}

// A conceptual board with a wound toroidal inductor, heat sink and capacitor bank.
function circuit(parent: Group) {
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

function display(parent: Group, x: number, y: number, z: number, charger: boolean) {
  const screen = part(parent, x, y, z);
  const w = charger ? 1.84 : 1.45, h = w / 2.45;
  box(screen, finish("#52657b", .7, .24), w + .088, h + .088, .044, 0, 0, 0, .022);
  box(screen, finish("#020810"), w + .065, h + .065, .038, 0, 0, .012, .019);
  decal(screen, w, h, 0, 0, .033, (ctx, width, height) => {
    const light = ctx.createLinearGradient(0, 0, width, height);
    light.addColorStop(0, "#113a68");
    light.addColorStop(.62, "#041634");
    light.addColorStop(1, "#0c3050");
    ctx.fillStyle = light;
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = "#7ce9ff";
    ctx.font = "bold 28px Arial";
    ctx.fillText(charger ? "SOLAR   ›   BAT" : "AC OUT     50 Hz", 24, 44);
    ctx.font = "600 105px Arial";
    ctx.fillStyle = "#efffff";
    ctx.fillText(charger ? "13.8" : "230", 21, 159);
    ctx.font = "bold 49px Arial";
    ctx.fillText("V", charger ? 246 : 210, 159);
    ctx.fillStyle = "#78e4ff";
    ctx.fillRect(312, 23, 2, 163);
    ctx.strokeStyle = "#acfff0";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.roundRect(360, 60, 104, 96, 9);
    ctx.stroke();
    ctx.fillRect(464, 91, 9, 33);
  });
  const bars = Array.from({ length: 4 }, (_, i) =>
    box(screen, led("#71ffbf"), w * .032, h * .335, .004, w * (.24 + .043 * i), -.015 * h, .037));
  return (t: number) => {
    bars.forEach((bar, i) => { bar.visible = i < 2 + Math.floor(t * 2) % 3; });
  };
}

function brand(parent: Group, logo: HTMLImageElement, y: number, z: number, charger = false) {
  decal(parent, 1.19, .31, -.91, y, z, (ctx, w, h) => {
    if (logo.naturalWidth) ctx.drawImage(logo, 380, 508, 3060, 800, 0, 0, w, h);
    else {
      ctx.fillStyle = "#115d9f";
      ctx.font = "bold 80px Arial";
      ctx.fillText("Fujitek Solar", 0, 92);
    }
  });
  decal(parent, 1.37, .13, .78, y, z, (ctx, w, h) => {
    ctx.fillStyle = "#284361";
    ctx.font = "bold 39px Arial";
    ctx.textAlign = "right";
    ctx.fillText(charger ? "SOLAR CHARGER" : "SOLAR INVERTER", w, h * .82);
  });
}

function controls(parent: Group, x: number, y: number, z: number) {
  const base = finish("#03080f"), keys = finish("#243346", .52, .27);
  const steel = finish("#bccfdf", .85, .2);
  for (let i = -1; i <= 1; i++) {
    const cx = x + i * .396;
    const r = i ? .124 : .2;
    disk(parent, base, r + .031, .04, cx, y, z);
    disk(parent, steel, r + .016, .034, cx, y, z + .014);
    disk(parent, keys, r, .05, cx, y, z + .021);
    if (!i) ring(parent, led("#53f2ff"), r - .019, .011, cx, y, z + .046);
    decal(parent, .17, .17, cx, y, z + .048, (ctx, w, h) => {
      ctx.strokeStyle = i ? "#dfedff" : "#86fbff";
      ctx.lineWidth = 54;
      ctx.lineCap = "round";
      ctx.translate(w/2, h/2);
      ctx.beginPath();
      if (i) {
        ctx.moveTo(-137, 0); ctx.lineTo(137, 0);
        if (i > 0) { ctx.moveTo(0,-137); ctx.lineTo(0,137); }
      } else {
        ctx.arc(0, 24, 178, -.95, Math.PI + .95);
        ctx.moveTo(0, -211); ctx.lineTo(0, 0);
      }
      ctx.stroke();
    });
  }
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

export function inverter(logo: HTMLImageElement) {
  const root = new Group();
  const shell = finish("#dae4f0", .24, .33);
  const white = finish("#fafbff", .12, .24);
  const steel = finish("#a9c1d8", .72, .24);
  const dark = finish("#132338", .32, .32);
  const slot = finish("#030810");
  const lid = part(root);
  const front = part(root);
  const board = circuit(root);

  box(root, dark, 3.44, .21, 2.66, 0, -.91, 0, .09);
  box(root, shell, 3.4, 1.76, .13, 0, 0, -1.255, .06);
  box(lid, shell, 3.48, .19, 2.64, 0, .95, 0, .092);
  box(lid, dark, 3.425, .05, 2.58, 0, .848, 0);
  for (const side of [-1, 1]) {
    box(root, shell, .13, 1.72, 2.64, side * 1.675, 0, 0, .064);
    for (const z of [-1.08, 1.08]) {
      disk(lid, steel, .052, .012, side * 1.51, 1.044, z).rotation.x = 0;
      box(lid, dark, .063, .005, .012, side * 1.51, 1.05, z).rotation.y = side + z;
      disk(root, slot, .19, .16, side * 1.35, -1.07, z).rotation.x = 0;
      disk(root, steel, .186, .024, side * 1.35, -1.027, z).rotation.x = 0;
    }
    const vents = part(root, side * 1.74);
    vents.rotation.y = side * Math.PI / 2;
    for (let i = 0; i < 10; i++) {
      const y = .55 - i * .12;
      box(vents, slot, .68, .065, .035, -.81, y, 0, .017);
      box(vents, steel, .688, .025, .058, -.81, y + .03, .012).rotation.x = .38;
    }
    if (side < 0) {
      for (let i = 0; i < 18; i++) box(vents, dark, .044, 1.1, .026, -.24 + i * .079, 0, 0, .013);
    }
  }
  const fanMount = part(root, 1.74, 0, -.38);
  fanMount.rotation.y = Math.PI / 2;
  const fan = coolingFan(fanMount, 0, 0, 0);

  // Sculpted front, smoked glass, illuminated status rail and recessed intake.
  box(front, dark, 3.42, 1.97, .126, 0, .02, 1.316, .06);
  box(front, white, 3.52, 2.064, .41, 0, .02, 1.513, .184);
  brand(front, logo, .784, 1.722);
  box(front, steel, 3.25, 1.035, .18, 0, .037, 1.675, .09);
  box(front, finish("#091527", .31, .14), 3.21, .99, .206, 0, .037, 1.686, .102);
  box(front, finish("#005ccd", .34, .17), 3.04, .068, .058, 0, -.461, 1.737, .029);
  box(front, led("#40deff"), 2.945, .014, .01, 0, -.448, 1.767);
  const update = display(front, -.444, .053, 1.796, false);
  controls(front, .93, .053, 1.798);
  for (let i = 0; i < 3; i++) {
    disk(front, slot, .059, .018, -1.39, .257 - i * .2, 1.79);
    disk(front, led(["#62ffac","#43caff","#3b5062"][i]), .035, .019, -1.39, .257 - i * .2, 1.796);
  }
  box(front, dark, 2.99, .276, .078, 0, -.703, 1.696, .039);
  for (let i = 0; i < 39; i++) {
    const x = (i - 19) * .074;
    box(front, slot, .043, .204, .012, x, -.703, 1.735);
    box(front, steel, .014, .205, .026, x - .026, -.703, 1.737).rotation.y = -.4;
  }

  const rear = part(root, 0, 0, -1.32);
  rear.rotation.y = Math.PI;
  const rearFan = coolingFan(rear, -.73, 0, 0);
  box(rear, dark, 1.26, 1.18, .11, .78, 0, .047, .054);
  box(rear, slot, .69, .4, .062, .78, .255, .12, .031);
  for (let i = -1; i <= 1; i++) box(rear, steel, .042, .123, .093, .78 + i * .19, i ? .21 : .31, .19);
  for (const s of [-1,1]) {
    const x = .78 + s * .264;
    disk(rear, s > 0 ? finish("#e33b34") : slot, .163, .2, x, -.229, .182);
    disk(rear, steel, .093, .06, x, -.229, .293);
    disk(rear, slot, .059, .01, x, -.229, .323);
  }
  batch(root);
  return { root, animate(open: number, time: number) {
    lid.position.y = 1.66 * Math.min(1, open * 1.22);
    board.position.y = -.32 + 1.42 * Math.max(0, (open - .2) / .8);
    board.visible = open > .001;
    front.position.z = .51 * open;
    root.position.y = -.47 * open;
    root.position.z = -.14;
    fan.rotation.z = rearFan.rotation.z = time * 3;
    update(time);
  }};
}

export function charger(logo: HTMLImageElement) {
  const root = new Group();
  const face = part(root);
  const board = circuit(root);
  const navy = finish("#152741");
  const black = finish("#0c1624");
  const blue = finish("#0857be", .36, .22);
  const silver = finish("#e3ebf5", .52);
  const green = finish("#169c82");
  box(root, navy, 3.5, 2.57, .15, 0, 0, -.445, .07);
  for (const side of [-1, 1]) {
    box(root, black, .155, 2.56, .71, side * 1.45, 0, -.085, .07);
    box(root, black, 3, .135, .73, 0, side * 1.21, -.085, .055);
    for (const y of [-1.04,1.04]) {
      disk(root, silver, .086, .02, side * 1.63, y, -.358);
      disk(root, black, .057, .026, side * 1.63, y, -.35);
    }
    for (let i = 0; i < 11; i++) box(root, navy, .1, .066, .63, side * 1.536, -.8 + .15 * i, -.077);
  }
  for (let i = 0; i < 22; i++) box(root, black, .054, 2.12, .17, -1.35 + .13 * i, 0, -.587);
  board.rotation.x = Math.PI / 2;
  board.scale.setScalar(.87);
  box(face, navy, 3.04, 2.62, .28, 0, 0, .34, .14);
  box(face, blue, 3, 1.986, .3, 0, .301, .478, .146);
  box(face, finish("#f5f9ff", .18, .27), 2.82, .414, .154, 0, 1.077, .579, .077);
  const badge = part(face, .056, .245, 0);
  badge.scale.set(.81, .81, 1);
  brand(badge, logo, 1.027, .658, true);
  box(face, finish("#081327", .3, .18), 2.7, 1.005, .13, 0, .34, .608, .065);
  const update = display(face, 0, .34, .681, true);
  for (const side of [-1,1]) {
    for (let j = -1; j <= 1; j++) {
      disk(face, j > 0 ? led(side > 0 ? "#71ffbf" : "#54eaff") : navy, .038, .015, side * 1.128, .34 + j * .18, .675);
    }
  }
  const keys = part(face, 0, -.42, .637);
  keys.scale.setScalar(.89);
  controls(keys, 0, 0, 0);
  for (const side of [-1,1]) {
    for (let j = 0; j < 5; j++) box(face, navy, .038, .191, .027, side * (.856 + j * .084), -.403, .627, .013);
  }
  box(face, black, 2.43, .52, .08, 0, -.951, .486, .04);
  for (let i = 0; i < 6; i++) {
    const x = -.945 + .378 * i;
    box(face, green, .36, .416, .18, x, -.946, .56, .034);
    disk(face, black, .117, .025, x, -.946, .654);
    disk(face, silver, .092, .031, x, -.946, .664);
    box(face, navy, .141, .022, .01, x, -.946, .68).rotation.z = i * .7;
  }
  decal(face, 2.16, .113, 0, -1.209, .532, (ctx, w, h) => {
    ctx.font = "bold 23px Arial";
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ["+   PV   −","+   BAT   −","+   LOAD   −"].forEach((label, i) => ctx.fillText(label, w / 2 + (i - 1) * 179, h * .86));
  });
  batch(root);
  return { root, animate(open: number, time: number) {
    board.visible = open > .001;
    face.position.z = open * 2.14;
    board.position.z = -.338 + open * 1.09;
    root.position.z = -open * 1.07;
    update(time);
  }};
}
