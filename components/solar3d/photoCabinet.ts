import {
  ExtrudeGeometry, Group, Mesh, PlaneGeometry, Shape, SRGBColorSpace, Texture, TorusGeometry,
} from "three";
import { batch, box, cable, disk, finish, part } from "./parts";
import type { Capacity } from "./pcuModels";

type Variant = Exclude<Capacity, 3.5>;
type Quad = [number, number, number, number, number, number, number, number];
type Rect = [number, number, number, number];

// Pixel corners run clockwise from the upper left. The panels in the front
// photos are seen obliquely, so each face has its own perspective projection.
interface Cabinet {
  width: number;
  height: number;
  depth: number;
  color: string;
  front: Quad;
  right: Quad;
  back: Quad;
}

const cabinets: Record<Variant, Cabinet> = {
  1: {
    width: 3.57, height: 1.39, depth: 2.46, color: "#65c452",
    front: [55,316, 675,421, 661,747, 65,565],
    right: [681,488, 964,375, 949,596, 672,750],
    back: [35,369, 881,362, 873,687, 43,684],
  },
  2.5: {
    width: 2.62, height: 2.86, depth: 2.57, color: "#8fcaff",
    front: [147,251, 586,354, 574,928, 195,759],
    right: [596,348, 891,193, 847,673, 582,931],
    back: [199,196, 803,194, 798,850, 208,848],
  },
  5: {
    width: 2.43, height: 3.22, depth: 2.58, color: "#f2f4ff",
    front: [162,264, 565,330, 567,943, 231,831],
    right: [629,360, 838,181, 805,615, 624,879],
    back: [188,105, 829,105, 823,935, 194,935],
  },
};

export function project([x0,y0,x1,y1,x2,y2,x3,y3]: Quad) {
  const dx = x0 - x1 + x2 - x3, dy = y0 - y1 + y2 - y3;
  const det = (x1-x2)*(y3-y2) - (x3-x2)*(y1-y2);
  const g = (dx*(y3-y2) - dy*(x3-x2)) / det;
  const h = (dy*(x1-x2) - dx*(y1-y2)) / det;
  return (u: number, v: number) => {
    const a = u*(1+g), b = v*(1+h), d = 1+g*u+h*v;
    return [x0 + (a*(x1-x0) + b*(x3-x0))/d, y0 + (a*(y1-y0) + b*(y3-y0))/d];
  };
}

function paint(photo: Texture) {
  photo.colorSpace = SRGBColorSpace;
  photo.anisotropy = 4;
  photo.needsUpdate = true;
  const material = finish("#f3f3f3", .02, .54);
  material.map = photo;
  return material;
}

// A raised detail shares UVs with its underlying panel so the source printing
// stays aligned as the camera moves. Rectangles are fractions of the whole face.
function panel(group: Group, material: ReturnType<typeof paint>, corners: Quad,
  width: number, height: number, radius = 0, mirror = false) {
  const sample = project(corners);
  const map = material.map!;
  function surface([x,y,w,h]: Rect, z: number, rise: number, segments: number) {
    const geo = new PlaneGeometry(1, 1, segments, segments);
    const { position, uv } = geo.attributes;
    for (let i = 0; i < position.count; i++) {
      const s = uv.getX(i), t = 1 - uv.getY(i);
      const v = y + h*t;
      let u = x + w*s;
      if (radius && v*height < radius && w === 1) {
        const margin = (radius - Math.sqrt(radius**2 - (radius - v*height)**2)) / width;
        u = margin + (1-2*margin)*u;
      }
      const [px,py] = sample(mirror ? 1-u : u, v);
      const bevel = Math.min(1, Math.min(s, 1-s, t, 1-t)*segments);
      position.setXYZ(i, (u-.5)*width, (.5-v)*height, z+rise*bevel);
      uv.setXY(i, px / map.image.width, 1-py / map.image.height);
    }
    geo.computeVertexNormals();
    group.add(new Mesh(geo, material));
  }
  surface([0,0,1,1], 0, 0, radius ? 44 : 16);
  return (bounds: Rect, rise: number, offset = .002) => surface(bounds, offset, rise, 12);
}

function leads(parent: Group, compact: boolean) {
  const red = finish("#e42032", .07, .38);
  const black = finish("#141823", .12, .38);
  const white = finish("#faf9f6");
  const silver = finish("#c4cad0", .64);
  // Cable paths are measured against the rear views, including the portions
  // extending past the chassis. Leave clearance where the loops cross.
  function wire(material: typeof red, path: number[][], radius = .038) {
    const model = cabinets[compact ? 1 : 2.5];
    const [x0,y0,x1,,,y2] = model.back;
    const points = path.map(([x,y,z]) => [
      ((x-x0)/(x1-x0) - .5)*model.width, (.5 - (y-y0)/(y2-y0))*model.height, z,
    ]);
    cable(parent, material, points, radius);
  }
  if (compact) {
    wire(white, [[144,558,.05],[153,627,.14],[220,709,.24],[372,765,.28],[510,744,.26],[613,658,.19],[651,666,.21],[592,725,.3],[415,785,.34],[229,763,.31],[194,650,.025]], .044);
    wire(white, [[248,765,.3],[103,748,.21],[98,706,.18],[245,717,.16],[398,753,.17],[573,702,.28],[626,673,.28],[638,657,.17]], .039);
    wire(red, [[825,410,.015],[833,442,.13],[909,470,.14],[938,570,.13],[888,650,.13],[779,640,.12],[730,530,.1],[771,451,.12],[859,454,.2],[920,543,.23],[908,623,.21],[826,671,.23],[771,624,.2],[746,537,.22],[788,469,.24],[847,450,.21],[904,488,.16],[925,560,.17],[873,655,.19],[807,664,.21],[880,707,.26],[918,717,.31]], .039);
    wire(black, [[556,637,0],[650,613,.065],[762,622,.08],[843,651,.09],[924,607,.08],[928,507,.08],[865,439,.07],[801,440,.07],[747,522,.16],[769,631,.25],[831,691,.29],[919,728,.31]], .033);
    box(parent, finish("#babfc5"), .4,.18,.22, 2.01,-.814,.31,.029).rotation.z = .1;
    for (let i = 0; i < 4; i++) box(parent, silver, .012,.163,.226, 1.93+i*.042,-.81,.31);
    return;
  }
  wire(red, [[734,233,0],[741,336,.12],[754,459,.14],[724,531,.14],[646,564,.12],[574,528,.11],[592,414,.09],[680,338,.07],[764,344,.07],[783,424,.1],[741,514,.19],[656,575,.19],[580,523,.21],[542,453,.24]], .045);
  wire(black, [[445,405,0],[384,482,.08],[350,584,.1],[375,658,.1],[449,688,.11],[518,632,.15],[510,537,.12],[439,492,.11],[368,514,.19],[337,596,.19],[384,674,.2],[468,679,.21],[523,601,.23],[494,515,.21],[432,480,.2],[342,496,.23]], .045);
  wire(silver, [[542,453,.24],[524,433,.25]], .018);
  wire(silver, [[342,496,.23],[307,508,.23]], .018);
}

function largeRear(parent: Group, detail: ReturnType<typeof panel>) {
  detail([.058,.043,.045,.049], .034);
  detail([.099,.147,.194,.145], .06);
  detail([.133,.173,.109,.09], .058, .062);
  detail([.16,.168,.041,.115], .102, .122);
  for (const [x,w] of [[.187,.053],[.341,.1],[.544,.095],[.756,.053]]) {
    detail([x,.562,w,.094], .036);
    detail([x,.616,w,.037], .025, .038);
  }
  for (const x of [.164,.218,.348,.401,.54,.59,.731,.783]) {
    detail([x,.745,.039,.088], .064);
  }
  const guard = part(parent, .48,.535,.014);
  const chrome = finish("#c8d4e2", .8, .21);
  for (const r of [.414,.367,.319,.27,.223,.173,.12]) {
    const ring = new Mesh(new TorusGeometry(r,.007,6,52),chrome);
    ring.scale.y = .95;
    guard.add(ring);
  }
  for (const side of [-1,1]) {
    box(guard, chrome, 1.07, .014, .013, 0,0,.014).rotation.z = side * .746;
    for (const end of [-1,1]) disk(guard,chrome,.025,.026,side*.393,end*.368,.01);
  }
}

export function photoCabinet(rating: Variant, front: Texture, back: Texture) {
  const spec = cabinets[rating];
  const { width: w, height: h, depth: d } = spec;
  const root = new Group();
  const body = finish(spec.color, .18, .34);
  const artwork = paint(front);
  const compact = rating === 1;
  const radius = compact ? .226 : .018;
  const shell = new Shape();
  shell.moveTo(-w/2,-h/2);
  shell.lineTo(w/2,-h/2);
  shell.lineTo(w/2,h/2-radius);
  shell.absarc(w/2-radius,h/2-radius,radius,0,Math.PI/2,false);
  shell.lineTo(-w/2+radius,h/2);
  shell.absarc(-w/2+radius,h/2-radius,radius,Math.PI/2,Math.PI,false);
  shell.closePath();
  const metal = new Mesh(new ExtrudeGeometry(shell, { depth:d-.04, bevelSize:.012, bevelThickness:.014, bevelSegments:3 }),body);
  metal.position.z = -d/2+.02;
  root.add(metal);

  const nose = part(root,0,0,d/2);
  const detail = panel(nose,artwork,spec.front,w,h,radius);
  const tail = part(root,0,0,-d/2);
  tail.rotation.y = Math.PI;
  const rear = panel(tail,paint(back),spec.back,w,h,radius);

  const feet = finish("#aeb6bc",.26);
  for (const side of [-1,1]) {
    const flank = part(root,side*(w/2+.015),0,0);
    flank.rotation.y = side*Math.PI/2;
    if (rating === 5) {
      box(flank,body,d+.018,h+.016,.12,0,0,-.02,.038);
      const inset = part(flank,0,0,.044);
      panel(inset, artwork, spec.right, d-.235,h-.36,0,side<0);
    } else {
      const sheet = part(flank,0,-radius/2,0);
      panel(sheet,artwork,spec.right,d-.018,h-radius,0,side<0);
    }
    for (const end of [-1,1]) {
      disk(root,feet,.036*w,.108,side*w*.416,-h/2-.045,end*d*.412).rotation.x = 0;
    }
  }

  if (compact) {
    detail([.035,.112,.481,.537], .017);
    detail([.105,.20,.058,.21], .046,.019);
    rear([.055,.208,.17,.5], .025);
    rear([.057,.247,.156,.425], .105,.027);
    rear([.29,.29,.067,.334], .056);
    leads(tail,true);
  } else if (rating === 2.5) {
    detail([.23,.047,.55,.218], .014);
    detail([.318,.091,.059,.075], .046,.016);
    for (const x of [.276,.615]) rear([x,.724,.082,.13],.054);
    leads(tail,false);
  } else {
    const lid = part(root,0,h/2+.016,0);
    lid.rotation.x = -Math.PI/2;
    panel(lid,artwork,[502,105,798,138,574,307,218,253],w-.31,d-.25);
    detail([.057,.062,.886,.236],.032);
    detail([.201,.11,.06,.075],.037,.034);
    largeRear(tail,rear);
  }
  batch(root);
  return { root, frontPanel: nose, width: w, height: h, depth: d };
}

