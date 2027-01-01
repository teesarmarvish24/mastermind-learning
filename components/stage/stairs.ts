import { BoxGeometry, CylinderGeometry, DoubleSide, Group, Mesh, PlaneGeometry, type WebGLRenderer } from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { clay, ORANGE, set, SETTLE, solid, WHITE, type Act } from "./kit";

const STEPS = 6, RUN = 0.74, RISE = 0.4, PARCELS = 4;
/** The stairs from the logo. Parcels climb them one step at a time, and the flag blows at the top. */
export async function build(renderer: WebGLRenderer): Promise<Act> {
  const { scene, camera } = set(renderer, 0), all = new Group(), white = clay(WHITE);
  const at = (i: number) => (i - (STEPS - 1) / 2) * RUN;
  const steps = Array.from({ length: STEPS }, (_, i) => {
    const high = (i + 1) * RISE, m = solid(new Mesh(new RoundedBoxGeometry(RUN - 0.015, high, 1.9, 3, 0.035), white));
    m.position.set(at(i), high / 2, 0); all.add(m); return m;
  });
  const top = STEPS * RISE, pole = solid(new Mesh(new CylinderGeometry(0.028, 0.028, 1.7, 16), white));
  pole.position.set(at(5) + 0.15, top + 0.85, -0.55);
  const flag = solid(new Mesh(new PlaneGeometry(1.05, 0.62, 28, 10), clay(ORANGE, { side: DoubleSide, roughness: 0.6 })));
  flag.position.set(at(5) + 0.15, top + 1.36, -0.55);
  const cloth = flag.geometry.getAttribute("position"), rest = Float32Array.from(cloth.array);
  const wave = (t: number) => {
    for (let i = 0; i < cloth.count; i++) {
      const x = rest[i * 3] + 0.525, y = rest[i * 3 + 1], f = x / 1.05; // the cloth narrows to a point, as in the logo
      cloth.setXYZ(i, x * 0.97, y * (1 - f * 0.82), Math.sin(x * 5.2 - t * 5) * 0.11 * f + Math.sin(x * 9 - t * 7.3 + y * 3) * 0.03 * f);
    }
    cloth.needsUpdate = true; flag.geometry.computeVertexNormals();
  };
  const card = clay("#C99B6B", { roughness: 0.85, clearcoat: 0 }), tape = clay(ORANGE);
  const parcels = Array.from({ length: PARCELS }, () => {
    const g = new Group(), a = solid(new Mesh(new RoundedBoxGeometry(0.44, 0.36, 0.5, 2, 0.02), card)), b = solid(new Mesh(new BoxGeometry(0.1, 0.366, 0.506), tape));
    g.add(a, b); all.add(g); return g;
  });
  all.add(pole, flag); scene.add(all);
  return {
    scene, camera, frame: { w: 5.9, h: 4.9, look: [0.1, 1.72, 0], from: [-0.62, 0.42, 1] },
    update(t, _dt, p, calm) {
      steps.forEach((m, i) => { const k = calm ? 1 : SETTLE((t - i * 0.1) / 0.8); m.scale.y = Math.max(0.01, k); m.position.y = ((i + 1) * RISE * k) / 2; });
      const up = calm ? 1 : SETTLE((t - 0.7) / 0.6);
      pole.scale.y = flag.scale.x = Math.max(0.001, up); pole.position.y = top + 0.85 * up; flag.position.y = top + 1.36 * up;
      wave(calm ? 0.6 : t);
      parcels.forEach((g, i) => {
        // Each parcel takes one step every 1.1 seconds: a hop, then a rest
        const beat = ((calm ? 0.4 : Math.max(0, t - 1) / 1.1) + i * ((STEPS + 1) / PARCELS)) % (STEPS + 1), from = Math.floor(beat) - 1, part = Math.min(1, (beat % 1) / 0.55);
        const ease = part * part * (3 - 2 * part), x = at(from) + RUN * ease, low = Math.max(0, from + 1) * RISE, high = (from + 2) * RISE;
        const last = from === STEPS - 1;
        g.position.set(last ? at(STEPS - 1) : x, 0.18 + (last ? top : low + (high - low) * ease + Math.sin(part * Math.PI) * 0.3), 0.28);
        g.scale.setScalar(Math.max(0.001, (last ? 1 - ease : 1) * (from < 0 ? ease : 1) * up));
        g.rotation.z = last ? 0 : -Math.sin(part * Math.PI) * 0.16;
      });
      all.rotation.y = p.x * 0.16 + (calm ? 0 : Math.sin(t * 0.3) * 0.06);
    },
  };
}
