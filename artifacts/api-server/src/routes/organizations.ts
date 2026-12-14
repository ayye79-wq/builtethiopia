import { Router } from "express";
import { db, organizationsTable, projectsTable, categoriesTable, regionsTable } from "@workspace/db";
import { eq, ilike, sql, and, type SQL } from "drizzle-orm";

import { withRecord } from "../data/project-records";

const VALID_ORG_TYPES = ["ministry", "agency", "enterprise", "regional", "city", "university", "other"] as const;
type OrgType = (typeof VALID_ORG_TYPES)[number];

const router = Router();

router.get("/organizations", async (req, res) => {
  try {
    const search = typeof req.query.search === "string" ? req.query.search : undefined;
    const typeParam = typeof req.query.type === "string" ? req.query.type : undefined;
    const type = VALID_ORG_TYPES.includes(typeParam as OrgType) ? (typeParam as OrgType) : undefined;
    const conditions: SQL[] = [eq(organizationsTable.isPublic, true)];

    if (search) {
      conditions.push(ilike(organizationsTable.name, `%${search}%`));
    }
    if (type) {
      conditions.push(eq(organizationsTable.type, type));
    }

    const orgs = await db
      .select({
        id: organizationsTable.id,
        slug: organizationsTable.slug,
        name: organizationsTable.name,
        type: organizationsTable.type,
        description: organizationsTable.description,
        website: organizationsTable.website,
        headquarters: organizationsTable.headquarters,
        establishedYear: organizationsTable.establishedYear,
        logoUrl: organizationsTable.logoUrl,
        isOfficialPartner: organizationsTable.isOfficialPartner,
        hasOfficialContact: organizationsTable.hasOfficialContact,
        verificationStatus: organizationsTable.verificationStatus,
        projectCount: sql<number>`(
          select count(*)::int from projects
          where projects.organization_id = ${organizationsTable.id}
        )`,
      })
      .from(organizationsTable)
      .where(conditions.length ? and(...conditions) : undefined)
      .orderBy(organizationsTable.name);

    res.json(orgs);
  } catch (err) {
    req.log.error(err);
    res.status(400).json({ error: "Bad request" });
  }
});

router.get("/organizations/:slug", async (req, res) => {
  try {
    const [org] = await db
      .select()
      .from(organizationsTable)
      .where(and(eq(organizationsTable.slug, req.params.slug), eq(organizationsTable.isPublic, true)))
      .limit(1);

    if (!org) {
      res.status(404).json({ error: "Organization not found" });
      return;
    }

    const rows = await db
      .select({
        id: projectsTable.id,
        name: projectsTable.name,
        slug: projectsTable.slug,
        status: projectsTable.status,
        categoryId: projectsTable.categoryId,
        categoryName: categoriesTable.name,
        regionId: projectsTable.regionId,
        regionName: regionsTable.name,
        investmentAmount: projectsTable.investmentAmount,
        completionYear: projectsTable.completionYear,
        imageUrl: projectsTable.imageUrl,
        createdAt: projectsTable.createdAt,
        updatedAt: projectsTable.updatedAt,
      })
      .from(projectsTable)
      .leftJoin(categoriesTable, eq(projectsTable.categoryId, categoriesTable.id))
      .leftJoin(regionsTable, eq(projectsTable.regionId, regionsTable.id))
      .where(eq(projectsTable.organizationId, org.id))
      .orderBy(projectsTable.createdAt);
    const projects = rows.map(withRecord);
    const countStatus = (status: string) => projects.filter((p) => p.status === status).length;

    res.json({
      ...org,
      stats: {
        totalProjects: projects.length,
        completedProjects: countStatus("completed"),
        ongoingProjects: countStatus("ongoing"),
        plannedProjects: countStatus("planned"),
      },
      projects,
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
