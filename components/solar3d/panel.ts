import { Group, MeshBasicMaterial, MeshStandardMaterial } from "three";
import { batch, box, cable, finish, part, texture } from "./parts";

export function panel() {
  const root = new Group();
  const back = part(root);
  const cells = part(root);
  const glass = part(root);
  const metal = finish("#dce8f0", .72, .24);
  const dark = finish("#182842");
  box(back, metal, 4.22, .08, 2.52, 0, 0, 0, .038);
  box(back, dark, 1, .16, .45, 0, -.105, -.8, .06);
  for (const s of [-1,1]) {
    cable(back, dark, [[s * .46,-.13,-.8],[s * 1.45,-.17,-.55],[s * 1.14,-.18,.6],[s * .55,-.18,.64]]);
    box(back, dark, .25, .09, .11, s * .48, -.18, .64, .035);
  }
  box(cells, metal, 4.19, .045, 2.49, 0, 0, 0);
  const map = texture(1200, 720, ctx => {
    ctx.fillStyle = "#b7d9f5";
    ctx.fillRect(0,0,1200,720);
    for (let i = 0; i < 12; i++) {
      for (let j = 0; j < 6; j++) {
        const x = i * 100, y = j * 120;
        const fill = ctx.createLinearGradient(x,y,x+100,y+120);
        fill.addColorStop(0,"#134584");
        fill.addColorStop(1,"#041236");
        ctx.fillStyle = fill;
        ctx.beginPath();
        ctx.roundRect(x+1,y+1,98,118,10);
        ctx.fill();
        ctx.fillStyle = "#afdffc3b";
        for (let k = 1; k < 24; k++) ctx.fillRect(x+2,y+5*k,96,.85);
        ctx.fillStyle = "#d7eeff99";
        for (let k = 1; k < 5; k++) ctx.fillRect(x+20*k,y,1.5,120);
      }
    }
  });
  box(cells, new MeshStandardMaterial({ map, roughness: .32, metalness: .28 }), 4.09, .035, 2.39, 0, .018, 0);
  const pane = new MeshStandardMaterial({
    roughness:.09, metalness:.32,
    transparent:true, depthWrite:false, map:texture(512,256,(ctx,w,h) => {
      const g = ctx.createLinearGradient(0,0,w,h);
      g.addColorStop(0,"#6bbaff3a");
      g.addColorStop(.37,"#9be2ff33");
      g.addColorStop(.38,"#ffffff9a");
      g.addColorStop(.54,"#a3dfff26");
      g.addColorStop(1,"#6ac6ff55");
      ctx.fillStyle = g;
      ctx.fillRect(0,0,w,h);
    }),
  });
  box(glass, pane, 4.2, .036, 2.5, 0, 0, 0);
  const edges = [glass,cells,back].map(layer => {
    const rim = new MeshBasicMaterial({ color:"#b8eeff" });
    for (const s of [-1,1]) {
      box(layer, rim, 4.23, .043, .032, 0, 0, s*1.25);
      box(layer, rim, .032, .043, 2.52, s*2.1, 0, 0);
    }
    return rim;
  });
  batch(root);
  return { root, animate(open: number, time: number, selected: number) {
    const distance = .057 + open * (.69 + .035 * Math.sin(time * 1.7));
    glass.position.y = distance;
    back.position.y = -distance;
    edges.forEach((edge, i) => edge.color.set(open > .1 && i === selected ? "#a6ed78" : "#a9cbe8"));
  }};
}
