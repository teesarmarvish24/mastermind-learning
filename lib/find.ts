import type { Site } from "./sites";

export type Place = { site: Site; name: string; about: string; href: string; words?: string };
/** Everything a visitor can open, with the other words people use for it. Each organisation’s search shows only its own. */
export const PLACES: Place[] = [
  { site: "solutions", name: "Mastermind Learning", about: "Online tutorials for 300 to 500 level", href: "/learning", words: "lessons tutor class university student course" },
  { site: "solutions", name: "Mastermind ScaleUp", about: "Growth support for small businesses", href: "/scaleup", words: "automation shop orders systems software owner" },
  { site: "solutions", name: "Mastermind Simulation Mastery", about: "Live online Ansys training", href: "/simulation-mastery", words: "cfd fea engineering finite element" },
  { site: "solutions", name: "About us", about: "How Mastermind started", href: "/about", words: "who founder story company" },
  { site: "solutions", name: "Contact", about: "Send us a message", href: "/#enquire", words: "email phone whatsapp help talk" },
  { site: "solutions", name: "Privacy", about: "What we keep and why", href: "/privacy", words: "data cookies delete" },
  { site: "solutions", name: "Terms", about: "The rules for using this site", href: "/terms", words: "conditions agreement" },

  { site: "learning", name: "My classes", about: "Your courses, lessons and quizzes", href: "/learning/portal", words: "log in login sign account dashboard portal recordings notes past questions" },
  { site: "learning", name: "Study planner", about: "Turns exam dates into a timetable", href: "/learning/planner", words: "revision schedule calendar reading exam" },
  { site: "learning", name: "Flashcards", about: "Remember what you read", href: "/learning/flashcards", words: "cards memory revise definitions formula" },
  { site: "learning", name: "Grade calculator", about: "GPA, CGPA and the marks you still need", href: "/learning/grades", words: "gpa cgpa class degree units result first" },
  { site: "learning", name: "How the tutorials work", about: "Live classes, recordings, quizzes and questions", href: "/learning#how", words: "lessons tutor course video" },
  { site: "learning", name: "Plans", about: "Free, Basic and Premium Pro", href: "/learning/plans", words: "price cost tier upgrade subscription pay" },
  { site: "learning", name: "Ask us", about: "Tell us your year and subject", href: "/learning#enquire", words: "contact email phone whatsapp help enrol register join" },
  { site: "learning", name: "Privacy", about: "What we keep and why", href: "/learning/privacy", words: "data cookies delete" },
  { site: "learning", name: "Terms", about: "The rules for using this site", href: "/learning/terms", words: "conditions agreement" },

  { site: "scaleup", name: "My business", about: "Your growth stage, checklist and report", href: "/scaleup/portal", words: "log in login sign account dashboard portal" },
  { site: "scaleup", name: "Diagnose my business", about: "Ten questions that find what holds you back", href: "/scaleup/portal/diagnosis", words: "bottleneck audit problems constraint check test" },
  { site: "scaleup", name: "Book a meeting", about: "Choose a time to talk online", href: "/scaleup/portal/meetings", words: "call zoom meet appointment" },
  { site: "scaleup", name: "Delivery dates", about: "The date you can promise a customer", href: "/scaleup/delivery-dates", words: "capacity orders late schedule production calculator" },
  { site: "scaleup", name: "Price calculator", about: "What to charge for one item", href: "/scaleup/price", words: "cost profit margin break even selling" },
  { site: "scaleup", name: "Invoice maker", about: "A clean invoice as a PDF", href: "/scaleup/invoice", words: "receipt bill payment print" },
  { site: "scaleup", name: "The five growth stages", about: "Diagnose, organise, automate, grow, scale", href: "/scaleup#stages", words: "steps how it works" },
  { site: "scaleup", name: "What we build", about: "Orders, payments, scheduling and updates", href: "/scaleup#build", words: "automation software whatsapp system" },
  { site: "scaleup", name: "Turn a message into an order", about: "Try it with your own words", href: "/scaleup#try", words: "whatsapp demo chat example instagram" },
  { site: "scaleup", name: "Plans", about: "Free, Basic and Premium Pro", href: "/scaleup/plans", words: "price cost tier upgrade pay" },
  { site: "scaleup", name: "Talk to us", about: "Tell us about your business", href: "/scaleup#enquire", words: "contact email phone whatsapp help" },
  { site: "scaleup", name: "Privacy", about: "What we keep and why", href: "/scaleup/privacy", words: "data cookies delete" },
  { site: "scaleup", name: "Terms", about: "The rules for using this site", href: "/scaleup/terms", words: "conditions agreement" },

  { site: "simulation-mastery", name: "My training", about: "Your modules, recordings and assessments", href: "/simulation-mastery/portal", words: "log in login sign account dashboard portal lessons" },
  { site: "simulation-mastery", name: "Beam calculator", about: "Deflection, stress and safety factor", href: "/simulation-mastery/beam", words: "bending moment cantilever steel section" },
  { site: "simulation-mastery", name: "First mesh layer", about: "Wall layer height for your y+", href: "/simulation-mastery/first-layer", words: "cfd yplus boundary reynolds inflation calculator" },
  { site: "simulation-mastery", name: "Mesh check", about: "Is your mesh fine enough?", href: "/simulation-mastery/mesh-check", words: "grid convergence index gci independence richardson refinement" },
  { site: "simulation-mastery", name: "The three modules", about: "Structures, fluids and advanced FEA", href: "/simulation-mastery#modules", words: "ansys fluent cfd course finite element nonlinear" },
  { site: "simulation-mastery", name: "Pull the truss", about: "See the stress in a steel truss change", href: "/simulation-mastery#truss", words: "load 3d force cantilever bend" },
  { site: "simulation-mastery", name: "How to join", about: "From asking for a place to your first class", href: "/simulation-mastery#join", words: "enrol register apply fee" },
  { site: "simulation-mastery", name: "Plans", about: "Free, Basic and Premium Pro", href: "/simulation-mastery/plans", words: "price cost tier upgrade pay access" },
  { site: "simulation-mastery", name: "Ask us", about: "Tell us which module you want", href: "/simulation-mastery#enquire", words: "contact email phone whatsapp help" },
  { site: "simulation-mastery", name: "Privacy", about: "What we keep and why", href: "/simulation-mastery/privacy", words: "data cookies delete" },
  { site: "simulation-mastery", name: "Terms", about: "The rules for using this site", href: "/simulation-mastery/terms", words: "conditions agreement" },
];
export const placesFor = (site: Site) => PLACES.filter((p) => p.site === site);

const plain = (s: string) => s.toLowerCase().normalize("NFD").replace(/[^a-z0-9 ]+/g, "");
/** Every typed word must match the start of some word. A match in the name counts most. */
export function find(typed: string, places: Place[]): Place[] {
  const wanted = plain(typed).split(" ").filter(Boolean);
  if (!wanted.length) return places;
  return places.map((place) => {
    const fields = [place.name, place.about, place.words ?? ""].map((f) => plain(f).split(" "));
    const marks = wanted.map((w) => [5, 2, 1].reduce((best, worth, i) => Math.max(best, fields[i].includes(w) ? worth * 1.5 : fields[i].some((f) => f.startsWith(w)) ? worth : 0), 0));
    return { place, score: marks.includes(0) ? 0 : marks.reduce((a, b) => a + b) };
  }).filter((r) => r.score).sort((a, b) => b.score - a.score).map((r) => r.place);
}
