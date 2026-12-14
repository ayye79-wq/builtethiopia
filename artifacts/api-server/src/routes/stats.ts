import { Router } from "express";
import { db, projectsTable, categoriesTable, regionsTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";
import { withRecord } from "../data/project-records";

const router = Router();

router.get("/stats/summary", async (req, res) => {
  try {
    const rows = await db
      .select({
        slug: projectsTable.slug,
        status: projectsTable.status,
        featured: projectsTable.featured,
        updatedAt: projectsTable.updatedAt,
      })
      .from(projectsTable);
    const projects = rows.map(withRecord);
    const countStatus = (status: string) => projects.filter((p) => p.status === status).length;

    const [{ totalRegions }] = await db
      .select({ totalRegions: sql<number>`count(*)::int` })
      .from(regionsTable);
    const [{ totalCategories }] = await db
      .select({ totalCategories: sql<number>`count(*)::int` })
      .from(categoriesTable);

    res.json({
      totalProjects: projects.length,
      completedProjects: countStatus("completed"),
      ongoingProjects: countStatus("ongoing"),
      plannedProjects: countStatus("planned"),
      totalRegions: totalRegions ?? 0,
      totalCategories: totalCategories ?? 0,
      featuredCount: projects.filter((p) => p.featured).length,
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
