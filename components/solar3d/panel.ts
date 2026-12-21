import { Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry } from "three";
import { batch, box, cable, disk, finish, part, productBadge, texture } from "./parts";

// One texture keeps the fine contact fingers and solder ribbons sharp at a
// distance without adding thousands of meshes to the interactive model.
function solarCells() {
  return texture(1600, 960, (ctx,w,h) => {
    ctx.fillStyle = "#d7e1ec";
    ctx.fillRect(0,0,w,h);
    const size = 160;
    for (let col = 0; col < 10; col++) {
      for (let row = 0; row < 6; row++) {
        ctx.save();
        ctx.translate(col*size, row*size);
        const shade = Math.sin(13*col + 31*row);
        const blue = ctx.createLinearGradient(0,0,size,size);
        blue.addColorStop(0, `hsl(216 87% ${24 + shade*3}%)`);
        blue.addColorStop(.58, `hsl(220 88% ${16 + shade*2}%)`);
        blue.addColorStop(1, "#061939");
        ctx.beginPath();
        ctx.moveTo(11,1);
        for (const [x,y] of [[149,1],[159,11],[159,149],[149,159],[11,159],[1,149],[1,11]]) ctx.lineTo(x,y);
        ctx.closePath();
        ctx.fillStyle = blue;
        ctx.fill();
        ctx.clip();
        ctx.fillStyle = "#93c3ff30";
        for (let y = 3; y < size; y += 3) ctx.fillRect(0,y,size,.7);
        for (let x = 20; x < size; x += 40) {
          ctx.fillStyle = "#bfd7f5bb";
          ctx.fillRect(x-1,0,1.55,size);
          ctx.fillStyle = "#f4faff";
          for (let y = 16; y < size; y += 32) ctx.fillRect(x-1.6,y,2.8,5);
        }
        ctx.restore();
      }
    }
    const reflection = ctx.createLinearGradient(0,0,w,h);
    reflection.addColorStop(0, "#3782d552");
    reflection.addColorStop(.32, "#3e7bcc22");
    reflection.addColorStop(.6, "#20458900");
    reflection.addColorStop(1, "#00133070");
    ctx.fillStyle = reflection;
    ctx.fillRect(0,0,w,h);
  });
}

function junctionBox(back: Group, logo: HTMLImageElement) {
  const rear = part(back, 0, -.035, 0);
  rear.rotation.x = Math.PI/2;
  rear.rotation.z = Math.PI;
  const resin = finish("#151d25", .08, .49);
  const cableJacket = finish("#222932", .06, .47);
  const steel = finish("#c2c8d0", .67);
  const brass = finish("#c89854", .54);
  box(rear, resin, 1.06, .51, .15, 0, .664, .072, .059);
  box(rear, cableJacket, .97, .437, .062, 0, .664, .16, .03);
  for (let i = -3; i <= 3; i++) box(rear, resin, .035, .306, .024, .092*i, .66, .198, .01);
  productBadge(rear, logo, "SOLAR MODULE", 1.32, 0, -.035, .008);
  for (const s of [-1,1]) {
    disk(rear, steel, .036, .016, s*.411, .66, .194);
    const gland = part(rear, s*.52, .66, .097);
    gland.rotation.y = s*Math.PI/2;
    disk(gland, resin, .083, .18, 0, 0, .066);
    for (let i = 0; i < 4; i++) disk(gland, cableJacket, .065, .023, 0, 0, .145+i*.037);
    cable(rear, cableJacket, [
      [s*.746,.66,.097],[s*1.36,.585,.115],[s*1.587,.141,.128],
      [s*1.35,-.445,.136],[s*.91,-.643,.129],[s*.69,-.643,.129],
    ], .029);
    const plug = part(rear, s*.69, -.643, .129);
    plug.rotation.y = -s*Math.PI/2;
    disk(plug, resin, .077, .355, 0, 0, .127);
    for (let i = 0; i < 5; i++) disk(plug, cableJacket, .094, .023, 0, 0, i*.041);
    disk(plug, finish(s > 0 ? "#d1392e" : "#080b10"), .079, .04, 0, 0, .23);
    disk(plug, resin, s > 0 ? .053 : .072, .157, 0, 0, .37);
    disk(plug, brass, .029, .016, 0, 0, .447);
  }
}

export function panel(logo: HTMLImageElement) {
  const root = new Group();
  const back = part(root);
  const cells = part(root);
  const glass = part(root);
  const metal = finish("#d0d8e1", .72, .26);
  const gasket = finish("#111d2c", .13, .54);
  const satin = finish("#f5f7fa", .16, .43);
  box(back, satin, 4.23, .058, 2.59, 0, 0, 0, .012);
  junctionBox(back, logo);

  // Aluminium extrusion, inner rubber seal and folded rear mounting lips.
  for (const s of [-1,1]) {
    box(back, metal, 4.34, .173, .062, 0, .023, s*1.314, .01);
    box(back, metal, .062, .173, 2.57, s*2.14, .023, 0, .01);
    box(back, metal, 4.24, .023, .114, 0, -.054, s*1.255);
    box(back, metal, .114, .023, 2.4, s*2.082, -.054, 0);
    for (const t of [-1,1]) {
      box(back, gasket, .075, .004, .006, s*2.139, .111, t*1.314).rotation.y = -s*t*Math.PI/4;
      disk(back, gasket, .027, .006, t*1.425, -.066, s*1.24).rotation.x = 0;
      disk(back, metal, .028, .009, t*2.047, .022, s*1.346);
    }
    box(glass, gasket, 4.21, .025, .021, 0, 0, s*1.269);
    box(glass, gasket, .021, .025, 2.54, s*2.093, 0, 0);
  }

  box(cells, satin, 4.21, .025, 2.56, 0, 0, 0);
  const array = new Mesh(new PlaneGeometry(4.15, 2.49), new MeshStandardMaterial({
    map: solarCells(), roughness: .54, metalness: .035, envMapIntensity: .38,
  }));
  array.rotation.x = -Math.PI/2;
  array.position.y = .014;
  cells.add(array);

  // The transparent pane picks up the studio lighting as the module turns.
  const pane = new MeshStandardMaterial({
    roughness: .15, metalness: .17, envMapIntensity: .55, transparent: true, depthWrite: false,
    map: texture(512, 308, (ctx,w,h) => {
      const g = ctx.createLinearGradient(0,0,w,h*.51);
      g.addColorStop(0, "#82c8ff4a");
      g.addColorStop(.24, "#b9ddff23");
      g.addColorStop(.26, "#effaff99");
      g.addColorStop(.43, "#99d5ff1f");
      g.addColorStop(.85, "#309af50f");
      g.addColorStop(1, "#c8e4ff36");
      ctx.fillStyle = g;
      ctx.fillRect(0,0,w,h);
    }),
  });
  box(glass, pane, 4.17, .034, 2.52, 0, 0, 0, .008);
  const edges = [glass,cells,back].map(layer => {
    const group = part(layer);
    const rim = new MeshBasicMaterial({ color: "#1684f5" });
    const x = layer === back ? 2.17 : 2.107;
    const z = layer === back ? 1.345 : 1.283;
    const y = layer === back ? .112 : .017;
    for (const s of [-1,1]) {
      box(group, rim, 2*x, .024, .033, 0, y, s*z);
      box(group, rim, .033, .024, 2*z, s*x, y, 0);
    }
    return group;
  });
  batch(root);
  return { root, animate(open: number, time: number, selected: number) {
    const distance = open * (.795 + .024*Math.sin(time*1.7));
    glass.position.y = .036 + distance;
    back.position.y = -.047 - distance;
    pane.opacity = .52 + .48*open;
    edges.forEach((edge,i) => { edge.visible = open > .1 && i === selected; });
  }};
}
