import { readdirSync, readFileSync } from "node:fs";
import { PGlite, type Transaction } from "@electric-sql/pglite";
import { beforeAll, describe, expect, it } from "vitest";

// What migration 013 adds, tried as each kind of person on an empty Postgres.
let db: PGlite;
const ids: Record<string, string> = {}, shops: Record<string, string> = {}, lessons: Record<string, string> = {}, slots: string[] = [];
class Undo extends Error {}
const one = async (sql: string, args: unknown[] = []) => Object.values((await db.query<Record<string, string>>(sql, args)).rows[0])[0];

beforeAll(async () => {
  db = new PGlite();
  for (const file of ["local/supabase-stand-in.sql", "schema.sql", ...readdirSync("supabase/migrations").sort().map((f) => `migrations/${f}`)]) await db.exec(readFileSync(`supabase/${file}`, "utf8"));
  for (const who of ["owner", "student", "engineer", "shop", "rival"]) ids[who] = await one("insert into auth.users (email, raw_user_meta_data) values ($1, $2) returning id", [`${who}@example.test`, { full_name: who }]);
  await db.query("insert into learning_members (user_id, role) values ($1,'owner')", [ids.owner]);
  await db.query("insert into course_access values ($1,'learning','basic'), ($2,'simulation','basic')", [ids.student, ids.engineer]);
  for (const which of ["learning", "simulation"]) {
    const course = await one("insert into courses (title, published, programme) values ($1::text, true, $1::text::programme) returning id", [which]);
    lessons[which] = await one("insert into course_lessons (course_id, title, published) values ($1,$2,true) returning id", [course, which]);
  }
  for (const who of ["shop", "rival"]) shops[who] = await one("insert into businesses (user_id, name, sells) values ($1,$2,'bags') returning id", [ids[who], who]);
  for (const hours of ["-3", "24", "48"]) slots.push(await one("insert into meetings (starts_at, join_url) values (now() + $1::interval, 'https://meet.test/a') returning id", [`${hours} hours`]));
}, 60_000);

type Me = (who: string) => Promise<unknown>;
/** Runs as one person, who can hand over to another, then puts everything back. */
async function as<T>(who: string, work: (tx: Transaction, me: Me) => Promise<T>): Promise<T> {
  let result: T;
  await db.transaction(async (tx) => {
    const me: Me = (w) => tx.query("select set_config('request.jwt.claim.sub', $1, true)", [ids[w]]);
    await me(who); await tx.exec("set local role authenticated");
    result = await work(tx, me);
    throw new Undo();
  }).catch((e) => { if (!(e instanceof Undo)) throw e; });
  return result!;
}
const rows = (who: string, sql: string) => as(who, async (tx) => (await tx.query<Record<string, unknown>>(sql)).rows);
const refused = (who: string, sql: string) => expect(rows(who, sql), sql).rejects.toThrow(/permission denied|row-level security/);
const value = async (tx: Transaction, sql: string) => Object.values((await tx.query<Record<string, unknown>>(sql)).rows[0])[0];

describe("each school keeps its own people and questions", () => {
  it("the owner sees them apart, and nobody else sees them", async () => {
    await as("student", async (tx, me) => {
      await tx.query(`insert into lesson_questions (lesson_id, body) values ('${lessons.learning}','Why heat?')`);
      await me("engineer"); await tx.query(`insert into lesson_questions (lesson_id, body) values ('${lessons.simulation}','Why mesh?')`);
      expect((await tx.query("select body from my_questions('simulation')")).rows).toEqual([{ body: "Why mesh?" }]);
      expect((await tx.query("select body from my_questions('learning')")).rows).toEqual([]);
      for (const f of ["list_people('learning')", "list_questions('simulation')", "list_enquiries('learning')", "admin_counts()", "list_clients()"]) expect((await tx.query(`select * from ${f}`)).rows, f).toEqual([]);
      await me("owner");
      expect((await tx.query("select full_name from list_people('learning')")).rows).toEqual([{ full_name: "student" }]);
      expect((await tx.query("select full_name from list_people('simulation')")).rows).toEqual([{ full_name: "engineer" }]);
      expect((await tx.query("select body from list_questions('simulation')")).rows).toEqual([{ body: "Why mesh?" }]);
      expect((await tx.query("select area, questions from admin_counts() order by area")).rows).toEqual([{ area: "solutions", questions: 0 }, { area: "learning", questions: 1 }, { area: "scaleup", questions: 0 }, { area: "simulation_mastery", questions: 1 }]);
    });
  });
  it("entering a school gives Free, and never lowers or raises a plan", async () => {
    await as("student", async (tx) => {
      await tx.query("select enter_programme('learning'), enter_programme('simulation'), enter_programme('scaleup')");
      expect((await tx.query("select programme, plan from course_access order by programme")).rows).toEqual([{ programme: "learning", plan: "basic" }, { programme: "simulation", plan: "free" }]);
    });
  });
});

describe("enquiries", () => {
  it("go to one organisation, and only the owner marks them", async () => {
    await as("student", async (tx, me) => {
      await tx.query("select submit_lead('scaleup','Ada','a@example.test',null,'Hello there','{}','/scaleup')");
      await me("owner");
      expect((await tx.query("select * from list_enquiries('learning')")).rows).toEqual([]);
      const { id } = (await tx.query<{ id: string }>("select id from list_enquiries('scaleup')")).rows[0];
      await me("student"); expect(await value(tx, `select set_enquiry('${id}','closed')`)).toBe(false);
      await me("owner"); expect(await value(tx, `select set_enquiry('${id}','closed')`)).toBe(true);
      expect(await value(tx, "select enquiries from admin_counts() where area = 'scaleup'")).toBe(0);
    });
  });
});

describe("working with a business", () => {
  it("only ScaleUp moves the stage, and the checklist is added once", async () => {
    const move = `select set_stage('${shops.shop}','organise',array['One list','A price list'])`;
    expect(await rows("shop", move)).toEqual([{ set_stage: false }]);
    await refused("shop", "update businesses set stage = 'scale'");
    await as("owner", async (tx, me) => {
      await tx.query(move); await tx.query(move); await me("shop");
      expect(await value(tx, "select stage from businesses")).toBe("organise");
      expect((await tx.query("select title from business_tasks where stage = 'organise' order by title")).rows).toEqual([{ title: "A price list" }, { title: "One list" }]);
    });
  });
  it("messages stay between the two, and a business cannot write as ScaleUp", async () => {
    await as("shop", async (tx, me) => {
      await tx.query("insert into business_messages (body) values ('Can you help?')");
      await me("rival"); expect((await tx.query("select * from business_messages")).rows).toEqual([]);
      await me("owner"); expect(await value(tx, "select waiting from list_clients() where name = 'shop'")).toBe(true);
      await tx.query(`insert into business_messages (business_id, body) values ('${shops.shop}','Yes')`);
      await me("shop"); expect((await tx.query("select body, from_scaleup from business_messages order by from_scaleup")).rows).toEqual([{ body: "Can you help?", from_scaleup: false }, { body: "Yes", from_scaleup: true }]);
    });
    await refused("shop", "insert into business_messages (body, from_scaleup) values ('Pay here', true)");
    await refused("rival", `insert into business_messages (business_id, body) values ('${shops.shop}','x')`);
    await refused("student", "insert into business_messages (body) values ('x')");
    await expect(as("shop", async (tx) => { for (let i = 0; i < 21; i++) await tx.query("insert into business_messages (body) values ('x')"); })).rejects.toThrow(/too_many/);
  });
  it("a time is booked once, its link shows only to who booked it, and Free has one meeting", async () => {
    expect(await rows("student", "select * from list_free_slots()")).toEqual([]);
    for (const sql of ["insert into meetings (starts_at, join_url) values (now(),'https://x.test')", "update meetings set business_id = private.my_business()"]) await refused("shop", sql);
    await as("shop", async (tx, me) => {
      const book = (i: number) => value(tx, `select book_meeting('${slots[i]}','Orders')`);
      expect((await tx.query("select * from list_free_slots()")).rows).toHaveLength(2);
      expect((await tx.query("select * from meetings")).rows).toEqual([]);
      expect([await book(0), await book(1), await book(2)]).toEqual(["taken", "booked", "one_at_a_time"]);
      expect((await tx.query("select join_url, topic from meetings")).rows).toEqual([{ join_url: "https://meet.test/a", topic: "Orders" }]);
      await me("rival"); expect(await book(1)).toBe("taken"); expect(await value(tx, `select cancel_meeting('${slots[1]}')`)).toBe(false);
      expect((await tx.query("select * from meetings")).rows).toEqual([]);
      await me("shop"); expect(await value(tx, `select cancel_meeting('${slots[1]}')`)).toBe(true); expect(await book(2)).toBe("booked");
      await tx.exec("reset role"); await tx.query(`update meetings set starts_at = now() - interval '5 days' where id = '${slots[2]}'`); await tx.exec("set local role authenticated");
      expect(await book(1)).toBe("plan");
      await tx.exec("reset role"); await tx.query("update businesses set plan = 'basic'"); await tx.exec("set local role authenticated");
      expect(await book(1)).toBe("booked");
    });
  });
  it("notices are queued for the right person, without repeating, and nobody can read or write the queue", async () => {
    await as("shop", async (tx, me) => {
      await tx.query("insert into business_messages (body) values ('One'), ('Two')");
      await tx.query(`select book_meeting('${slots[1]}','')`);
      await me("owner"); await tx.query(`update meetings set cancelled = true where id = '${slots[1]}'`);
      await tx.exec("reset role");
      expect((await tx.query("select payload ->> 'template' as what, user_id from notifications_outbox order by what")).rows).toEqual([
        { what: "meeting_booked", user_id: null }, { what: "meeting_off", user_id: ids.shop }, { what: "meeting_yours", user_id: ids.shop }, { what: "message_sent", user_id: null }]);
    });
    await refused("shop", "select * from notifications_outbox");
    await refused("shop", "select private.tell(null,'x','learning')");
  });
});
