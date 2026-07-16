---
name: Zod .parse() throws on raw Drizzle Date fields
description: Why validating raw Drizzle query results with a generated Zod response schema fails on timestamp columns, and the fix.
---

Drizzle ORM returns JS `Date` instances for `timestamp`/`date` columns. Generated Zod response schemas (from the OpenAPI spec, via `drizzle-zod`/Orval codegen) typically type dates as ISO strings (`z.string()` with a date format), since that's what actually goes over the wire as JSON.

If a route handler calls `SomeResponseSchema.parse(rawDrizzleRow)` directly (i.e. validates *before* JSON serialization), it throws `ZodError: Expected string, received date` on any timestamp field (`createdAt`, `updatedAt`, `lastActiveAt`, etc.).

Routes that skip explicit `.parse()` and just call `res.json(rows)` don't hit this, because Express's `JSON.stringify` auto-converts `Date` to ISO string during serialization — the mismatch only surfaces when validation happens on the pre-serialized object.

**Why:** Hit this building CRM routes that validate output with `.parse()` for extra safety (unlike sibling public routes that just `res.json()` directly).

**How to apply:** If a route validates raw DB rows against a response schema, serialize first — e.g. `JSON.parse(JSON.stringify(row))` round-trip (converts Dates to ISO strings) — then `.parse()` the serialized value, not the raw Drizzle result.
