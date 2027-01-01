/** Shared between the page and the 3D beam: what the visitor asks for, and where the handle should be drawn. */
export class Lab {
  force = 30; at = 6; touched = false; held = false;
  /** Set by the scene: draws once when nothing is moving by itself. */
  wake?: () => void;
  /** Set by the page: told where the top of the arrow is, from 0 to 1 across and down. */
  show?: (x: number, y: number) => void;
  ask(change: Partial<Pick<Lab, "force" | "at" | "touched" | "held" | "show">>) { Object.assign(this, change); this.wake?.(); }
}
