// A tiny stand-in for Supabase, used only by the portal test. It runs the real migrations and access rules on an
// empty Postgres in memory, and answers the few kinds of request the portal makes. Any password is accepted.
import { createServer } from "node:http";
import { readdirSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";

const PORT = Number(process.env.PORT || 54329);
const db = new PGlite();
const run = (file) => db.exec(readFileSync(`supabase/${file}`, "utf8"));
await run("local/supabase-stand-in.sql");
await run("schema.sql");
for (const file of readdirSync("supabase/migrations").sort()) await run(`migrations/${file}`);

const person = async (email, name) => (await db.query("insert into auth.users (email, raw_user_meta_data) values ($1,$2) on conflict (email) do update set email = excluded.email returning id, email, raw_user_meta_data as user_metadata", [email, { full_name: name }])).rows[0];
const tutor = await person("tutor@example.test", "Test Tutor");
await db.query("insert into learning_members (user_id, role) values ($1, 'owner')", [tutor.id]);

const PARENT = { course_lessons: ["courses", "course_id"], lesson_files: ["course_lessons", "lesson_id"] };
const name = (v) => { if (!/^[a-z_]+$/.test(v)) throw new Error(`bad name ${v}`); return `"${v}"`; };
const token = (id) => ["{}", JSON.stringify({ sub: id, exp: Math.floor(Date.now() / 1000) + 3600, role: "authenticated" }), "x"].map((p) => Buffer.from(p).toString("base64url")).join(".");
const session = (user) => ({ access_token: token(user.id), token_type: "bearer", expires_in: 3600, expires_at: Math.floor(Date.now() / 1000) + 3600, refresh_token: user.id, user: { ...user, aud: "authenticated", role: "authenticated", app_metadata: {}, created_at: new Date().toISOString() } });
const idFrom = (req) => { try { return JSON.parse(Buffer.from(req.headers.authorization.split(".")[1], "base64url")).sub ?? null; } catch { return null; } };

/** Splits "a, b(c, d)" at its outer commas. */
function parts(text) {
  const out = []; let depth = 0, from = 0;
  for (let i = 0; i <= text.length; i++) {
    if (text[i] === "(") depth++;
    if (text[i] === ")") depth--;
    if (i === text.length || (text[i] === "," && !depth)) { out.push(text.slice(from, i).trim()); from = i + 1; }
  }
  return out.filter(Boolean);
}
const order = (text, t) => (text ? ` order by ${text.split(",").map((o) => { const [c, way] = o.split("."); return `${t}.${name(c)} ${way === "desc" ? "desc" : "asc"}`; }).join(", ")}` : "");
function columns(table, select, url) {
  return parts(select).map((part) => {
    const nested = part.match(/^(\w+)\((.*)\)$/s);
    if (!nested) return part === "*" ? `${name(table)}.*` : `${name(table)}.${name(part)}`;
    const [, child, inside] = nested, [parent, key] = PARENT[child];
    if (parent !== table) throw new Error(`no link from ${table} to ${child}`);
    const from = `from public.${name(child)} where ${name(child)}.${name(key)} = ${name(table)}.id`;
    // Like the real service, counting needs the right to read the whole row.
    return inside === "count" ? `(select json_build_array(json_build_object('count', count(${name(child)}))) ${from}) as ${name(child)}`
      : `(select coalesce(json_agg(r), '[]') from (select ${columns(child, inside, url)} ${from}${order(url.searchParams.get(`${child}.order`), name(child))}) r) as ${name(child)}`;
  }).join(", ");
}

async function rest(req, url, body) {
  const who = idFrom(req);
  return db.transaction(async (tx) => {
    if (who) await tx.query("select set_config('request.jwt.claim.sub', $1, true)", [who]);
    await tx.exec(`set local role ${who ? "authenticated" : "anon"}`);
    const [, , , first, second] = url.pathname.split("/");
    if (first === "rpc") {
      const many = (await tx.query("select proretset as many from pg_proc where proname = $1", [second])).rows[0]?.many;
      const keys = Object.keys(body ?? {});
      const { rows } = await tx.query(`select * from public.${name(second)}(${keys.map((k, i) => `${name(k)} => $${i + 1}`).join(", ")})`, keys.map((k) => body[k]));
      return many ? rows : Object.values(rows[0])[0];
    }
    const table = name(first), values = [], where = [];
    for (const [key, v] of url.searchParams) {
      if (["select", "order", "limit", "columns", "on_conflict"].includes(key) || key.includes(".")) continue;
      const [, op, value] = v.match(/^(eq|gt|is)\.(.*)$/s);
      if (op === "is") { if (value !== "null") throw new Error(`is.${value}`); where.push(`${table}.${name(key)} is null`); continue; }
      values.push(value);
      where.push(`${table}.${name(key)} ${op === "eq" ? "=" : ">"} $${values.length}`);
    }
    const filter = where.length ? ` where ${where.join(" and ")}` : "", select = url.searchParams.get("select");
    const back = select ? ` returning ${columns(first, select, url)}` : "";
    if (req.method === "GET") return (await tx.query(`select ${columns(first, select ?? "*", url)} from public.${table}${filter}${order(url.searchParams.get("order"), table)} limit ${Number(url.searchParams.get("limit")) || 1000}`, values)).rows;
    if (req.method === "DELETE") return (await tx.query(`delete from public.${table}${filter}${back}`, values)).rows;
    const many = Array.isArray(body), given = Object.keys(many ? body[0] : body).map(name);
    values.push(many ? JSON.stringify(body) : body);
    const record = `jsonb_populate_record${many ? "set" : ""}(null::public.${table}, $${values.length}) r`;
    if (req.method === "POST") return (await tx.query(`insert into public.${table} (${given}) select ${given.map((g) => `r.${g}`)} from ${record}${back}`, values)).rows;
    return (await tx.query(`update public.${table} set ${given.map((g) => `${g} = r.${g}`)} from ${record}${filter}${back}`, values)).rows;
  });
}

createServer(async (req, res) => {
  const reply = (status, data) => { res.writeHead(status, { "content-type": "application/json", "access-control-allow-origin": req.headers.origin ?? "*", "access-control-allow-headers": req.headers["access-control-request-headers"] ?? "*", "access-control-allow-methods": "*" }); res.end(data === undefined ? "" : JSON.stringify(data)); };
  if (req.method === "OPTIONS") return reply(200);
  const url = new URL(req.url, "http://x"), chunks = [];
  for await (const c of req) chunks.push(c);
  const body = chunks.length ? JSON.parse(Buffer.concat(chunks)) : null;
  try {
    if (url.pathname === "/") return reply(200, "ready");
    if (url.pathname === "/auth/v1/signup") return reply(200, session(await person(body.email, body.data?.full_name)));
    if (url.pathname === "/auth/v1/token") {
      const user = (await db.query("select id, email, raw_user_meta_data as user_metadata from auth.users where email = $1 or id::text = $2", [body.email ?? "", body.refresh_token ?? ""])).rows[0];
      return user ? reply(200, session(user)) : reply(400, { code: 400, error_code: "invalid_credentials", msg: "Invalid login credentials" });
    }
    if (url.pathname === "/auth/v1/user") {
      const user = (await db.query("select id, email, raw_user_meta_data as user_metadata from auth.users where id::text = $1", [idFrom(req)])).rows[0];
      return user ? reply(200, session(user).user) : reply(401, { code: 401, msg: "No session" });
    }
    if (url.pathname === "/auth/v1/recover") return reply(200, {});
    if (url.pathname === "/auth/v1/logout") return reply(204);
    const rows = await rest(req, url, body);
    if (!req.headers.accept?.includes("vnd.pgrst.object")) return reply(200, rows);
    return rows.length === 1 ? reply(200, rows[0]) : reply(406, { code: "PGRST116", message: "Not one row", details: `The result contains ${rows.length} rows` });
  } catch (e) {
    console.error(req.method, req.url, e.message);
    reply(400, { code: e.code ?? "XX000", message: e.message, details: null, hint: null });
  }
}).listen(PORT, () => console.log(`Stand-in database ready on ${PORT}`));
