import { pgTable, text, serial, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const DOCUMENT_CATEGORIES = [
  "master_plan",
  "strategic_plan",
  "project_report",
  "annual_report",
  "eia",
  "feasibility_study",
  "procurement",
  "tender",
  "contract",
  "press_release",
  "official_statement",
  "budget",
  "map",
  "engineering_drawing",
  "policy",
  "investment_guide",
  "research_paper",
  "statistical_report",
  "urban_plan",
  "transportation_plan",
  "water_energy_plan",
  "housing_plan",
  "tourism_document",
  "other",
] as const;

export type DocumentCategory = (typeof DOCUMENT_CATEGORIES)[number];

export const documentsTable = pgTable("documents", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  documentId: text("document_id").unique(),
  slug: text("slug").notNull().unique(),
  description: text("description"),
  category: text("category", { enum: DOCUMENT_CATEGORIES }).notNull().default("other"),
  organizationId: integer("organization_id"),
  relatedProjectIds: text("related_project_ids"),
  regionId: integer("region_id"),
  publicationDate: text("publication_date"),
  language: text("language").notNull().default("en"),
  fileType: text("file_type"),
  fileSize: text("file_size"),
  fileUrl: text("file_url"),
  sourceUrl: text("source_url"),
  verificationLevel: text("verification_level", {
    enum: ["official", "verified", "community", "research", "archived"],
  }).notNull().default("research"),
  verifiedAt: timestamp("verified_at", { withTimezone: true }),
  reviewedBy: text("reviewed_by"),
  featured: boolean("featured").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }),
});

export const insertDocumentSchema = createInsertSchema(documentsTable).omit({ id: true, createdAt: true });
export type InsertDocument = z.infer<typeof insertDocumentSchema>;
export type Document = typeof documentsTable.$inferSelect;
