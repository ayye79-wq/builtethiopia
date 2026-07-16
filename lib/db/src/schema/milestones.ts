import { pgTable, text, serial, integer, real, timestamp, date } from "drizzle-orm/pg-core";
import { projectsTable } from "./projects";

export const MILESTONE_TYPES = [
  "announcement", "planning", "funding", "groundbreaking",
  "construction_start", "progress", "near_completion", "completed",
  "opening", "government_visit", "expansion", "renovation", "other",
] as const;
export type MilestoneType = (typeof MILESTONE_TYPES)[number];

export const projectMilestonesTable = pgTable("project_milestones", {
  id: serial("id").primaryKey(),
  projectId: integer("project_id").notNull().references(() => projectsTable.id, { onDelete: "cascade" }),

  milestoneDate: date("milestone_date").notNull(),
  title: text("title").notNull(),
  description: text("description"),
  milestoneType: text("milestone_type", { enum: MILESTONE_TYPES }).notNull().default("other"),
  progressPercentage: real("progress_percentage"),

  sourceUrl: text("source_url"),
  photoLinks: text("photo_links"),
  videoLinks: text("video_links"),
  documentLinks: text("document_links"),
  relatedArticleUrl: text("related_article_url"),
  officialSource: text("official_source"),

  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type ProjectMilestone = typeof projectMilestonesTable.$inferSelect;
export type InsertProjectMilestone = typeof projectMilestonesTable.$inferInsert;
