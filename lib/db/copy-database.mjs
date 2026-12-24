/**
 * Copies every public table from DATABASE_URL to NEW_DATABASE_URL and compares them.
 * The source is only read. Tables must already exist in the target (drizzle-kit push).
 *   node --env-file=../../.env --env-file=../../new-database/.env copy-database.mjs check|copy|verify
 * copy refuses to run if the target already holds any rows.
 */
import pg from "pg";

const mode = process.argv[2] ?? "check";
// Neon's "-pooler" address can switch connections between statements; copy over the direct one.
const direct = (url) => url?.replace("-pooler.", ".");
const DATABASE_URL = direct(process.env.DATABASE_URL);
const NEW_DATABASE_URL = direct(process.env.NEW_DATABASE_URL);
if (!DATABASE_URL || !NEW_DATABASE_URL) throw new Error("Both database links are needed");
const host = (url) => new URL(url).hostname;
if (host(DATABASE_URL) === host(NEW_DATABASE_URL)) throw new Error("Both links point at the same database");
console.log(`from ${host(DATABASE_URL)}\nto   ${host(NEW_DATABASE_URL)}`);

const from = new pg.Client({ connectionString: DATABASE_URL });
const to = new pg.Client({ connectionString: NEW_DATABASE_URL });
const rows = async (c, text, values) => (await c.query(text, values)).rows;
const q = (name) => pg.escapeIdentifier(name);

const tables = async (c) =>
  (await rows(c, "select tablename from pg_tables where schemaname = 'public' order by 1")).map((r) => r.tablename);

const STRUCTURE = {
  columns: `select table_name || '.' || column_name || ' ' || udt_name || ' ' || is_nullable || ' ' || coalesce(column_default, '-') as v
            from information_schema.columns where table_schema = 'public'`,
  constraints: `select conrelid::regclass || ' ' || pg_get_constraintdef(oid) as v
                from pg_constraint where connamespace = 'public'::regnamespace and contype <> 'n'`,
  indexes: `select regexp_replace(indexdef, 'INDEX \\S+ ON', 'INDEX ON') as v from pg_indexes where schemaname = 'public'`,
  enums: `select t.typname || ':' || string_agg(e.enumlabel, ',' order by e.enumsortorder) as v
          from pg_type t join pg_enum e on e.enumtypid = t.oid group by t.typname`,
};

async function compareStructure() {
  let same = true;
  for (const [name, sql] of Object.entries(STRUCTURE)) {
    const a = (await rows(from, sql)).map((r) => r.v).sort();
    const b = (await rows(to, sql)).map((r) => r.v).sort();
    const missing = a.filter((v) => !b.includes(v));
    const extra = b.filter((v) => !a.includes(v));
    console.log(`${name}: ${a.length} original, ${b.length} new`);
    missing.forEach((v) => console.log(`  only in original: ${v}`));
    extra.forEach((v) => console.log(`  only in new: ${v}`));
    if (missing.length || extra.length) same = false;
  }
  return same;
}

const fingerprint = async (c, table) =>
  (await rows(c, `select count(*)::int as n, md5(coalesce(string_agg(j, ',' order by j collate "C"), '')) as h
                  from (select to_jsonb(t)::text as j from ${q(table)} t) s`))[0];

/** Parents before children, so foreign keys hold. */
async function inOrder(list) {
  const links = await rows(from, `select conrelid::regclass::text as child, confrelid::regclass::text as parent
                                  from pg_constraint where contype = 'f' and connamespace = 'public'::regnamespace`);
  const done = [];
  const left = new Set(list);
  while (left.size) {
    const ready = [...left].filter((t) => !links.some((l) => l.child === t && l.parent !== t && left.has(l.parent)));
    if (!ready.length) throw new Error("Tables refer to each other in a circle");
    ready.forEach((t) => { done.push(t); left.delete(t); });
  }
  return done;
}

async function copy(list) {
  for (const t of list) if ((await fingerprint(to, t)).n) throw new Error(`New table ${t} is not empty; nothing copied`);
  await to.query("begin");
  for (const t of await inOrder(list)) {
    const [{ data }] = await rows(from, `select coalesce(json_agg(t), '[]')::text as data from ${q(t)} t`);
    await to.query(`insert into ${q(t)} select * from json_populate_recordset(null::${q(t)}, $1::json)`, [data]);
    // Carry on numbering where the original left off.
    for (const s of await rows(to, `select column_name as c, pg_get_serial_sequence(quote_ident(table_name), column_name) as seq
                                    from information_schema.columns where table_schema = 'public' and table_name = $1`, [t])) {
      if (!s.seq) continue;
      const [{ last_value, is_called }] = await rows(from, `select last_value, is_called from ${s.seq}`);
      await to.query("select setval($1, $2, $3)", [s.seq, last_value, is_called]);
    }
  }
  await to.query("commit");
}

async function verify(list) {
  let same = true;
  for (const t of list) {
    const [a, b] = [await fingerprint(from, t), await fingerprint(to, t)];
    const ok = a.n === b.n && a.h === b.h;
    if (!ok) same = false;
    console.log(`${ok ? "same     " : "DIFFERENT"} ${t}: ${a.n} original, ${b.n} new`);
  }
  return same;
}

try {
  await Promise.all([from.connect(), to.connect()]);
  await from.query("begin transaction isolation level repeatable read read only");
  for (const c of [from, to]) await c.query("set timezone = 'UTC'");
  const list = await tables(from);
  if (mode === "check") {
    console.log(`original tables: ${list.length}, new tables: ${(await tables(to)).length}`);
    if ((await tables(to)).length) console.log((await compareStructure()) ? "Structure matches" : "Structure differs");
  } else if (mode === "copy" || mode === "verify") {
    if (!(await compareStructure())) throw new Error("Structure differs; nothing copied");
    if (mode === "copy") await copy(list);
    if (!(await verify(list))) throw new Error("Some tables differ");
    console.log("Everything matches");
  } else throw new Error(`Unknown mode ${mode}`);
} catch (err) {
  console.error(`Stopped: ${err.message}`);
  process.exitCode = 1;
} finally {
  await Promise.allSettled([from.end(), to.end()]);
}
