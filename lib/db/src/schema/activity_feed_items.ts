import { pgTable, text, serial, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { projectsTable } from "./projects";
import { organizationsTable } from "./organizations";

export const activityFeedItemsTable = pgTable("activity_feed_items", {
  id: serial("id").primaryKey(),
  type: text("type", {
    enum: [
      "new_project",
      "org_verified",
      "construction_update",
      "investment_announced",
      "satellite_update",
      "project_completed",
      "other",
    ],
  }).notNull(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  relatedProjectId: integer("related_project_id").references(() => projectsTable.id),
  relatedOrganizationId: integer("related_organization_id").references(() => organizationsTable.id),
  isPublic: boolean("is_public").notNull().default(true),
  createdBy: text("created_by"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertActivityFeedItemSchema = createInsertSchema(activityFeedItemsTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertActivityFeedItem = z.infer<typeof insertActivityFeedItemSchema>;
export type ActivityFeedItem = typeof activityFeedItemsTable.$inferSelect;
