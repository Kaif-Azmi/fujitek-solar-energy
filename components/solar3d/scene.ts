import { studioMap } from "./studio";
import { DirectionalLight, Group, HemisphereLight, MathUtils, NeutralToneMapping, NoToneMapping, PerspectiveCamera, Scene, WebGLRenderer } from "three";
import { inverter } from "./equipment";
import { charger } from "./charger";
import { panel } from "./panel";
import { release } from "./parts";
import { cabinetLights, turnSpeed } from "./cabinet";
import { pcuModels, ROTATION_IDLE_MS, type PcuPhotos } from "./pcuModels";

export interface View {
  model: number;
  expanded: boolean;
  layer: number;
  paused: boolean;
  reduced: boolean;
}

export function createViewer(canvas: HTMLCanvasElement, initial: View, logo: HTMLImageElement, photos: PcuPhotos) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power" });
  const scene = new Scene();
  const environment = studioMap();
  scene.environment = environment;
  const camera = new PerspectiveCamera(20, 1, .1, 40);
  camera.position.z = 15;
  const pivot = new Group();
  const studio = cabinetLights();
  const guide = new Group();
  scene.add(pivot, studio, guide);
  guide.add(new HemisphereLight(0xe3f3ff, 0x9db5da, 1.12));
  function light(color: number, intensity: number, x: number, y: number, z: number) {
    const source = new DirectionalLight(color, intensity);
    source.position.set(x, y, z);
    guide.add(source);
  }
  light(0xfff7ed, 1.89, -4, 6, 5);
  light(0xc6deff, .81, 6, 3, 2);
  light(0xe5fcff, 1.25, 1, 4, -6);

  let view = initial;
  function build() {
    const isPcu = view.model === 0;
    studio.visible = isPcu;
    guide.visible = !isPcu;
    scene.environmentIntensity = isPcu ? .5 : .67;
    renderer.toneMapping = isPcu ? NoToneMapping : NeutralToneMapping;
    return isPcu ? inverter(photos) : view.model === 1 ? charger(logo, schedule) : panel(logo);
  }
  let device = build();
  pivot.add(device.root);
  let yaw = 0, pitch = 0, yawGoal = 0, pitchGoal = 0, spread = Number(view.expanded);
  let elapsed = 0, phase = 0, aspect = 1;
  let frame = 0, last = 0;
  let visible = false, dragging = false, disposed = false;
  let startX = 0, startY = 0;
  let offset = 0;

  let touring = true;
  let resumeTimer: number | undefined;
  function orient() {
    const compact = photos.capacity === 1;
    yawGoal = [-.61, -.46, -.34][view.model];
    pitchGoal = [.25, .18, 1.02][view.model];
    if (view.model === 1 && view.expanded) yawGoal = -.86;
    if (view.model === 2 && view.expanded) pitchGoal = .64;
    if (view.model === 0 && view.expanded) {
      yawGoal = compact ? -.44 : -.72;
      pitchGoal = compact ? .12 : .19;
    }
  }
  orient();
  yaw = yawGoal;
  pitch = pitchGoal;

  function draw(now: number) {
    frame = 0;
    if (!visible || disposed || document.hidden) return;
    const resting = !touring;
    const playing = !view.paused && !view.reduced && !dragging && !resting;
    if (playing && last && now - last < 30) {
      frame = requestAnimationFrame(draw);
      return;
    }
    const dt = last ? Math.min(.06, (now - last) / 1000) : 1 / 60;
    last = now;
    if (playing) {
      elapsed += dt;
      phase += dt * .49;
      if (view.model === 0 && !view.expanded && touring) {
        yawGoal += dt * turnSpeed(yawGoal);
        pitchGoal = (photos.capacity === 1 ? .27 : .21) - .047 * Math.sin(yawGoal * 2);
      }
    }
    const step = view.reduced || dragging ? 1 : 1 - Math.exp(-dt * 8);
    spread += (Number(view.expanded) - spread) * step;
    yaw += (yawGoal - yaw) * step;
    pitch += (pitchGoal - pitch) * step;
    offset = !touring || (view.model === 0 && !view.expanded) ? 0
      : !view.expanded && view.model === 1 ? (1 - Math.cos(phase)) * .46
      : Math.sin(phase) * (view.expanded ? .08 : .22);
    // Rotate the tilted panel about the vertical axis to reveal the junction box.
    pivot.rotation.set(pitch, yaw + offset, 0, view.model === 2 ? "YXZ" : "XYZ");
    pivot.position.y = view.model === 0 ? .05 : .045 * Math.sin(phase * 2);
    device.animate(spread, elapsed, view.layer);

    // Keep a consistent scale while turning. Leave headroom for the separated parts.
    const { portraitWidth, viewHeight } = pcuModels[photos.capacity];
    const compact = photos.capacity === 1;
    const openWidth = compact ? 6 : photos.capacity === 3.5 ? 7.28 : 8.54;
    const pcuWidth = MathUtils.lerp(portraitWidth, openWidth, spread);
    const width = aspect < 1.2
      ? [pcuWidth, 4.34 + spread * 4.45, 5.42 + spread * .69][view.model]
      : [pcuWidth * 1.19, 5.19 + spread * 5.18, 5.91 + spread * 1.02][view.model];
    const height = [MathUtils.lerp(viewHeight, compact ? 6.35 : 5.54, spread), 3.86 + spread * 1.48, 3.44 + spread * .88][view.model];
    const tiltRoom = view.model === 2 ? 0 : Math.max(0, Math.abs(pitch) - .28) * (3 + spread * 2);
    const half = Math.max(width / aspect, height + tiltRoom) / 2;
    camera.aspect = aspect;
    camera.fov = 2 * Math.atan(half / camera.position.z) * 180 / Math.PI;
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);

    const moving = Math.abs(yawGoal - yaw) + Math.abs(pitchGoal - pitch) + Math.abs(Number(view.expanded) - spread);
    if (playing || moving > .001) frame = requestAnimationFrame(draw);
    else last = 0;
  }

  function schedule() {
    if (visible && !document.hidden && !disposed && !frame) frame = requestAnimationFrame(draw);
  }
  function visibility() {
    if (!visible || document.hidden) {
      cancelAnimationFrame(frame);
      frame = last = 0;
    } else schedule();
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    visibility();
  });
  observer.observe(canvas);
  document.addEventListener("visibilitychange", visibility);
  const resize = new ResizeObserver(([entry]) => {
    const { width, height } = entry.contentRect;
    if (!width || !height) return;
    aspect = width / height;
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio, 1280 / width));
    renderer.setSize(width, height, false);
    schedule();
  });
  resize.observe(canvas);

  function stopSweep() {
    window.clearTimeout(resumeTimer);
    touring = false;
    yaw += offset;
    yawGoal += offset;
    phase = offset = 0;
  }
  function resumeTour() {
    if (dragging) return;
    window.clearTimeout(resumeTimer);
    resumeTimer = window.setTimeout(() => {
      touring = true;
      schedule();
    }, ROTATION_IDLE_MS);
  }
  function down(event: PointerEvent) {
    if (!event.isPrimary || event.button !== 0) return;
    canvas.setPointerCapture(event.pointerId);
    dragging = true;
    stopSweep();
    startX = event.clientX;
    startY = event.clientY;
    yawGoal = yaw;
    pitchGoal = pitch;
  }
  function move(event: PointerEvent) {
    if (!dragging || !canvas.hasPointerCapture(event.pointerId)) return;
    yawGoal += (event.clientX - startX) * 5 / canvas.clientWidth;
    if (event.pointerType !== "touch" || canvas.closest(".is-large")) {
      pitchGoal = MathUtils.clamp(pitchGoal + (event.clientY - startY) * .009, -.52, 1.07);
    }
    startX = event.clientX;
    startY = event.clientY;
    schedule();
  }
  function up() {
    dragging = false;
    resumeTour();
    schedule();
  }
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("lostpointercapture", up);
  canvas.addEventListener("webglcontextrestored", schedule);

  return {
    update(next: View, nextPhotos: PcuPhotos) {
      const changedModel = next.model !== view.model || (next.model === 0 && photos.capacity !== nextPhotos.capacity);
      const changedView = next.expanded !== view.expanded;
      photos = nextPhotos;
      view = next;
      if (changedModel) {
        pivot.remove(device.root);
        release(device.root);
        device = build();
        pivot.add(device.root);
        spread = Number(view.expanded);
      }
      if (changedModel || changedView) {
        stopSweep();
        touring = true;
        orient();
        if (changedModel) {
          pitch = pitchGoal;
          yaw = yawGoal - (view.model === 0 ? .22 : .55);
        } else {
          yawGoal += Math.round((yaw - yawGoal) / (2 * Math.PI)) * 2 * Math.PI;
        }
      }
      schedule();
    },
    turn(direction: number) {
      stopSweep();
      yawGoal += direction * Math.PI / 4;
      resumeTour();
      schedule();
    },
    dispose() {
      disposed = true;
      window.clearTimeout(resumeTimer);
      cancelAnimationFrame(frame);
      observer.disconnect();
      resize.disconnect();
      document.removeEventListener("visibilitychange", visibility);
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("lostpointercapture", up);
      canvas.removeEventListener("webglcontextrestored", schedule);
      release(device.root);
      environment.dispose();
      renderer.dispose();
    },
  };
}

export type Viewer = ReturnType<typeof createViewer>;
