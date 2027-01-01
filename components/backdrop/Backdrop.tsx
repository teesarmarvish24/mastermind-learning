"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { isPaused, onPauseChange } from "./pause";
import { fragment, VERTEX, type Scene } from "./shaders";

const FRAME_MS = 1000 / 40, MAX_PIXELS = 1_700_000, FADE_MS = 450;
/** The moment shown to people who ask for less movement. */
const STILL_AT = 24;

/** Which background a page has, and how strongly it shows. Pages people work in stay faint. */
export function sceneFor(path: string): { scene: Scene; strength: number } {
  const under = (...bases: string[]) => bases.some((b) => path === b || path.startsWith(`${b}/`));
  if (under("/dashboard", "/tutorials", "/modules")) return { scene: "pages", strength: 0.38 };
  if (under("/learning", "/login", "/signup", "/join")) return { scene: "pages", strength: 0.9 };
  if (under("/scaleup")) return { scene: "lanes", strength: 0.9 };
  if (under("/simulation-mastery")) return { scene: "flow", strength: 0.9 };
  if (under("/about")) return { scene: "contours", strength: 0.9 };
  if (under("/contact", "/privacy")) return { scene: "ripples", strength: 0.9 };
  return { scene: "silk", strength: 0.9 };
}

type Program = { handle: WebGLProgram; at: Record<"size" | "time" | "strength" | "scroll" | "pointer", WebGLUniformLocation | null> };

function build(gl: WebGL2RenderingContext, scene: Scene): Program | null {
  const handle = gl.createProgram()!;
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, fragment(scene)]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(handle, shader);
    gl.deleteShader(shader);
  }
  gl.bindAttribLocation(handle, 0, "at");
  gl.linkProgram(handle);
  if (!gl.getProgramParameter(handle, gl.LINK_STATUS)) {
    console.warn(`Background "${scene}" could not start`, gl.getAttachedShaders(handle)?.map((s) => gl.getShaderInfoLog(s)).join("\n"));
    return null;
  }
  const find = (name: string) => gl.getUniformLocation(handle, name);
  return { handle, at: { size: find("size"), time: find("time"), strength: find("strength"), scroll: find("scroll"), pointer: find("pointer") } };
}

/** The moving background. It sits behind every page, changes with the page, and rests when it can't be seen. */
export default function Backdrop() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const wanted = useRef(sceneFor("/"));
  const wake = useRef(() => {});
  const path = usePathname() || "/";

  useEffect(() => {
    wanted.current = sceneFor(path);
    wake.current();
  }, [path]);

  useEffect(() => {
    const el = canvas.current!;
    const less = matchMedia("(prefers-reduced-motion: reduce)");
    let gl: WebGL2RenderingContext | null = null;
    let programs = new Map<Scene, Program | null>();
    let frame = 0, last = 0, clock = STILL_AT, shown = wanted.current, fade = 0;
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const still = () => less.matches || isPaused();

    function start() {
      gl = el.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: "low-power" });
      if (!gl) return;
      programs = new Map();
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      resize();
    }
    function resize() {
      const w = el.clientWidth, h = el.clientHeight;
      if (!w || !h) return;
      const scale = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(MAX_PIXELS / (w * h)));
      el.width = Math.round(w * scale);
      el.height = Math.round(h * scale);
      wakeUp();
    }
    function paint() {
      if (!gl || gl.isContextLost()) return;
      if (!programs.has(shown.scene)) programs.set(shown.scene, build(gl, shown.scene));
      const program = programs.get(shown.scene);
      if (!program) return;
      const down = window.scrollY / window.innerHeight;
      gl.viewport(0, 0, el.width, el.height);
      gl.useProgram(program.handle);
      gl.uniform2f(program.at.size, el.width, el.height);
      gl.uniform1f(program.at.time, clock);
      gl.uniform1f(program.at.strength, shown.strength * fade * (1 - 0.45 * Math.min(1, down)));
      gl.uniform1f(program.at.scroll, still() ? 0 : down * 0.22);
      gl.uniform2f(program.at.pointer, pointer.x, pointer.y);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    function tick(now: number) {
      frame = 0;
      const gap = now - last;
      if (gap >= FRAME_MS - 2) {
        last = now;
        const step = Math.min(gap, 100), target = wanted.current;
        if (still()) { shown = target; fade = 1; }
        else {
          clock += step / 1000;
          pointer.x += (pointer.tx - pointer.x) * 0.04;
          pointer.y += (pointer.ty - pointer.y) * 0.04;
          // The old background fades before the next one comes in.
          if (shown.scene !== target.scene) { fade -= step / FADE_MS; if (fade <= 0) { shown = target; fade = 0; } }
          else { shown = target; fade = Math.min(1, fade + step / FADE_MS / 2); }
        }
        paint();
        if (still()) return;
      }
      wakeUp();
    }
    function wakeUp() {
      if (!frame && gl && !document.hidden) frame = requestAnimationFrame(tick);
    }
    const move = (e: PointerEvent) => {
      pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.ty = 1 - (e.clientY / window.innerHeight) * 2;
    };
    const lost = (e: Event) => { e.preventDefault(); cancelAnimationFrame(frame); frame = 0; };

    start();
    wake.current = wakeUp;
    const observer = new ResizeObserver(resize);
    observer.observe(el);
    const stop = onPauseChange(wakeUp);
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("visibilitychange", wakeUp);
    less.addEventListener("change", wakeUp);
    el.addEventListener("webglcontextlost", lost);
    el.addEventListener("webglcontextrestored", start);
    return () => {
      cancelAnimationFrame(frame);
      wake.current = () => {};
      observer.disconnect();
      stop();
      window.removeEventListener("pointermove", move);
      document.removeEventListener("visibilitychange", wakeUp);
      less.removeEventListener("change", wakeUp);
      el.removeEventListener("webglcontextlost", lost);
      el.removeEventListener("webglcontextrestored", start);
    };
  }, []);

  return <canvas ref={canvas} aria-hidden="true" data-backdrop className="fixed inset-0 -z-10 w-full h-full pointer-events-none print:hidden" />;
}
