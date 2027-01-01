import { readFileSync } from "node:fs";
import { PGlite, type Transaction } from "@electric-sql/pglite";
import { beforeAll, describe, expect, it } from "vitest";

// Every migration on an empty Postgres, then tried as each kind of person.
let db: PGlite;
const ids: Record<string, string> = {};
let code = "", draft = "", open = "", hiddenLesson = "", openLesson = "";
class Undo extends Error {}

beforeAll(async () => {
  db = new PGlite();
  for (const file of ["local/supabase-stand-in.sql", "schema.sql", "migrations/002_table_access.sql", "migrations/003_tutorials.sql"])
    await db.exec(readFileSync(`supabase/${file}`, "utf8"));
  for (const who of ["owner", "student", "stranger"])
    ids[who] = (await db.query<{ id: string }>("insert into auth.users (email) values ($1) returning id", [`${who}@example.test`])).rows[0].id;
  await db.query("insert into learning_members (user_id, role) values ($1,'owner'), ($2,'student')", [ids.owner, ids.student]);
  const one = async (sql: string, args: unknown[] = []) => Object.values((await db.query<Record<string, string>>(sql, args)).rows[0])[0];
  code = await one("insert into learning_join_links (max_uses) values (1) returning code");
  draft = await one("insert into courses (title) values ('Draft') returning id");
  open = await one("insert into courses (title, published) values ('Open', true) returning id");
  await db.query("insert into course_lessons (course_id, title, published) values ($1, 'In a draft course', true)", [draft]);
  hiddenLesson = await one("insert into course_lessons (course_id, title) values ($1, 'Hidden') returning id", [open]);
  openLesson = await one("insert into course_lessons (course_id, title, published) values ($1, 'Open', true) returning id", [open]);
  for (const [lesson, path] of [[hiddenLesson, "hidden.pdf"], [openLesson, "open.pdf"]]) {
    await db.query("insert into lesson_files (lesson_id, file_name, path, mime_type, size_bytes) values ($1,$2,$2,'application/pdf',1)", [lesson, path]);
    await db.query("insert into storage.objects (bucket_id, name) values ('tutorials', $1)", [path]);
  }
}, 60_000);

/** Run as a person (null is a visitor), then undo everything. */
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
const list = (who: string | null, table: string, column: string) =>
  as(who, async (tx) => (await tx.query<Record<string, string>>(`select ${column} from ${table} order by 1`)).rows.map((r) => r[column]));
const TABLES = ["learning_members", "learning_join_links", "courses", "course_lessons", "lesson_files"];

describe("reading", () => {
  it("row level security is on everywhere", async () => {
    expect((await db.query("select relname from pg_class where relnamespace='public'::regnamespace and relkind='r' and not relrowsecurity")).rows).toEqual([]);
  });
  it("a visitor can read no table", async () => {
    for (const t of [...TABLES, "profiles", "user_progress", "contact_messages"]) await expect(list(null, t, "created_at"), t).rejects.toThrow(/permission denied|does not exist/);
  });
  it("someone who has not joined sees nothing", async () => {
    for (const t of ["courses", "course_lessons", "lesson_files", "learning_join_links", "storage.objects"]) expect(await list("stranger", t, "id"), t).toEqual([]);
    expect(await list("stranger", "learning_members", "user_id")).toEqual([]);
  });
  it("a student sees only published work, and its files", async () => {
    expect(await list("student", "courses", "title")).toEqual(["Open"]);
    expect(await list("student", "course_lessons", "title")).toEqual(["Open"]);
    expect(await list("student", "lesson_files", "path")).toEqual(["open.pdf"]);
    expect(await list("student", "storage.objects", "name")).toEqual(["open.pdf"]);
    expect(await list("student", "learning_join_links", "code")).toEqual([]);
    expect(await list("student", "list_learning_students()", "email")).toEqual([]);
  });
  it("the owner sees drafts, files, links and students", async () => {
    expect(await list("owner", "courses", "title")).toEqual(["Draft", "Open"]);
    expect(await list("owner", "storage.objects", "name")).toEqual(["hidden.pdf", "open.pdf"]);
    expect(await list("owner", "learning_join_links", "code")).toEqual([code]);
    expect(await list("owner", "list_learning_students()", "email")).toEqual(["student@example.test"]);
  });
});

describe("writing", () => {
  it.each(["student", "stranger"])("%s cannot change anything or promote themselves", async (who) => {
    for (const sql of [
      "insert into courses (title) values ('x')",
      `insert into course_lessons (course_id, title) values ('${open}','x')`,
      `insert into lesson_files (lesson_id, file_name, path, mime_type, size_bytes) values ('${openLesson}','x','hidden.pdf2','x',1)`,
      "insert into learning_join_links (max_uses) values (5)",
      `insert into learning_members (user_id, role) values ('${ids.stranger}','owner')`,
      "update learning_members set role = 'owner'",
      "insert into storage.objects (bucket_id, name) values ('tutorials','x')",
    ]) await expect(as(who, (tx) => tx.query(sql)), sql).rejects.toThrow(/permission denied|row-level security/);
    for (const sql of ["update courses set title='x'", "update course_lessons set title='x'", "delete from lesson_files", "delete from storage.objects"])
      expect((await as(who, (tx) => tx.query(sql))).affectedRows, sql).toBe(0);
  });
  it("the owner can build a course and upload to it", async () => {
    await as("owner", async (tx) => {
      const id = (await tx.query<{ id: string }>("insert into courses (title, summary) values ('New','') returning id")).rows[0].id;
      const lesson = (await tx.query<{ id: string }>("insert into course_lessons (course_id, title, position) values ($1,'L',1) returning id", [id])).rows[0].id;
      await tx.query("insert into storage.objects (bucket_id, name) values ('tutorials','n.pdf')");
      await tx.query("insert into lesson_files (lesson_id, file_name, path, mime_type, size_bytes) values ($1,'n','n.pdf','application/pdf',1)", [lesson]);
      expect((await tx.query("update courses set published = true where id = $1", [id])).affectedRows).toBe(1);
    });
  });
});

describe("joining", () => {
  const join = (tx: Transaction, c: string) => tx.query<{ ok: boolean }>("select join_tutorials($1) as ok", [c]).then((r) => r.rows[0].ok);
  it("a good link makes an ordinary student", async () => {
    await as("stranger", async (tx) => {
      expect(await join(tx, code)).toBe(true);
      expect((await tx.query("select role from learning_members")).rows).toEqual([{ role: "student" }]);
      expect((await tx.query("select title from courses")).rows).toEqual([{ title: "Open" }]);
    });
  });
  it("joining twice uses one place", async () => {
    expect(await as("student", (tx) => join(tx, "anything"))).toBe(true);
    await as("stranger", async (tx) => { await join(tx, code); expect(await join(tx, code)).toBe(true); });
  });
  it.each(["uses = max_uses", "active = false", "expires_at = now() - interval '1 minute'"])("a link with %s is refused", async (state) => {
    await db.exec(`update learning_join_links set ${state}`);
    expect(await as("stranger", (tx) => join(tx, code))).toBe(false);
    await db.exec("update learning_join_links set uses = 0, active = true, expires_at = now() + interval '1 day'");
  });
  it("a wrong code or a visitor is refused", async () => {
    expect(await as("stranger", (tx) => join(tx, "nope"))).toBe(false);
    await expect(as(null, (tx) => join(tx, code))).rejects.toThrow(/permission denied/);
  });
});

describe("what already existed", () => {
  it("a person can save and read only their own progress", async () => {
    await as("student", async (tx) => {
      await tx.query("insert into user_progress (user_id, module_slug, completed) values ($1,'encoding',true) on conflict (user_id, module_slug) do update set completed = true", [ids.student]);
      expect((await tx.query("select module_slug from user_progress")).rows).toHaveLength(1);
    });
    await expect(as("stranger", (tx) => tx.query("insert into user_progress (user_id, module_slug) values ($1,'x')", [ids.student]))).rejects.toThrow(/row-level security/);
  });
  it("a visitor can leave a message but not read any", async () => {
    await as(null, (tx) => tx.query("insert into contact_messages (name, email, message) values ('a','a@example.test','hello')"));
  });
});
