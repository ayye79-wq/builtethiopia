import { pgTable, text, serial, integer, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { organizationsTable } from "./organizations";

export const organizationActivityTable = pgTable("organization_activity", {
  id: serial("id").primaryKey(),
  organizationId: integer("organization_id")
    .notNull()
    .references(() => organizationsTable.id),
  actorId: text("actor_id"),
  type: text("type", {
    enum: ["note", "status_change", "contact_added", "contact_updated", "email_sent", "call", "meeting", "other"],
  })
    .notNull()
    .default("note"),
  summary: text("summary").notNull(),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertOrganizationActivitySchema = createInsertSchema(organizationActivityTable).omit({
  id: true,
  createdAt: true,
});
export type InsertOrganizationActivity = z.infer<typeof insertOrganizationActivitySchema>;
export type OrganizationActivity = typeof organizationActivityTable.$inferSelect;
