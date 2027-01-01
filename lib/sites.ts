/** The four organisations. Each has its own addresses, menu and accounts; only Mastermind Solutions shows the others. */
type Links = readonly (readonly [label: string, href: string])[];
type Shape = { name: string; short: string; home: string; menu: Links; portal?: Links; foot: Links; line: string };

export const SITES = {
  solutions: {
    name: "Mastermind Solutions", short: "Solutions", home: "/", line: "Three organisations, one standard.",
    menu: [["Learning", "/learning"], ["ScaleUp", "/scaleup"], ["Simulation Mastery", "/simulation-mastery"], ["About", "/about"], ["Contact", "/#enquire"]],
    foot: [["Learning", "/learning"], ["ScaleUp", "/scaleup"], ["Simulation Mastery", "/simulation-mastery"], ["About", "/about"], ["Contact", "/#enquire"], ["Privacy", "/privacy"], ["Terms", "/terms"]],
  },
  learning: {
    name: "Mastermind Learning", short: "Learning", home: "/learning", line: "Online tutorials for 300 to 500 level.",
    menu: [["How it works", "/learning#how"], ["Free tools", "/learning#tools"], ["Plans", "/learning/plans"], ["Ask us", "/learning#enquire"]],
    portal: [["Today", "/learning/portal"], ["Planner", "/learning/planner"], ["Flashcards", "/learning/flashcards"], ["Grades", "/learning/grades"]],
    foot: [["Study planner", "/learning/planner"], ["Flashcards", "/learning/flashcards"], ["Grade calculator", "/learning/grades"], ["Plans", "/learning/plans"], ["Ask us", "/learning#enquire"], ["Privacy", "/learning/privacy"], ["Terms", "/learning/terms"]],
  },
  scaleup: {
    name: "Mastermind ScaleUp", short: "ScaleUp", home: "/scaleup", line: "We help small businesses grow in order.",
    menu: [["The five stages", "/scaleup#stages"], ["What we build", "/scaleup#build"], ["Free tools", "/scaleup#tools"], ["Plans", "/scaleup/plans"], ["Talk to us", "/scaleup#enquire"]],
    portal: [["Delivery dates", "/scaleup/delivery-dates"], ["Price calculator", "/scaleup/price"], ["Invoice maker", "/scaleup/invoice"]], // the account's own pages are down its side, in ClientFrame
    foot: [["Delivery dates", "/scaleup/delivery-dates"], ["Price calculator", "/scaleup/price"], ["Invoice maker", "/scaleup/invoice"], ["Plans", "/scaleup/plans"], ["Talk to us", "/scaleup#enquire"], ["Privacy", "/scaleup/privacy"], ["Terms", "/scaleup/terms"]],
  },
  "simulation-mastery": {
    name: "Mastermind Simulation Mastery", short: "Simulation Mastery", home: "/simulation-mastery", line: "Ansys training, live and online.",
    menu: [["Modules", "/simulation-mastery#modules"], ["Calculators", "/simulation-mastery#tools"], ["How to join", "/simulation-mastery#join"], ["Plans", "/simulation-mastery/plans"], ["Ask us", "/simulation-mastery#enquire"]],
    portal: [["My training", "/simulation-mastery/portal"], ["Beam", "/simulation-mastery/beam"], ["First layer", "/simulation-mastery/first-layer"], ["Mesh check", "/simulation-mastery/mesh-check"]],
    foot: [["Beam calculator", "/simulation-mastery/beam"], ["First mesh layer", "/simulation-mastery/first-layer"], ["Mesh check", "/simulation-mastery/mesh-check"], ["Plans", "/simulation-mastery/plans"], ["Ask us", "/simulation-mastery#enquire"], ["Privacy", "/simulation-mastery/privacy"], ["Terms", "/simulation-mastery/terms"]],
  },
} as const satisfies Record<string, Shape>;

export type Site = keyof typeof SITES;
/** The ones with accounts. Their key is also the first part of their address. */
export type Org = Exclude<Site, "solutions">;
export const ORGS: readonly Org[] = ["learning", "scaleup", "simulation-mastery"];
export const isOrg = (v: string): v is Org => (ORGS as readonly string[]).includes(v);
/** Which organisation an address belongs to. Anything else is the parent’s. */
export const siteForPath = (path: string): Site => { const first = path.split(/[/?#]/)[1] ?? ""; return isOrg(first) ? first : "solutions"; };

/** The two organisations that teach. The database calls them "learning" and "simulation". */
export type School = Exclude<Org, "scaleup">;
export const PROGRAMME = { learning: "learning", scaleup: "scaleup", "simulation-mastery": "simulation" } as const;
export type Programme = (typeof PROGRAMME)[Org];
export type Subject = (typeof PROGRAMME)[School];
export const orgFor = (programme: Programme): Org => ORGS.find((o) => PROGRAMME[o] === programme)!;
export const isSchool = (v: string): v is School => v === "learning" || v === "simulation-mastery";
