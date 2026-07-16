import { Router } from "express";
import { db, projectMilestonesTable } from "@workspace/db";
import { eq, desc, asc } from "drizzle-orm";

const router = Router();

function requireAdmin(req: import("express").Request, res: import("express").Response): boolean {
  const secret = process.env.REFRESH_SECRET;
  const authHeader = req.headers.authorization ?? "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";
  if (!secret || token !== secret) {
    res.status(401).json({ error: "Unauthorized" });
    return false;
  }
  return true;
}

// Public: list milestones for a project
router.get("/projects/:projectId/milestones", async (req, res) => {
  try {
    const projectId = parseInt(req.params.projectId);
    if (isNaN(projectId)) { res.status(400).json({ error: "Invalid project id" }); return; }

    const order = req.query.order === "asc" ? asc : desc;
    const milestones = await db
      .select()
      .from(projectMilestonesTable)
      .where(eq(projectMilestonesTable.projectId, projectId))
      .orderBy(order(projectMilestonesTable.milestoneDate));

    res.json(milestones);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Admin: add a milestone
router.post("/projects/:projectId/milestones", async (req, res) => {
  if (!requireAdmin(req, res)) return;
  try {
    const projectId = parseInt(req.params.projectId);
    if (isNaN(projectId)) { res.status(400).json({ error: "Invalid project id" }); return; }

    const b = req.body;
    if (!b.milestoneDate || !b.title) {
      res.status(400).json({ error: "milestoneDate and title are required" });
      return;
    }

    const [milestone] = await db.insert(projectMilestonesTable).values({
      projectId,
      milestoneDate: b.milestoneDate,
      title: b.title,
      description: b.description ?? null,
      milestoneType: b.milestoneType ?? "other",
      progressPercentage: b.progressPercentage ?? null,
      sourceUrl: b.sourceUrl ?? null,
      photoLinks: b.photoLinks ?? null,
      videoLinks: b.videoLinks ?? null,
      documentLinks: b.documentLinks ?? null,
      relatedArticleUrl: b.relatedArticleUrl ?? null,
      officialSource: b.officialSource ?? null,
    }).returning();

    res.status(201).json(milestone);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Admin: update a milestone
router.patch("/milestones/:id", async (req, res) => {
  if (!requireAdmin(req, res)) return;
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

    const b = req.body;
    const updates: Partial<typeof projectMilestonesTable.$inferInsert> = {};
    if (b.milestoneDate !== undefined) updates.milestoneDate = b.milestoneDate;
    if (b.title !== undefined) updates.title = b.title;
    if (b.description !== undefined) updates.description = b.description;
    if (b.milestoneType !== undefined) updates.milestoneType = b.milestoneType;
    if (b.progressPercentage !== undefined) updates.progressPercentage = b.progressPercentage;
    if (b.sourceUrl !== undefined) updates.sourceUrl = b.sourceUrl;
    if (b.photoLinks !== undefined) updates.photoLinks = b.photoLinks;
    if (b.officialSource !== undefined) updates.officialSource = b.officialSource;

    const [updated] = await db.update(projectMilestonesTable).set(updates).where(eq(projectMilestonesTable.id, id)).returning();
    if (!updated) { res.status(404).json({ error: "Not found" }); return; }
    res.json(updated);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Admin: delete a milestone
router.delete("/milestones/:id", async (req, res) => {
  if (!requireAdmin(req, res)) return;
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
    await db.delete(projectMilestonesTable).where(eq(projectMilestonesTable.id, id));
    res.status(204).send();
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
