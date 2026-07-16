import { pgTable, text, serial, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const pressReleasesTable = pgTable("press_releases", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  slug: text("slug").notNull().unique(),
  summary: text("summary"),
  content: text("content"),
  organizationId: integer("organization_id"),
  regionId: integer("region_id"),
  relatedProjectId: integer("related_project_id"),
  publicationDate: text("publication_date").notNull(),
  pdfUrl: text("pdf_url"),
  language: text("language").notNull().default("en"),
  verificationLevel: text("verification_level", {
    enum: ["official", "verified", "community", "research", "archived"],
  }).notNull().default("verified"),
  featured: boolean("featured").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertPressReleaseSchema = createInsertSchema(pressReleasesTable).omit({ id: true, createdAt: true });
export type InsertPressRelease = z.infer<typeof insertPressReleaseSchema>;
export type PressRelease = typeof pressReleasesTable.$inferSelect;
