import { expect, test } from "@playwright/test";

const ORGS = ["learning", "scaleup", "simulation-mastery"];
const PAGES = ["/", "/about", "/privacy", "/terms", ...ORGS.flatMap((o) => ["", "/login", "/signup", "/forgot-password", "/reset-password", "/plans", "/privacy", "/terms"].map((p) => `/${o}${p}`)),
  "/learning/planner", "/learning/flashcards", "/learning/grades", "/learning/join/not-a-real-code", "/scaleup/delivery-dates", "/scaleup/price", "/scaleup/invoice", "/simulation-mastery/beam", "/simulation-mastery/first-layer", "/simulation-mastery/mesh-check"];

for (const [from, to] of [["/mastermind", "/learning"], ["/ansys-simulation-mastery", "/simulation-mastery"], ["/login", "/learning/login"], ["/dashboard", "/learning/portal"], ["/tutorials", "/learning/portal"], ["/tutorials/manage", "/learning/manage"],
  ["/join/abc", "/learning/join/abc"], ["/modules/encoding", "/learning/portal"], ["/business", "/scaleup/portal"], ["/business/orders", "/scaleup/portal"], ["/business/manage/1", "/scaleup/manage/1"], ["/business/login", "/scaleup/login"], ["/plans/simulation", "/simulation-mastery/plans"], ["/plans/learning", "/learning/plans"]]) {
  test(`${from} answers 301 to ${to}`, async ({ request }) => {
    const reply = await request.get(`${from}?utm_source=x`, { maxRedirects: 0 });
    expect(reply.status()).toBe(301);
    expect(reply.headers().location).toBe(`${to}?utm_source=x`);
  });
}

for (const path of ["/learning/portal", "/learning/manage", "/learning/modules", "/scaleup/portal", "/scaleup/portal/meetings", "/scaleup/manage", "/simulation-mastery/portal", "/simulation-mastery/manage/people", "/admin"]) {
  test(`${path} asks a signed-out visitor to log in`, async ({ page }) => {
    await page.goto(path);
    await expect(page).toHaveURL(`/${path === "/admin" ? "learning" : path.split("/")[1]}/login?redirectedFrom=${encodeURIComponent(path)}`);
  });
}

for (const path of PAGES) {
  test(`${path} loads, fits the screen and has no dead links`, async ({ page, request }, info) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(path);
    await expect(page.locator("h1")).toHaveCount(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
    const heading = (await page.locator("h1").boundingBox())!;
    expect(heading.x).toBeGreaterThanOrEqual(16);
    const links = await page.locator('a[href^="/"]').evaluateAll((all) => [...new Set(all.map((a) => a.getAttribute("href")!))]);
    const dead = await Promise.all(links.map(async (l) => ((await request.get(l)).ok() ? null : l)));
    expect(dead.filter(Boolean)).toEqual([]);
    expect(errors).toEqual([]);
    // An organisation shows nothing of the other two: no links and no names
    const org = ORGS.find((o) => path.split("/")[1] === o), names = { learning: /Mastermind Learning/, scaleup: /ScaleUp/, "simulation-mastery": /Simulation Mastery/ };
    if (org) {
      for (const other of ORGS.filter((o) => o !== org)) {
        expect(links.filter((l) => l.startsWith(`/${other}`))).toEqual([]);
        expect(await page.locator("body").innerText()).not.toMatch(names[other as keyof typeof names]);
      }
    }
    // Sections must never wait for a script to become visible: they once stayed blank.
    const hidden = await page.evaluate(() => [...document.querySelectorAll("main section, main section > div, main h2, main h3")].filter((e) => getComputedStyle(e).opacity === "0").length);
    expect(hidden).toBe(0);
    await page.waitForTimeout(900); // let the entrance animation finish
    await page.screenshot({ path: info.outputPath("screen.png") });
  });
}

test("the menu reaches all three practices", async ({ page, isMobile }, info) => {
  const phone = isMobile || info.project.name === "phone";
  for (const [label, path] of [["Learning", "/learning"], ["ScaleUp", "/scaleup"], ["Simulation Mastery", "/simulation-mastery"]]) {
    await page.goto("/");
    if (phone) await page.getByRole("button", { name: "Open menu" }).click();
    await page.locator("header").getByRole("link", { name: label, exact: true }).locator("visible=true").click();
    await expect(page).toHaveURL(path);
    await expect(page.locator("header").getByRole("img", { name: `Mastermind ${label}`, exact: true })).toBeVisible(); // each part shows its own logo
  }
});

test("unknown pages say so, and the search files are right", async ({ page, request }) => {
  expect((await page.goto("/no-such-page"))?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "We can’t find that page" })).toBeVisible();
  const map = await (await request.get("/sitemap.xml")).text();
  expect(map).toContain("/learning/planner<");
  expect(map).not.toMatch(/portal|manage|modules|admin/);
  expect(await (await request.get("/robots.txt")).text()).toContain("Disallow: /*/portal");
  const headers = (await request.get("/")).headers();
  expect(headers["content-security-policy"]).toContain("frame-ancestors 'none'");
  expect(headers["x-content-type-options"]).toBe("nosniff");
});
