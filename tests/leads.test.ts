import { describe, expect, it } from "vitest";
import { emailFor, routeLead, type SavedLead } from "@/lib/leads/route";
import { leadSchema } from "@/lib/leads/schema";

const who = { name: "Test Person", email: "Test@Example.com", message: "I need some help", page: "/" };
const route = (more: object) => routeLead(leadSchema.parse({ ...who, ...more }));

describe("where an enquiry goes", () => {
  it.each([["Learning", "learning"], ["ScaleUp", "scaleup"], ["Simulation Mastery", "simulation_mastery"], ["Not sure yet", "solutions"]])("%s goes to %s", (practice, vertical) =>
    expect(route({ form: "general", practice })).toMatchObject({ vertical, email: "test@example.com", phone: null, meta: {} }));
  it("tutoring keeps the year and leaves out what was not filled in", () => expect(route({ form: "tutoring", year: "300 level", subject: "" })).toMatchObject({ vertical: "learning", meta: { school_year: "300 level" } }));
  it("training goes to Simulation Mastery", () => expect(route({ form: "training", module: "Fluids (CFD)", work: "" })).toMatchObject({ vertical: "simulation_mastery", meta: { module: "Fluids (CFD)" } }));
  it("a business keeps its name and trade", () => expect(route({ form: "business", business: "Shop", businessType: "Bags" }).meta).toEqual({ business_name: "Shop", business_type: "Bags" }));
});

describe("what is refused", () => {
  it.each([
    ["an unknown form", { form: "admin" }], ["a field that was never asked for", { form: "general", practice: "Learning", status: "closed" }],
    ["a bad email", { form: "general", practice: "Learning", email: "nope" }], ["a made-up year", { form: "tutoring", year: "900 level" }],
    ["a name with a line break", { form: "general", practice: "Learning", name: "A\nBcc: x" }], ["the box only programs fill in", { form: "general", practice: "Learning", website: "http://x" }],
    ["a tiny message", { form: "general", practice: "Learning", message: "hi" }],
  ])("%s", (_, more) => expect(leadSchema.safeParse({ ...who, ...more }).success).toBe(false));
  it("a strange page address becomes the homepage", () => expect(route({ form: "general", practice: "Learning", page: "https://evil.test" }).source_page).toBe("/"));
});

describe("emails", () => {
  const lead: SavedLead = { reference: "MS-AB12CD", vertical: "scaleup", name: "Ada", email: "ada@example.test", phone: null, message: "Orders get lost", source_page: "/scaleup", meta: { business_name: "Shop", secret: "x" } };
  it("the owner gets every answer and can reply to the visitor", () => {
    const mail = emailFor("owner_new_lead", lead, "owner@example.test")!;
    expect(mail).toMatchObject({ to: "owner@example.test", replyTo: "ada@example.test", subject: "New enquiry for Mastermind ScaleUp: Ada" });
    expect(mail.text).toContain("Business: Shop");
    expect(mail.text).not.toContain("secret");
  });
  it("the visitor's receipt repeats nothing they typed, so it can't be used to send messages to others", () => {
    const mail = emailFor("visitor_receipt", lead, "owner@example.test")!;
    expect(mail.to).toBe("ada@example.test");
    expect(mail.text).not.toMatch(/Ada|Orders get lost/);
    expect(emailFor("visitor_receipt", { ...lead, email: null }, "o@example.test")).toBeNull();
  });
});
