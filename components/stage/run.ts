import { ACESFilmicToneMapping, PCFShadowMap, Scene, Texture, Vector3, WebGLRenderer, type Material, type Mesh } from "three";
import type { Act } from "./kit";
import type { Lab } from "./lab";
import { isPaused, onPauseChange } from "./pause";

const ACTS = {
  mark: () => import("./mark"), book: () => import("./book"), stairs: () => import("./stairs"), truss: () => import("./truss"),
};
export type ActName = keyof typeof ACTS;

/** Puts one scene into `box` and keeps it moving only while it can be seen. Returns how to stop it. */
export async function run(box: HTMLElement, name: ActName, still: boolean, lab?: Lab) {
  const { build } = await ACTS[name]();
  const renderer = new WebGLRenderer({ alpha: true, antialias: true, powerPreference: "low-power" });
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  const canvas = renderer.domElement, act: Act = await build(renderer, lab);
  canvas.dataset.stage = name;
  const pointer = { x: 0, y: 0 }, eased = { x: 0, y: 0 };
  let frame = 0, last = 0, t = 0, seen = false, sharp = 1, slow = 0;
  const calm = () => still || isPaused();
  const draw = (dt: number) => { act.update(t, dt, eased, calm()); renderer.render(act.scene, act.camera); };
  const tick = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    // A device that can't keep up gets a softer picture, and at the lowest step a still one
    slow = t > 3 && now - last > 45 ? slow + 1 : Math.max(0, slow - 0.5);
    last = now; t += dt;
    if (slow > 40) { slow = 0; sharp *= 0.7; if (sharp < 0.45) { still = true; go(); return; } fit(); }
    eased.x += (pointer.x - eased.x) * Math.min(1, dt * 4); eased.y += (pointer.y - eased.y) * Math.min(1, dt * 4);
    draw(dt);
    frame = requestAnimationFrame(tick);
  };
  const go = () => {
    cancelAnimationFrame(frame);
    if (!seen || document.hidden) return;
    if (calm()) { if (still) t = 60; draw(0); } else { last = performance.now(); frame = requestAnimationFrame(tick); }
  };
  const fit = () => {
    const { width, height } = box.getBoundingClientRect();
    if (!width || !height) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio, width < 700 ? 1.5 : 1.75) * sharp);
    renderer.setSize(width, height);
    const { camera, frame: f } = act, slope = Math.tan((camera.fov * Math.PI) / 360), look = new Vector3(...f.look);
    camera.aspect = width / height;
    camera.position.copy(new Vector3(...f.from).normalize().multiplyScalar(Math.max(f.h, f.w / camera.aspect) / 2 / slope).add(look));
    camera.lookAt(look); camera.updateProjectionMatrix();
    draw(0);
  };
  const move = (e: PointerEvent) => { if (e.pointerType === "mouse") { pointer.x = (e.clientX / innerWidth) * 2 - 1; pointer.y = (e.clientY / innerHeight) * 2 - 1; } };
  const press = () => { act.press?.(); if (calm()) draw(0); };
  const size = new ResizeObserver(fit), view = new IntersectionObserver(([e]) => { seen = e.isIntersecting; go(); });
  box.append(canvas);
  fit(); size.observe(box); view.observe(box);
  if (lab) lab.wake = () => { if (calm()) draw(0); };
  addEventListener("pointermove", move, { passive: true });
  document.addEventListener("visibilitychange", go);
  canvas.addEventListener("click", press);
  const unpause = onPauseChange(go);
  return () => {
    cancelAnimationFrame(frame); size.disconnect(); view.disconnect(); unpause();
    removeEventListener("pointermove", move); document.removeEventListener("visibilitychange", go);
    clear(act.scene); renderer.dispose(); canvas.remove();
  };
}
function clear(scene: Scene) {
  scene.environment?.dispose();
  scene.traverse((o) => {
    const m = o as Mesh;
    m.geometry?.dispose();
    for (const x of [m.material].flat() as (Material | undefined)[]) { if (x) { Object.values(x).forEach((v) => { if (v instanceof Texture) v.dispose(); }); x.dispose(); } }
  });
}
