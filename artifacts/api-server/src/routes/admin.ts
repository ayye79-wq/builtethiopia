import { Router } from "express";
import OpenAI from "openai";
import { db, projectsTable, categoriesTable, regionsTable } from "@workspace/db";
import { sql } from "drizzle-orm";
import { logger } from "../lib/logger";

const router = Router();

const openai = new OpenAI({
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
});

interface GeneratedProject {
  name: string;
  categorySlug: string;
  regionSlug: string;
  status: "completed" | "ongoing" | "planned";
  description: string;
  shortDescription: string;
  latitude: number;
  longitude: number;
  imageUrl?: string;
  investmentAmount?: string;
  completionYear?: number;
  historicalSignificance?: string;
  featured: boolean;
}

async function discoverAndInsertProjects(): Promise<{ inserted: number; skipped: number; errors: string[] }> {
  const existing = await db.select({ name: projectsTable.name }).from(projectsTable);
  const existingNames = new Set(existing.map((p) => p.name.toLowerCase()));

  const categories = await db.select().from(categoriesTable);
  const regions = await db.select().from(regionsTable);

  const categorySlugs = categories.map((c) => c.slug).join(", ");
  const regionSlugs = regions.map((r) => r.slug).join(", ");
  const existingNamesList = [...existingNames].slice(0, 30).join("; ");

  const currentDate = new Date().toISOString().split("T")[0];

  const prompt = `You are a researcher tracking Ethiopia's national development, heritage, and tourism projects.

Today is ${currentDate}. Generate a list of 5-8 real or plausible Ethiopian development, heritage, or tourism projects NOT already in our database.

EXISTING PROJECTS (do not duplicate): ${existingNamesList}

AVAILABLE CATEGORY SLUGS: ${categorySlugs}
AVAILABLE REGION SLUGS: ${regionSlugs}

Focus on:
- Corridor and road infrastructure
- River and waterway restoration
- Industrial and economic zones
- UNESCO and heritage preservation
- National park development
- Urban beautification and public parks
- Tourism infrastructure
- Museum and cultural center construction
- Agricultural and irrigation projects
- Airport and transport infrastructure

Draw from Ethiopia's real projects:
- Grand Ethiopian Renaissance Dam (Benishangul-Gumuz)
- Adama–Addis Ababa Expressway (Oromia)
- Awash–Weldiya–Mekelle Railway
- Bole International Airport Terminal 2 expansion
- Gibe III Hydroelectric Dam (SNNPR)
- Gondar Castle Restoration (Amhara)
- Dire Dawa Industrial Park
- Awash National Park upgrades
- Tigray Heritage Sites restoration
- Addis Ababa sub-city corridor projects
- Yeka Abado industrial park

For imageUrl, provide a REAL working Wikimedia Commons image URL in this exact format:
https://upload.wikimedia.org/wikipedia/commons/thumb/X/XX/Filename.jpg/1280px-Filename.jpg

Use Wikimedia images relevant to the project location or type. Examples:
- Ethiopian landscapes, rivers, national parks → search Wikimedia Commons
- Heritage sites → Lalibela, Gondar Castle, Aksum obelisks images
- Industrial parks → Hawassa or Dire Dawa park images
- Urban projects → Addis Ababa cityscape images

Return ONLY a valid JSON array, no markdown or explanation:
[
  {
    "name": "Full Project Name",
    "categorySlug": "exact-slug-from-list",
    "regionSlug": "exact-slug-from-list",
    "status": "completed|ongoing|planned",
    "description": "2-3 paragraph detailed description of the project, objectives, and impact.",
    "shortDescription": "One sentence summary under 120 characters.",
    "latitude": 9.0,
    "longitude": 38.7,
    "imageUrl": "https://upload.wikimedia.org/wikipedia/commons/thumb/.../1280px-....jpg",
    "investmentAmount": "$500 million USD",
    "completionYear": 2023,
    "historicalSignificance": "Optional historical or cultural context.",
    "featured": false
  }
]`;

  const completion = await openai.chat.completions.create({
    model: "gpt-5-mini",
    messages: [{ role: "user", content: prompt }],
    max_completion_tokens: 4000,
  });

  const raw = completion.choices[0]?.message?.content ?? "";
  logger.info({ rawLength: raw.length, finishReason: completion.choices[0]?.finish_reason }, "AI response received");

  if (!raw) throw new Error("AI returned empty response");

  // Strip markdown code fences and extract the JSON array
  let cleaned = raw.replace(/^```json\n?/, "").replace(/\n?```$/, "").trim();
  // If response contains text before/after the JSON array, extract just the array
  const arrayMatch = cleaned.match(/\[[\s\S]*\]/);
  if (!arrayMatch) throw new Error(`AI response did not contain a JSON array. Got: ${cleaned.slice(0, 200)}`);
  const projects: GeneratedProject[] = JSON.parse(arrayMatch[0]);

  const categoryMap = new Map(categories.map((c) => [c.slug, c.id]));
  const regionMap = new Map(regions.map((r) => [r.slug, r.id]));

  let inserted = 0;
  let skipped = 0;
  const errors: string[] = [];

  for (const project of projects) {
    if (existingNames.has(project.name.toLowerCase())) {
      skipped++;
      continue;
    }

    const categoryId = categoryMap.get(project.categorySlug);
    const regionId = regionMap.get(project.regionSlug);

    if (!categoryId) { errors.push(`Unknown category "${project.categorySlug}" for "${project.name}"`); skipped++; continue; }
    if (!regionId) { errors.push(`Unknown region "${project.regionSlug}" for "${project.name}"`); skipped++; continue; }

    // Validate coordinates are within Ethiopia's bounding box
    if (project.latitude < 3.4 || project.latitude > 14.9 || project.longitude < 33.0 || project.longitude > 47.9) {
      errors.push(`Coordinates out of Ethiopia bounds for "${project.name}": ${project.latitude}, ${project.longitude}`);
      skipped++;
      continue;
    }

    const slug = project.name.toLowerCase().replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-").slice(0, 80);

    try {
      await db.insert(projectsTable).values({
        name: project.name,
        slug,
        categoryId,
        regionId,
        status: project.status,
        description: project.description,
        shortDescription: project.shortDescription ?? null,
        latitude: project.latitude,
        longitude: project.longitude,
        featured: project.featured ?? false,
        investmentAmount: project.investmentAmount ?? null,
        completionYear: project.completionYear ?? null,
        historicalSignificance: project.historicalSignificance ?? null,
        imageUrl: project.imageUrl ?? null,
        beforeImageUrl: null,
        afterImageUrl: null,
      });
      inserted++;
      existingNames.add(project.name.toLowerCase());
      logger.info({ project: project.name }, "New project inserted by monthly refresh");
    } catch (err) {
      errors.push(`DB error for "${project.name}": ${err instanceof Error ? err.message : String(err)}`);
      skipped++;
    }
  }

  return { inserted, skipped, errors };
}

// Secured admin endpoint — requires Authorization: Bearer <REFRESH_SECRET>
router.post("/admin/refresh-projects", async (req, res) => {
  const secret = process.env.REFRESH_SECRET;
  const authHeader = req.headers.authorization ?? "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";

  if (!secret || token !== secret) {
    return void res.status(401).json({ error: "Unauthorized" });
  }

  req.log.info("Monthly project refresh triggered via admin endpoint");

  try {
    const before = (await db.select({ count: sql<number>`count(*)::int` }).from(projectsTable))[0].count;
    const result = await discoverAndInsertProjects();
    const after = (await db.select({ count: sql<number>`count(*)::int` }).from(projectsTable))[0].count;

    res.json({
      success: true,
      inserted: result.inserted,
      skipped: result.skipped,
      errors: result.errors,
      totalProjects: after,
      previousTotal: before,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Refresh failed", message: err instanceof Error ? err.message : String(err) });
  }
});

export default router;
