import { Router } from "express";
import { db, projectsTable, categoriesTable, regionsTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";

const router = Router();

router.get("/stats/summary", async (req, res) => {
  try {
    const [totals] = await db
      .select({
        totalProjects: sql<number>`count(*)::int`,
        completedProjects: sql<number>`sum(case when ${projectsTable.status} = 'completed' then 1 else 0 end)::int`,
        ongoingProjects: sql<number>`sum(case when ${projectsTable.status} = 'ongoing' then 1 else 0 end)::int`,
        plannedProjects: sql<number>`sum(case when ${projectsTable.status} = 'planned' then 1 else 0 end)::int`,
        featuredCount: sql<number>`sum(case when ${projectsTable.featured} = true then 1 else 0 end)::int`,
      })
      .from(projectsTable);

    const [{ totalRegions }] = await db
      .select({ totalRegions: sql<number>`count(*)::int` })
      .from(regionsTable);
    const [{ totalCategories }] = await db
      .select({ totalCategories: sql<number>`count(*)::int` })
      .from(categoriesTable);

    res.json({
      totalProjects: totals.totalProjects ?? 0,
      completedProjects: totals.completedProjects ?? 0,
      ongoingProjects: totals.ongoingProjects ?? 0,
      plannedProjects: totals.plannedProjects ?? 0,
      totalRegions: totalRegions ?? 0,
      totalCategories: totalCategories ?? 0,
      featuredCount: totals.featuredCount ?? 0,
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/stats/by-region", async (req, res) => {
  try {
    const stats = await db
      .select({
        regionId: regionsTable.id,
        regionName: regionsTable.name,
        projectCount: sql<number>`count(${projectsTable.id})::int`,
      })
      .from(regionsTable)
      .leftJoin(projectsTable, eq(projectsTable.regionId, regionsTable.id))
      .groupBy(regionsTable.id);

    res.json(stats);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/stats/by-category", async (req, res) => {
  try {
    const stats = await db
      .select({
        categoryId: categoriesTable.id,
        categoryName: categoriesTable.name,
        projectCount: sql<number>`count(${projectsTable.id})::int`,
        color: categoriesTable.color,
      })
      .from(categoriesTable)
      .leftJoin(projectsTable, eq(projectsTable.categoryId, categoriesTable.id))
      .groupBy(categoriesTable.id);

    res.json(stats);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
