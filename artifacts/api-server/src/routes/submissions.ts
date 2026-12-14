import { Router } from "express";
import { db, submissionsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { formRateLimit } from "../middlewares/rateLimit";

const router = Router();

const REVIEW_STATUSES = ["new", "under_review", "needs_clarification", "approved", "rejected", "published", "archived"] as const;
type ReviewStatus = (typeof REVIEW_STATUSES)[number];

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

// Public: submit a project update
router.post("/submissions", formRateLimit, async (req, res) => {
  try {
    const body = req.body;

    // Minimal validation
    const required = [
      "orgName", "contactPerson", "officialTitle", "email", "institutionType",
      "projectName", "projectCategory", "region", "projectStatus",
      "shortDescription", "fullDetails", "sourceType",
    ];
    for (const field of required) {
      if (!body[field] || typeof body[field] !== "string" || !body[field].trim()) {
        res.status(400).json({ error: `Missing required field: ${field}` });
        return;
      }
    }

    if (!body.permissionConfirmed || !body.accuracyConfirmed) {
      res.status(400).json({ error: "Both confirmation checkboxes are required" });
      return;
    }

    const [submission] = await db.insert(submissionsTable).values({
      orgName: body.orgName.trim(),
      contactPerson: body.contactPerson.trim(),
      officialTitle: body.officialTitle.trim(),
      email: body.email.trim().toLowerCase(),
      phone: body.phone?.trim() || null,
      institutionType: body.institutionType.trim(),
      projectName: body.projectName.trim(),
      projectCategory: body.projectCategory.trim(),
      region: body.region.trim(),
      city: body.city?.trim() || null,
      projectStatus: body.projectStatus.trim(),
      shortDescription: body.shortDescription.trim(),
      fullDetails: body.fullDetails.trim(),
      sourceType: body.sourceType.trim(),
      sourceLink: body.sourceLink?.trim() || null,
      documentLink: body.documentLink?.trim() || null,
      photoLinks: body.photoLinks?.trim() || null,
      permissionConfirmed: Boolean(body.permissionConfirmed),
      accuracyConfirmed: Boolean(body.accuracyConfirmed),
      reviewStatus: "new",
    }).returning();

    res.status(201).json({ id: submission.id, message: "Submission received" });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Admin: list all submissions
router.get("/admin/submissions", async (req, res) => {
  if (!requireAdmin(req, res)) return;

  try {
    const status = typeof req.query.status === "string" && REVIEW_STATUSES.includes(req.query.status as ReviewStatus)
      ? (req.query.status as ReviewStatus)
      : undefined;

    const submissions = status
      ? await db.select().from(submissionsTable).where(eq(submissionsTable.reviewStatus, status)).orderBy(desc(submissionsTable.createdAt))
      : await db.select().from(submissionsTable).orderBy(desc(submissionsTable.createdAt));

    res.json(submissions);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Admin: get single submission
router.get("/admin/submissions/:id", async (req, res) => {
  if (!requireAdmin(req, res)) return;

  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

    const [submission] = await db.select().from(submissionsTable).where(eq(submissionsTable.id, id)).limit(1);
    if (!submission) { res.status(404).json({ error: "Not found" }); return; }

    res.json(submission);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Admin: update review status + notes
router.patch("/admin/submissions/:id", async (req, res) => {
  if (!requireAdmin(req, res)) return;

  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

    const { reviewStatus, adminNotes } = req.body;

    if (reviewStatus && !REVIEW_STATUSES.includes(reviewStatus as ReviewStatus)) {
      res.status(400).json({ error: "Invalid reviewStatus" });
      return;
    }

    const updates: Partial<typeof submissionsTable.$inferInsert> = {
      updatedAt: new Date(),
    };
    if (reviewStatus) updates.reviewStatus = reviewStatus as ReviewStatus;
    if (typeof adminNotes === "string") updates.adminNotes = adminNotes;

    const [updated] = await db.update(submissionsTable).set(updates).where(eq(submissionsTable.id, id)).returning();
    if (!updated) { res.status(404).json({ error: "Not found" }); return; }

    res.json(updated);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
