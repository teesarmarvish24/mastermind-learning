import { expect, test } from "@playwright/test";

test("homepage pieces respond and the enquiry form sends the chosen practice", async ({ page }) => {
  let sent: Record<string, string> = {};
  // The reply is faked: no test message reaches the real database.
  await page.route("**/api/contact", async (route) => {
    sent = route.request().postDataJSON();
    await route.fulfill({ json: { ok: true } });
  });
  await page.goto("/");
  await page.getByLabel("Hang a weight on this steel beam").fill("800");
  await expect(page.getByText("229 MPa")).toBeVisible();
  await page.getByRole("button", { name: /Close the notes/ }).click();
  await expect(page.getByText(/Pulling an answer out of your head/)).toBeVisible();
  await page.getByRole("button", { name: "Send this order" }).click();
  await expect(page.getByRole("button", { name: "Running…" })).toBeVisible();
  await expect(page.getByText("Done. Nobody woke up.")).toBeVisible();
  await page.getByText("ScaleUp", { exact: true }).locator("visible=true").last().scrollIntoViewIfNeeded();
  await page.getByRole("radio", { name: "ScaleUp" }).check({ force: true });
  await page.getByLabel("Your name").fill("Test Person");
  await page.getByLabel("Email").fill("test@example.com");
  await page.getByLabel("What do you need?").fill("Orders get lost");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByText(/We have your message/)).toBeVisible();
  expect(sent).toMatchObject({ practice: "ScaleUp", email: "test@example.com", message: "Orders get lost" });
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
