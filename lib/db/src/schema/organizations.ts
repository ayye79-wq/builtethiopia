import { pgTable, text, serial, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { regionsTable } from "./regions";

export const organizationsTable = pgTable("organizations", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  type: text("type", {
    enum: ["ministry", "agency", "enterprise", "regional", "city", "university", "other"],
  }).notNull(),
  description: text("description").notNull(),
  website: text("website"),
  headquarters: text("headquarters"),
  establishedYear: integer("established_year"),
  logoUrl: text("logo_url"),
  // Verification & Partnership (future)
  isOfficialPartner: boolean("is_official_partner").notNull().default(false),
  hasOfficialContact: boolean("has_official_contact").notNull().default(false),
  verificationStatus: text("verification_status", {
    enum: ["unverified", "verified", "official_contact", "official_partner"],
  }).notNull().default("unverified"),
  // CRM fields (private — only exposed via authenticated /crm endpoints)
  acronym: text("acronym"),
  googleMapsLink: text("google_maps_link"),
  isActive: boolean("is_active").notNull().default(true),
  isPublic: boolean("is_public").notNull().default(true),
  city: text("city"),
  regionId: integer("region_id").references(() => regionsTable.id),
  tags: text("tags").array(),
  collaborationStatus: text("collaboration_status", {
    enum: [
      "not_contacted",
      "initial_contact",
      "awaiting_response",
      "responded",
      "meeting_scheduled",
      "active_collaboration",
      "dormant",
      "closed",
    ],
  }).notNull().default("not_contacted"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertOrganizationSchema = createInsertSchema(organizationsTable).omit({ id: true, createdAt: true });
export type InsertOrganization = z.infer<typeof insertOrganizationSchema>;
export type Organization = typeof organizationsTable.$inferSelect;
