import { BoxGeometry, Color, ConeGeometry, CylinderGeometry, Group, InstancedMesh, Matrix4, Mesh, Quaternion, SphereGeometry, Vector3, type WebGLRenderer } from "three";
import { BARS, JOINTS, pull, TRUSS } from "@/lib/truss";
import { BLUE, clay, ORANGE, set, solid, WHITE, type Act } from "./kit";
import type { Lab } from "./lab";

const WALL = "#2A353B", CYAN = "#3CCBEA"; // the colours of Simulation Mastery
const DEPTH = 0.5, LOOKS = 34; // bending is drawn 34 times larger than it is

/** The loaded truss from the logo. Its shape and colours come from a real calculation. */
export async function build(renderer: WebGLRenderer, lab?: Lab): Promise<Act> {
  const { scene, camera } = set(renderer, -2.1), all = new Group();
  const ties = JOINTS.length + TRUSS.bays, count = BARS.length * 2 + ties;
  const bars = solid(new InstancedMesh(new CylinderGeometry(0.052, 0.052, 1, 14), clay("#ffffff"), count)), balls = solid(new InstancedMesh(new SphereGeometry(0.088, 20, 14), clay(WHITE), JOINTS.length * 2));
  bars.frustumCulled = balls.frustumCulled = false;
  const wall = solid(new Mesh(new BoxGeometry(0.5, 3.4, 2.4), clay(WALL, { roughness: 0.8 })));
  wall.position.set(-0.27, 0.5, 0);
  const arrow = new Group(), cyan = clay(CYAN, { roughness: 0.3 });
  const tip = solid(new Mesh(new ConeGeometry(0.2, 0.4, 32), cyan)), shaft = solid(new Mesh(new CylinderGeometry(0.07, 0.07, 1, 20), cyan));
  tip.rotation.x = Math.PI; tip.position.y = 0.2; arrow.add(tip, shaft);
  all.add(bars, balls, wall, arrow); scene.add(all);
  all.position.set(-3, -0.35, 0);

  const a = new Vector3(), b = new Vector3(), mid = new Vector3(), line = new Vector3(), up = new Vector3(0, 1, 0), turn = new Quaternion(), size = new Vector3(), m = new Matrix4();
  const still = new Color(WHITE), stretched = new Color(ORANGE), pressed = new Color(BLUE), shade = new Color();
  const place = (i: number, p: Vector3, q: Vector3, stress: number, thin = 1) => {
    line.subVectors(q, p); const length = line.length();
    m.compose(mid.addVectors(p, q).multiplyScalar(0.5), turn.setFromUnitVectors(up, line.divideScalar(length)), size.set(thin, length, thin));
    bars.setMatrixAt(i, m);
    bars.setColorAt(i, shade.copy(still).lerp(stress > 0 ? stretched : pressed, Math.min(1, Math.abs(stress) / 140e6) ** 0.55));
  };
  let now = 0, speed = 0, spot = 6;
  return {
    scene, camera, frame: { w: 7.9, h: 5.2, look: [0.15, 0.05, 0], from: [0.34, 0.24, 1] },
    update(t, dt, p, calm) {
      const own = lab?.touched, want = own ? lab!.force : 30 + (calm ? 0 : Math.sin(t * 0.8) * 16), to = own ? lab!.at : 6;
      if (calm) { now = want; spot = to; speed = 0; } else {
        // A weight on a spring: it swings past, then settles
        for (let i = 0; i < 4; i++) { speed += ((want - now) * 90 - speed * (lab?.held ? 16 : 3.2)) * (dt / 4); now += speed * (dt / 4); }
        spot += (to - spot) * Math.min(1, dt * 12);
      }
      const { moves, stress } = pull(now * 1000, spot), side = [DEPTH, -DEPTH];
      const joint = (v: Vector3, j: number, z: number) => v.set(JOINTS[j].x + moves[j].x * LOOKS, JOINTS[j].y + moves[j].y * LOOKS, z);
      let n = 0;
      for (const z of side) BARS.forEach((bar, i) => place(n++, joint(a, bar[0], z), joint(b, bar[1], z), stress[i]));
      JOINTS.forEach((_, j) => place(n++, joint(a, j, DEPTH), joint(b, j, -DEPTH), 0, 0.7));
      for (let i = 0; i < TRUSS.bays; i++) place(n++, joint(a, i + 7, i % 2 ? DEPTH : -DEPTH), joint(b, i + 8, i % 2 ? -DEPTH : DEPTH), 0, 0.55);
      n = 0;
      for (const z of side) JOINTS.forEach((_, j) => balls.setMatrixAt(n++, m.makeTranslation(joint(a, j, z))));
      bars.instanceMatrix.needsUpdate = balls.instanceMatrix.needsUpdate = true;
      if (bars.instanceColor) bars.instanceColor.needsUpdate = true;
      const low = Math.min(5, Math.floor(spot)), part = spot - low, tall = 0.35 + Math.max(0, now) * 0.016;
      joint(a, low + 7, 0).lerp(joint(b, low + 8, 0), part);
      arrow.position.set(a.x, a.y + 0.09, 0); shaft.scale.y = tall; shaft.position.y = 0.38 + tall / 2;
      all.rotation.y = p.x * 0.1;
      if (lab?.show) {
        all.updateWorldMatrix(true, true);
        a.set(0, 0.45 + tall, 0).applyMatrix4(arrow.matrixWorld).project(camera);
        lab.show((a.x + 1) / 2, (1 - a.y) / 2);
      }
    },
  };
}
