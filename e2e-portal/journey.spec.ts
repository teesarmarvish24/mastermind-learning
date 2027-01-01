import { expect, test, type Page } from "@playwright/test";

const LESSON = /\/tutorials\/[0-9a-f-]{36}\/[0-9a-f-]{36}$/;
const fits = async (p: Page) => expect(await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);

test("a tutor sets up a course and a student works through it", async ({ browser }, info) => {
  const shot = async (p: Page, name: string) => { await p.waitForTimeout(600); await p.screenshot({ path: info.outputPath(`${name}.png`), fullPage: true }); };
  const problems: string[] = [];
  const open = async (width: number) => {
    const page = await (await browser.newContext({ viewport: { width, height: 800 }, permissions: ["clipboard-read", "clipboard-write"] })).newPage();
    page.on("pageerror", (e) => problems.push(e.message));
    page.on("console", (m) => { if (m.type() === "error" && !/404/.test(m.text())) problems.push(m.text()); });
    return page;
  };

  // The tutor logs in and builds a course.
  const tutor = await open(1280);
  await tutor.goto("/login");
  await tutor.getByLabel("Email").fill("tutor@example.test");
  await tutor.getByLabel("Password").fill("anything");
  await tutor.getByRole("button", { name: "Log in" }).click();
  await tutor.waitForURL("**/dashboard");
  await tutor.goto("/tutorials/manage");
  await tutor.getByLabel("New course title").fill("Thermodynamics");
  await tutor.getByRole("button", { name: "Create course" }).click();
  await tutor.waitForURL(/manage\/[0-9a-f-]{36}$/);
  await tutor.getByLabel("Summary").fill("Heat, work and entropy.");
  await tutor.getByLabel("Show this course to students").check();
  await tutor.getByRole("button", { name: "Save course" }).click();
  await expect(tutor.getByText("Saved.")).toBeVisible();
  for (const title of ["First law", "Second law"]) {
    await tutor.getByLabel("New lesson title").fill(title);
    await tutor.getByRole("button", { name: "Add lesson" }).click();
    const lesson = tutor.locator("details", { has: tutor.locator("summary", { hasText: title }) });
    await lesson.locator("summary").click();
    await lesson.getByLabel("Notes").fill("Energy is never lost.\nIt only changes form.");
    await lesson.getByLabel("Show this lesson to students").check();
    await lesson.getByRole("button", { name: "Save lesson" }).click();
    await expect(lesson.locator("summary")).toContainText("published");
  }
  const first = tutor.locator("details", { has: tutor.locator("summary", { hasText: "First law" }) });
  await first.getByLabel("Question", { exact: true }).fill("What does the first law conserve?");
  await first.getByLabel("Answers, one on each line").fill("Entropy\nEnergy");
  await first.getByLabel("Number of the right answer").fill("3");
  await first.getByLabel(/Why it is right/).fill("Energy in equals energy out plus what is stored.");
  await first.getByRole("button", { name: "Add question" }).click();
  await expect(first.getByText("There is no answer with that number.")).toBeVisible();
  await first.getByLabel("Number of the right answer").fill("2");
  await first.getByRole("button", { name: "Add question" }).click();
  await expect(first.getByText("Right answer: Energy")).toBeVisible();
  await shot(tutor, "edit-course");

  // A class, an announcement and a join link.
  await tutor.goto("/tutorials/manage");
  const lagos = new Date(Date.now() + 27 * 3_600_000).toISOString().slice(0, 16);
  await tutor.getByLabel("Class title").fill("Live: first law");
  await tutor.getByLabel("Starts (Lagos time)").fill(lagos);
  await tutor.getByLabel(/Meeting link/).fill("https://meet.example.com/abc");
  await tutor.getByRole("button", { name: "Add class" }).click();
  await expect(tutor.getByText("Live: first law")).toBeVisible();
  await tutor.getByLabel("Title", { exact: true }).fill("Welcome");
  await tutor.getByRole("button", { name: "Post to all students" }).click();
  await expect(tutor.getByText("Welcome")).toBeVisible();
  await tutor.getByRole("button", { name: "Create join link" }).click();
  await expect(tutor.getByText("0 of 30 places used")).toBeVisible();
  await tutor.getByRole("button", { name: /Copy/ }).click();
  const link = await tutor.evaluate(() => navigator.clipboard.readText());

  // A new student opens the link, signs up and joins, on a phone.
  const student = await open(360);
  await student.goto(link);
  await student.getByRole("link", { name: "Create my account" }).click();
  await student.getByLabel("Full name").fill("Test Student");
  await student.getByLabel("Email").fill("student@example.test");
  await student.getByLabel("Password").fill("anything");
  await student.getByRole("button", { name: "Create account" }).click();
  await student.waitForURL("**/join/**");
  await student.goto("/tutorials");
  await expect(student.getByText(/Tutorials are for enrolled students/)).toBeVisible();
  await student.goto(link);
  await student.locator("main").getByRole("button").click();
  await student.waitForURL("**/tutorials");
  await expect(student.getByText("Live: first law")).toBeVisible();
  await expect(student.getByText("Welcome")).toBeVisible();
  await fits(student);
  await shot(student, "student-tutorials");
  const file = await student.evaluate(async () => (await fetch(document.querySelector<HTMLAnchorElement>('a[href^="/tutorials/class/"]')!.href)).text());
  expect(file).toContain(`DTSTART:${new Date(`${lagos}:00+01:00`).toISOString().replace(/[-:]|\.\d+/g, "")}`);

  // The lesson: quiz, notes, a question, finished.
  await student.getByLabel("Find a lesson").fill("second");
  await expect(student.getByRole("link", { name: "Second law Thermodynamics" })).toBeVisible();
  await student.getByRole("link", { name: "Start: First law" }).click();
  await student.waitForURL(LESSON);
  expect(await student.content()).not.toContain("Energy in equals");
  await student.getByLabel("Entropy").check();
  await student.getByRole("button", { name: "Mark my answers" }).click();
  await expect(student.getByText("You got 0 of 1.")).toBeVisible();
  await expect(student.getByText("(right answer)")).toBeVisible();
  await shot(student, "quiz-marked");
  await student.getByRole("button", { name: "Try again" }).click();
  await student.getByLabel("Energy", { exact: true }).check();
  await student.getByRole("button", { name: "Mark my answers" }).click();
  await expect(student.getByText("You got 1 of 1.")).toBeVisible();
  const notes = student.getByLabel(/Only you can read them/);
  await notes.fill("Remember Q and W");
  await student.getByRole("button", { name: "Save notes" }).click();
  await expect(student.getByText("Saved.")).toBeVisible();
  await student.getByLabel("Ask about this lesson").fill("Is heat a property?");
  await student.getByRole("button", { name: "Ask", exact: true }).click();
  await expect(student.getByText("Waiting for an answer.")).toBeVisible();
  await student.getByRole("button", { name: "Mark as finished" }).click();
  await expect(student.getByRole("button", { name: "Finished" })).toBeVisible();
  await student.reload();
  await expect(notes).toHaveValue("Remember Q and W");
  await expect(student.getByRole("button", { name: "Finished" })).toBeVisible();
  await fits(student);
  await shot(student, "lesson");

  // The tutor answers and sees the progress.
  await tutor.reload();
  await tutor.getByLabel("Your answer").fill("No. It depends on the path.");
  await tutor.getByRole("button", { name: "Send answer" }).click();
  await expect(tutor.getByText("No questions are waiting.")).toBeVisible();
  await expect(tutor.getByText(/1 lesson finished, 50% in quizzes/)).toBeVisible();
  await shot(tutor, "manage");
  await student.reload();
  await expect(student.getByText("No. It depends on the path.")).toBeVisible();
  await student.goto("/dashboard");
  await expect(student.getByText("1 of 2 lessons finished")).toBeVisible();
  await fits(student);
  await shot(student, "dashboard");

  // Students stay out of the tutor's pages, and a cancelled class says so.
  expect((await student.goto("/tutorials/manage"))?.status()).toBe(404);
  await tutor.getByRole("button", { name: "Cancel class" }).click();
  await expect(tutor.getByText("Cancelled", { exact: true })).toBeVisible();
  await tutor.goto("/tutorials");
  await shot(tutor, "tutorials-wide");
  await tutor.getByRole("link", { name: "Thermodynamics", exact: true }).click();
  await tutor.waitForURL(/tutorials\/[0-9a-f-]{36}$/);
  await shot(tutor, "course-wide");
  expect(problems).toEqual([]);
});

test("an enquiry is saved with a reference, and the sixth in an hour is stopped", async ({ page, request }) => {
  await page.goto("/scaleup");
  await page.getByLabel("Business name").fill("Shop");
  await page.getByLabel("What do you sell or do?").fill("Bags");
  await page.getByLabel("Your name").fill("Test Person");
  await page.getByLabel("Email").fill("visitor@example.test");
  await page.getByLabel("What slows you down most?").fill("Late orders");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByText(/MS-[0-9A-F]{8}/)).toBeVisible();
  const again = () => request.post("/api/contact", { data: { form: "general", practice: "Learning", name: "T", email: "visitor@example.test", message: "Hello again", page: "/" } }).then((r) => r.status());
  const replies: number[] = [];
  for (let i = 0; i < 5; i++) replies.push(await again());
  expect(replies).toEqual([200, 200, 200, 200, 429]);
});
