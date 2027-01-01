import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { beforeAll, describe, expect, it } from "vitest";
import { createLimiter, fromAnotherSite, visitorAddress } from "@/lib/leads/guard";

const at = (h: Record<string, string>) => fromAnotherSite(new Headers({ host: "site.test", ...h }));

describe("posts from other websites", () => {
  it.each([[{ origin: "https://evil.test" }], [{ origin: "null" }], [{ "sec-fetch-site": "cross-site" }], [{ "sec-fetch-site": "same-site" }], [{ origin: "https://site.test.evil.test" }]])("%j is refused", (h) => expect(at(h as Record<string, string>)).toBe(true));
  it.each([[{}], [{ origin: "https://site.test", "sec-fetch-site": "same-origin" }]])("%j is allowed", (h) => expect(at(h as Record<string, string>)).toBe(false));
});

describe("the limit for one visitor", () => {
  it("refuses the eleventh try, leaves others alone, and opens again later", () => {
    const allow = createLimiter(10, 1000);
    expect(Array.from({ length: 20 }, () => allow("a", 0)).filter(Boolean)).toHaveLength(10);
    expect(allow("b", 0)).toBe(true);
    expect(allow("a", 1001)).toBe(true);
  });
  it("forgets the oldest visitor rather than filling memory", () => {
    const allow = createLimiter(1, 1000, 2);
    for (const k of ["a", "b", "c"]) allow(k, 0);
    expect(allow("a", 0)).toBe(true);
    expect(allow("c", 0)).toBe(false);
  });
  it("ignores an address the visitor can make up", () => expect(visitorAddress(new Headers({ "x-forwarded-for": "1.2.3.4" }))).toBeNull());
});

describe("after every migration", () => {
  let db: PGlite;
  beforeAll(async () => {
    db = new PGlite();
    for (const f of ["local/supabase-stand-in.sql", "schema.sql", ...["002_table_access", "003_tutorials", "004_leads", "005_notifications", "008_portal", "009_plans", "010_assessments", "011_business"].map((n) => `migrations/${n}.sql`)])
      await db.exec(readFileSync(`supabase/${f}`, "utf8"));
    // The live project's older tables started with these.
    await db.exec("grant truncate, references, trigger on all tables in schema public to anon, authenticated");
    await db.exec(readFileSync("supabase/migrations/012_tidy_access.sql", "utf8"));
  }, 60_000);
  const yes = async (sql: string) => Object.values((await db.query<Record<string, boolean>>(`select ${sql}`)).rows[0])[0];

  it("nobody can empty a table or attach to one", async () => {
    expect((await db.query(`select c.relname, r.role, p.can from pg_class c, (values ('anon'),('authenticated')) r(role), (values ('truncate'),('references'),('trigger')) p(can)
      where c.relnamespace = 'public'::regnamespace and c.relkind = 'r' and has_table_privilege(r.role, c.oid, p.can)`)).rows).toEqual([]);
  });
  it("the unused message table takes nothing from visitors, and keeps what it holds", async () => {
    for (const role of ["anon", "authenticated"]) expect(await yes(`has_any_column_privilege('${role}', 'contact_messages', 'insert')`)).toBe(false);
    expect((await db.query("select * from contact_messages")).rows).toEqual([]);
  });
  it("a visitor cannot call the sign-up function, and signing up still makes an ordinary profile", async () => {
    for (const role of ["anon", "authenticated"]) expect(await yes(`has_function_privilege('${role}', 'public.handle_new_user()', 'execute')`)).toBe(false);
    const { rows: [{ id }] } = await db.query<{ id: string }>(`insert into auth.users (email, raw_user_meta_data) values ('n@example.test', '{"full_name":"New","role":"owner","plan":"premium"}') returning id`);
    expect((await db.query("select full_name from profiles where id = $1", [id])).rows).toEqual([{ full_name: "New" }]);
    expect((await db.query("select * from learning_members where user_id = $1", [id])).rows).toEqual([]);
  });
  it("the enquiry function is still the only way in", async () => {
    expect(await yes("has_function_privilege('anon', 'public.submit_lead(public.vertical,text,text,text,text,jsonb,text)', 'execute')")).toBe(true);
    expect(await yes("has_any_column_privilege('anon', 'leads', 'select') or has_any_column_privilege('anon', 'leads', 'insert')")).toBe(false);
  });
});
