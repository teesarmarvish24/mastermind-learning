import { PERRIO } from "./site-config";

export type Place = { name: string; about: string; href: string; words?: string };
/** Everything a visitor can open, with the other words people use for it. */
export const PLACES: Place[] = [
  { name: "Online tutorials", about: "Live classes for 300 to 500 level", href: "/learning", words: "learning lessons tutor class recordings notes past questions university student course" },
  { name: "Ask about tutorials", about: "Tell us your year and subject", href: "/learning#tutoring", words: "enrol register join sign up price cost" },
  { name: "Study planner", about: "Turns exam dates into a timetable", href: "/learning/planner", words: "revision schedule calendar reading exam" },
  { name: "Grade calculator", about: "GPA, CGPA and the marks you still need", href: "/learning/grades", words: "gpa cgpa class degree units result first" },
  { name: "Student log in", about: "Your classes, lessons and quizzes", href: "/login", words: "sign in account dashboard portal password" },
  { name: "Student plans", about: "Free, Basic and Premium Pro", href: "/plans/learning", words: "price cost tier upgrade subscription" },
  { name: PERRIO.title, about: PERRIO.open ? "A course on how to study" : "A course on how to study, coming soon", href: "/learning#study-course", words: "perrio memory encoding retrieval study" },
  { name: "Business systems", about: "Orders, payments, delivery and customers", href: "/scaleup", words: "scaleup automation shop small whatsapp software" },
  { name: "Turn a message into an order", about: "Try it with your own words", href: "/scaleup#try", words: "whatsapp demo chat example instagram" },
  { name: "Business check", about: "Eight questions, then what to fix first", href: "/scaleup/check", words: "score audit test problems" },
  { name: "Delivery date calculator", about: "The date you can promise a customer", href: "/scaleup/delivery-dates", words: "capacity orders late schedule production" },
  { name: "Business account", about: "Your diagnosis, orders and numbers", href: "/business", words: "sign up log in register dashboard shop owner" },
  { name: "Diagnose my business", about: "Ten questions that find what holds you back", href: "/business/diagnosis", words: "bottleneck audit problems constraint" },
  { name: "Business plans", about: "Free, Basic and Premium Pro", href: "/plans/scaleup", words: "price cost tier upgrade" },
  { name: "Ansys training", about: "Structures, fluids and advanced FEA", href: "/simulation-mastery", words: "simulation cfd fea engineering simscale finite element" },
  { name: "Ansys plans", about: "Request a place on the training", href: "/plans/simulation", words: "price cost fee enrol access tier join" },
  { name: "Bend a beam", about: "Pull a steel truss and see the stress", href: "/simulation-mastery#truss", words: "truss load stress 3d force cantilever" },
  { name: "Beam calculator", about: "Deflection, stress and safety factor", href: "/simulation-mastery/beam", words: "bending moment cantilever steel section" },
  { name: "First mesh layer calculator", about: "Wall layer height for your y+", href: "/simulation-mastery/first-layer", words: "cfd yplus boundary reynolds inflation" },
  { name: "About us", about: "How Mastermind started", href: "/about", words: "who founder story company" },
  { name: "Contact", about: "Send us a message", href: "/contact", words: "email phone whatsapp help talk" },
  { name: "Privacy", about: "What we keep and why", href: "/privacy", words: "data cookies delete" },
  { name: "Terms", about: "The rules for using this site", href: "/terms", words: "conditions rules agreement" },
];

const plain = (s: string) => s.toLowerCase().normalize("NFD").replace(/[^a-z0-9 ]+/g, "");
/** Every typed word must match the start of some word. A match in the name counts most. */
export function find(typed: string, places = PLACES): Place[] {
  const wanted = plain(typed).split(" ").filter(Boolean);
  if (!wanted.length) return places;
  return places.map((place) => {
    const fields = [place.name, place.about, place.words ?? ""].map((f) => plain(f).split(" "));
    const marks = wanted.map((w) => [5, 2, 1].reduce((best, worth, i) => Math.max(best, fields[i].includes(w) ? worth * 1.5 : fields[i].some((f) => f.startsWith(w)) ? worth : 0), 0));
    return { place, score: marks.includes(0) ? 0 : marks.reduce((a, b) => a + b) };
  }).filter((r) => r.score).sort((a, b) => b.score - a.score).map((r) => r.place);
}
