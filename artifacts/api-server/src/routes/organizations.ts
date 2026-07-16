import { Router } from "express";
import { db, organizationsTable, projectsTable, categoriesTable, regionsTable } from "@workspace/db";
import { eq, ilike, sql, and, type SQL } from "drizzle-orm";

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

    const [stats] = await db
      .select({
        totalProjects: sql<number>`count(*)::int`,
        completedProjects: sql<number>`sum(case when ${projectsTable.status} = 'completed' then 1 else 0 end)::int`,
        ongoingProjects: sql<number>`sum(case when ${projectsTable.status} = 'ongoing' then 1 else 0 end)::int`,
        plannedProjects: sql<number>`sum(case when ${projectsTable.status} = 'planned' then 1 else 0 end)::int`,
      })
      .from(projectsTable)
      .where(eq(projectsTable.organizationId, org.id));

    const projects = await db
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
      })
      .from(projectsTable)
      .leftJoin(categoriesTable, eq(projectsTable.categoryId, categoriesTable.id))
      .leftJoin(regionsTable, eq(projectsTable.regionId, regionsTable.id))
      .where(eq(projectsTable.organizationId, org.id))
      .orderBy(projectsTable.createdAt);

    res.json({
      ...org,
      stats: {
        totalProjects: stats?.totalProjects ?? 0,
        completedProjects: stats?.completedProjects ?? 0,
        ongoingProjects: stats?.ongoingProjects ?? 0,
        plannedProjects: stats?.plannedProjects ?? 0,
      },
      projects,
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
