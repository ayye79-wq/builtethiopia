import { Router } from "express";
import { db, attractionsTable } from "@workspace/db";
import { eq, and, type SQL } from "drizzle-orm";
import { ListAttractionsQueryParams } from "@workspace/api-zod";

const router = Router();

router.get("/attractions", async (req, res) => {
  try {
    const query = ListAttractionsQueryParams.parse(req.query);
    const conditions: SQL[] = [];
    if (query.projectId) conditions.push(eq(attractionsTable.projectId, query.projectId));
    if (query.type) conditions.push(eq(attractionsTable.type, query.type));

    const attractions = await db
      .select()
      .from(attractionsTable)
      .where(conditions.length ? and(...conditions) : undefined);

    res.json(attractions);
  } catch (err) {
    req.log.error(err);
    res.status(400).json({ error: "Bad request" });
  }
});

export default router;
