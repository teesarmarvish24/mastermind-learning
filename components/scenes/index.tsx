import Scene from "@/components/motion/Scene";
import { move } from "./move";

const INK = "#16304E", SOFT = "#C9DAEC", MID = "#6A93BE", ACCENT = "#9F5116", WARM = "#F6E6D6";
const words = { fontFamily: "var(--font-body)", fontWeight: 600 } as const;
const Tick = ({ x, y, at, size = 1 }: { x: number; y: number; at: number; size?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${size})`}><g {...move("pop", at, 0.28)}><circle r="12" fill={ACCENT} /><path d="M-5 0.5l3.5 3.5 6.5-7.5" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></g></g>
);

// Memory falls away exponentially; each practice lifts it back and makes the next fall slower.
const REVIEWS = [0.16, 0.42, 0.7], SPEED = [5.2, 2.1, 0.95, 0.35];
const px = (t: number) => 24 + t * 432, py = (m: number) => 268 - m * 216;
function memoryPath(practised: boolean) {
  let d = "", from = 0, n = 0;
  for (let i = 0; i <= 200; i++) {
    const t = i / 200;
    if (practised && n < REVIEWS.length && t >= REVIEWS[n]) { d += `L${px(t)} ${py(1)}`; from = t; n++; }
    d += `${i ? "L" : "M"}${px(t).toFixed(1)} ${py(Math.exp(-SPEED[n] * (t - from))).toFixed(1)}`;
  }
  return d;
}
export const Memory = ({ className }: { className?: string }) => (
  <Scene className={className} label="Two lines. Without practice, memory falls away within days. With practice, it returns to full each time and stays high.">
    <svg viewBox="0 0 480 320" className="w-full h-full">
      <path d="M24 268H456" stroke={SOFT} strokeWidth="2" />
      <path d={memoryPath(false)} pathLength="1" fill="none" stroke={MID} strokeWidth="3.5" strokeLinecap="round" {...move("draw", 0.1, 1.6)} />
      <path d={memoryPath(true)} pathLength="1" fill="none" stroke={ACCENT} strokeWidth="5" strokeLinejoin="round" strokeLinecap="round" {...move("draw", 1.2, 2.6)} />
      {REVIEWS.map((t, i) => <g key={t} {...move("pop", 1.9 + i * 0.75, 0.28)}><circle cx={px(t)} cy={py(1)} r="9" fill="#fff" stroke={ACCENT} strokeWidth="4" /></g>)}
      <text x="456" y="34" textAnchor="end" fontSize="19" fill={ACCENT} style={words}>With practice</text>
      <text x="456" y="252" textAnchor="end" fontSize="19" fill="#2B5483" style={words}>Without practice</text>
      <text x="24" y="300" fontSize="17" fill="#2B5483" style={words}>Class</text><text x="456" y="300" textAnchor="end" fontSize="17" fill="#2B5483" style={words}>Exam</text>
    </svg>
  </Scene>
);

const MESSAGES: [string, string, number, number, number][] = [["“2 shirts, size L”", "Booked", -40, 70, -9], ["“I have paid”", "Matched", 46, -86, 8], ["“Is it ready?”", "Answered", -34, 52, 7], ["“Do you deliver?”", "Answered", 42, -66, -7]];
export const Orders = ({ className }: { className?: string }) => (
  <Scene className={className} label="Customer messages lying in a mess move into one tidy list, and each is marked as handled.">
    <svg viewBox="0 0 480 320" className="w-full h-full">
      {MESSAGES.map(([said, state, x, y, r], i) => (
        <g key={said} {...move("slide", 0.7 + i * 0.16, 0.7, { x, y, r })}>
          <rect x="30" y={26 + i * 68} width="420" height="56" rx="10" fill="#fff" stroke={SOFT} strokeWidth="2" />
          <text x="52" y={60 + i * 68} fontSize="20" fill={INK} style={words}>{said}</text>
          <g {...move("fade", 1.8 + i * 0.3, 0.25)}><text x="398" y={60 + i * 68} textAnchor="end" fontSize="18" fill={ACCENT} style={words}>{state}</text></g>
          <Tick x={424} y={54 + i * 68} at={1.8 + i * 0.3} />
        </g>
      ))}
    </svg>
  </Scene>
);

export const Course = () => (
  <Scene className="bg-white border border-navy-200 rounded-2xl p-5 sm:p-7 text-navy-900" label="An example course page: a class video playing, lessons being ticked off, and a question paper ready to download.">
    <p className="text-sm text-navy-600">Example course</p>
    <p className="title-small mb-5">Engineering Mechanics</p>
    <div className="relative aspect-[16/8] rounded-xl bg-navy-900 grid place-items-center overflow-hidden">
      <svg viewBox="0 0 320 160" className="absolute inset-0 w-full h-full"><path d="M60 110H260" stroke={MID} strokeWidth="5" {...move("draw", 0.2, 0.7)} pathLength="1" /><path d="M160 30V98M148 84l12 16 12-16" fill="none" stroke="#E9B27A" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" pathLength="1" {...move("draw", 0.9, 0.5)} /><path d="M60 110l-12 20h24zM260 110l-12 20h24z" fill={SOFT} /><path d="M60 110Q160 146 260 110" fill="none" stroke="#E9B27A" strokeWidth="3" pathLength="1" {...move("draw", 1.4, 0.6)} /></svg>
      <span className="absolute inset-x-4 bottom-3 h-1 rounded bg-white/25"><span {...move("growx", 0.2, 3.4)} className="mv growx block h-full w-3/4 rounded bg-bronze-light" /></span>
    </div>
    <ul className="mt-5 divide-y divide-navy-100 font-semibold">
      {["Forces and balance", "Bending of beams", "Past questions.pdf"].map((name, i) => (
        <li key={name} className="flex items-center gap-3 py-3"><svg viewBox="-14 -14 28 28" width="26" height="26"><circle r="11" fill="none" stroke={MID} strokeWidth="2" /><Tick x={0} y={0} at={1.4 + i * 0.7} /></svg>{name}</li>
      ))}
    </ul>
  </Scene>
);

/** Five small pictures, one for each PERRIO module. */
export function ModulePicture({ n }: { n: number }) {
  const line = { fill: "none", strokeWidth: 5, strokeLinecap: "round" as const, pathLength: 1 };
  const pictures = [
    ["A switch turning from passive to active", <g key="0"><rect x="18" y="38" width="84" height="44" rx="22" fill={ACCENT} /><g {...move("slide", 0.4, 0.5, { x: -40 })}><circle cx="80" cy="60" r="16" fill="#fff" /></g></g>],
    ["A new idea connecting to things already known", <g key="1">{[[26, 30], [24, 92], [94, 98]].map(([x, y], i) => <g key={x}><path d={`M72 54L${x} ${y}`} stroke={ACCENT} {...line} {...move("draw", 0.7 + i * 0.25, 0.4)} /><circle cx={x} cy={y} r="10" fill={MID} /></g>)}<g {...move("slide", 0.1, 0.6, { x: 30, y: -34 })}><circle cx="72" cy="54" r="15" fill={ACCENT} /></g></g>],
    ["An answer being pulled up out of a closed book", <g key="2"><g {...move("slide", 0.4, 0.7, { y: 42 })}><rect x="36" y="14" width="48" height="52" rx="5" fill="#fff" stroke={ACCENT} strokeWidth="4" /><path d="M48 32l8 8 16-18" stroke={ACCENT} fill="none" strokeWidth="5" strokeLinecap="round" /></g><path d="M16 62h88v40H16z" fill={INK} /><path d="M60 62v40" stroke={MID} strokeWidth="3" /></g>],
    ["Notes being written line by line", <g key="3"><rect x="22" y="12" width="76" height="96" rx="6" fill="#fff" stroke={INK} strokeWidth="4" />{[34, 52, 70, 88].map((y, i) => <path key={y} d={`M36 ${y}H${i === 3 ? 64 : 84}`} stroke={i === 1 ? ACCENT : MID} {...line} {...move("draw", 0.3 + i * 0.35, 0.35)} />)}</g>],
    ["Three parts joining into one ring", <g key="4">{[0, 120, 240].map((a, i) => <g key={a} transform={`rotate(${a} 60 60)`}><path d="M60 18A42 42 0 0 1 96.4 81" stroke={[ACCENT, MID, INK][i]} {...line} strokeWidth={10} strokeLinecap="butt" {...move("draw", 0.2 + i * 0.4, 0.4)} /></g>)}<Tick x={60} y={60} at={1.5} size={1.4} /></g>],
  ] as const;
  return <Scene label={pictures[n][0]} className="w-24 h-24 sm:w-28 sm:h-28"><svg viewBox="0 0 120 120" className="w-full h-full">{pictures[n][1]}</svg></Scene>;
}

export const Intake = () => (
  <Scene label="WhatsApp, Instagram and walk-in orders all joining one list">
    <svg viewBox="0 0 440 220" className="w-full">
      {["WhatsApp", "Instagram", "Walk-in"].map((name, i) => (
        <g key={name}><path d={`M138 ${42 + i * 68}C210 ${42 + i * 68} 200 110 268 110`} pathLength="1" fill="none" stroke={ACCENT} strokeWidth="3.5" {...move("draw", 0.3 + i * 0.35, 0.6)} /><rect x="8" y={20 + i * 68} width="132" height="44" rx="22" fill="#fff" stroke={SOFT} strokeWidth="2" /><text x="74" y={48 + i * 68} textAnchor="middle" fontSize="18" fill={INK} style={words}>{name}</text></g>
      ))}
      <rect x="268" y="24" width="160" height="172" rx="12" fill={INK} />
      <text x="288" y="58" fontSize="18" fill="#fff" style={words}>One list</text>
      {[0, 1, 2].map((i) => <g key={i} {...move("slide", 0.8 + i * 0.35, 0.35, { x: -24 })}><rect x="288" y={76 + i * 36} width="120" height="24" rx="5" fill={i === 1 ? "#E9B27A" : MID} /></g>)}
    </svg>
  </Scene>
);
export const Payment = () => (
  <Scene label="A bank transfer sliding next to the order it belongs to, and being matched">
    <svg viewBox="0 0 440 220" className="w-full">
      <g {...move("slide", 0.3, 0.8, { x: -50, y: -14, r: -6 })}><path d="M30 50h190v120H30z" fill="#fff" stroke={SOFT} strokeWidth="2" /><text x="50" y="92" fontSize="18" fill="#2B5483" style={words}>Transfer in</text><text x="50" y="130" fontSize="28" fill={INK} style={words}>₦15,000</text></g>
      <g {...move("slide", 0.3, 0.8, { x: 50, y: 14, r: 6 })}><path d="M220 50h190v120H220z" fill={WARM} stroke={ACCENT} strokeWidth="2" /><text x="250" y="92" fontSize="18" fill="#7A3E10" style={words}>Order 1042</text><text x="250" y="130" fontSize="28" fill={INK} style={words}>₦15,000</text></g>
      <Tick x={220} y={110} at={1.15} size={1.8} />
    </svg>
  </Scene>
);
const JOBS = [[0, 0], [0, 1], [1, 0], [1, 1], [1, 2], [2, 0], [3, 0], [2, 1]];
export const Schedule = () => (
  <Scene label="Jobs dropping into the days of the week. When Tuesday is full, the next job goes to Wednesday.">
    <svg viewBox="0 0 440 220" className="w-full">
      {["Mon", "Tue", "Wed", "Thu", "Fri"].map((d, i) => <g key={d}><rect x={10 + i * 86} y="14" width="76" height="164" rx="8" fill="#fff" stroke={SOFT} strokeWidth="2" /><text x={48 + i * 86} y="206" textAnchor="middle" fontSize="18" fill="#2B5483" style={words}>{d}</text></g>)}
      {JOBS.map(([day, row], i) => { const last = i === JOBS.length - 1; return <g key={i} {...move("slide", 0.2 + i * 0.22 + (last ? 0.3 : 0), last ? 0.6 : 0.4, last ? { x: -86, y: -140 } : { y: -60 })}><rect x={18 + day * 86} y={126 - row * 50} width="60" height="42" rx="6" fill={last ? ACCENT : day === 1 ? INK : MID} /></g>; })}
    </svg>
  </Scene>
);
export const Updates = () => (
  <Scene label="A customer receiving three updates, from order received to ready">
    <svg viewBox="0 0 440 220" className="w-full">
      {["We have your order", "It is being made", "Ready on Saturday"].map((said, i) => (
        <g key={said} {...move("up", 0.3 + i * 0.7, 0.4)}><path d={`M${40 + i * 56} ${14 + i * 68}h232a12 12 0 0 1 12 12v24a12 12 0 0 1-12 12h-244v-36a12 12 0 0 1 12-12z`} fill={i === 2 ? ACCENT : "#fff"} stroke={i === 2 ? ACCENT : SOFT} strokeWidth="2" /><text x={52 + i * 56} y={45 + i * 68} fontSize="20" fill={i === 2 ? "#fff" : INK} style={words}>{said}</text></g>
      ))}
    </svg>
  </Scene>
);

export const Routing = ({ className }: { className?: string }) => (
  <Scene className={className} label="One message arriving and being sent on to the right practice">
    <svg viewBox="0 0 440 250" className="w-full">
      {["Learning", "ScaleUp", "Simulation"].map((name, i) => (
        <g key={name}><path d={`M112 125C190 125 190 ${41 + i * 84} 268 ${41 + i * 84}`} pathLength="1" fill="none" stroke={i === 1 ? ACCENT : SOFT} strokeWidth={i === 1 ? 5 : 3} {...move("draw", 0.5 + (i === 1 ? 0.6 : 0), 0.6)} /><rect x="268" y={15 + i * 84} width="162" height="52" rx="10" fill="#fff" stroke={SOFT} strokeWidth="2" /><text x="349" y={48 + i * 84} textAnchor="middle" fontSize="20" fill={INK} style={words}>{name}</text></g>
      ))}
      <g {...move("pop", 1.7, 0.28)}><rect x="268" y="99" width="162" height="52" rx="10" fill={ACCENT} /><text x="349" y="132" textAnchor="middle" fontSize="20" fill="#fff" style={words}>ScaleUp</text></g>
      <g {...move("slide", 0, 0.5, { x: -60 })}><rect x="16" y="92" width="98" height="66" rx="8" fill={INK} /><path d="M24 102l41 30 41-30" fill="none" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" /></g>
    </svg>
  </Scene>
);

const waves = (y: number, d = 1) => `M30 ${y}C90 ${y} 130 ${y - 34 * d} 190 ${y - 34 * d}S300 ${y + 8 * d} 410 ${y}`;
export const Heat = () => (
  <Scene label="Cool air flowing over a hot part and carrying its heat away">
    <svg viewBox="0 0 440 200" className="w-full">
      <rect x="140" y="124" width="100" height="52" rx="4" fill={ACCENT} /><path d="M10 177H430" stroke={INK} strokeWidth="3" />
      {[36, 64, 92, 122].map((y, i) => <g key={y}><path d={waves(y + 18)} pathLength="1" fill="none" stroke={MID} strokeWidth="4" strokeLinecap="round" {...move("draw", 0.1 + i * 0.12, 1.3)} />{i > 1 && <path d={`M250 ${y + 4 - (i - 2) * 6}C300 ${y + 16} 340 ${y + 22} 410 ${y + 18}`} pathLength="1" fill="none" stroke="#D98A4A" strokeWidth="5" strokeLinecap="round" {...move("draw", 1.1 + i * 0.12, 0.8)} />}</g>)}
    </svg>
  </Scene>
);
export const Crack = () => (
  <Scene label="A metal plate pulled again and again until a crack grows from the edge of its hole">
    <svg viewBox="0 0 440 200" className="w-full">
      <path d="M90 30H350V170H90z" fill={SOFT} /><circle cx="220" cy="100" r="26" fill="#fff" stroke={INK} strokeWidth="3" />
      <path d="M220 74l-5-12 9-10-6-12 4-10" pathLength="1" fill="none" stroke={ACCENT} strokeWidth="5" strokeLinejoin="round" {...move("draw", 1.5, 1.1)} />
      <path d="M220 126l6 12-8 11 5 10-3 11" pathLength="1" fill="none" stroke={ACCENT} strokeWidth="5" strokeLinejoin="round" {...move("draw", 1.9, 1.1)} />
      {[-1, 1].map((side) => <g key={side} className="mv pull" style={{ "--x": `${side * -20}px` } as React.CSSProperties}><path d={`M${220 + side * 142} 100h${side * 56}m${side * -16} -14l${side * 16} 14l${side * -16} 14`} fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" /></g>)}
    </svg>
  </Scene>
);
export const YearRing = ({ className }: { className?: string }) => (
  <Scene className={className} label="Twelve months around a ring, lighting up one after another">
    <svg viewBox="0 0 300 300" className="w-full">
      <circle cx="150" cy="150" r="112" fill="none" stroke={SOFT} strokeWidth="3" /><circle cx="150" cy="150" r="112" pathLength="1" fill="none" stroke={ACCENT} strokeWidth="3" transform="rotate(-90 150 150)" {...move("draw", 0.2, 2.2)} />
      {["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"].map((m, i) => { const a = (i / 12) * Math.PI * 2 - Math.PI / 2, x = Math.round(150 + 112 * Math.cos(a)), y = Math.round(150 + 112 * Math.sin(a)); return <g key={i}><circle cx={x} cy={y} r="21" fill="#fff" stroke={SOFT} strokeWidth="2" /><g {...move("pop", 0.25 + i * 0.18, 0.26)}><circle cx={x} cy={y} r="21" fill={i % 3 === 2 ? ACCENT : INK} /></g><text x={x} y={y + 6} textAnchor="middle" fontSize="17" fill="#fff" style={words}>{m}</text></g>; })}
      <text x="150" y="146" textAnchor="middle" fontSize="23" fill={INK} style={{ ...words, fontWeight: 700 }}>All year,</text><text x="150" y="174" textAnchor="middle" fontSize="23" fill={INK} style={{ ...words, fontWeight: 700 }}>every year</text>
    </svg>
  </Scene>
);
export const Stuck = ({ className }: { className?: string }) => (
  <Scene className={className} label="Orders piling up at a narrow point, which then opens and lets them through">
    <svg viewBox="0 0 440 200" className="w-full">
      <path d="M10 40H170C200 40 200 60 230 60H430M10 160H170C200 160 200 140 230 140H430" fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" />
      <g {...move("slide", 1.2, 0.5, { y: 24 })}><path d="M240 60h70" stroke={ACCENT} strokeWidth="9" strokeLinecap="round" fill="none" /></g><g {...move("slide", 1.2, 0.5, { y: -24 })}><path d="M240 140h70" stroke={ACCENT} strokeWidth="9" strokeLinecap="round" fill="none" /></g>
      {Array.from({ length: 9 }, (_, i) => { const x = 404 - Math.floor(i / 2) * 58 - (i % 2) * 24, y = i % 2 ? 118 : 82; return <g key={i} {...move("slide", 1.6 + i * 0.12, 0.9, { x: 176 - 24 * Math.floor(i / 3) - x, y: 68 + (i % 3) * 32 - y })}><circle cx={x} cy={y} r="11" fill={i % 4 === 0 ? ACCENT : MID} /></g>; })}
    </svg>
  </Scene>
);
export const Untangle = () => (
  <Scene label="A tangled line becoming one straight path with three stops">
    <svg viewBox="0 0 440 130" className="w-full">
      <path d="M20 65C60 -20 110 150 84 74S20 20 120 40S70 130 150 96S96 -6 176 60" pathLength="1" fill="none" stroke={MID} strokeWidth="4" strokeLinecap="round" {...move("draw", 0.1, 1.4)} />
      <path d="M176 60C186 66 196 65 210 65H420" pathLength="1" fill="none" stroke={ACCENT} strokeWidth="6" strokeLinecap="round" {...move("draw", 1.4, 0.8)} />
      {[250, 332, 414].map((x, i) => <Tick key={x} x={x} y={65} at={1.7 + i * 0.25} size={1.3} />)}
    </svg>
  </Scene>
);
export const Joined = () => (
  <Scene label="Two classes joining into one method, which then opens into three practices">
    <svg viewBox="0 0 440 230" className="w-full">
      {[50, 180].map((y, i) => <path key={y} d={`M30 ${y}C120 ${y} 130 115 200 115`} pathLength="1" fill="none" stroke="#9CBADA" strokeWidth="5" {...move("draw", 0.2 + i * 0.3, 0.7)} />)}
      {[35, 115, 195].map((y, i) => <path key={y} d={`M200 115C280 115 290 ${y} 390 ${y}`} pathLength="1" fill="none" stroke="#E9B27A" strokeWidth="5" {...move("draw", 1.3 + i * 0.15, 0.6)} />)}
      {[50, 180].map((y) => <circle key={y} cx="30" cy={y} r="15" fill="#9CBADA" />)}
      <g {...move("pop", 1, 0.28)}><circle cx="200" cy="115" r="26" fill="#fff" /></g>
      {[35, 115, 195].map((y, i) => <g key={y} {...move("pop", 1.8 + i * 0.15, 0.28)}><circle cx="396" cy={y} r="18" fill="#E9B27A" /></g>)}
    </svg>
  </Scene>
);
