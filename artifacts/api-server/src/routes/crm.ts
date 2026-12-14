import { Router, type IRouter } from "express";
import { db, organizationsTable, projectsTable, regionsTable, organizationContactsTable, organizationActivityTable, crmUsersTable, activityFeedItemsTable } from "@workspace/db";
import { eq, ilike, and, sql, desc, type SQL } from "drizzle-orm";
import {
  GetCrmMeResponse,
  ListCrmUsersResponse,
  UpdateCrmUserRoleParams,
  UpdateCrmUserRoleBody,
  UpdateCrmUserRoleResponse,
  ListCrmOrganizationsQueryParams,
  ListCrmOrganizationsResponse,
  CreateCrmOrganizationBody,
  GetCrmOrganizationParams,
  GetCrmOrganizationResponse,
  UpdateCrmOrganizationParams,
  UpdateCrmOrganizationBody,
  UpdateCrmOrganizationResponse,
  ListOrganizationContactsParams,
  ListOrganizationContactsResponse,
  CreateOrganizationContactParams,
  CreateOrganizationContactBody,
  UpdateOrganizationContactParams,
  UpdateOrganizationContactBody,
  UpdateOrganizationContactResponse,
  DeleteOrganizationContactParams,
  ListOrganizationActivityParams,
  ListOrganizationActivityResponse,
  CreateOrganizationActivityParams,
  CreateOrganizationActivityBody,
  ListCrmActivityFeedResponse,
  CreateCrmActivityFeedItemBody,
  UpdateCrmActivityFeedItemParams,
  UpdateCrmActivityFeedItemBody,
  UpdateCrmActivityFeedItemResponse,
  DeleteCrmActivityFeedItemParams,
} from "@workspace/api-zod";
import { requireCrmAuth, requireCrmRole } from "../middlewares/crmAuth";

const router: IRouter = Router();

router.use("/crm", requireCrmAuth);

// Drizzle returns Date instances for timestamp columns, but the generated Zod
// response schemas expect ISO date strings. Round-trip through JSON to coerce
// Dates (and nested Dates) to strings before validating with `.parse()`.
function serialize<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

const crmOrgSelect = {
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
  acronym: organizationsTable.acronym,
  googleMapsLink: organizationsTable.googleMapsLink,
  isActive: organizationsTable.isActive,
  isPublic: organizationsTable.isPublic,
  city: organizationsTable.city,
  regionId: organizationsTable.regionId,
  regionName: regionsTable.name,
  tags: organizationsTable.tags,
  collaborationStatus: organizationsTable.collaborationStatus,
  createdAt: organizationsTable.createdAt,
  projectCount: sql<number>`(
    select count(*)::int from projects where projects.organization_id = ${organizationsTable.id}
  )`,
  contactCount: sql<number>`(
    select count(*)::int from organization_contacts where organization_contacts.organization_id = ${organizationsTable.id}
  )`,
};

router.get("/crm/me", async (req, res): Promise<void> => {
  res.json(GetCrmMeResponse.parse(serialize(req.crmUser)));
});

// Everything below is private partner data. Pending accounts can only read
// their own /crm/me, so keep new routes after this line.
router.use("/crm", requireCrmRole("admin", "editor", "viewer"));

router.get("/crm/users", requireCrmRole("admin"), async (_req, res): Promise<void> => {
  const users = await db.select().from(crmUsersTable).orderBy(crmUsersTable.createdAt);
  res.json(ListCrmUsersResponse.parse(serialize(users)));
});

router.patch("/crm/users/:id/role", requireCrmRole("admin"), async (req, res): Promise<void> => {
  const params = UpdateCrmUserRoleParams.safeParse(req.params);
  const body = UpdateCrmUserRoleBody.safeParse(req.body);
  if (!params.success || !body.success) {
    res.status(400).json({ error: (params.error ?? body.error)?.message });
    return;
  }

  const [updated] = await db
    .update(crmUsersTable)
    .set({ role: body.data.role })
    .where(eq(crmUsersTable.id, params.data.id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "CRM user not found" });
    return;
  }

  res.json(UpdateCrmUserRoleResponse.parse(serialize(updated)));
});

router.get("/crm/organizations", async (req, res): Promise<void> => {
  const query = ListCrmOrganizationsQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }

  const conditions: SQL[] = [];
  if (query.data.search) {
    conditions.push(ilike(organizationsTable.name, `%${query.data.search}%`));
  }
  if (query.data.collaborationStatus) {
    conditions.push(eq(organizationsTable.collaborationStatus, query.data.collaborationStatus));
  }

  const orgs = await db
    .select(crmOrgSelect)
    .from(organizationsTable)
    .leftJoin(regionsTable, eq(organizationsTable.regionId, regionsTable.id))
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(organizationsTable.name);

  res.json(ListCrmOrganizationsResponse.parse(serialize(orgs)));
});

router.post("/crm/organizations", requireCrmRole("admin", "editor"), async (req, res): Promise<void> => {
  const body = CreateCrmOrganizationBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }

  const slug = body.data.slug
    || body.data.name.toLowerCase().replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-").slice(0, 80);

  const [created] = await db
    .insert(organizationsTable)
    .values({
      ...body.data,
      slug,
      website: body.data.website ?? undefined,
      headquarters: body.data.headquarters ?? undefined,
      establishedYear: body.data.establishedYear ?? undefined,
      logoUrl: body.data.logoUrl ?? undefined,
      acronym: body.data.acronym ?? undefined,
      googleMapsLink: body.data.googleMapsLink ?? undefined,
      city: body.data.city ?? undefined,
      regionId: body.data.regionId ?? undefined,
      tags: body.data.tags ?? undefined,
      isPublic: body.data.isPublic ?? false,
    })
    .returning();

  await db.insert(organizationActivityTable).values({
    organizationId: created.id,
    actorId: req.crmUser?.clerkUserId,
    type: "note",
    summary: `Organization created by ${req.crmUser?.name ?? req.crmUser?.email}`,
  });

  const [full] = await db
    .select(crmOrgSelect)
    .from(organizationsTable)
    .leftJoin(regionsTable, eq(organizationsTable.regionId, regionsTable.id))
    .where(eq(organizationsTable.id, created.id));

  res.status(201).json(UpdateCrmOrganizationResponse.parse(serialize(full)));
});

router.get("/crm/organizations/:id", async (req, res): Promise<void> => {
  const params = GetCrmOrganizationParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [org] = await db
    .select(crmOrgSelect)
    .from(organizationsTable)
    .leftJoin(regionsTable, eq(organizationsTable.regionId, regionsTable.id))
    .where(eq(organizationsTable.id, params.data.id));

  if (!org) {
    res.status(404).json({ error: "Organization not found" });
    return;
  }

  const contacts = await db
    .select()
    .from(organizationContactsTable)
    .where(eq(organizationContactsTable.organizationId, params.data.id))
    .orderBy(organizationContactsTable.fullName);

  const activity = await db
    .select({
      id: organizationActivityTable.id,
      organizationId: organizationActivityTable.organizationId,
      actorId: organizationActivityTable.actorId,
      actorName: crmUsersTable.name,
      type: organizationActivityTable.type,
      summary: organizationActivityTable.summary,
      metadata: organizationActivityTable.metadata,
      createdAt: organizationActivityTable.createdAt,
    })
    .from(organizationActivityTable)
    .leftJoin(crmUsersTable, eq(crmUsersTable.clerkUserId, organizationActivityTable.actorId))
    .where(eq(organizationActivityTable.organizationId, params.data.id))
    .orderBy(desc(organizationActivityTable.createdAt));

  res.json(GetCrmOrganizationResponse.parse(serialize({ ...org, contacts, activity })));
});

router.patch("/crm/organizations/:id", requireCrmRole("admin", "editor"), async (req, res): Promise<void> => {
  const params = UpdateCrmOrganizationParams.safeParse(req.params);
  const body = UpdateCrmOrganizationBody.safeParse(req.body);
  if (!params.success || !body.success) {
    res.status(400).json({ error: (params.error ?? body.error)?.message });
    return;
  }

  const [existing] = await db.select().from(organizationsTable).where(eq(organizationsTable.id, params.data.id));
  if (!existing) {
    res.status(404).json({ error: "Organization not found" });
    return;
  }

  await db
    .update(organizationsTable)
    .set({
      ...body.data,
      slug: body.data.slug ?? undefined,
      website: body.data.website ?? undefined,
      headquarters: body.data.headquarters ?? undefined,
      establishedYear: body.data.establishedYear ?? undefined,
      logoUrl: body.data.logoUrl ?? undefined,
      acronym: body.data.acronym ?? undefined,
      googleMapsLink: body.data.googleMapsLink ?? undefined,
      city: body.data.city ?? undefined,
      regionId: body.data.regionId ?? undefined,
      tags: body.data.tags ?? undefined,
    })
    .where(eq(organizationsTable.id, params.data.id));

  if (body.data.collaborationStatus && body.data.collaborationStatus !== existing.collaborationStatus) {
    await db.insert(organizationActivityTable).values({
      organizationId: params.data.id,
      actorId: req.crmUser?.clerkUserId,
      type: "status_change",
      summary: `Collaboration status changed from "${existing.collaborationStatus}" to "${body.data.collaborationStatus}"`,
    });
  }

  const [updated] = await db
    .select(crmOrgSelect)
    .from(organizationsTable)
    .leftJoin(regionsTable, eq(organizationsTable.regionId, regionsTable.id))
    .where(eq(organizationsTable.id, params.data.id));

  res.json(UpdateCrmOrganizationResponse.parse(serialize(updated)));
});

router.get("/crm/organizations/:id/contacts", async (req, res): Promise<void> => {
  const params = ListOrganizationContactsParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const contacts = await db
    .select()
    .from(organizationContactsTable)
    .where(eq(organizationContactsTable.organizationId, params.data.id))
    .orderBy(organizationContactsTable.fullName);

  res.json(ListOrganizationContactsResponse.parse(serialize(contacts)));
});

router.post("/crm/organizations/:id/contacts", requireCrmRole("admin", "editor"), async (req, res): Promise<void> => {
  const params = CreateOrganizationContactParams.safeParse(req.params);
  const body = CreateOrganizationContactBody.safeParse(req.body);
  if (!params.success || !body.success) {
    res.status(400).json({ error: (params.error ?? body.error)?.message });
    return;
  }

  const [org] = await db.select().from(organizationsTable).where(eq(organizationsTable.id, params.data.id));
  if (!org) {
    res.status(404).json({ error: "Organization not found" });
    return;
  }

  const [created] = await db
    .insert(organizationContactsTable)
    .values({
      ...body.data,
      organizationId: params.data.id,
      createdBy: req.crmUser?.clerkUserId,
    })
    .returning();

  await db.insert(organizationActivityTable).values({
    organizationId: params.data.id,
    actorId: req.crmUser?.clerkUserId,
    type: "contact_added",
    summary: `Added contact "${created.fullName}"`,
  });

  res.status(201).json(UpdateOrganizationContactResponse.parse(serialize(created)));
});

router.patch("/crm/organizations/:id/contacts/:contactId", requireCrmRole("admin", "editor"), async (req, res): Promise<void> => {
  const params = UpdateOrganizationContactParams.safeParse(req.params);
  const body = UpdateOrganizationContactBody.safeParse(req.body);
  if (!params.success || !body.success) {
    res.status(400).json({ error: (params.error ?? body.error)?.message });
    return;
  }

  const [updated] = await db
    .update(organizationContactsTable)
    .set({ ...body.data, updatedAt: new Date() })
    .where(
      and(
        eq(organizationContactsTable.id, params.data.contactId),
        eq(organizationContactsTable.organizationId, params.data.id),
      ),
    )
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Contact not found" });
    return;
  }

  await db.insert(organizationActivityTable).values({
    organizationId: params.data.id,
    actorId: req.crmUser?.clerkUserId,
    type: "contact_updated",
    summary: `Updated contact "${updated.fullName}"`,
  });

  res.json(UpdateOrganizationContactResponse.parse(serialize(updated)));
});

router.delete("/crm/organizations/:id/contacts/:contactId", requireCrmRole("admin", "editor"), async (req, res): Promise<void> => {
  const params = DeleteOrganizationContactParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [deleted] = await db
    .delete(organizationContactsTable)
    .where(
      and(
        eq(organizationContactsTable.id, params.data.contactId),
        eq(organizationContactsTable.organizationId, params.data.id),
      ),
    )
    .returning();

  if (!deleted) {
    res.status(404).json({ error: "Contact not found" });
    return;
  }

  res.sendStatus(204);
});

router.get("/crm/organizations/:id/activity", async (req, res): Promise<void> => {
  const params = ListOrganizationActivityParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const activity = await db
    .select({
      id: organizationActivityTable.id,
      organizationId: organizationActivityTable.organizationId,
      actorId: organizationActivityTable.actorId,
      actorName: crmUsersTable.name,
      type: organizationActivityTable.type,
      summary: organizationActivityTable.summary,
      metadata: organizationActivityTable.metadata,
      createdAt: organizationActivityTable.createdAt,
    })
    .from(organizationActivityTable)
    .leftJoin(crmUsersTable, eq(crmUsersTable.clerkUserId, organizationActivityTable.actorId))
    .where(eq(organizationActivityTable.organizationId, params.data.id))
    .orderBy(desc(organizationActivityTable.createdAt));

  res.json(ListOrganizationActivityResponse.parse(serialize(activity)));
});

router.post("/crm/organizations/:id/activity", async (req, res): Promise<void> => {
  const params = CreateOrganizationActivityParams.safeParse(req.params);
  const body = CreateOrganizationActivityBody.safeParse(req.body);
  if (!params.success || !body.success) {
    res.status(400).json({ error: (params.error ?? body.error)?.message });
    return;
  }

  const [org] = await db.select().from(organizationsTable).where(eq(organizationsTable.id, params.data.id));
  if (!org) {
    res.status(404).json({ error: "Organization not found" });
    return;
  }

  const [created] = await db
    .insert(organizationActivityTable)
    .values({
      organizationId: params.data.id,
      actorId: req.crmUser?.clerkUserId,
      type: body.data.type ?? "note",
      summary: body.data.summary,
      metadata: body.data.metadata ?? undefined,
    })
    .returning();

  res.status(201).json(ListOrganizationActivityResponse.element.parse(serialize({
    ...created,
    actorName: req.crmUser?.name ?? null,
  })));
});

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

router.get("/crm/activity-feed", async (_req, res): Promise<void> => {
  const items = await db
    .select(activityFeedSelect)
    .from(activityFeedItemsTable)
    .leftJoin(projectsTable, eq(projectsTable.id, activityFeedItemsTable.relatedProjectId))
    .leftJoin(organizationsTable, eq(organizationsTable.id, activityFeedItemsTable.relatedOrganizationId))
    .orderBy(desc(activityFeedItemsTable.createdAt));

  res.json(ListCrmActivityFeedResponse.parse(serialize(items)));
});

router.post("/crm/activity-feed", requireCrmRole("admin", "editor"), async (req, res): Promise<void> => {
  const body = CreateCrmActivityFeedItemBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }

  const [created] = await db
    .insert(activityFeedItemsTable)
    .values({
      ...body.data,
      relatedProjectId: body.data.relatedProjectId ?? undefined,
      relatedOrganizationId: body.data.relatedOrganizationId ?? undefined,
      createdBy: req.crmUser?.clerkUserId,
    })
    .returning();

  const [full] = await db
    .select(activityFeedSelect)
    .from(activityFeedItemsTable)
    .leftJoin(projectsTable, eq(projectsTable.id, activityFeedItemsTable.relatedProjectId))
    .leftJoin(organizationsTable, eq(organizationsTable.id, activityFeedItemsTable.relatedOrganizationId))
    .where(eq(activityFeedItemsTable.id, created.id));

  res.status(201).json(UpdateCrmActivityFeedItemResponse.parse(serialize(full)));
});

router.patch("/crm/activity-feed/:id", requireCrmRole("admin", "editor"), async (req, res): Promise<void> => {
  const params = UpdateCrmActivityFeedItemParams.safeParse(req.params);
  const body = UpdateCrmActivityFeedItemBody.safeParse(req.body);
  if (!params.success || !body.success) {
    res.status(400).json({ error: (params.error ?? body.error)?.message });
    return;
  }

  const [updated] = await db
    .update(activityFeedItemsTable)
    .set({
      ...body.data,
      relatedProjectId: body.data.relatedProjectId ?? null,
      relatedOrganizationId: body.data.relatedOrganizationId ?? null,
      updatedAt: new Date(),
    })
    .where(eq(activityFeedItemsTable.id, params.data.id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Activity feed item not found" });
    return;
  }

  const [full] = await db
    .select(activityFeedSelect)
    .from(activityFeedItemsTable)
    .leftJoin(projectsTable, eq(projectsTable.id, activityFeedItemsTable.relatedProjectId))
    .leftJoin(organizationsTable, eq(organizationsTable.id, activityFeedItemsTable.relatedOrganizationId))
    .where(eq(activityFeedItemsTable.id, updated.id));

  res.json(UpdateCrmActivityFeedItemResponse.parse(serialize(full)));
});

router.delete("/crm/activity-feed/:id", requireCrmRole("admin", "editor"), async (req, res): Promise<void> => {
  const params = DeleteCrmActivityFeedItemParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [deleted] = await db
    .delete(activityFeedItemsTable)
    .where(eq(activityFeedItemsTable.id, params.data.id))
    .returning();

  if (!deleted) {
    res.status(404).json({ error: "Activity feed item not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
