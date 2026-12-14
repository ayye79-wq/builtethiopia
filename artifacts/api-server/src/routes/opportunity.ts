import { Router } from "express";
import OpenAI from "openai";
import { db, projectsTable, categoriesTable, regionsTable } from "@workspace/db";
import { sql, eq } from "drizzle-orm";
import { withRecord } from "../data/project-records";
import { aiRateLimit, MAX_PROMPT_LENGTH } from "../middlewares/rateLimit";

const router = Router();

const openai = new OpenAI({
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
});

function buildContextSummary(
  regionStats: Array<{ regionName: string | null; categoryName: string | null; count: number }>,
  projects: Array<{ name: string; region: string | null; category: string | null; status: string }>
): string {
  const byRegion: Record<string, Record<string, number>> = {};
  for (const row of regionStats) {
    const r = row.regionName ?? "Unknown";
    const c = row.categoryName ?? "Unknown";
    if (!byRegion[r]) byRegion[r] = {};
    byRegion[r][c] = row.count;
  }

  const lines: string[] = ["CURRENT PROJECT PORTFOLIO BY REGION:"];
  for (const [region, cats] of Object.entries(byRegion)) {
    const total = Object.values(cats).reduce((a, b) => a + b, 0);
    const breakdown = Object.entries(cats).map(([c, n]) => `${c}: ${n}`).join(", ");
    lines.push(`  ${region} — ${total} total (${breakdown})`);
  }

  lines.push("\nKEY PROJECTS:");
  for (const p of projects.slice(0, 30)) {
    lines.push(`  [${p.status}] ${p.name} — ${p.region ?? "National"} (${p.category ?? "General"})`);
  }

  lines.push("\nKEY FACTS:");
  lines.push("  - Addis Ababa: highest concentration of completed transformation projects (corridors, parks, museums)");
  lines.push("  - Amhara region: home to Lalibela (UNESCO) and Gondar — strong heritage tourism potential");
  lines.push("  - SNNPR: Hawassa Industrial Park operational — growing manufacturing and services hub");
  lines.push("  - Tigray: Axum Obelisks UNESCO site — heritage investment gap post-conflict");
  lines.push("  - Oromia (Rift Valley): lakes corridor, eco-tourism, strongest nature tourism pipeline");
  lines.push("  - Afar: Awash River rehabilitation underway — adventure tourism opening");
  lines.push("  - Harari: Harar Jugol UNESCO walled city — boutique heritage tourism underinvested");
  lines.push("  - Hotel capacity: below international standards in all regions except Addis Ababa");
  lines.push("  - Airport connectivity: Addis Ababa Bole (major hub), regional airports in Lalibela, Gondar, Axum, Hawassa");

  return lines.join("\n");
}

const SYSTEM_PROMPT_TEMPLATE = (context: string) => `You are the Ethiopia Opportunity Engine — an AI analyst for BuiltEthiopia that identifies where Ethiopia should invest, develop, and grow next.

You have live data about Ethiopia's transformation projects:

${context}

Your job is to analyze this data and identify concrete opportunities. You help three user types:
- INVESTOR: Where to deploy capital for highest return (tourism, hospitality, manufacturing, real estate, heritage)
- DIASPORA: What exists in their home region and how they can contribute or invest
- GOVERNMENT: Which sites have high tourism or development potential but poor infrastructure

ALWAYS respond with valid JSON in this exact structure:
{
  "headline": "one punchy insight sentence about the opportunity",
  "topOpportunities": [
    {
      "location": "city or region name",
      "score": 75,
      "title": "opportunity title (e.g. Boutique Heritage Hotels)",
      "reason": "2-3 sentences of specific, grounded reasoning",
      "tags": ["tag1", "tag2", "tag3"],
      "category": "Tourism | Investment | Heritage | Infrastructure | Urban"
    }
  ],
  "analysis": "3 paragraphs of strategic narrative analysis in plain text (no markdown headers)",
  "callToAction": "specific next step for this user"
}

Rules:
- Provide exactly 4 opportunities
- Scores should be in the 65–94 range (be honest, not all 90+)
- Base everything on actual project data provided above — name real projects, real regions
- Tailor language to the mode (investor = ROI/returns, diaspora = community/home, government = policy/planning)
- Never fabricate statistics; use what is in the data or well-known Ethiopia facts
- Respond ONLY with the JSON object — no preamble, no markdown code blocks`;

router.post("/opportunity/analyze", ...aiRateLimit, async (req, res) => {
  try {
    const { mode, query, budget, region } = (req.body ?? {}) as {
      mode: "investor" | "diaspora" | "government";
      query: string;
      budget?: string;
      region?: string;
    };

    if (!mode || !query) {
      res.status(400).json({ error: "mode and query are required" });
      return;
    }
    if ([query, budget ?? "", region ?? ""].some((v) => typeof v !== "string" || v.length > MAX_PROMPT_LENGTH)) {
      res.status(400).json({ error: `Please keep each field under ${MAX_PROMPT_LENGTH} characters.` });
      return;
    }

    const [regionStats, allProjects] = await Promise.all([
      db
        .select({
          regionName: regionsTable.name,
          categoryName: categoriesTable.name,
          count: sql<number>`count(*)::int`,
        })
        .from(projectsTable)
        .leftJoin(regionsTable, eq(projectsTable.regionId, regionsTable.id))
        .leftJoin(categoriesTable, eq(projectsTable.categoryId, categoriesTable.id))
        .groupBy(regionsTable.name, categoriesTable.name),

      db
        .select({
          slug: projectsTable.slug,
          updatedAt: projectsTable.updatedAt,
          name: projectsTable.name,
          region: regionsTable.name,
          category: categoriesTable.name,
          status: projectsTable.status,
        })
        .from(projectsTable)
        .leftJoin(regionsTable, eq(projectsTable.regionId, regionsTable.id))
        .leftJoin(categoriesTable, eq(projectsTable.categoryId, categoriesTable.id)),
    ]);

    const contextSummary = buildContextSummary(regionStats, allProjects.map(withRecord));

    let userMessage = `MODE: ${mode.toUpperCase()}\n`;
    if (budget) userMessage += `Budget available: ${budget}\n`;
    if (region) userMessage += `Focus region: ${region}\n`;
    userMessage += `Query: ${query}`;

    const completion = await openai.chat.completions.create({
      model: "gpt-5-mini",
      messages: [
        { role: "system", content: SYSTEM_PROMPT_TEMPLATE(contextSummary) },
        { role: "user", content: userMessage },
      ],
      max_completion_tokens: 4096,
      response_format: { type: "json_object" },
    });

    const raw = completion.choices[0]?.message?.content ?? "{}";

    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch {
      parsed = { headline: "Analysis complete", analysis: raw, topOpportunities: [], callToAction: "" };
    }

    res.json({ result: parsed, mode });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
