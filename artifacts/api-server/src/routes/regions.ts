import { Router } from "express";
import { db, regionsTable, projectsTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";

const router = Router();

router.get("/regions", async (req, res) => {
  try {
    const regions = await db
      .select({
        id: regionsTable.id,
        name: regionsTable.name,
        slug: regionsTable.slug,
        description: regionsTable.description,
        projectCount: sql<number>`count(${projectsTable.id})::int`,
      })
      .from(regionsTable)
      .leftJoin(projectsTable, eq(projectsTable.regionId, regionsTable.id))
      .groupBy(regionsTable.id);

    res.json(regions);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
