import { Router } from "express";
import { db, documentsTable, organizationsTable, regionsTable } from "@workspace/db";
import { eq, ilike, and, sql, type SQL } from "drizzle-orm";
import { DOCUMENT_CATEGORIES } from "@workspace/db";
import type { DocumentCategory } from "@workspace/db";

const router = Router();

const docColumns = {
  id: documentsTable.id,
  title: documentsTable.title,
  documentId: documentsTable.documentId,
  slug: documentsTable.slug,
  description: documentsTable.description,
  category: documentsTable.category,
  organizationId: documentsTable.organizationId,
  organizationName: sql<string | null>`(
    select name from organizations where id = ${documentsTable.organizationId}
  )`,
  regionId: documentsTable.regionId,
  regionName: sql<string | null>`(
    select name from regions where id = ${documentsTable.regionId}
  )`,
  publicationDate: documentsTable.publicationDate,
  language: documentsTable.language,
  fileType: documentsTable.fileType,
  fileSize: documentsTable.fileSize,
  fileUrl: documentsTable.fileUrl,
  sourceUrl: documentsTable.sourceUrl,
  verificationLevel: documentsTable.verificationLevel,
  verifiedAt: documentsTable.verifiedAt,
  reviewedBy: documentsTable.reviewedBy,
  featured: documentsTable.featured,
  createdAt: documentsTable.createdAt,
  updatedAt: documentsTable.updatedAt,
};

router.get("/documents", async (req, res) => {
  try {
    const search = typeof req.query.search === "string" ? req.query.search : undefined;
    const categoryParam = typeof req.query.category === "string" ? req.query.category : undefined;
    const category = DOCUMENT_CATEGORIES.includes(categoryParam as DocumentCategory)
      ? (categoryParam as DocumentCategory)
      : undefined;
    const orgParam = req.query.organization;
    const organizationId = orgParam && !isNaN(Number(orgParam)) ? Number(orgParam) : undefined;
    const regionParam = req.query.region;
    const regionId = regionParam && !isNaN(Number(regionParam)) ? Number(regionParam) : undefined;
    const yearParam = req.query.year;
    const year = yearParam && !isNaN(Number(yearParam)) ? Number(yearParam) : undefined;
    const language = typeof req.query.language === "string" ? req.query.language : undefined;
    const featured = req.query.featured === "true" ? true : undefined;

    const conditions: SQL[] = [];

    if (search) {
      conditions.push(ilike(documentsTable.title, `%${search}%`));
    }
    if (category) {
      conditions.push(eq(documentsTable.category, category));
    }
    if (organizationId !== undefined) {
      conditions.push(eq(documentsTable.organizationId, organizationId));
    }
    if (regionId !== undefined) {
      conditions.push(eq(documentsTable.regionId, regionId));
    }
    if (year !== undefined) {
      conditions.push(sql`extract(year from ${documentsTable.publicationDate}::date) = ${year}`);
    }
    if (language) {
      conditions.push(eq(documentsTable.language, language));
    }
    if (featured) {
      conditions.push(eq(documentsTable.featured, true));
    }

    const docs = await db
      .select(docColumns)
      .from(documentsTable)
      .where(conditions.length ? and(...conditions) : undefined)
      .orderBy(documentsTable.createdAt);

    res.json(docs);
  } catch (err) {
    req.log.error(err);
    res.status(400).json({ error: "Bad request" });
  }
});

router.get("/documents/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) return void res.status(400).json({ error: "Invalid id" });

    const [doc] = await db
      .select({
        ...docColumns,
        relatedProjectIds: documentsTable.relatedProjectIds,
        organizationSlug: sql<string | null>`(
          select slug from organizations where id = ${documentsTable.organizationId}
        )`,
        regionSlug: sql<string | null>`(
          select slug from regions where id = ${documentsTable.regionId}
        )`,
      })
      .from(documentsTable)
      .where(eq(documentsTable.id, id))
      .limit(1);

    if (!doc) return void res.status(404).json({ error: "Not found" });

    res.json(doc);
  } catch (err) {
    req.log.error(err);
    res.status(400).json({ error: "Bad request" });
  }
});

export default router;
