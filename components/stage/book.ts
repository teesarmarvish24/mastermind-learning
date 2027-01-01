import { BufferAttribute, CanvasTexture, DoubleSide, ExtrudeGeometry, FrontSide, Group, Mesh, MeshStandardMaterial, PlaneGeometry, Shape, SRGBColorSpace, type WebGLRenderer } from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { BLUE, clay, ORANGE, set, SETTLE, solid, type Act } from "./kit";
import { PAGES, paintPage } from "./pages";

const WIDE = 1.62, LONG = 2.3, CUT = 36, TURN = 1.9, WAIT = 3.4;
/** How steeply an open page leans at a distance s (0 to 1) from the fold. */
const lean = (s: number) => 1.05 * Math.exp(-s * 7) - 0.2 * s;

/** The open book from the logo. Its pages turn by themselves, or when pressed. */
export async function build(renderer: WebGLRenderer): Promise<Act> {
  const { scene, camera } = set(renderer, -0.16), book = new Group();
  const family = getComputedStyle(document.body).getPropertyValue("--font-display") || "Georgia";
  await Promise.all([document.fonts.load(`500 40px ${family}`), document.fonts.load(`italic 500 40px ${family}`)]).catch(() => {});
  const prints = PAGES.map((_, i) => {
    const t = new CanvasTexture(paintPage(i, family));
    t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t;
  });
  const paper = (side: typeof FrontSide | typeof DoubleSide = FrontSide) => new MeshStandardMaterial({ roughness: 0.82, side });

  /** One sheet: a strip that follows the angles it is given. `mirror` prints it for reading from behind. */
  const sheet = (mirror: boolean) => {
    const g = new PlaneGeometry(WIDE, LONG, CUT, 1); g.rotateX(-Math.PI / 2);
    const uv = g.getAttribute("uv");
    if (mirror) for (let i = 0; i < uv.count; i++) uv.setX(i, 1 - uv.getX(i));
    return g;
  };
  const bend = (g: PlaneGeometry, angle: (s: number) => number, lift: number) => {
    const spot = g.getAttribute("position") as BufferAttribute, ds = WIDE / CUT;
    let x = 0, y = lift;
    for (let i = 0; i <= CUT; i++) {
      if (i) { const a = angle((i - 0.5) / CUT); x += Math.cos(a) * ds; y += Math.sin(a) * ds; }
      for (const row of [0, 1]) spot.setXY(row * (CUT + 1) + i, x, y);
    }
    spot.needsUpdate = true; g.computeVertexNormals();
  };
  const right = solid(new Mesh(sheet(false), paper())), left = solid(new Mesh(sheet(true), paper(DoubleSide)));
  const front = solid(new Mesh(sheet(false), paper())), back = new Mesh(sheet(true), paper());
  back.receiveShadow = true;
  bend(right.geometry, lean, 0.012); bend(left.geometry, (s) => Math.PI - lean(s), 0.012);
  // The back of the turning sheet has its faces turned round, so it is lit and seen from the other side
  const order = back.geometry.getIndex()!;
  for (let i = 0; i < order.count; i += 3) { const v = order.getX(i + 1); order.setX(i + 1, order.getX(i + 2)); order.setX(i + 2, v); }

  // The pages underneath: the same curve, cut out and made thick
  const outline = new Shape(); let x = 0, y = 0;
  outline.moveTo(0, -0.1); outline.lineTo(0, 0);
  for (let i = 1; i <= CUT; i++) { const a = lean((i - 0.5) / CUT); x += Math.cos(a) * (WIDE / CUT); y += Math.sin(a) * (WIDE / CUT); outline.lineTo(x, y); }
  outline.lineTo(x + 0.03, -0.1); outline.closePath();
  const block = new ExtrudeGeometry(outline, { depth: LONG, bevelEnabled: false }); block.translate(0, 0, -LONG / 2);
  const edge = new MeshStandardMaterial({ color: "#E9E4D8", roughness: 0.9, side: DoubleSide });
  const thick = solid(new Mesh(block, edge)), thickLeft = solid(new Mesh(block, edge)); thickLeft.scale.x = -1;
  const cover = solid(new Mesh(new RoundedBoxGeometry(WIDE * 2 + 0.14, 0.06, LONG + 0.16, 3, 0.025), clay(BLUE))); cover.position.y = -0.13;
  const ribbon = new PlaneGeometry(0.2, 1.1, 1, 16); ribbon.rotateX(-Math.PI / 2);
  const r = ribbon.getAttribute("position");
  for (let i = 0; i < r.count; i++) { const z = r.getZ(i) + 0.55; if (z > 0.72) { const d = z - 0.72; r.setY(i, -d * 0.82); r.setZ(i, 0.17 + 0.035 + d * 0.12); } }
  ribbon.computeVertexNormals();
  const marker = solid(new Mesh(ribbon, clay(ORANGE, { side: DoubleSide, roughness: 0.5 })));
  let high = 0; for (let i = 1; i <= CUT * 0.7; i++) high += Math.sin(lean((i - 0.5) / CUT)) * (WIDE / CUT);
  marker.position.set(WIDE * 0.67, high + 0.035, LONG / 2 - 0.17); marker.rotation.z = Math.atan(lean(0.7));
  book.add(right, left, front, back, thick, thickLeft, cover, marker); scene.add(book);

  let k = 0, clock = 0, turning = false;
  const print = (m: Mesh, i: number) => { const mat = m.material as MeshStandardMaterial, next = prints[i % prints.length]; if (mat.map !== next) { mat.map = next; mat.needsUpdate = true; } };
  const lay = () => {
    print(left, 2 * k); print(right, turning ? 2 * k + 3 : 2 * k + 1); print(front, 2 * k + 1); print(back, 2 * k + 2);
    front.visible = back.visible = turning;
  };
  lay();
  return {
    scene, camera, frame: { w: 4.3, h: 3.5, look: [0, 0, 0.05], from: [-0.16, 1, 0.92] },
    press() { if (!turning) clock = WAIT; },
    update(t, dt, p, calm) {
      if (calm) { if (clock >= WAIT && !turning) { k++; clock = 0; } turning = false; } else {
        clock += dt;
        if (!turning && clock >= WAIT) { turning = true; clock = 0; }
        if (turning && clock >= TURN) { turning = false; clock = 0; k++; }
      }
      lay();
      if (turning) {
        const along = clock / TURN;
        // The edge you hold leads at first, then the rest of the sheet follows it over
        const angle = (s: number) => { const q = Math.min(1, Math.max(0, along * 1.45 - 0.45 * (1 - s) * (1 - along) - 0.2 * s)), e = q * q * (3 - 2 * q); return lean(s) * (1 - e) + (Math.PI - lean(s)) * e; };
        bend(front.geometry, angle, 0.02); bend(back.geometry, angle, 0.02);
      }
      marker.visible = !turning;
      const k0 = calm ? 1 : SETTLE(t / 1.2);
      book.rotation.y = 0.1 + p.x * 0.14 + (calm ? 0 : Math.sin(t * 0.35) * 0.05) + (1 - k0) * 0.5;
      book.position.y = (1 - k0) * 0.3;
    },
  };
}
