import { ExtrudeGeometry, Group, Mesh, type WebGLRenderer } from "three";
import { SVGLoader } from "three/addons/loaders/SVGLoader.js";
import { clay, ORANGE, set, SETTLE, solid, WHITE, type Act } from "./kit";
import { ORANGE as STROKE, WHITE as STROKES } from "./mark-shape";

/** The M from the logo, standing up. Its orange stroke slides into place along its own slope. */
export async function build(renderer: WebGLRenderer): Promise<Act> {
  const { scene, camera } = set(renderer, -1.27);
  const loader = new SVGLoader(), mark = new Group(), white = clay(WHITE), orange = clay(ORANGE, { roughness: 0.3 });
  const piece = (d: string, deep: number) => {
    const shapes = loader.parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${d}"/></svg>`).paths.flatMap((p) => p.toShapes());
    const g = new ExtrudeGeometry(shapes, { depth: deep, bevelEnabled: true, bevelThickness: 7, bevelSize: 3, bevelOffset: -3, bevelSegments: 4, curveSegments: 14 });
    g.translate(-529, -433.5, -deep / 2); g.scale(1 / 200, -1 / 200, 1 / 200);
    // Turning it the right way up turns every face inside out, so each triangle is turned back
    const spot = g.getAttribute("position"), turn = g.getAttribute("normal"), uv = g.getAttribute("uv");
    for (const a of [spot, turn, uv]) for (let i = 0; i < a.count; i += 3) for (let k = 0; k < a.itemSize; k++) { const v = a.getComponent(i + 1, k); a.setComponent(i + 1, k, a.getComponent(i + 2, k)); a.setComponent(i + 2, k, v); }
    g.computeVertexNormals();
    return g;
  };
  const posts = STROKES.map((d) => solid(new Mesh(piece(d, 90), white))), bar = solid(new Mesh(piece(STROKE, 120), orange));
  mark.add(...posts, bar); scene.add(mark);
  return {
    scene, camera, frame: { w: 5, h: 3.9, look: [0, -0.12, 0], from: [0, 0.16, 1] },
    update(t, _dt, p, calm) {
      const k = calm ? 1 : SETTLE((t - 0.15) / 1.3), away = (1 - k) * 3.4;
      bar.position.set(away * 0.457, away * 0.89, 0);
      posts.forEach((m, i) => { m.position.y = calm ? 0 : -(1 - SETTLE((t - i * 0.09) / 0.9)) * 0.5; });
      mark.rotation.y = (calm ? -0.42 : -0.42 * k + Math.sin(t * 0.42) * 0.3) + p.x * 0.28;
      mark.rotation.x = p.y * 0.05;
    },
  };
}
