/** One moving background per part of the site. Each is a small program the graphics card runs for every pixel. */
export type Scene = "silk" | "pages" | "lanes" | "flow" | "contours" | "ripples";

export const VERTEX = `#version 300 es
in vec2 at; void main() { gl_Position = vec4(at, 0., 1.); }`;

// Shared by every scene. `p` is the point on screen: height runs -1 to 1 and width follows the screen shape.
const SHARED = `#version 300 es
precision highp float;
uniform vec2 size; uniform float time, strength, scroll; uniform vec2 pointer;
out vec4 colour;
const vec3 DEEP = vec3(.118, .247, .400), SKY = vec3(.365, .585, .800), WARM = vec3(.850, .560, .300);
float hash(float n) { return fract(sin(n * 127.1) * 43758.5453); }
float hash2(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p), u = f * f * f * (f * (f * 6. - 15.) + 10.);
  return mix(mix(hash2(i), hash2(i + vec2(1, 0)), u.x), mix(hash2(i + vec2(0, 1)), hash2(i + vec2(1, 1)), u.x), u.y);
}
float hills(vec2 p) { return noise(p) * .6 + noise(p * 2.03 + 7.1) * .28 + noise(p * 4.1 + 3.7) * .12; }
// A thin even line wherever v is a whole number. It fades out where lines would crowd into a grey smear.
float lines(float v, float width) {
  float w = max(fwidth(v), 1e-5), d = abs(fract(v - .5) - .5) / w;
  return (1. - smoothstep(width - .5, width + .5, d)) * (1. - smoothstep(.22, .5, w));
}
`;

const SCENES: Record<Scene, string> = {
  // Home: long ribbons of silk thread that turn over as they drift.
  silk: `
void ribbon(vec2 p, float seed, float rise, float tilt, float wide, float speed, inout vec3 ink, inout float a) {
  float t = time * speed + seed * 9.;
  float x = p.x + pointer.x * .05 * (1. + seed);
  float mid = rise + tilt * x + .26 * sin(x * 1.15 + t) + .12 * sin(x * 2.3 - t * 1.35 + seed * 4.) + pointer.y * .05;
  float turn = x * 1.05 + t * .8 + .7 * sin(x * .8 - t * .5);
  float half_ = wide * (.1 + .9 * abs(cos(turn)));
  float s = (p.y - mid) / half_;
  // Threads crowd towards the edges, as they do on a rolled cloth.
  float v = asin(clamp(s, -1., 1.)) * 11.;
  float thread = lines(v, .62);
  float sheen = .5 + .5 * sin(turn * 2. + s * 1.6);
  float edge = smoothstep(1.06, .9, abs(s));
  float body = (.10 + .12 * sheen) * edge;
  float amount = clamp(thread * (.3 + .6 * sheen) * edge + body, 0., 1.);
  vec3 tint = mix(mix(DEEP, SKY, sheen), WARM, .5 * pow(sheen, 6.) * step(.4, seed));
  ink = mix(ink, tint, amount * (1. - a * .5));
  a = a + amount * (1. - a);
}
vec2 scene(vec2 p, out vec3 ink) {
  ink = SKY; float a = 0.;
  ribbon(p, .15, -.55, .16, .34, .060, ink, a);
  ribbon(p, .48, .34, -.20, .30, .047, ink, a);
  ribbon(p, .82, -.12, .30, .22, .072, ink, a);
  return vec2(a * .62, 0.);
}`,
  // Learning: the lines of an open book, turning over page after page, with ink running along them.
  pages: `
vec2 scene(vec2 p, out vec3 ink) {
  ink = SKY; float a = 0.;
  for (int i = 0; i < 4; i++) {
    float n = float(i), t = time * (.050 + .012 * n) + n * 1.7;
    float x = p.x + pointer.x * .04 * (n + 1.);
    // Each leaf springs from a spine low on the page and arches over.
    float arch = sin(x * .95 + t) * (.30 + .05 * n) + sin(x * 1.9 - t * 1.2 + n) * .10;
    float y = p.y + .55 - n * .30 - arch + pointer.y * .04;
    float lean = cos(x * .95 + t), deep = .30 + .16 * (1. + lean);
    float s = y / deep;
    float seen = step(0., s) * step(s, 1.);
    s = clamp(s, 0., 1.);
    float v = pow(s + .002, .72) * 17., id = floor(v + .5) + n * 31.;
    float rule = lines(v, .6), fade = smoothstep(0., .04, s) * smoothstep(1., .55, s) * seen;
    float near = abs(fract(v - .5) - .5) / max(fwidth(v), 1e-5);
    float ran = pow(fract(x * .22 - time * .055 * (1. + hash(id) * .6) + hash(id * 3.1)), 7.);
    float stroke = ran * (1. - smoothstep(.8, 2.1, near)) * step(.45, hash(id * 1.7)) * (1. - smoothstep(.25, .5, fwidth(v)));
    float light = .5 + .5 * lean;
    float amount = (rule * (.30 + .40 * light) + .05 + .13 * (1. - s) * (1. - light * .5)) * fade;
    vec3 tint = mix(DEEP, SKY, light);
    tint = mix(tint, mix(DEEP, WARM, step(.8, hash(id * 5.3))), stroke);
    amount = clamp(max(amount, stroke * .9 * fade), 0., 1.);
    ink = mix(ink, tint, amount * (1. - a * .5));
    a += amount * (1. - a);
  }
  return vec2(a * .72, 0.);
}`,
  // ScaleUp: orders arrive as a tangle on the left and leave in tidy lanes on the right.
  lanes: `
vec2 scene(vec2 p, out vec3 ink) {
  float aspect = size.x / size.y, x = p.x / aspect;
  float order = smoothstep(-.75, .45, x + .06 * sin(time * .2));
  vec2 q = vec2(p.x * .95 - time * .05, p.y * 1.15);
  float knot = (hills(q + vec2(0., time * .035)) - .5) * 2.3 + .3 * sin(p.x * 2.2 + time * .25 + p.y * 2.) + pointer.y * .1;
  float v = (p.y + knot * (1. - order) * (1. - .35 * order)) * 13.;
  float id = floor(v + .5);
  float thread = lines(v, .65);
  // Each lane carries its own pulses. They hurry once the way is clear.
  float run = p.x * .55 - time * (.10 + .05 * hash(id)) + hash(id * 7.3);
  float tail = pow(fract(run), 9.);
  float near = abs(fract(v - .5) - .5) / max(fwidth(v), 1e-5);
  float pulse = tail * (1. - smoothstep(.9, 2.2, near)) * (1. - smoothstep(.25, .55, fwidth(v)));
  ink = mix(SKY, DEEP, .25 + .45 * order);
  ink = mix(ink, WARM, pulse * step(.55, hash(id * 2.1)));
  return vec2(max(thread * mix(.42, .50, order), pulse), 0.);
}`,
  // Simulation Mastery: the exact streamlines of ideal flow past two cylinders, with dye carried along them.
  flow: `
void body(vec2 p, vec2 at, float r, inout float psi, inout float phi, inout vec2 u, inout float inside, inout float rim) {
  vec2 d = p - at; float q = max(dot(d, d), 1e-4), k = r * r / q;
  psi -= k * d.y; phi += k * d.x;
  u += vec2(-k * (d.x * d.x - d.y * d.y) / q, -2. * k * d.x * d.y / q);
  float e = sqrt(q) - r, w = fwidth(e);
  inside = max(inside, 1. - smoothstep(-w, w, e));
  rim = max(rim, 1. - smoothstep(.8, 2., abs(e) / w));
}
vec2 scene(vec2 p, out vec3 ink) {
  float aspect = size.x / size.y;
  float psi = p.y, phi = p.x, inside = 0., rim = 0.; vec2 u = vec2(1, 0);
  body(p, vec2(aspect * .34, -.40 + .07 * sin(time * .21)) + pointer * .10, .30, psi, phi, u, inside, rim);
  body(p, vec2(-aspect * .16, .76 + .03 * sin(time * .17 + 2.)) - pointer * .04, .12, psi, phi, u, inside, rim);
  float v = psi * 15., id = floor(v + .5), speed = length(u);
  float stream = lines(v, .6);
  float run = phi * .8 - time * .16 + hash(id * 5.1);
  float near = abs(fract(v - .5) - .5) / max(fwidth(v), 1e-5);
  float dye = pow(fract(run), 6.) * (1. - smoothstep(.9, 2.3, near)) * (1. - smoothstep(.25, .55, fwidth(v)));
  float fast = smoothstep(1.05, 1.9, speed);
  ink = mix(SKY, DEEP, .2 + .5 * smoothstep(1., .2, speed));
  ink = mix(ink, WARM, fast);
  float a = max(stream * (.34 + .3 * fast), dye * .85) * (1. - inside);
  a = max(a, rim * .7);
  ink = mix(ink, DEEP, rim);
  return vec2(max(a, fast * .10 * (1. - inside)), 0.);
}`,
  // About: a survey map of slowly changing hills.
  contours: `
vec2 scene(vec2 p, out vec3 ink) {
  vec2 q = p * .78 + vec2(time * .018, -time * .010) + pointer * .04;
  float warp = noise(q * .9 + time * .022);
  float h = hills(q + warp * .55);
  float v = h * 24.;
  float fine = lines(v, .5), major = lines(v / 5., 1.0);
  float slope = clamp((hills(q + vec2(.03, .03) + warp * .55) - h) * 9. + .5, 0., 1.);
  ink = mix(SKY, DEEP, major * .6);
  ink = mix(ink, WARM, smoothstep(.66, .80, h) * .8);
  return vec2(max(max(fine * .34, major * .55), (1. - slope) * .14), 0.);
}`,
  // Contact: rings spreading from several voices and crossing.
  ripples: `
vec2 scene(vec2 p, out vec3 ink) {
  float aspect = size.x / size.y, a = 0., warm = 0., crest = 0.;
  vec2 at[4] = vec2[4](vec2(-aspect * .70, .62), vec2(aspect * .58, -.28), vec2(aspect * .22, 1.02), vec2(-aspect * .18, -1.05));
  for (int i = 0; i < 4; i++) {
    float n = float(i);
    vec2 d = p - at[i] - .07 * vec2(sin(time * .13 + n), cos(time * .11 + n * 2.)) - pointer * .05 * (n - 1.5);
    float r = length(d) + .0;
    float v = r * 13. - time * .42 + n * .37;
    // Rings leave in groups, like a stone dropped every few seconds.
    float group = pow(.5 + .5 * cos(r * 3.1 - time * .42 * 3.1 / 13. * 2.2 + n * 2.1), 1.6);
    float far = smoothstep(2.3, .1, r);
    float ring = lines(v, .6) * (.34 + .66 * group) * far;
    a += ring * .85 * (1. - a);
    crest += group * far * (.5 + .5 * cos(v * 6.2832));
    warm = max(warm, ring * group * step(.5, mod(n, 2.)) * smoothstep(.9, .1, r));
  }
  ink = mix(SKY, DEEP, .15 + .35 * smoothstep(.6, 2., crest));
  ink = mix(ink, WARM, warm * .8);
  return vec2(max(a, crest * .07), 0.);
}`,
};

export const fragment = (scene: Scene) => `${SHARED}${SCENES[scene]}
void main() {
  vec2 p = (gl_FragCoord.xy * 2. - size) / size.y;
  p.y -= scroll;
  vec3 ink; float a = scene(p, ink).x;
  // Gentler on the left of a wide screen, where the headlines are.
  float side = gl_FragCoord.x / size.x, wide = smoothstep(.9, 1.5, size.x / size.y);
  a *= strength * mix(1., mix(.62, 1., smoothstep(.22, .62, side)), wide);
  a += (hash2(gl_FragCoord.xy) - .5) / 255.;
  colour = vec4(ink * a, a);
}`;
