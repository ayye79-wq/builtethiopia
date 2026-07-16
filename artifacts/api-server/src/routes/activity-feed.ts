import { Router, type IRouter } from "express";
import { db, activityFeedItemsTable, projectsTable, organizationsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { ListPublicActivityFeedQueryParams, ListPublicActivityFeedResponse } from "@workspace/api-zod";

const router: IRouter = Router();

function serialize<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

const activityFeedSelect = {
  id: activityFeedItemsTable.id,
  type: activityFeedItemsTable.type,
  title: activityFeedItemsTable.title,
  description: activityFeedItemsTable.description,
  relatedProjectId: activityFeedItemsTable.relatedProjectId,
  relatedProjectName: projectsTable.name,
  relatedOrganizationId: activityFeedItemsTable.relatedOrganizationId,
  relatedOrganizationName: organizationsTable.name,
  relatedOrganizationSlug: organizationsTable.slug,
  isPublic: activityFeedItemsTable.isPublic,
  createdBy: activityFeedItemsTable.createdBy,
  createdAt: activityFeedItemsTable.createdAt,
  updatedAt: activityFeedItemsTable.updatedAt,
};

router.get("/activity-feed", async (req, res): Promise<void> => {
  const query = ListPublicActivityFeedQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }
  const limit = query.data.limit ?? 10;

  const items = await db
    .select(activityFeedSelect)
    .from(activityFeedItemsTable)
    .leftJoin(projectsTable, eq(projectsTable.id, activityFeedItemsTable.relatedProjectId))
    .leftJoin(organizationsTable, eq(organizationsTable.id, activityFeedItemsTable.relatedOrganizationId))
    .where(eq(activityFeedItemsTable.isPublic, true))
    .orderBy(desc(activityFeedItemsTable.createdAt))
    .limit(limit);

  res.json(ListPublicActivityFeedResponse.parse(serialize(items)));
});

export default router;
