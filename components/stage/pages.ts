/** What is printed in the book: short revision notes of the kind met from 300 to 500 level. */
type Draw = (c: CanvasRenderingContext2D) => void;
const W = 760, H = 1080, INK = "#101B3D", HOT = "#D9481A", SOFT = "#7C89AD";
const stroke = (c: CanvasRenderingContext2D, colour: string, wide: number, path: () => void) => { c.strokeStyle = colour; c.lineWidth = wide; c.beginPath(); path(); c.stroke(); };
const curve = (c: CanvasRenderingContext2D, colour: string, f: (x: number) => number) => stroke(c, colour, 6, () => { for (let x = 0; x <= 560; x += 4) c.lineTo(100 + x, f(x)); });
const axes = (c: CanvasRenderingContext2D, base: number) => stroke(c, INK, 3, () => { c.moveTo(100, 320); c.lineTo(100, base); c.lineTo(670, base); });
const arrow = (c: CanvasRenderingContext2D, x: number, y: number, to: number) => { stroke(c, HOT, 6, () => { c.moveTo(x, y); c.lineTo(x, to); }); c.fillStyle = HOT; c.beginPath(); c.moveTo(x - 13, to - 14); c.lineTo(x + 13, to - 14); c.lineTo(x, to + 10); c.fill(); };

const beam: Draw = (c) => {
  stroke(c, INK, 4, () => { c.moveTo(100, 330); c.lineTo(100, 560); });
  for (let y = 340; y < 560; y += 30) stroke(c, INK, 2, () => { c.moveTo(100, y); c.lineTo(78, y + 22); });
  stroke(c, INK, 18, () => { c.moveTo(100, 430); c.quadraticCurveTo(420, 435, 650, 520); });
  arrow(c, 648, 350, 494);
};
const steps: Draw = (c) => { axes(c, 600); stroke(c, SOFT, 2, () => { c.setLineDash([10, 10]); c.moveTo(100, 440); c.lineTo(670, 440); }); c.setLineDash([]); curve(c, HOT, (x) => 440 + 160 * Math.exp(-x / 150) * Math.cos(x / 42)); };
const wall: Draw = (c) => { c.fillStyle = "#DDE3F1"; c.fillRect(290, 330, 180, 270); stroke(c, INK, 3, () => { c.rect(290, 330, 180, 270); }); stroke(c, HOT, 7, () => { c.moveTo(100, 380); c.lineTo(290, 380); c.lineTo(470, 540); c.lineTo(660, 540); }); };
const circle: Draw = (c) => { stroke(c, INK, 3, () => { c.moveTo(80, 470); c.lineTo(680, 470); c.moveTo(200, 320); c.lineTo(200, 620); }); stroke(c, HOT, 6, () => c.arc(400, 470, 135, 0, 7)); stroke(c, INK, 4, () => { c.moveTo(400 - 95, 470 + 96); c.lineTo(400 + 95, 470 - 96); }); };
const pipe: Draw = (c) => { stroke(c, INK, 5, () => { c.moveTo(80, 350); c.lineTo(680, 350); c.moveTo(80, 590); c.lineTo(680, 590); }); for (let i = -4; i <= 4; i++) { const y = 470 + i * 26, long = 360 * (1 - (i / 4.6) ** 2); stroke(c, HOT, 5, () => { c.moveTo(150, y); c.lineTo(150 + long, y); c.moveTo(136 + long, y - 9); c.lineTo(150 + long, y); c.lineTo(136 + long, y + 9); }); } };
const moment: Draw = (c) => { axes(c, 600); c.fillStyle = "#FBE3DA"; c.beginPath(); c.moveTo(100, 600); for (let x = 0; x <= 560; x += 4) c.lineTo(100 + x, 600 - 210 * 4 * (x / 560) * (1 - x / 560)); c.fill(); curve(c, HOT, (x) => 600 - 210 * 4 * (x / 560) * (1 - x / 560)); };

export const PAGES: { title: string; formula: string; lines: string[]; draw: Draw }[] = [
  { title: "Bending of beams", formula: "σ = M y / I", lines: ["The stress is greatest at the outside", "faces, and zero along the middle.", "The wall carries the largest moment."], draw: beam },
  { title: "Spread loads", formula: "M = w L² / 8", lines: ["A beam on two supports bends most", "at the centre. Check the units: w is", "newtons for each metre."], draw: moment },
  { title: "Step response", formula: "ζ < 1", lines: ["A lightly damped system goes past", "its target, comes back, and settles.", "More damping, less overshoot."], draw: steps },
  { title: "Flow in a pipe", formula: "Q = π Δp D⁴ / 128 μ L", lines: ["Slow flow is fastest in the centre", "and still at the wall. Twice the", "diameter carries sixteen times more."], draw: pipe },
  { title: "Heat through a wall", formula: "q = k (T₁ − T₂) / L", lines: ["In steady conditions the temperature", "falls in a straight line through", "a plain wall."], draw: wall },
  { title: "Mohr’s circle", formula: "R = √(d² + τ²)", lines: ["Here d is half the difference of the", "two normal stresses. The circle meets", "the axis at the principal stresses."], draw: circle },
];
export function paintPage(i: number, family: string) {
  const canvas = Object.assign(document.createElement("canvas"), { width: W, height: H }), c = canvas.getContext("2d")!, page = PAGES[i];
  c.fillStyle = "#FBF8F1"; c.fillRect(0, 0, W, H);
  c.fillStyle = INK; c.font = `500 74px ${family}`; c.fillText(page.title, 78, 158, 610);
  c.font = `italic 500 62px ${family}`; c.fillStyle = HOT; c.fillText(page.formula, 78, 246, 610);
  c.lineCap = c.lineJoin = "round"; page.draw(c);
  c.fillStyle = INK; c.font = `500 41px ${family}`; page.lines.forEach((l, n) => c.fillText(l, 78, 730 + n * 62, 620));
  c.fillStyle = SOFT; c.font = `500 32px ${family}`; c.fillText(String(i + 41), i % 2 ? 650 : 78, 1010);
  return canvas;
}
