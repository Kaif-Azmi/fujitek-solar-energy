import {
  MathUtils, PerspectiveCamera, Scene, WebGLRenderer,
} from "three";
import { pcuModels, type PcuPhotos } from "./pcuModels";
import { cabinet, cabinetLights, turnSpeed } from "./cabinet";
import { release } from "./parts";
import { studioMap } from "./studio";

export function createPcuViewer(canvas: HTMLCanvasElement, photos: PcuPhotos, initialYaw?: number) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power" });
  const scene = new Scene();
  const camera = new PerspectiveCamera(20, 1, .1, 40);
  camera.position.z = 13;
  const { capacity } = photos;
  const { root: model } = cabinet(photos);
  const { viewHeight, portraitWidth } = pcuModels[capacity];
  const studio = studioMap();
  scene.environment = studio;
  scene.environmentIntensity = .5;
  scene.add(model, cabinetLights());

  let yaw = initialYaw ?? -.61, pitch = initialYaw === undefined ? .25 : .08, endYaw = yaw, endPitch = pitch;
  let auto = false, immediate = false, visible = false;
  let frame = 0, last = 0, startX = 0, startY = 0, pointer: number | null = null;
  let disposed = false;

  function request() {
    if (!disposed && !frame && visible && !document.hidden) frame = requestAnimationFrame(render);
  }

  function render(now: number) {
    frame = 0;
    if (!visible || document.hidden || disposed) return;
    if (auto && last && now - last < 30) return request();
    const dt = last ? Math.min(.064, (now-last)/1000) : 1/60;
    last = now;
    if (auto) {
      endYaw += dt * turnSpeed(endYaw);
      endPitch = (capacity === 1 ? .27 : .21) - .047 * Math.sin(endYaw * 2);
    }
    const step = immediate || pointer !== null ? 1 : 1 - Math.exp(-dt * 7);
    yaw += (endYaw - yaw) * step;
    pitch += (endPitch - pitch) * step;
    model.rotation.set(pitch, yaw, 0, "XYZ");
    model.position.y = capacity === 1 ? .035 : .073;
    renderer.render(scene, camera);
    if (auto || Math.abs(endYaw-yaw) + Math.abs(endPitch-pitch) > .0004) request();
    else last = 0;
  }

  const resize = new ResizeObserver(([entry]) => {
    const { width, height } = entry.contentRect;
    if (!width || !height) return;
    renderer.setPixelRatio(Math.min(2, Math.max(1.5, window.devicePixelRatio), 1540 / Math.max(width,height)));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    const space = Math.max(viewHeight, portraitWidth / camera.aspect);
    camera.fov = 2 * Math.atan(space / (2 * camera.position.z)) * 180 / Math.PI;
    camera.updateProjectionMatrix();
    request();
  });
  resize.observe(canvas);
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    request();
  });
  observer.observe(canvas);
  document.addEventListener("visibilitychange", request);
  canvas.addEventListener("webglcontextrestored", request);

  function stop() {
    auto = false;
    endYaw = yaw;
    endPitch = pitch;
  }

  return {
    angle: () => yaw,
    play(active: boolean, reduced: boolean) {
      immediate = reduced;
      if (active) auto = true;
      else stop();
      request();
    },
    face(rear: boolean) {
      auto = false;
      const target = rear ? Math.PI : 0;
      const turn = 2 * Math.PI;
      endYaw = target + turn * Math.round((yaw - target) / turn);
      endPitch = .025;
      request();
    },
    turn(direction: number) {
      auto = false;
      endYaw += direction * Math.PI / 6;
      request();
    },
    down(event: PointerEvent) {
      stop();
      pointer = event.pointerId;
      canvas.setPointerCapture(pointer);
      startX = event.clientX;
      startY = event.clientY;
    },
    move(event: PointerEvent) {
      if (pointer !== event.pointerId) return;
      endYaw += (event.clientX - startX) * 5.6 / Math.min(canvas.clientWidth, canvas.clientHeight * 1.4);
      if (event.pointerType !== "touch") {
        endPitch = MathUtils.clamp(endPitch + (event.clientY - startY) * .005, -.21, .28);
      }
      startX = event.clientX;
      startY = event.clientY;
      request();
    },
    up() {
      pointer = null;
      request();
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(frame);
      resize.disconnect();
      observer.disconnect();
      document.removeEventListener("visibilitychange", request);
      canvas.removeEventListener("webglcontextrestored", request);
      release(model);
      studio.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}

export type PcuViewer = ReturnType<typeof createPcuViewer>;

