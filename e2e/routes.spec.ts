import { expect, test } from "@playwright/test";

for (const [from, to] of [["/mastermind", "/learning"], ["/ansys-simulation-mastery", "/simulation-mastery"]]) {
  test(`${from} answers 301 to ${to}`, async ({ request }) => {
    const reply = await request.get(`${from}?utm_source=x`, { maxRedirects: 0 });
    expect(reply.status()).toBe(301);
    expect(reply.headers().location).toBe(`${to}?utm_source=x`);
  });
}

for (const path of ["/dashboard", "/modules", "/modules/encoding", "/tutorials", "/tutorials/manage", "/business", "/business/orders", "/business/manage"]) {
  test(`${path} asks a signed-out visitor to log in`, async ({ page }) => {
    await page.goto(path);
    await expect(page).toHaveURL(`${path.startsWith("/business") ? "/business" : ""}/login?redirectedFrom=${encodeURIComponent(path)}`);
  });
}

for (const path of ["/", "/learning", "/scaleup", "/simulation-mastery", "/about", "/contact", "/privacy", "/terms", "/learning/planner", "/learning/grades", "/scaleup/check", "/scaleup/delivery-dates", "/simulation-mastery/beam", "/simulation-mastery/first-layer", "/login", "/signup", "/business/login", "/business/signup", "/forgot-password", "/reset-password", "/plans/learning", "/plans/simulation", "/plans/scaleup", "/join/not-a-real-code"]) {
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
  expect(map).not.toMatch(/dashboard|modules|tutorials|business/);
  expect(await (await request.get("/robots.txt")).text()).toContain("Disallow: /tutorials");
  const headers = (await request.get("/")).headers();
  expect(headers["content-security-policy"]).toContain("frame-ancestors 'none'");
  expect(headers["x-content-type-options"]).toBe("nosniff");
});
