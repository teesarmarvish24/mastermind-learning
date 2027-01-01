import { readdirSync, readFileSync } from "node:fs";
import { PGlite, type Transaction } from "@electric-sql/pglite";
import { beforeAll, describe, expect, it } from "vitest";

// Plans, assessments and business accounts, tried as each kind of person on an empty Postgres.
let db: PGlite;
const ids: Record<string, string> = {}, lessons: Record<string, string> = {}, papers: Record<string, string> = {}, shops: Record<string, string> = {};
let course = "", mcq = "", essay = "";
class Undo extends Error {}
const one = async (sql: string, args: unknown[] = []) => Object.values((await db.query<Record<string, string>>(sql, args)).rows[0])[0];

beforeAll(async () => {
  db = new PGlite();
  for (const file of ["local/supabase-stand-in.sql", "schema.sql", ...readdirSync("supabase/migrations").sort().map((f) => `migrations/${f}`)]) await db.exec(readFileSync(`supabase/${file}`, "utf8"));
  for (const who of ["owner", "free", "basic", "premium", "ansys", "shop", "rival"]) ids[who] = await one("insert into auth.users (email, raw_user_meta_data) values ($1, $2) returning id", [`${who}@example.test`, { full_name: who }]);
  await db.query("insert into learning_members (user_id, role) values ($1,'owner')", [ids.owner]);
  for (const [who, programme, plan] of [["basic", "learning", "basic"], ["premium", "learning", "premium"], ["ansys", "simulation", "premium"]]) await db.query("insert into course_access values ($1,$2,$3)", [ids[who], programme, plan]);
  course = await one("insert into courses (title, published) values ('Thermo', true) returning id");
  for (const plan of ["free", "basic", "premium"]) {
    lessons[plan] = await one("insert into course_lessons (course_id, title, published, plan, video_plan, video_url, body) values ($1,$2::text,true,$2::text::plan,$3::plan,$4,'words') returning id", [course, plan, plan === "premium" ? "premium" : "basic", `https://v.test/${plan}`]);
    for (const level of ["free", "premium"]) { await db.query("insert into lesson_files (lesson_id, file_name, path, mime_type, size_bytes, plan) values ($1,$2::text,$2::text,'application/pdf',1,$3)", [lessons[plan], `${plan}-${level}`, level]); await db.query("insert into storage.objects (bucket_id, name) values ('tutorials',$1)", [`${plan}-${level}`]); }
    await db.query("insert into live_classes (course_id, title, starts_at, join_url, plan) values ($1,$2::text,now(),'https://x.test',$2::text::plan)", [course, plan]);
  }
  for (const [name, opens, closes] of [["open", "-1", "1"], ["early", "1", "2"], ["late", "-2", "-1"]]) papers[name] = await one("insert into assessments (course_id, title, published, opens_at, closes_at) values ($1,$2,true,now()+$3::interval,now()+$4::interval) returning id", [course, name, `${opens} day`, `${closes} day`]);
  for (const p of Object.values(papers)) await db.query("insert into assessment_questions (assessment_id, prompt, options, correct, points) values ($1,'2+2?',array['3','4'],2,2)", [p]);
  mcq = await one("select id from assessment_questions where assessment_id = $1", [papers.open]);
  essay = await one("insert into assessment_questions (assessment_id, prompt, points) values ($1,'Explain',5) returning id", [papers.open]);
  for (const who of ["shop", "rival"]) shops[who] = await one("insert into businesses (user_id, name, sells) values ($1,$2,'bags') returning id", [ids[who], who]);
}, 60_000);

async function as<T>(who: string | null, work: (tx: Transaction) => Promise<T>): Promise<T> {
  let result: T;
  await db.transaction(async (tx) => {
    if (who) await tx.query("select set_config('request.jwt.claim.sub', $1, true)", [ids[who]]);
    await tx.exec(`set local role ${who ? "authenticated" : "anon"}`);
    result = await work(tx);
    throw new Undo();
  }).catch((e) => { if (!(e instanceof Undo)) throw e; });
  return result!;
}
const rows = (who: string | null, sql: string) => as(who, async (tx) => (await tx.query<Record<string, unknown>>(sql)).rows);
const values = async (who: string | null, sql: string) => (await rows(who, sql)).map((r) => Object.values(r)[0]);
const refused = (who: string | null, sql: string) => expect(rows(who, sql), sql).rejects.toThrow(/permission denied|row-level security/);

describe("plans for students", () => {
  const can = { free: ["free"], basic: ["free", "basic"], premium: ["free", "basic", "premium"], ansys: ["free"], owner: ["free", "basic", "premium"] };
  it.each(Object.entries(can))("%s opens the right lessons, classes, files and videos", async (who, plans) => {
    expect((await values(who, "select title from course_lessons")).sort()).toEqual([...plans].sort());
    expect((await values(who, "select title from live_classes")).sort()).toEqual([...plans].sort());
    const files = plans.flatMap((p) => (plans.includes("premium") ? [`${p}-free`, `${p}-premium`] : [`${p}-free`])).sort();
    expect((await values(who, "select path from lesson_files")).sort()).toEqual(files);
    expect((await values(who, "select name from storage.objects")).sort()).toEqual(files);
    for (const p of Object.keys(lessons)) expect(await values(who, `select lesson_video('${lessons[p]}')`), p).toEqual([plans.includes(p) && plans.includes("basic") ? `https://v.test/${p}` : null]);
  });
  it("locked lessons show their name and plan, never their content or video address", async () => {
    const outline = await rows("free", `select * from course_outline('${course}')`);
    expect(outline.map((l) => [l.title, l.open])).toEqual([["free", true], ["basic", false], ["premium", false]]);
    expect(JSON.stringify(outline)).not.toMatch(/v\.test|words/);
    await refused("premium", "select video_url from course_lessons");
    expect(await rows("free", `select * from lesson_file_list('${lessons.premium}')`)).toEqual([]);
    expect(await rows("free", `select file_name, open from lesson_file_list('${lessons.free}') order by 1`)).toEqual([{ file_name: "free-free", open: true }, { file_name: "free-premium", open: false }]);
    await refused(null, "select * from course_outline()");
  });
  it("nobody can raise their own plan", async () => {
    for (const who of ["free", "basic", "shop"]) {
      for (const sql of [`insert into course_access values ('${ids[who]}','learning','premium')`, "update course_access set plan = 'premium'", "update businesses set plan = 'premium'", `insert into businesses (name, sells, plan) values ('x','y','premium')`, "update plan_requests set status = 'approved'", "insert into plan_requests (programme, plan, status) values ('learning','premium','approved')"]) await refused(who, sql);
      expect(await values(who, `select set_plan('${ids[who]}','learning','premium')`)).toEqual([false]);
      for (const f of ["list_plan_requests()", "list_businesses()", "list_student_progress()"]) expect(await rows(who, `select * from ${f}`), f).toEqual([]);
    }
  });
  it("a request is approved by the owner only, and opens the content", async () => {
    await as("free", async (tx) => {
      await tx.query("insert into plan_requests (programme, plan, note) values ('learning','basic','paid')");
      const id = (await tx.query<{ id: string }>("select id from plan_requests")).rows[0].id;
      const me = (who: string) => tx.query("select set_config('request.jwt.claim.sub', $1, true)", [ids[who]]);
      expect((await tx.query(`select decide_plan_request('${id}', true) as r`)).rows).toEqual([{ r: false }]);
      await me("owner");
      expect((await tx.query("select email, note from list_plan_requests()")).rows).toEqual([{ email: "free@example.test", note: "paid" }]);
      expect((await tx.query(`select decide_plan_request('${id}', true) as r`)).rows).toEqual([{ r: true }]);
      expect((await tx.query(`select decide_plan_request('${id}', true) as r`)).rows).toEqual([{ r: false }]);
      await me("free");
      expect((await tx.query("select title from course_lessons order by plan")).rows).toEqual([{ title: "free" }, { title: "basic" }]);
      await tx.query("insert into plan_requests (programme, plan) values ('learning','premium')");
      await expect(tx.query("insert into plan_requests (programme, plan) values ('learning','premium')")).rejects.toThrow(/one_waiting_request/);
    });
  });
  it("only Basic and above ask the tutor", async () => {
    const ask = `insert into lesson_questions (lesson_id, body) values ('${lessons.free}','Why?')`;
    await refused("free", ask); await refused("ansys", ask); await rows("basic", ask);
  });
  it("watch time cannot be rushed", async () => {
    expect(await as("basic", async (tx) => { for (let i = 0; i < 5; i++) await tx.query(`select add_time('${lessons.basic}'), add_time('${lessons.premium}')`); await tx.exec("reset role"); return (await tx.query("select lesson_id, seconds from lesson_time")).rows; })).toEqual([{ lesson_id: lessons.basic, seconds: 0 }]);
  });
});

describe("assessments", () => {
  it("questions show only while open, and never with the answer", async () => {
    expect(await values("basic", "select prompt from assessment_questions order by created_at")).toEqual(["2+2?", "Explain"]);
    expect(await rows("free", "select id from assessments")).toEqual([]);
    await refused("basic", "select correct from assessment_questions");
    expect(await rows("basic", `select * from list_assessment_key('${papers.open}')`)).toEqual([]);
    for (const t of ["assessment_papers", "assessment_answers"]) await refused("basic", `select * from ${t}`);
  });
  it("a paper is taken once, marked by the tutor, and then shows its marks", async () => {
    await as("basic", async (tx) => {
      const send = async (which: string) => (await tx.query<{ r: boolean }>("select send_paper($1,$2) as r", [which, { [mcq]: { choice: 2 }, [essay]: { written: "Because" } }])).rows[0].r;
      const me = (who: string) => tx.query("select set_config('request.jwt.claim.sub', $1, true)", [ids[who]]);
      expect([await send(papers.early), await send(papers.late), await send(papers.open), await send(papers.open)]).toEqual([false, false, true, false]);
      expect((await tx.query("select marked, points, out_of from my_papers()")).rows).toEqual([{ marked: false, points: null, out_of: 7 }]);
      await me("owner");
      const answers = (await tx.query<{ paper_id: string; points: number | null }>(`select paper_id, answer, points from list_papers('${papers.open}')`)).rows;
      expect(answers.map((a) => a.points)).toEqual([2, null]);
      const mark = async (points: number) => (await tx.query<{ r: boolean }>("select mark_answer($1,$2,$3) as r", [answers[0].paper_id, essay, points])).rows[0].r;
      expect([await mark(6), await mark(4)]).toEqual([false, true]);
      await me("basic");
      expect(await mark(5)).toBe(false);
      expect((await tx.query("select marked, points, out_of from my_papers()")).rows).toEqual([{ marked: true, points: 6, out_of: 7 }]);
    });
    expect(await as("free", async (tx) => (await tx.query(`select send_paper('${papers.open}','{}') as r`)).rows)).toEqual([{ r: false }]);
  });
});

describe("business accounts", () => {
  const ten = `'${JSON.stringify(Array(10).fill({ pick: 1, text: "" }))}'`;
  it("every plan can be diagnosed, and sees only its own records", async () => {
    await as("shop", async (tx) => {
      await tx.query(`insert into business_diagnoses (answers) values (${ten})`);
      await tx.query("insert into business_tasks (title) values ('Count stock')");
      await tx.query("select set_config('request.jwt.claim.sub', $1, true)", [ids.rival]);
      for (const t of ["business_diagnoses", "business_tasks"]) expect((await tx.query(`select * from ${t}`)).rows).toEqual([]);
      expect((await tx.query("select name from businesses")).rows).toEqual([{ name: "rival" }]);
      await tx.query("select set_config('request.jwt.claim.sub', $1, true)", [ids.owner]);
      expect((await tx.query("select diagnoses from list_businesses() where name = 'shop'")).rows).toEqual([{ diagnoses: 1 }]);
      expect((await tx.query("select * from business_diagnoses")).rows).toHaveLength(1);
    });
    await expect(rows("shop", "insert into business_diagnoses (answers) values ('[]')")).rejects.toThrow(/check constraint/);
    await refused("free", `insert into business_diagnoses (answers) values (${ten})`);
    await refused("rival", `insert into business_diagnoses (business_id, answers) values ('${shops.shop}', ${ten})`);
    await rows("owner", `insert into business_diagnoses (business_id, answers) values ('${shops.shop}', ${ten})`);
    await refused("rival", `insert into business_tasks (business_id, title) values ('${shops.shop}','x')`);
  });
  it("orders need Basic, advice needs Premium Pro, and orders stay private", async () => {
    const order = "insert into business_orders (customer, item) values ('Ada','bag')";
    await refused("shop", order);
    await db.query("update businesses set plan = 'basic' where id = $1", [shops.shop]);
    await as("shop", async (tx) => {
      await tx.query(order);
      expect((await tx.query("update business_orders set paid = true")).affectedRows).toBe(1);
      for (const who of ["rival", "owner"]) { await tx.query("select set_config('request.jwt.claim.sub', $1, true)", [ids[who]]); expect((await tx.query("select * from business_orders")).rows).toEqual([]); }
    });
    await db.query("insert into business_advice (business_id, body) values ($1,'Raise prices')", [shops.shop]);
    expect(await rows("shop", "select body from business_advice")).toEqual([]);
    await db.query("update businesses set plan = 'premium' where id = $1", [shops.shop]);
    expect(await values("shop", "select body from business_advice")).toEqual(["Raise prices"]);
    expect(await rows("rival", "select body from business_advice")).toEqual([]);
    await refused("shop", `insert into business_advice (business_id, body) values ('${shops.shop}','x')`);
  });
  it("visitors reach nothing", async () => { for (const t of ["businesses", "business_orders", "business_diagnoses", "business_tasks", "business_advice", "plan_requests", "course_access", "assessments"]) await refused(null, `select * from ${t}`); });
});
