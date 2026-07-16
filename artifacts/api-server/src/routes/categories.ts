import { Router } from "express";
import { db, categoriesTable, projectsTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";

const router = Router();

router.get("/categories", async (req, res) => {
  try {
    const categories = await db
      .select({
        id: categoriesTable.id,
        name: categoriesTable.name,
        slug: categoriesTable.slug,
        description: categoriesTable.description,
        color: categoriesTable.color,
        icon: categoriesTable.icon,
        projectCount: sql<number>`count(${projectsTable.id})::int`,
      })
      .from(categoriesTable)
      .leftJoin(projectsTable, eq(projectsTable.categoryId, categoriesTable.id))
      .groupBy(categoriesTable.id);

    res.json(categories);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
