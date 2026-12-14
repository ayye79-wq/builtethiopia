import type { NextFunction, Request, Response } from "express";
import { clerkClient, getAuth } from "@clerk/express";
import { eq } from "drizzle-orm";
import { db, crmUsersTable, type CrmUser } from "@workspace/db";

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      crmUser?: CrmUser;
    }
  }
}

export async function getOrProvisionCrmUser(clerkUserId: string): Promise<CrmUser> {
  const [existing] = await db
    .select()
    .from(crmUsersTable)
    .where(eq(crmUsersTable.clerkUserId, clerkUserId))
    .limit(1);

  if (existing) {
    const [updated] = await db
      .update(crmUsersTable)
      .set({ lastActiveAt: new Date() })
      .where(eq(crmUsersTable.id, existing.id))
      .returning();
    return updated ?? existing;
  }

  const clerkUser = await clerkClient.users.getUser(clerkUserId);
  const email = clerkUser.emailAddresses.find((e) => e.id === clerkUser.primaryEmailAddressId)?.emailAddress
    ?? clerkUser.emailAddresses[0]?.emailAddress
    ?? "unknown@builtethiopia.com";
  const name = [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(" ") || null;

  const totalUsers = (await db.select().from(crmUsersTable)).length;
  // Sign-up is open to anyone, so new accounts wait for an admin to approve them.
  const role: CrmUser["role"] = totalUsers === 0 ? "admin" : "pending";

  // Two concurrent first-time requests for the same (or different) users can
  // both reach here before either insert commits. Use an upsert keyed on the
  // unique clerkUserId so a racing insert becomes a harmless no-op update
  // instead of a unique-constraint violation.
  const [created] = await db
    .insert(crmUsersTable)
    .values({
      clerkUserId,
      email,
      name,
      role,
      lastActiveAt: new Date(),
    })
    .onConflictDoUpdate({
      target: crmUsersTable.clerkUserId,
      set: { lastActiveAt: new Date() },
    })
    .returning();

  return created;
}

export async function requireCrmAuth(req: Request, res: Response, next: NextFunction): Promise<void> {
  // clerkMiddleware is only mounted when Clerk is configured (see app.ts), and
  // getAuth throws without it. No Clerk means nobody can be signed in.
  const userId = process.env.CLERK_PUBLISHABLE_KEY ? getAuth(req)?.userId : null;
  if (!userId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  try {
    req.crmUser = await getOrProvisionCrmUser(userId);
    next();
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed to resolve CRM user" });
  }
}

export function requireCrmRole(...roles: Array<CrmUser["role"]>) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.crmUser) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }
    if (!roles.includes(req.crmUser.role)) {
      res.status(403).json({ error: "Forbidden" });
      return;
    }
    next();
  };
}
