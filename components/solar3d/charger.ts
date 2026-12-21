import {
  Group, Mesh, MeshBasicMaterial, PlaneGeometry, SRGBColorSpace, TextureLoader,
} from "three";
import { circuit } from "./equipment";
import { batch, box, decal, disk, finish, part, productBadge } from "./parts";
import { project } from "./photoCabinet";

// Sample just the illuminated LCD from the existing controller artwork.
// Map its angled corners to the flat display behind the separate lens.
function lcd(face: Group, redraw: () => void) {
  const screen = part(face, 0, .473, .585);
  box(screen, finish("#061326", .28, .28), 2.17, 1.084, .145, 0, 0, 0, .072);
  box(screen, finish("#253649", .42, .28), 2.023, .956, .04, 0, 0, .049, .02);
  const sample = project([1147,274,1447,256,1447,417,1147,422]);
  const geo = new PlaneGeometry(1.89, .868, 20, 10);
  const uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++) {
    const [x, y] = sample(uv.getX(i), 1 - uv.getY(i));
    uv.setXY(i, x / 1774, 1 - y / 887);
  }
  const map = new TextureLoader().load("/images/charging-equipment.png", redraw);
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = 4;
  const display = new Mesh(geo, new MeshBasicMaterial({ map, toneMapped: false }));
  display.position.z = .074;
  screen.add(display);
  const lens = finish("#b7e3ff", .34, .09);
  lens.transparent = true;
  lens.opacity = .14;
  lens.depthWrite = false;
  box(screen, lens, 1.94, .91, .032, 0, 0, .094, .016);
}

export function charger(logo: HTMLImageElement, redraw: () => void) {
  const root = new Group();
  const face = part(root);
  const board = circuit(root);
  const shell = finish("#232d3b", .23, .41);
  const resin = finish("#151e2d", .1, .49);
  const recess = finish("#040911", .1, .65);
  const blue = finish("#0867bb", .27, .34);
  const steel = finish("#d3d9dc", .74, .26);
  const alloy = finish("#586879", .62, .34);
  const green = finish("#50ab43", .07, .4);

  // Rear mounting flanges, cooling fins and the inner mounting posts.
  box(root, shell, 3.54, 2.7, .12, 0, 0, -.52, .06);
  box(root, resin, 2.955, 2.84, .12, 0, 0, -.43, .055);
  for (let i = -12; i <= 12; i++) {
    box(root, alloy, .04, 2.49, .21, .112*i, 0, -.67, .015);
    box(root, shell, .051, 2.47, .044, .112*i, 0, -.77, .014);
  }
  const rear = part(root, 0, 0, -.807);
  rear.rotation.y = Math.PI;
  box(rear, shell, 2.18, .41, .032, 0, 0, 0, .012);
  productBadge(rear, logo, "CHARGE CONTROLLER", 2.02, 0, 0, .018);
  // Heat spreader beneath the board and stiffening ribs in the back housing.
  box(root, alloy, 1.07, .88, .039, .624, .31, -.343, .016);
  for (let i = -5; i <= 5; i++) {
    box(root, shell, .032, 1.91, .078, i*.16 - .32, 0, -.339);
  }
  for (const sign of [-1,1]) {
    box(root, shell, .142, 2.79, .72, sign*1.408, 0, -.044, .06);
    box(root, shell, 2.86, .126, .73, 0, sign*1.347, -.05, .055);
    const vents = part(root, sign*1.478, 0, -.029);
    vents.rotation.y = sign*Math.PI/2;
    for (let i = -6; i <= 6; i++) {
      box(vents, recess, .47, .076, .016, 0, i*.153, 0, .008);
      box(vents, alloy, .446, .012, .011, 0, i*.153 - .035, .008);
    }
    for (const end of [-1,1]) {
      disk(root, alloy, .097, .022, sign*1.619, end*1.012, -.454);
      disk(root, recess, .07, .026, sign*1.619, end*1.012, -.45);
      disk(root, steel, .075, .17, sign*1.194, end*1.067, -.29);
      disk(root, recess, .034, .175, sign*1.194, end*1.067, -.29);
    }
  }
  board.rotation.x = Math.PI/2;
  board.scale.setScalar(.86);
  for (let i = -7; i <= 7; i++) {
    box(board, steel, .042, .128, .042, .102*i, .09, 1.01);
    box(board, resin, .083, .062, .094, .102*i, .09, 1.01);
  }

  // Two injection-moulded sections with a recessed seam, raised keys and legends.
  box(face, recess, 2.95, 2.825, .062, 0, 0, .306, .029);
  box(face, shell, 3, 2.87, .272, 0, 0, .462, .13);
  box(face, blue, 3.011, 2.012, .315, 0, .435, .468, .139);
  productBadge(face, logo, "SOLAR CHARGER", 2.04, 0, 1.188, .629);
  lcd(face, redraw);
  for (const i of [-1,0,1]) {
    const x = i * .592;
    disk(face, recess, .174, .027, x, -.27, .629);
    disk(face, alloy, .154, .055, x, -.27, .657);
    disk(face, resin, .147, .059, x, -.27, .676);
    decal(face, .153, .153, x, -.27, .707, (ctx,w,h) => {
      ctx.fillStyle = "#edf4fe";
      ctx.textAlign = "center";
      ctx.font = "bold 425px Arial";
      ctx.fillText(i ? (i > 0 ? "+" : "−") : "M", w/2, h*.795);
    });
  }
  const indicators = [-1,0,1].map(i => {
    disk(face, recess, .055, .024, 1.218, .502 - .164*i, .626);
    const lamp = new MeshBasicMaterial({ color: i < 0 ? "#89ffac" : "#1b383e" });
    disk(face, lamp, .036, .031, 1.218, .502 - .164*i, .633);
    return lamp;
  });

  // Deep individual terminal wells, captive cross-head screws and cable entries.
  box(face, recess, 2.34, .577, .054, 0, -1.054, .591, .026);
  for (let i = 0; i < 6; i++) {
    const x = (i - 2.5)*.365;
    box(face, green, .342, .451, .227, x, -1.042, .645, .029);
    disk(face, resin, .13, .016, x, -1.019, .754);
    disk(face, alloy, .115, .029, x, -1.019, .769);
    disk(face, steel, .096, .022, x, -1.019, .781);
    for (const a of [0, Math.PI/2]) {
      box(face, resin, .122, .021, .007, x, -1.019, .792).rotation.z = a + .63*i;
    }
    disk(face, recess, .094, .025, x, -1.265, .669).rotation.x = 0;
  }
  decal(face, 2.18, .125, 0, -.677, .602, (ctx,w,h) => {
    ctx.fillStyle = "#f5f7fb";
    ctx.textAlign = "center";
    ctx.font = "bold 22px Arial";
    ["+   PV   −", "+   BAT   −", "+  LOAD  −"].forEach((s,i) => ctx.fillText(s,(i+.5)*w/3,h*.8));
  });
  batch(root);
  return { root, animate(open: number, time: number) {
    board.visible = open > .001;
    face.position.set(-3.16*open, 0, 3.46*open);
    board.position.set(-1.68*open, 0, -.218 + 2.03*open);
    root.position.set(1.58*open, 0, -1.73*open);
    indicators[1].color.set(Math.sin(time*4) > 0 ? "#78e8ff" : "#20404d");
  }};
}
