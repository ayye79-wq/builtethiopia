import { Router } from "express";
import { db, projectsTable, categoriesTable, regionsTable, attractionsTable } from "@workspace/db";
import { eq, ilike, and, type SQL } from "drizzle-orm";
import {
  ListProjectsQueryParams,
  CreateProjectBody,
  GetProjectParams,
  UpdateProjectParams,
  UpdateProjectBody,
  DeleteProjectParams,
  GetProjectsMapDataQueryParams,
} from "@workspace/api-zod";
import { requireCrmAuth, requireCrmRole } from "../middlewares/crmAuth";
import { seedValues, withAttractionRecord, withRecord } from "../data/project-records";

const router = Router();

/* Records are public to read; only signed-in admins and editors may change them. */
const requireEditor = [requireCrmAuth, requireCrmRole("admin", "editor")];

/* Shared column selector including verification fields */
const projectColumns = {
  id: projectsTable.id,
  name: projectsTable.name,
  slug: projectsTable.slug,
  categoryId: projectsTable.categoryId,
  regionId: projectsTable.regionId,
  categoryName: categoriesTable.name,
  regionName: regionsTable.name,
  status: projectsTable.status,
  description: projectsTable.description,
  shortDescription: projectsTable.shortDescription,
  latitude: projectsTable.latitude,
  longitude: projectsTable.longitude,
  imageUrl: projectsTable.imageUrl,
  imageSourceUrl: projectsTable.imageSourceUrl,
  imageCredit: projectsTable.imageCredit,
  imageAltText: projectsTable.imageAltText,
  beforeImageUrl: projectsTable.beforeImageUrl,
  afterImageUrl: projectsTable.afterImageUrl,
  featured: projectsTable.featured,
  investmentAmount: projectsTable.investmentAmount,
  completionYear: projectsTable.completionYear,
  verificationLevel: projectsTable.verificationLevel,
  verifiedAt: projectsTable.verifiedAt,
  sourceOrganization: projectsTable.sourceOrganization,
  sourceLinks: projectsTable.sourceLinks,
  reviewedBy: projectsTable.reviewedBy,
  updatedAt: projectsTable.updatedAt,
  createdAt: projectsTable.createdAt,
} as const;

function serializeProject(p: Record<string, unknown>) {
  return {
    ...p,
    createdAt: p.createdAt instanceof Date ? p.createdAt.toISOString() : p.createdAt,
    verifiedAt: p.verifiedAt instanceof Date ? p.verifiedAt.toISOString() : (p.verifiedAt ?? null),
    updatedAt: p.updatedAt instanceof Date ? p.updatedAt.toISOString() : (p.updatedAt ?? null),
  };
}

router.get("/projects/map", async (req, res) => {
  try {
    const query = GetProjectsMapDataQueryParams.parse(req.query);
    const conditions: SQL[] = [];
    if (query.category) {
      const cat = await db.select().from(categoriesTable).where(eq(categoriesTable.slug, query.category)).limit(1);
      if (cat.length) conditions.push(eq(projectsTable.categoryId, cat[0].id));
    }
    if (query.region) {
      const reg = await db.select().from(regionsTable).where(eq(regionsTable.slug, query.region)).limit(1);
      if (reg.length) conditions.push(eq(projectsTable.regionId, reg[0].id));
    }

    const projects = await db
      .select({
        id: projectsTable.id,
        name: projectsTable.name,
        slug: projectsTable.slug,
        latitude: projectsTable.latitude,
        longitude: projectsTable.longitude,
        categoryId: projectsTable.categoryId,
        categoryName: categoriesTable.name,
        status: projectsTable.status,
        imageUrl: projectsTable.imageUrl,
        updatedAt: projectsTable.updatedAt,
      })
      .from(projectsTable)
      .leftJoin(categoriesTable, eq(projectsTable.categoryId, categoriesTable.id))
      .where(conditions.length ? and(...conditions) : undefined);

    res.json(
      projects
        .map(withRecord)
        .filter((p) => !query.status || p.status === query.status)
        .map(({ slug: _slug, updatedAt: _updatedAt, ...p }) => p),
    );
  } catch (err) {
    req.log.error(err);
    res.status(400).json({ error: "Bad request" });
  }
});

router.get("/projects/featured", async (req, res) => {
  try {
    const projects = await db
      .select(projectColumns)
      .from(projectsTable)
      .leftJoin(categoriesTable, eq(projectsTable.categoryId, categoriesTable.id))
      .leftJoin(regionsTable, eq(projectsTable.regionId, regionsTable.id))
      .where(eq(projectsTable.featured, true))
      .limit(6);

    res.json(projects.map((p) => serializeProject(withRecord(p))));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/projects", async (req, res) => {
  try {
    const query = ListProjectsQueryParams.parse(req.query);
    const conditions: SQL[] = [];

    if (query.category) {
      const cat = await db.select().from(categoriesTable).where(eq(categoriesTable.slug, query.category)).limit(1);
      if (cat.length) conditions.push(eq(projectsTable.categoryId, cat[0].id));
    }
    if (query.region) {
      const reg = await db.select().from(regionsTable).where(eq(regionsTable.slug, query.region)).limit(1);
      if (reg.length) conditions.push(eq(projectsTable.regionId, reg[0].id));
    }
    if (query.search) conditions.push(ilike(projectsTable.name, `%${query.search}%`));
    if (query.featured !== undefined) conditions.push(eq(projectsTable.featured, query.featured));

    const projects = await db
      .select(projectColumns)
      .from(projectsTable)
      .leftJoin(categoriesTable, eq(projectsTable.categoryId, categoriesTable.id))
      .leftJoin(regionsTable, eq(projectsTable.regionId, regionsTable.id))
      .where(conditions.length ? and(...conditions) : undefined);

    res.json(
      projects
        .map(withRecord)
        .filter((p) => !query.status || p.status === query.status)
        .map(serializeProject),
    );
  } catch (err) {
    req.log.error(err);
    res.status(400).json({ error: "Bad request" });
  }
});

router.post("/projects", ...requireEditor, async (req, res) => {
  try {
    const body = CreateProjectBody.parse(req.body);
    const slug = body.name.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
    const [project] = await db
      .insert(projectsTable)
      .values({ ...body, slug })
      .returning();
    res.status(201).json(serializeProject(project as unknown as Record<string, unknown>));
  } catch (err) {
    req.log.error(err);
    res.status(400).json({ error: "Bad request" });
  }
});

router.get("/projects/:id", async (req, res) => {
  try {
    const { id } = GetProjectParams.parse(req.params);
    const rows = await db
      .select({ ...projectColumns, historicalSignificance: projectsTable.historicalSignificance })
      .from(projectsTable)
      .leftJoin(categoriesTable, eq(projectsTable.categoryId, categoriesTable.id))
      .leftJoin(regionsTable, eq(projectsTable.regionId, regionsTable.id))
      .where(eq(projectsTable.id, id))
      .limit(1);

    if (!rows.length) return void res.status(404).json({ error: "Not found" });

    const project = rows[0];
    const attractions = await db
      .select()
      .from(attractionsTable)
      .where(eq(attractionsTable.projectId, id));

    return void res.json({
      ...serializeProject(withRecord(project)),
      attractions: attractions.map((a) => withAttractionRecord(project, a)),
    });
  } catch (err) {
    req.log.error(err);
    res.status(400).json({ error: "Bad request" });
  }
});

router.patch("/projects/:id", ...requireEditor, async (req, res) => {
  try {
    const { id } = UpdateProjectParams.parse(req.params);
    const body = UpdateProjectBody.parse(req.body);
    const { verifiedAt, updatedAt, ...rest } = body;
    const [current] = await db.select().from(projectsTable).where(eq(projectsTable.id, id)).limit(1);
    if (!current) return void res.status(404).json({ error: "Not found" });
    const updateValues = {
      ...seedValues(current),
      ...rest,
      ...(verifiedAt !== undefined ? { verifiedAt: verifiedAt === null ? null : new Date(verifiedAt) } : {}),
      updatedAt: updatedAt ? new Date(updatedAt) : new Date(),
    };
    const [project] = await db
      .update(projectsTable)
      .set(updateValues)
      .where(eq(projectsTable.id, id))
      .returning();
    if (!project) return void res.status(404).json({ error: "Not found" });
    return void res.json(serializeProject(project as unknown as Record<string, unknown>));
  } catch (err) {
    req.log.error(err);
    res.status(400).json({ error: "Bad request" });
  }
});

router.delete("/projects/:id", ...requireEditor, async (req, res) => {
  try {
    const { id } = DeleteProjectParams.parse(req.params);
    await db.delete(projectsTable).where(eq(projectsTable.id, id));
    res.status(204).send();
  } catch (err) {
    req.log.error(err);
    res.status(400).json({ error: "Bad request" });
  }
});

export default router;
