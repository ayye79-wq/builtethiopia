import { pgTable, text, serial, integer, boolean, real, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const projectsTable = pgTable("projects", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  categoryId: integer("category_id").notNull(),
  regionId: integer("region_id").notNull(),
  organizationId: integer("organization_id"),
  status: text("status", { enum: ["completed", "ongoing", "planned"] }).notNull(),
  description: text("description").notNull(),
  shortDescription: text("short_description"),
  latitude: real("latitude").notNull(),
  longitude: real("longitude").notNull(),
  imageUrl: text("image_url"),
  imageSourceUrl: text("image_source_url"),
  imageCredit: text("image_credit"),
  imageAltText: text("image_alt_text"),
  beforeImageUrl: text("before_image_url"),
  afterImageUrl: text("after_image_url"),
  featured: boolean("featured").notNull().default(false),
  investmentAmount: text("investment_amount"),
  completionYear: integer("completion_year"),
  historicalSignificance: text("historical_significance"),
  // Verification & Source Credibility
  verificationLevel: text("verification_level", {
    enum: ["official", "verified", "community", "research", "archived"],
  }).notNull().default("research"),
  verifiedAt: timestamp("verified_at", { withTimezone: true }),
  sourceOrganization: text("source_organization"),
  sourceLinks: text("source_links"),
  reviewedBy: text("reviewed_by"),
  updatedAt: timestamp("updated_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertProjectSchema = createInsertSchema(projectsTable).omit({ id: true, createdAt: true });
export type InsertProject = z.infer<typeof insertProjectSchema>;
export type Project = typeof projectsTable.$inferSelect;
