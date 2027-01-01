import { expect, test } from "@playwright/test";

test("the enquiry form sends the chosen practice", async ({ page }) => {
  let sent: Record<string, string> = {};
  // The reply is faked: no test message reaches the real database.
  await page.route("**/api/contact", async (route) => {
    sent = route.request().postDataJSON();
    await route.fulfill({ json: { ok: true } });
  });
  await page.goto("/");
  await page.locator("label.choice", { hasText: "ScaleUp" }).click();
  await expect(page.getByRole("radio", { name: "ScaleUp" })).toBeChecked();
  await page.getByLabel("Your name").fill("Test Person");
  await page.getByLabel("Email").fill("test@example.com");
  await page.getByLabel("What do you need?").fill("Orders get lost");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByText(/We have your message/)).toBeVisible();
  expect(sent).toMatchObject({ practice: "ScaleUp", phone: "", email: "test@example.com", message: "Orders get lost" });
});

test("a failed enquiry says so and keeps what was typed", async ({ page }) => {
  await page.route("**/api/contact", (route) => route.fulfill({ status: 500, json: { error: "Could not save your message." } }));
  await page.goto("/contact");
  await page.getByLabel("Your name").fill("Test Person");
  await page.getByLabel("Email").fill("test@example.com");
  await page.getByLabel("What do you need?").fill("Hello there");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByText("Could not save your message.")).toBeVisible();
  await expect(page.getByLabel("What do you need?")).toHaveValue("Hello there");
});

test("the hands-on pieces respond", async ({ page }) => {
  await page.goto("/simulation-mastery");
  await page.getByLabel("Hang a weight on this steel beam").fill("800");
  await expect(page.getByText("229 MPa")).toBeVisible();
  await page.getByLabel("Make the squares smaller").fill("5");
  await expect(page.getByText(/% too low/)).toContainText(/^[1-9]%/);
  await page.goto("/learning");
  await page.getByRole("button", { name: /Close the notes/ }).click();
  await expect(page.getByText(/Pulling an answer out of your head/)).toBeVisible();
  await page.goto("/scaleup");
  await page.getByRole("button", { name: "Send this order" }).click();
  await expect(page.getByRole("button", { name: "Running…" })).toBeVisible();
  await expect(page.getByText("Done. Nobody woke up.")).toBeVisible();
});

test("tutoring asks for the year, and a picture plays when it is reached", async ({ page }) => {
  let sent: Record<string, string> = {};
  await page.route("**/api/contact", async (route) => { sent = route.request().postDataJSON(); await route.fulfill({ json: { ok: true } }); });
  await page.goto("/learning");
  const ring = page.getByRole("img", { name: /Twelve months/ });
  await ring.scrollIntoViewIfNeeded();
  await expect(ring).toHaveAttribute("data-play", "go");
  await page.locator("label.choice", { hasText: "200 level" }).click();
  await expect(page.getByRole("radio", { name: "200 level" })).toBeChecked();
  await page.getByLabel("Your name").fill("Test Person");
  await page.getByLabel("Email").fill("test@example.com");
  await page.getByLabel(/Which subject/).fill("Mechanics");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByText(/We have your message/)).toBeVisible();
  expect(sent).toMatchObject({ practice: "Learning", year: "200 level" });
});

test("with less movement asked for, pictures stay finished and still", async ({ browser }) => {
  const page = await (await browser.newContext({ reducedMotion: "reduce" })).newPage();
  await page.goto("/scaleup");
  await page.waitForTimeout(500);
  expect(await page.evaluate(() => document.getAnimations().filter((a) => a.playState === "running").length)).toBe(0);
});
