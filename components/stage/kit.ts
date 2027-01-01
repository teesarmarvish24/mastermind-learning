import { BoxGeometry, Color, DirectionalLight, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, PerspectiveCamera, PlaneGeometry, PMREMGenerator, Scene, ShadowMaterial, type WebGLRenderer } from "three";

/** What a scene gives back. `calm` is true when nothing may move by itself. */
export type Act = {
  scene: Scene; camera: PerspectiveCamera;
  /** Width and height that must always fit in view, and the point to look at. */
  frame: { w: number; h: number; look: [number, number, number]; from: [number, number, number] };
  update(t: number, dt: number, pointer: { x: number; y: number }, calm: boolean): void;
  press?(): void;
};
export const ORANGE = "#F0592A", WHITE = "#F3F1EC", BLUE = "#3E66D8", DEEP = "#16285C";
export const SETTLE = (x: number) => 1 - (1 - Math.min(1, Math.max(0, x))) ** 4;

/** A photo studio: one big soft light, one strip light and a warm light from behind. */
export function studio(renderer: WebGLRenderer) {
  const room = new Scene();
  room.background = new Color("#0B1738");
  const lamp = (w: number, h: number, colour: string, power: number, x: number, y: number, z: number) => {
    const m = new Mesh(new BoxGeometry(w, h, 0.1), new MeshBasicMaterial({ color: new Color(colour).multiplyScalar(power) }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); room.add(m);
  };
  lamp(6, 6, "#ffffff", 9, -5, 6, 5); lamp(1.2, 9, "#dfe7ff", 12, 7, 2, 3); lamp(7, 1.6, "#ff8a55", 7, 3, 1.5, -8); lamp(10, 10, "#27418f", 1.4, 0, -8, 0);
  const maker = new PMREMGenerator(renderer), map = maker.fromScene(room, 0.03).texture;
  maker.dispose();
  return map;
}

export function set(renderer: WebGLRenderer, floor: number) {
  const scene = new Scene(), camera = new PerspectiveCamera(28, 1, 0.1, 100);
  scene.environment = studio(renderer);
  scene.environmentIntensity = 0.75;
  const sun = new DirectionalLight("#fff6ea", 2.1);
  sun.position.set(-4, 8, 6); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.radius = 7; sun.shadow.normalBias = 0.03;
  Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 22 });
  const ground = new Mesh(new PlaneGeometry(40, 40), new ShadowMaterial({ color: "#00030c", opacity: 0.55 }));
  ground.rotation.x = -Math.PI / 2; ground.position.y = floor; ground.receiveShadow = true;
  scene.add(sun, ground);
  return { scene, camera };
}
export const clay = (color: string, more: object = {}) => new MeshPhysicalMaterial({ color, roughness: 0.42, clearcoat: 0.5, clearcoatRoughness: 0.3, ...more });
export const solid = <T extends Mesh>(m: T) => { m.castShadow = m.receiveShadow = true; return m; };
