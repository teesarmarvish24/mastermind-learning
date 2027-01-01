import { readFileSync } from "node:fs";
import { PGlite, type Transaction } from "@electric-sql/pglite";
import { beforeAll, describe, expect, it } from "vitest";

// Enquiries and the student portal, tried as each kind of person on an empty Postgres.
let db: PGlite;
const ids: Record<string, string> = {};
let lesson = "", hidden = "", quiz = "", course = "", draft = "", question = "";
class Undo extends Error {}

beforeAll(async () => {
  db = new PGlite();
  for (const file of ["local/supabase-stand-in.sql", "schema.sql", "migrations/002_table_access.sql", "migrations/003_tutorials.sql", "migrations/004_leads.sql", "migrations/005_notifications.sql", "migrations/008_portal.sql"])
    await db.exec(readFileSync(`supabase/${file}`, "utf8"));
  for (const who of ["owner", "student", "classmate", "stranger"])
    ids[who] = (await db.query<{ id: string }>("insert into auth.users (email, raw_user_meta_data) values ($1, $2) returning id", [`${who}@example.test`, { full_name: who }])).rows[0].id;
  await db.query("insert into learning_members (user_id, role) values ($1,'owner'), ($2,'student'), ($3,'student')", [ids.owner, ids.student, ids.classmate]);
  const one = async (sql: string, args: unknown[] = []) => Object.values((await db.query<Record<string, string>>(sql, args)).rows[0])[0];
  course = await one("insert into courses (title, published) values ('Open', true) returning id");
  draft = await one("insert into courses (title) values ('Draft') returning id");
  lesson = await one("insert into course_lessons (course_id, title, published) values ($1,'L',true) returning id", [course]);
  hidden = await one("insert into course_lessons (course_id, title) values ($1,'H') returning id", [course]);
  quiz = await one("insert into quiz_questions (lesson_id, prompt, options, correct, explanation) values ($1,'2+2?',array['3','4'],2,'count') returning id", [lesson]);
  await db.query("insert into quiz_questions (lesson_id, prompt, options, correct) values ($1,'secret',array['a','b'],1)", [hidden]);
  await db.query("insert into live_classes (course_id, title, starts_at, join_url) values ($1,'Seen',now(),'https://x.test'), ($2,'Unseen',now(),'https://x.test')", [course, draft]);
  await db.query("insert into announcements (title) values ('Hello')");
  await db.query("insert into lesson_notes (user_id, lesson_id, body) values ($1,$2,'private note')", [ids.classmate, lesson]);
  await db.query("insert into lesson_progress (user_id, lesson_id) values ($1,$2)", [ids.classmate, lesson]);
  question = await one("insert into lesson_questions (user_id, lesson_id, body) values ($1,$2,'Why is it 4?') returning id", [ids.classmate, lesson]);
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
const refused = (who: string | null, sql: string) => expect(rows(who, sql), sql).rejects.toThrow(/permission denied|row-level security/);

describe("enquiries", () => {
  const send = (vertical = "learning", email = "a@example.test") => `select submit_lead('${vertical}','Ada','${email}',null,'Hello there','{}','/') as ref`;
  it("a visitor can send one and gets a reference", async () => expect((await rows(null, send()))[0].ref).toMatch(/^MS-[0-9A-F]{8}$/));
  it.each([null, "stranger", "owner"])("%s cannot read, change or add to the tables directly", async (who) => {
    for (const t of ["leads", "notifications_outbox"]) for (const sql of [`select * from ${t}`, `update ${t} set created_at = now()`, `delete from ${t}`]) await refused(who, sql);
    await refused(who, "insert into leads (vertical, name, email, source_page) values ('learning','x','x@x.test','/')");
  });
  it("queues one email, and a receipt as well for ScaleUp", async () => {
    for (const [vertical, kinds] of [["learning", ["owner_new_lead"]], ["scaleup", ["owner_new_lead", "visitor_receipt"]]] as const) {
      const queued = await as(null, async (tx) => { await tx.query(send(vertical)); await tx.exec("reset role"); return (await tx.query("select payload->>'template' as t, status from notifications_outbox order by 1")).rows; });
      expect(queued).toEqual(kinds.map((t) => ({ t, status: "queued" })));
    }
  });
  it("stops the sixth in an hour from one address, and refuses bad values", async () => {
    await as(null, async (tx) => { for (let i = 0; i < 5; i++) await tx.query(send()); await tx.query(send("learning", "b@example.test")); await expect(tx.query(send("learning", "A@example.test"))).rejects.toThrow("too_many"); });
    await expect(rows(null, send("learning", "nope"))).rejects.toThrow(/check constraint/);
  });
});

describe("what people can see", () => {
  it("row level security is on everywhere", async () => expect((await db.query("select relname from pg_class where relnamespace='public'::regnamespace and relkind='r' and not relrowsecurity")).rows).toEqual([]));
  it("visitors and people who have not joined see nothing", async () => {
    for (const t of ["live_classes", "announcements", "lesson_progress", "lesson_notes", "quiz_attempts"]) { await refused(null, `select * from ${t}`); expect(await rows("stranger", `select * from ${t}`), t).toEqual([]); }
    expect(await rows("stranger", "select id from quiz_questions")).toEqual([]);
    expect(await rows("stranger", `select * from list_lesson_questions('${lesson}')`)).toEqual([]);
    expect(await rows("stranger", `select mark_quiz('${lesson}','{}') as r`)).toEqual([{ r: null }]);
    await refused(null, `select mark_quiz('${lesson}','{}')`);
  });
  it("students see published classes, quizzes and announcements only", async () => {
    expect(await rows("student", "select title from live_classes")).toEqual([{ title: "Seen" }]);
    expect(await rows("student", "select prompt from quiz_questions")).toEqual([{ prompt: "2+2?" }]);
    expect(await rows("student", "select title from announcements")).toHaveLength(1);
  });
  it("a student cannot read quiz answers, or another student's notes, progress or open questions", async () => {
    await refused("student", "select correct from quiz_questions");
    await refused("student", "select explanation from quiz_questions");
    expect(await rows("student", `select * from list_quiz_answers('${lesson}')`)).toEqual([]);
    for (const t of ["lesson_notes", "lesson_progress"]) expect(await rows("student", `select * from ${t}`)).toEqual([]);
    await refused("student", "select user_id from lesson_questions");
    for (const f of [`list_lesson_questions('${lesson}')`, "list_open_questions()", "list_student_progress()"]) expect(await rows("student", `select * from ${f}`), f).toEqual([]);
  });
  it("the owner sees students' progress and questions, but not their notes", async () => {
    expect(await rows("owner", "select email, lessons_done from list_student_progress() order by 1")).toEqual([{ email: "classmate@example.test", lessons_done: 1 }, { email: "student@example.test", lessons_done: 0 }]);
    expect(await rows("owner", "select body, asked_by from list_open_questions()")).toEqual([{ body: "Why is it 4?", asked_by: "classmate" }]);
    expect(await rows("owner", "select * from lesson_notes")).toEqual([]);
    expect(await rows("owner", `select correct from list_quiz_answers('${lesson}')`)).toEqual([{ correct: 2 }]);
  });
});

describe("what people can do", () => {
  it("a student ticks a lesson, writes a note and asks a question, for open lessons only", async () => {
    await as("student", async (tx) => {
      await tx.query("insert into lesson_progress (lesson_id) values ($1)", [lesson]);
      for (const body of ["one", "two"]) await tx.query("insert into lesson_notes (lesson_id, body, updated_at) values ($1,$2,now()) on conflict (user_id, lesson_id) do update set body = excluded.body, updated_at = excluded.updated_at", [lesson, body]);
      expect((await tx.query("select body from lesson_notes")).rows).toEqual([{ body: "two" }]);
      await tx.query("insert into lesson_questions (lesson_id, body) values ($1,'How?')", [lesson]);
      expect((await tx.query(`select body, mine, asked_by from list_lesson_questions('${lesson}')`)).rows).toEqual([{ body: "How?", mine: true, asked_by: null }]);
      expect((await tx.query("delete from lesson_progress")).affectedRows).toBe(1);
    });
    for (const sql of [`insert into lesson_progress (lesson_id) values ('${hidden}')`, `insert into lesson_notes (lesson_id, body) values ('${hidden}','x')`, `insert into lesson_questions (lesson_id, body) values ('${hidden}','Hello')`]) { await refused("student", sql); await refused("stranger", sql.replace(hidden, lesson)); }
  });
  it("the server marks a quiz and keeps the score", async () => {
    await as("student", async (tx) => {
      const mark = async (answers: object) => (await tx.query<{ r: { score: number; total: number; questions: { right: boolean; correct: number }[] } }>("select mark_quiz($1,$2) as r", [lesson, answers])).rows[0].r;
      expect(await mark({ [quiz]: 2 })).toMatchObject({ score: 1, total: 1, questions: [{ right: true, correct: 2, explanation: "count" }] });
      expect(await mark({ [quiz]: 1 })).toMatchObject({ score: 0 });
      expect(await mark({})).toMatchObject({ score: 0 });
      expect((await tx.query("select score from quiz_attempts")).rows).toHaveLength(3);
    });
    expect(await rows("student", `select mark_quiz('${hidden}','{}') as r`)).toEqual([{ r: null }]);
  });
  it("only the owner can teach", async () => {
    const work = [
      `insert into live_classes (course_id, title, starts_at, join_url) values ('${course}','x',now(),'https://x.test')`, "insert into announcements (title) values ('x')",
      `insert into quiz_questions (lesson_id, prompt, options, correct) values ('${lesson}','x',array['a','b'],1)`,
    ];
    for (const sql of work) { await refused("student", sql); await as("owner", (tx) => tx.query(sql)); }
    await refused("student", `insert into quiz_attempts (user_id, lesson_id, score, total) values ('${ids.student}','${lesson}',1,1)`);
    const answer = `update lesson_questions set answer = 'Count them', answered_at = now() where id = '${question}'`;
    expect((await as("classmate", (tx) => tx.query(answer))).affectedRows).toBe(0);
    expect((await as("owner", (tx) => tx.query(answer))).affectedRows).toBe(1);
  });
  it("an answered question is shared with the class without the asker's name", async () => {
    await db.query("update lesson_questions set answer = 'Count them' where id = $1", [question]);
    expect(await rows("student", `select body, answer, mine, asked_by from list_lesson_questions('${lesson}')`)).toEqual([{ body: "Why is it 4?", answer: "Count them", mine: false, asked_by: null }]);
  });
});
