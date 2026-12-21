import { studioMap } from "./studio";
import { DirectionalLight, Group, HemisphereLight, MathUtils, NeutralToneMapping, PerspectiveCamera, Scene, WebGLRenderer } from "three";
import { charger, inverter } from "./equipment";
import { panel } from "./panel";
import { release } from "./parts";

const builders = [inverter, charger, panel];

export interface View {
  model: number;
  expanded: boolean;
  layer: number;
  paused: boolean;
  reduced: boolean;
}

export function createViewer(canvas: HTMLCanvasElement, initial: View, logo: HTMLImageElement) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power" });
  const scene = new Scene();
  const environment = studioMap();
  scene.environment = environment;
  scene.environmentIntensity = .67;
  renderer.toneMapping = NeutralToneMapping;
  const camera = new PerspectiveCamera(20, 1, .1, 40);
  camera.position.z = 15;
  const pivot = new Group();
  scene.add(pivot, new HemisphereLight(0xe3f3ff, 0x9db5da, 1.12));
  function light(color: number, intensity: number, x: number, y: number, z: number) {
    const source = new DirectionalLight(color, intensity);
    source.position.set(x, y, z);
    scene.add(source);
  }
  light(0xfff7ed, 1.89, -4, 6, 5);
  light(0xc6deff, .81, 6, 3, 2);
  light(0xe5fcff, 1.25, 1, 4, -6);

  let view = initial;
  let device = builders[view.model](logo);
  pivot.add(device.root);
  let yaw = 0, pitch = 0, yawGoal = 0, pitchGoal = 0, spread = Number(view.expanded);
  let elapsed = 0, phase = 0, aspect = 1;
  let frame = 0, last = 0;
  let visible = false, dragging = false, disposed = false;
  let startX = 0, startY = 0;
  let offset = 0;

  let touring = true;
  function orient() {
    const [angle, tilt] = [[-.59, .254], [-.48, .18], [-.36, .62]][view.model];
    yawGoal = angle - (view.expanded && view.model === 1 ? .57 : 0);
    pitchGoal = tilt + (view.expanded && view.model === 0 ? .16 : 0);
  }
  orient();
  yaw = yawGoal;
  pitch = pitchGoal;

  function draw(now: number) {
    frame = 0;
    if (!visible || disposed || document.hidden) return;
    const playing = !view.paused && !view.reduced && !dragging;
    if (playing && last && now - last < 30) {
      frame = requestAnimationFrame(draw);
      return;
    }
    const dt = last ? Math.min(.06, (now - last) / 1000) : 1 / 60;
    last = now;
    if (playing) {
      elapsed += dt;
      phase += dt * .49;
    }
    const step = view.reduced || dragging ? 1 : 1 - Math.exp(-dt * 8);
    spread += (Number(view.expanded) - spread) * step;
    yaw += (yawGoal - yaw) * step;
    pitch += (pitchGoal - pitch) * step;
    offset = touring && !view.expanded && view.model !== 2
      ? (1 - Math.cos(phase)) * (view.model === 0 ? .59 : .48)
      : Math.sin(phase) * .18;
    pivot.rotation.set(pitch, yaw + offset, 0, "XYZ");
    pivot.position.y = .045 * Math.sin(phase * 2);
    device.animate(spread, elapsed, view.layer);

    // Keep a consistent scale while turning. Leave headroom for the separated parts.
    const width = aspect < 1.2
      ? [5.12 + spread * .72, 4.22 + spread * 1.22, 5.4][view.model]
      : [5.95, 5.22, 5.88][view.model];
    const height = [3.94 + spread * 1.89, 3.55 + spread * .95, 3.67 + spread * .84][view.model];
    const tiltRoom = pitch < 0 && view.model === 0
      ? -pitch * (1.8 + spread)
      : Math.max(0, Math.abs(pitch) - .36) * 1.8;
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
    touring = false;
    yaw += offset;
    yawGoal += offset;
    phase = offset = 0;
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
    schedule();
  }
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("lostpointercapture", up);
  canvas.addEventListener("webglcontextrestored", schedule);

  return {
    update(next: View) {
      const changedModel = next.model !== view.model;
      const changedView = next.expanded !== view.expanded;
      view = next;
      if (changedModel) {
        pivot.remove(device.root);
        release(device.root);
        device = builders[view.model](logo);
        pivot.add(device.root);
        spread = Number(view.expanded);
      }
      if (changedModel || changedView) {
        stopSweep();
        touring = true;
        orient();
        if (changedModel) {
          pitch = pitchGoal;
          yaw = yawGoal - .55;
        } else {
          yawGoal += Math.round((yaw - yawGoal) / (2 * Math.PI)) * 2 * Math.PI;
        }
      }
      schedule();
    },
    turn(direction: number) {
      stopSweep();
      yawGoal += direction * Math.PI / 4;
      schedule();
    },
    dispose() {
      disposed = true;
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
