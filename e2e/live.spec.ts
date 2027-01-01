import { expect, test, type Page } from "@playwright/test";

/** Fakes the reply, so no test message reaches the real database. */
async function catchForm(page: Page) {
  const sent: Record<string, string>[] = [];
  await page.route("**/api/contact", async (route) => { sent.push(route.request().postDataJSON()); await route.fulfill({ json: { reference: "MS-TEST1234" } }); });
  return sent;
}
async function person(page: Page) {
  await page.getByLabel("Your name").fill("Test Person");
  await page.getByLabel("Email").fill("test@example.com");
}

test("the enquiry form sends the chosen practice and shows the reference", async ({ page }) => {
  const sent = await catchForm(page);
  await page.goto("/");
  await page.locator("label.choice", { hasText: "ScaleUp" }).click();
  await person(page);
  await page.getByLabel("What do you need?").fill("Orders get lost");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByText("MS-TEST1234")).toBeVisible();
  expect(sent[0]).toMatchObject({ form: "general", page: "/", practice: "ScaleUp", phone: "", email: "test@example.com", message: "Orders get lost", website: "" });
});

test("a failed enquiry says so and keeps what was typed", async ({ page }) => {
  await page.route("**/api/contact", (route) => route.fulfill({ status: 500, json: { error: "Your message was not saved." } }));
  await page.goto("/");
  await person(page);
  await page.getByLabel("What do you need?").fill("Hello there");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByText("Your message was not saved.")).toBeVisible();
  await expect(page.getByLabel("What do you need?")).toHaveValue("Hello there");
});

test("tutoring asks for the year", async ({ page }) => {
  const sent = await catchForm(page);
  await page.goto("/learning");
  await page.locator("label.choice", { hasText: "300 level" }).click();
  await person(page);
  await page.getByLabel("What do you need help with?").fill("Mechanics");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByText(/We have your message/)).toBeVisible();
  expect(sent[0]).toMatchObject({ form: "tutoring", page: "/learning", year: "300 level" });
});

test("the other two schools' forms ask their own questions", async ({ page }) => {
  const sent = await catchForm(page);
  await page.goto("/simulation-mastery");
  await page.locator("label.choice", { hasText: "Fluids (CFD)" }).click();
  await person(page);
  await page.getByLabel("What do you want to be able to do?").fill("Check a pump");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByText(/We have your message/)).toBeVisible();
  expect(sent[0]).toMatchObject({ form: "training", page: "/simulation-mastery", module: "Fluids (CFD)" });
});

test("the server refuses bad enquiries before saving anything", async ({ request }) => {
  const send = (data: object) => request.post("/api/contact", { data }).then((r) => r.status());
  const good = { form: "general", name: "A", email: "a@example.com", message: "Hello there", practice: "Learning", page: "/" };
  expect(await Promise.all([send({ ...good, email: "no" }), send({ ...good, status: "closed" }), send({ ...good, website: "x" }), send({ ...good, message: "x".repeat(25_000) })])).toEqual([400, 400, 400, 413]);
  expect((await request.post("/api/contact", { form: { name: "A" } })).status()).toBe(415);
  expect((await request.post("/api/contact", { data: good, headers: { origin: "https://evil.example" } })).status()).toBe(403);
  const codes: number[] = [];
  for (let i = 0; i < 20; i++) codes.push((await request.post("/api/contact", { data: { ...good, email: "no" }, headers: { "x-vercel-forwarded-for": `test-${process.pid}` } })).status());
  expect(codes).toEqual([...Array(10).fill(400), ...Array(10).fill(429)]);
  expect((await request.get("/api/cron/outbox")).status()).toBe(401);
});

test("study planner makes a timetable, keeps it, and gives a calendar file", async ({ page }) => {
  await page.goto("/learning/planner");
  const exam = new Date(Date.now() + 30 * 86_400_000).toISOString().slice(0, 10);
  await page.getByLabel("Name").fill("Physics");
  await page.getByLabel("Exam date").fill(exam);
  await page.getByLabel("Topics, one on each line").fill("Waves\nHeat");
  await expect(page.getByText("Learn: Waves")).toBeVisible();
  const file = page.waitForEvent("download");
  await page.getByRole("button", { name: "Add to my calendar" }).click();
  expect((await file).suggestedFilename()).toBe("study-plan.ics");
  await page.reload();
  await expect(page.getByLabel("Name")).toHaveValue("Physics");
});

test("grade calculator finds the GPA and what is needed", async ({ page }) => {
  await page.goto("/learning/grades");
  await page.getByLabel("Units", { exact: true }).fill("3");
  await page.getByRole("combobox").first().selectOption("B");
  await expect(page.getByText("4.00")).toHaveCount(2);
  await page.getByLabel("Units left").fill("3");
  await expect(page.getByText(/You need an average of 5.00/)).toBeVisible();
});

test("flashcards are kept, shown, and sent to a later day when known", async ({ page }) => {
  await page.goto("/learning/flashcards");
  await page.getByLabel("New cards, one on each line").fill("Ohm's law = V = IR\nno answer here");
  await page.getByRole("button", { name: "Add cards" }).click();
  await expect(page.getByText(/1 card added. The lines left/)).toBeVisible();
  await page.reload();
  await expect(page.getByText("1 card to go through")).toBeVisible();
  await expect(page.getByText("V = IR")).toBeHidden();
  await page.getByRole("button", { name: "Show the answer" }).click();
  await page.getByRole("button", { name: "I knew it" }).click();
  await expect(page.getByText("You are done for today")).toBeVisible();
});

test("an invoice adds up, is kept, and prints without the form", async ({ page }) => {
  await page.goto("/scaleup/invoice");
  await page.getByLabel("Your business").fill("Shop");
  await page.getByLabel("Item", { exact: true }).fill("Bags");
  await page.getByLabel("Count", { exact: true }).fill("3");
  await page.getByLabel("Price of one").fill("1500");
  await page.getByLabel(/Already paid/).fill("500");
  const paper = page.getByRole("region", { name: "Your invoice" });
  await expect(paper.getByText("₦4,000")).toBeVisible();
  await page.reload();
  await expect(paper.getByText("₦4,000")).toBeVisible();
  await page.emulateMedia({ media: "print" });
  await expect(paper).toBeVisible();
  for (const gone of [page.locator("form"), page.locator("header"), page.locator("h1")]) await expect(gone.first()).toBeHidden();
});

test("the growth stages open one at a time", async ({ page }) => {
  await page.goto("/scaleup");
  await page.getByRole("button", { name: /Automate/ }).click();
  await expect(page.getByText("Time the task that takes the most hours")).toBeVisible();
  await expect(page.getByText("Answer the ten questions")).toBeHidden();
});

test("the calculators answer, and explain when they can't", async ({ page }) => {
  await page.goto("/scaleup/delivery-dates");
  await expect(page.getByRole("heading", { name: /^Promise / })).toBeVisible();
  await page.goto("/simulation-mastery/beam");
  await expect(page.getByText("30 MPa", { exact: true })).toBeVisible(); // 5 kN on a 2 m beam, 50 x 100 mm
  await page.getByLabel("Cross-section").selectOption("tube");
  await page.getByLabel("Wall thickness").fill("40");
  await expect(page.getByText(/These sizes can’t make a beam/)).toBeVisible();
  await page.goto("/scaleup/price");
  await expect(page.getByRole("heading", { name: "₦9,467" })).toBeVisible(); // (4,000 + 2 × 800 + 90,000 ÷ 60) ÷ 0.75
  await page.goto("/simulation-mastery/mesh-check");
  await expect(page.getByRole("heading", { name: "± 2.17%" })).toBeVisible(); // the worked example in the paper, 2.2%
  await page.getByLabel("Cells").first().fill("10");
  await expect(page.getByText(/The fine mesh needs the most cells/)).toBeVisible();
  await page.goto("/simulation-mastery/first-layer");
  await expect(page.getByText(/^First layer: \d/)).toBeVisible();
});

test("the 3D objects move, can be paused, and are still for people who want less movement", async ({ page, browser }) => {
  const problems: string[] = [];
  page.on("console", (m) => { if (m.type() === "error" ) problems.push(m.text()); });
  const look = (p: Page) => p.locator("canvas[data-stage]").first().screenshot();
  await page.goto("/");
  await expect(page.locator(".stage[data-ready]")).toBeVisible();
  await page.waitForTimeout(2500);
  const first = await look(page);
  await expect.poll(async () => first.equals(await look(page)), { message: "it should move" }).toBe(false);
  await page.getByRole("button", { name: "Pause animations" }).click();
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  // The page may still be gliding back to the top. A moving object never gives the same picture twice
  await expect.poll(async () => { const a = await look(page); await page.waitForTimeout(700); return a.equals(await look(page)); }).toBe(true);
  await page.goto("/about");
  await expect(page.getByRole("button", { name: "Play animations" })).toBeVisible();
  expect(problems).toEqual([]);

  const calm = await (await browser.newContext({ reducedMotion: "reduce" })).newPage();
  await calm.goto("http://localhost:3100/");
  await expect(calm.locator(".stage[data-ready]")).toBeVisible();
  await calm.waitForTimeout(1200);
  await expect.poll(async () => { const a = await look(calm); await calm.waitForTimeout(700); return a.equals(await look(calm)); }, { message: "it should stay still when less movement is wanted" }).toBe(true);
  expect(await calm.evaluate(() => document.getAnimations().filter((x) => x.playState === "running").length)).toBe(0);
});

test("search opens with the keyboard and goes to what was found", async ({ page }) => {
  await page.goto("/learning");
  await expect(async () => { await page.keyboard.press("Control+k"); await expect(page.getByRole("dialog")).toBeVisible({ timeout: 500 }); }).toPass();
  await page.getByRole("combobox").fill("cgpa");
  await expect(page.getByRole("option")).toHaveCount(1);
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL("/learning/grades");
  await expect(page.getByRole("heading", { name: "Grade calculator" })).toBeVisible();
  await expect(page.locator(".turn")).toBeHidden(); // the page change finishes and uncovers the page
  await page.goBack();
  await expect(page).toHaveURL("/learning");
});

test("the guide, the order reader and the quiz answer the visitor", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "a business owner" }).click();
  await page.getByRole("button", { name: "to deliver on time" }).click();
  await expect(page.getByRole("link", { name: "Work out my date" })).toHaveAttribute("href", "/scaleup/delivery-dates");
  await page.goto("/scaleup");
  await page.getByLabel("Customer’s message").fill("I want some hats");
  await expect(page.getByText("How many would you like? Which day do you need it?")).toBeVisible();
  await page.goto("/learning");
  for (const [answer, next] of [["At the wall", "Next question"], ["16 times", "Next question"], ["Swings for ever", "See my score"]]) {
    await page.getByRole("button", { name: answer }).click();
    await page.getByRole("button", { name: next }).click();
  }
  await expect(page.getByText("2 out of 3")).toBeVisible();
});

test("the beam answers to the handle, the keyboard and the slider", async ({ page }) => {
  await page.goto("/simulation-mastery");
  const grip = page.getByRole("button", { name: "Pull the load" });
  await expect(grip).toBeVisible();
  const box = (await grip.boundingBox())!;
  await page.mouse.move(box.x + 32, box.y + 32); await page.mouse.down(); await page.mouse.move(box.x + 32, box.y + 92, { steps: 5 }); await page.mouse.up();
  await expect(page.getByText("Load on the truss: 50 kN")).toBeVisible();
  await grip.press("ArrowDown");
  await expect(page.getByText("Load on the truss: 53 kN")).toBeVisible();
  await page.getByRole("slider").fill("60");
  await expect(page.getByText(/Over the 275 MPa limit/)).toBeVisible();
});

test("a click made while the page is still changing is not lost", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => {
    const press = (href: string) => document.querySelector<HTMLAnchorElement>(`footer a[href="${href}"]`)!.click();
    press("/about");
    setTimeout(() => press("/privacy"), 120);
  });
  await expect(page).toHaveURL("/privacy");
  await expect(page.locator(".turn")).toBeHidden();
});
