import { expect, test, type Page } from "@playwright/test";

const LESSON = /\/learning\/portal\/[0-9a-f-]{36}\/[0-9a-f-]{36}$/;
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
  await tutor.goto("/learning/login");
  await tutor.getByLabel("Email").fill("tutor@example.test");
  await tutor.getByLabel("Password").fill("anything");
  await tutor.getByRole("button", { name: "Log in" }).click();
  await tutor.waitForURL("**/learning/portal");
  await tutor.goto("/learning/manage/courses");
  await tutor.getByLabel("New course title").fill("Thermodynamics");
  await tutor.getByRole("button", { name: "Create course" }).click();
  await tutor.waitForURL(/learning\/manage\/courses\/[0-9a-f-]{36}$/);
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
  await tutor.goto("/learning/manage/classes");
  const lagos = new Date(Date.now() + 27 * 3_600_000).toISOString().slice(0, 16);
  await tutor.getByLabel("Class title").fill("Live: first law");
  await tutor.getByLabel("Starts (Lagos time)").fill(lagos);
  await tutor.getByLabel(/Meeting link/).fill("https://meet.example.com/abc");
  await tutor.getByRole("button", { name: "Add class" }).click();
  await expect(tutor.getByText("Live: first law")).toBeVisible();
  await tutor.getByLabel("Title", { exact: true }).fill("Welcome");
  await tutor.getByRole("button", { name: "Post to all students" }).click();
  await expect(tutor.getByText("Welcome")).toBeVisible();
  await tutor.goto("/learning/manage/people");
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
  await student.goto("/learning/portal");
  await expect(student.getByText("opens these lessons.")).toBeVisible(); // Free sees the course, with its lessons locked
  await student.getByRole("link", { name: "Thermodynamics" }).click();
  await student.getByRole("link", { name: /First law/ }).click();
  await expect(student.getByText(/This lesson is part of Basic/)).toBeVisible();
  expect(await student.content()).not.toContain("Energy is never lost");
  await shot(student, "locked-lesson");
  await student.goto(link);
  await student.locator("main").getByRole("button").click();
  await student.waitForURL("**/learning/portal");
  await expect(student.getByText("Live: first law")).toBeVisible();
  await expect(student.getByText("Welcome")).toBeVisible();
  await fits(student);
  await shot(student, "student-tutorials");
  const file = await student.evaluate(async () => (await fetch(document.querySelector<HTMLAnchorElement>('a[href^="/learning/portal/class/"]')!.href)).text());
  expect(file).toContain(`DTSTART:${new Date(`${lagos}:00+01:00`).toISOString().replace(/[-:]|\.\d+/g, "")}`);

  // The lesson: quiz, notes, a question, finished.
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
  await tutor.goto("/learning/manage");
  await tutor.getByLabel("Your answer").fill("No. It depends on the path.");
  await tutor.getByRole("button", { name: "Send answer" }).click();
  await expect(tutor.getByText("No questions are waiting.")).toBeVisible();
  await shot(tutor, "manage");
  await tutor.goto("/learning/manage/people");
  await expect(tutor.getByText(/1 lesson finished, 50% in quizzes/)).toBeVisible();
  await shot(tutor, "people");
  await student.reload();
  await expect(student.getByText("No. It depends on the path.")).toBeVisible();
  await student.goto("/learning/portal");
  await expect(student.getByText("1 of 2", { exact: true })).toBeVisible();
  await expect(student.getByRole("link", { name: /Is heat a property/ })).toContainText("Answered");
  await fits(student);
  await shot(student, "dashboard");

  // Students stay out of the tutor's pages, and a cancelled class says so.
  for (const path of ["/learning/manage", "/learning/manage/people", "/scaleup/manage", "/scaleup/manage/meetings", "/admin"]) expect((await student.goto(path))?.status(), path).toBe(404);
  // Simulation Mastery has its own courses, news and people
  await student.goto("/simulation-mastery/portal");
  await expect(student.getByRole("heading", { name: "Test’s training" })).toBeVisible();
  for (const other of ["Thermodynamics", "Welcome", "Live: first law"]) await expect(student.getByText(other)).toHaveCount(0);
  await fits(student);
  await shot(student, "training");
  await tutor.goto("/learning/manage/classes");
  await tutor.getByRole("button", { name: "Cancel class" }).click();
  await expect(tutor.getByText("Cancelled", { exact: true })).toBeVisible();
  await tutor.goto("/learning/portal");
  await shot(tutor, "tutorials-wide");
  await tutor.getByRole("link", { name: "Thermodynamics", exact: true }).click();
  await tutor.waitForURL(/portal\/[0-9a-f-]{36}$/);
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

/** Logs in through the form. */
async function enter(page: Page, email: string, base: string) {
  await page.goto(`${base}/login`);
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill("anything");
  await page.getByRole("button", { name: "Log in" }).click();
  await page.waitForURL(`**${base}/portal`);
}

test("a student asks for a plan, the tutor approves it, and an assessment is taken and marked", async ({ browser }, info) => {
  const tutor = await (await browser.newContext({ viewport: { width: 1280, height: 800 } })).newPage(), student = await (await browser.newContext({ viewport: { width: 360, height: 800 } })).newPage();
  await enter(tutor, "tutor@example.test", "/simulation-mastery");
  await tutor.goto("/simulation-mastery/manage/courses");
  await tutor.getByRole("link", { name: /^FEA: Finite/ }).click();
  await tutor.getByLabel("New assessment title").fill("Module test");
  await tutor.getByRole("button", { name: "Create assessment" }).click();
  await tutor.waitForURL(/assessment\/[0-9a-f-]{36}$/);
  const box = (hours: number) => new Date(Date.now() + (hours + 1) * 3_600_000).toISOString().slice(0, 16);
  await tutor.getByLabel("Opens (Lagos time)").fill(box(-1));
  await tutor.getByLabel("Closes (Lagos time)").fill(box(24));
  await tutor.getByLabel("Show this assessment to students").check();
  await tutor.getByRole("button", { name: "Save assessment" }).click();
  await expect(tutor.getByText("Saved.")).toBeVisible();
  await tutor.getByLabel("Question", { exact: true }).fill("Which mesh is finer?");
  await tutor.getByLabel(/Answers, one on each line/).fill("10 mm\n2 mm");
  await tutor.getByLabel("Number of the right answer").fill("2");
  await tutor.getByRole("button", { name: "Add question" }).click();
  await expect(tutor.getByText("Right answer: 2 mm")).toBeVisible();
  await tutor.getByLabel("Question", { exact: true }).fill("Why check by hand?");
  await tutor.getByLabel("Marks", { exact: true }).fill("5");
  await tutor.getByRole("button", { name: "Add question" }).click();
  await expect(tutor.getByText("Written answer, marked by you.")).toBeVisible();

  await student.goto("/simulation-mastery/signup?redirectedFrom=/simulation-mastery/plans");
  await student.getByLabel("Full name").fill("Ansys Student");
  await student.getByLabel("Email").fill("ansys@example.test");
  await student.getByLabel("Password", { exact: true }).fill("anything");
  await student.getByRole("button", { name: "Create account" }).click();
  await student.waitForURL("**/simulation-mastery/plans");
  await student.locator("label.choice", { hasText: "Basic" }).click();
  await student.getByLabel(/Your university or company/).fill("UNILAG, mechanical");
  await student.getByRole("button", { name: "Send request" }).click();
  await expect(student.getByText(/We have your request for/)).toBeVisible();
  await fits(student);
  await student.screenshot({ path: info.outputPath("plans.png"), fullPage: true });
  await student.goto("/simulation-mastery/portal");
  await expect(student.getByText("Module test")).toHaveCount(0);

  await tutor.goto("/learning/manage");
  await expect(tutor.locator("main").getByText("No requests are waiting.")).toBeVisible(); // it is not Learning's
  await tutor.goto("/admin");
  await expect(tutor.getByText("1 plan request")).toBeVisible();
  await tutor.screenshot({ path: info.outputPath("admin.png"), fullPage: true });
  await tutor.goto("/simulation-mastery/manage");
  await expect(tutor.getByText("Ansys Student: Basic")).toBeVisible();
  await tutor.screenshot({ path: info.outputPath("requests.png") });
  await tutor.getByRole("button", { name: "Approve" }).click();
  await expect(tutor.locator("main").getByText("No requests are waiting.")).toBeVisible();

  await student.reload();
  await student.getByRole("link", { name: /Module test/ }).click();
  await student.getByLabel("2 mm", { exact: true }).check();
  await student.getByLabel("Answer to question 2").fill("To catch a wrong set-up");
  await student.reload(); // what was written is still there
  await expect(student.getByLabel("Answer to question 2")).toHaveValue("To catch a wrong set-up");
  await fits(student);
  await student.screenshot({ path: info.outputPath("assessment.png"), fullPage: true });
  await student.getByRole("button", { name: "Send my answers" }).click();
  await student.getByRole("button", { name: "Yes, send my answers" }).click();
  await expect(student.getByText("Sent. Your tutor is marking it")).toBeVisible();

  await student.goto("/simulation-mastery/portal");
  await student.screenshot({ path: info.outputPath("bench.png"), fullPage: true });
  await tutor.goto("/simulation-mastery/manage/courses");
  await tutor.getByRole("link", { name: /^FEA: Finite/ }).click();
  await tutor.getByRole("link", { name: /Module test/ }).click();
  await tutor.getByText("Ansys Student").click();
  await tutor.getByLabel("Marks out of 5").fill("4");
  await tutor.getByRole("button", { name: "Save mark" }).click();
  await expect(tutor.getByText(/5 of 6/)).toBeVisible();
  await tutor.screenshot({ path: info.outputPath("marking.png"), fullPage: true });
  await student.goto("/simulation-mastery/portal");
  await expect(student.getByText("You scored 5 of 6")).toBeVisible();
});

test("a business is diagnosed, asks a question, books a meeting and moves up a stage", async ({ browser }, info) => {
  const owner = await (await browser.newContext({ viewport: { width: 360, height: 800 } })).newPage(), staff = await (await browser.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
  const shot = async (p: Page, name: string) => { await fits(p); await p.waitForTimeout(500); await p.screenshot({ path: info.outputPath(`${name}.png`), fullPage: true }); };
  await owner.goto("/scaleup/signup");
  await owner.getByLabel("Full name").fill("Shop Owner");
  await owner.getByLabel("Email").fill("shop@example.test");
  await owner.getByLabel("Password", { exact: true }).fill("anything");
  await owner.getByRole("button", { name: "Create account" }).click();
  await owner.waitForURL("**/scaleup/portal");
  await owner.getByLabel("Business name").fill("Ade Bags");
  await owner.getByLabel("What do you sell or do?").fill("Leather bags");
  await owner.getByRole("button", { name: "Continue" }).click();
  await expect(owner.getByText("Read the report and agree on what to fix first")).toBeVisible();
  await owner.getByRole("link", { name: "Start the diagnosis" }).click();
  await owner.waitForURL("**/scaleup/portal/diagnosis");
  const answer = async (p: Page) => {
    for (let i = 1; i <= 10; i++) {
      await expect(p.getByText(`Question ${i} of 10`)).toBeVisible();
      if (i === 1) { await p.getByRole("button", { name: "Next", exact: true }).click(); await expect(p.getByText("Choose the answer that is closest.")).toBeVisible(); await p.locator("textarea").fill("People who need a bag fast"); }
      if (i === 4) await shot(p, p === owner ? "question" : "interview");
      await p.locator("label.choice").nth(i === 7 ? 0 : 1).click();
      await p.getByRole("button", { name: i === 10 ? "See the report" : "Next", exact: true }).click();
    }
    await p.waitForURL(/diagnosis\/[0-9a-f-]{36}$/);
  };
  await answer(owner);
  await expect(owner.getByRole("heading", { name: "Making and delivering orders" })).toBeVisible();
  await expect(owner.locator("ol").first().locator("h3").first()).toHaveText("Depending on one person");
  await owner.getByRole("button", { name: "Add to the to-do list" }).first().click();
  await expect(owner.getByText("On the to-do list")).toBeVisible();
  await shot(owner, "report");
  await owner.goto("/scaleup/portal/questions");
  await owner.getByLabel("Your question").fill("How do I stop late orders?");
  await owner.getByRole("button", { name: "Send", exact: true }).click();
  await expect(owner.getByRole("listitem").filter({ hasText: "How do I stop late orders?" })).toBeVisible();
  await owner.goto("/scaleup/portal/meetings");
  await expect(owner.getByText("No times are open right now.", { exact: false })).toBeVisible();

  // ScaleUp opens two times, replies, and moves the business to the next stage
  await enter(staff, "tutor@example.test", "/scaleup");
  await staff.goto("/scaleup/manage/meetings");
  await staff.getByLabel("Day").fill(new Date(Date.now() + 3 * 86_400_000).toISOString().slice(0, 10));
  await staff.getByLabel(/First meeting starts/).fill("14:00");
  await staff.getByLabel("How many, one after another").fill("2");
  await staff.getByLabel(/Meeting link/).fill("https://meet.example.com/scale");
  await staff.getByRole("button", { name: "Open these times" }).click();
  await expect(staff.getByRole("heading", { name: "Open times (2)" })).toBeVisible();
  await staff.goto("/scaleup/manage");
  await expect(staff.getByText("1 is waiting for your reply.")).toBeVisible();
  await staff.getByRole("link", { name: /Ade Bags/ }).click();
  await staff.getByLabel("Your reply").fill("Promise a later day first.");
  await staff.getByRole("button", { name: "Send", exact: true }).click();
  await expect(staff.getByRole("listitem").filter({ hasText: "Promise a later day first." })).toBeVisible();
  await staff.getByRole("combobox", { name: "Stage" }).selectOption("organise");
  await staff.getByRole("button", { name: "Move to this stage" }).click();
  await expect(staff.getByText("Keep every order in one list")).toBeVisible();
  await staff.getByRole("combobox", { name: "Plan" }).selectOption("premium");
  await staff.getByRole("button", { name: "Save plan" }).click();
  await expect(staff.getByText("Saved.")).toBeVisible();
  await staff.getByLabel("What you would do next").fill("Teach someone else to cut leather.");
  await staff.getByRole("button", { name: "Send plan" }).click();
  await expect(staff.getByText("Teach someone else to cut leather.")).toBeVisible();
  await shot(staff, "manage-business");
  await staff.getByRole("link", { name: "Diagnose this business" }).click();
  await answer(staff);

  // The business sees the reply, books, and finds its new stage
  await owner.goto("/scaleup/portal/questions");
  await expect(owner.getByText("Promise a later day first.")).toBeVisible();
  await shot(owner, "questions");
  await owner.goto("/scaleup/portal/meetings");
  expect(await owner.content()).not.toContain("meet.example.com"); // the link is only for the one who books
  await owner.locator("label.choice", { hasText: "14:30" }).click();
  await owner.getByLabel(/What should we talk about/).fill("Late orders");
  await shot(owner, "choose-time");
  await owner.getByRole("button", { name: "Book this time" }).click();
  await expect(owner.getByRole("link", { name: "Join the meeting" })).toHaveAttribute("href", "https://meet.example.com/scale");
  expect(await owner.evaluate(async () => (await fetch(document.querySelector<HTMLAnchorElement>('a[href*="/meetings/"]')!.href)).text())).toContain("SUMMARY:Meeting with Mastermind ScaleUp");
  await shot(owner, "meetings");
  await staff.goto("/scaleup/manage/meetings");
  await expect(staff.getByRole("heading", { name: "Booked (1)" })).toBeVisible();
  await shot(staff, "manage-meetings");
  await staff.getByRole("button", { name: "Cancel and tell them" }).click();
  await expect(staff.getByRole("heading", { name: "Booked (0)" })).toBeVisible();
  await owner.reload();
  await expect(owner.getByText("We had to cancel the meeting", { exact: false })).toBeVisible();
  await owner.goto("/scaleup/portal");
  await expect(owner.getByRole("heading", { name: "Organise" })).toBeVisible();
  await expect(owner.getByText("Teach someone else to cut leather.")).toBeVisible();
  await shot(owner, "business");
  await owner.setViewportSize({ width: 1280, height: 800 });
  await shot(owner, "business-wide");
  for (const path of ["/scaleup/manage", "/scaleup/manage/meetings", "/admin"]) expect((await owner.goto(path))?.status(), path).toBe(404);
});
