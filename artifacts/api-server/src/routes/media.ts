import { Router } from "express";
import { db, pressReleasesTable, mediaItemsTable, organizationsTable, regionsTable, projectsTable } from "@workspace/db";
import { eq, ilike, and, sql, type SQL } from "drizzle-orm";
import { MEDIA_TYPES, MEDIA_GALLERY_CATEGORIES } from "@workspace/db";
import type { MediaType, MediaGalleryCategory } from "@workspace/db";

const router = Router();

const prColumns = {
  id: pressReleasesTable.id,
  title: pressReleasesTable.title,
  slug: pressReleasesTable.slug,
  summary: pressReleasesTable.summary,
  organizationId: pressReleasesTable.organizationId,
  organizationName: sql<string | null>`(select name from organizations where id = ${pressReleasesTable.organizationId})`,
  regionId: pressReleasesTable.regionId,
  regionName: sql<string | null>`(select name from regions where id = ${pressReleasesTable.regionId})`,
  relatedProjectId: pressReleasesTable.relatedProjectId,
  relatedProjectName: sql<string | null>`(select name from projects where id = ${pressReleasesTable.relatedProjectId})`,
  publicationDate: pressReleasesTable.publicationDate,
  pdfUrl: pressReleasesTable.pdfUrl,
  language: pressReleasesTable.language,
  verificationLevel: pressReleasesTable.verificationLevel,
  featured: pressReleasesTable.featured,
  createdAt: pressReleasesTable.createdAt,
};

const mediaColumns = {
  id: mediaItemsTable.id,
  title: mediaItemsTable.title,
  slug: mediaItemsTable.slug,
  type: mediaItemsTable.type,
  category: mediaItemsTable.category,
  caption: mediaItemsTable.caption,
  credit: mediaItemsTable.credit,
  organizationId: mediaItemsTable.organizationId,
  organizationName: sql<string | null>`(select name from organizations where id = ${mediaItemsTable.organizationId})`,
  projectId: mediaItemsTable.projectId,
  projectName: sql<string | null>`(select name from projects where id = ${mediaItemsTable.projectId})`,
  regionId: mediaItemsTable.regionId,
  regionName: sql<string | null>`(select name from regions where id = ${mediaItemsTable.regionId})`,
  dateTaken: mediaItemsTable.dateTaken,
  imageUrl: mediaItemsTable.imageUrl,
  thumbnailUrl: mediaItemsTable.thumbnailUrl,
  videoUrl: mediaItemsTable.videoUrl,
  videoEmbedUrl: mediaItemsTable.videoEmbedUrl,
  usageRights: mediaItemsTable.usageRights,
  verificationLevel: mediaItemsTable.verificationLevel,
  featured: mediaItemsTable.featured,
  createdAt: mediaItemsTable.createdAt,
};

router.get("/media/press-releases", async (req, res) => {
  try {
    const search = typeof req.query.search === "string" ? req.query.search : undefined;
    const orgParam = req.query.organization;
    const organizationId = orgParam && !isNaN(Number(orgParam)) ? Number(orgParam) : undefined;
    const regionParam = req.query.region;
    const regionId = regionParam && !isNaN(Number(regionParam)) ? Number(regionParam) : undefined;
    const featured = req.query.featured === "true" ? true : undefined;

    const conditions: SQL[] = [];
    if (search) conditions.push(ilike(pressReleasesTable.title, `%${search}%`));
    if (organizationId !== undefined) conditions.push(eq(pressReleasesTable.organizationId, organizationId));
    if (regionId !== undefined) conditions.push(eq(pressReleasesTable.regionId, regionId));
    if (featured) conditions.push(eq(pressReleasesTable.featured, true));

    const rows = await db
      .select(prColumns)
      .from(pressReleasesTable)
      .where(conditions.length ? and(...conditions) : undefined)
      .orderBy(sql`${pressReleasesTable.publicationDate} desc`);

    res.json(rows);
  } catch (err) {
    req.log.error(err);
    res.status(400).json({ error: "Bad request" });
  }
});

router.get("/media/press-releases/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) return void res.status(400).json({ error: "Invalid id" });

    const [row] = await db
      .select({
        ...prColumns,
        content: pressReleasesTable.content,
        organizationSlug: sql<string | null>`(select slug from organizations where id = ${pressReleasesTable.organizationId})`,
      })
      .from(pressReleasesTable)
      .where(eq(pressReleasesTable.id, id))
      .limit(1);

    if (!row) return void res.status(404).json({ error: "Not found" });
    res.json(row);
  } catch (err) {
    req.log.error(err);
    res.status(400).json({ error: "Bad request" });
  }
});

router.get("/media/gallery", async (req, res) => {
  try {
    const typeParam = typeof req.query.type === "string" ? req.query.type : undefined;
    const type = MEDIA_TYPES.includes(typeParam as MediaType) ? (typeParam as MediaType) : undefined;
    const catParam = typeof req.query.category === "string" ? req.query.category : undefined;
    const category = MEDIA_GALLERY_CATEGORIES.includes(catParam as MediaGalleryCategory) ? (catParam as MediaGalleryCategory) : undefined;
    const projectParam = req.query.project;
    const projectId = projectParam && !isNaN(Number(projectParam)) ? Number(projectParam) : undefined;
    const regionParam = req.query.region;
    const regionId = regionParam && !isNaN(Number(regionParam)) ? Number(regionParam) : undefined;
    const featured = req.query.featured === "true" ? true : undefined;

    const conditions: SQL[] = [];
    if (type) conditions.push(eq(mediaItemsTable.type, type));
    if (category) conditions.push(eq(mediaItemsTable.category, category));
    if (projectId !== undefined) conditions.push(eq(mediaItemsTable.projectId, projectId));
    if (regionId !== undefined) conditions.push(eq(mediaItemsTable.regionId, regionId));
    if (featured) conditions.push(eq(mediaItemsTable.featured, true));

    const rows = await db
      .select(mediaColumns)
      .from(mediaItemsTable)
      .where(conditions.length ? and(...conditions) : undefined)
      .orderBy(sql`${mediaItemsTable.createdAt} desc`);

    res.json(rows);
  } catch (err) {
    req.log.error(err);
    res.status(400).json({ error: "Bad request" });
  }
});

export default router;
