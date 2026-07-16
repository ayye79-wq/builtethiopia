import { pgTable, text, serial, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const MEDIA_TYPES = ["photo", "video", "drone_footage", "ceremony", "interview"] as const;
export type MediaType = (typeof MEDIA_TYPES)[number];

export const MEDIA_GALLERY_CATEGORIES = [
  "infrastructure",
  "roads",
  "railways",
  "airports",
  "housing",
  "hospitals",
  "schools",
  "energy",
  "industrial_parks",
  "parks",
  "government_buildings",
  "tourism",
  "other",
] as const;
export type MediaGalleryCategory = (typeof MEDIA_GALLERY_CATEGORIES)[number];

export const mediaItemsTable = pgTable("media_items", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  slug: text("slug").notNull().unique(),
  type: text("type", { enum: MEDIA_TYPES }).notNull().default("photo"),
  category: text("category", { enum: MEDIA_GALLERY_CATEGORIES }).notNull().default("infrastructure"),
  caption: text("caption"),
  credit: text("credit"),
  organizationId: integer("organization_id"),
  projectId: integer("project_id"),
  regionId: integer("region_id"),
  dateTaken: text("date_taken"),
  imageUrl: text("image_url"),
  thumbnailUrl: text("thumbnail_url"),
  videoUrl: text("video_url"),
  videoEmbedUrl: text("video_embed_url"),
  usageRights: text("usage_rights").notNull().default("all_rights_reserved"),
  verificationLevel: text("verification_level", {
    enum: ["official", "verified", "community", "research", "archived"],
  }).notNull().default("verified"),
  featured: boolean("featured").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertMediaItemSchema = createInsertSchema(mediaItemsTable).omit({ id: true, createdAt: true });
export type InsertMediaItem = z.infer<typeof insertMediaItemSchema>;
export type MediaItem = typeof mediaItemsTable.$inferSelect;
