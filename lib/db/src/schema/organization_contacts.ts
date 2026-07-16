import { pgTable, text, serial, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { organizationsTable } from "./organizations";

export const organizationContactsTable = pgTable("organization_contacts", {
  id: serial("id").primaryKey(),
  organizationId: integer("organization_id")
    .notNull()
    .references(() => organizationsTable.id),
  fullName: text("full_name").notNull(),
  position: text("position"),
  department: text("department"),
  email: text("email"),
  phone: text("phone"),
  mobile: text("mobile"),
  linkedin: text("linkedin"),
  preferredContactMethod: text("preferred_contact_method", {
    enum: ["email", "phone", "mobile", "linkedin", "in_person"],
  }),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }),
  createdBy: text("created_by"),
});

export const insertOrganizationContactSchema = createInsertSchema(organizationContactsTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertOrganizationContact = z.infer<typeof insertOrganizationContactSchema>;
export type OrganizationContact = typeof organizationContactsTable.$inferSelect;
