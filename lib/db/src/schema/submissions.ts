import { pgTable, text, serial, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const submissionsTable = pgTable("submissions", {
  id: serial("id").primaryKey(),

  // Contact
  orgName: text("org_name").notNull(),
  contactPerson: text("contact_person").notNull(),
  officialTitle: text("official_title").notNull(),
  email: text("email").notNull(),
  phone: text("phone"),
  institutionType: text("institution_type").notNull(),

  // Project
  projectName: text("project_name").notNull(),
  projectCategory: text("project_category").notNull(),
  region: text("region").notNull(),
  city: text("city"),
  projectStatus: text("project_status").notNull(),
  shortDescription: text("short_description").notNull(),
  fullDetails: text("full_details").notNull(),

  // Sources
  sourceType: text("source_type").notNull(),
  sourceLink: text("source_link"),
  documentLink: text("document_link"),
  photoLinks: text("photo_links"),

  // Confirmations
  permissionConfirmed: boolean("permission_confirmed").notNull().default(false),
  accuracyConfirmed: boolean("accuracy_confirmed").notNull().default(false),

  // Review
  reviewStatus: text("review_status", {
    enum: ["new", "under_review", "needs_clarification", "approved", "rejected", "published", "archived"],
  }).notNull().default("new"),
  adminNotes: text("admin_notes"),

  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertSubmissionSchema = createInsertSchema(submissionsTable).omit({
  id: true, reviewStatus: true, adminNotes: true, createdAt: true, updatedAt: true,
});
export type InsertSubmission = z.infer<typeof insertSubmissionSchema>;
export type Submission = typeof submissionsTable.$inferSelect;
