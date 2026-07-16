import fs from "node:fs";
import path from "node:path";

const SITE_URL = "https://www.builtethiopia.com";

const STATIC_ROUTES: Array<{ path: string; changefreq: string; priority: string }> = [
  { path: "/", changefreq: "daily", priority: "1.0" },
  { path: "/map", changefreq: "daily", priority: "0.9" },
  { path: "/explore", changefreq: "daily", priority: "0.9" },
  { path: "/tourism", changefreq: "weekly", priority: "0.8" },
  { path: "/heritage", changefreq: "weekly", priority: "0.8" },
  { path: "/investment", changefreq: "weekly", priority: "0.8" },
  { path: "/opportunity", changefreq: "weekly", priority: "0.6" },
  { path: "/organizations", changefreq: "weekly", priority: "0.7" },
  { path: "/documents", changefreq: "weekly", priority: "0.7" },
  { path: "/media", changefreq: "weekly", priority: "0.6" },
  { path: "/government", changefreq: "monthly", priority: "0.5" },
  { path: "/about", changefreq: "monthly", priority: "0.5" },
  { path: "/annual-report", changefreq: "monthly", priority: "0.5" },
  { path: "/press-kit", changefreq: "monthly", priority: "0.4" },
  { path: "/media-kit", changefreq: "monthly", priority: "0.4" },
  { path: "/editorial-policy", changefreq: "yearly", priority: "0.3" },
  { path: "/corrections-policy", changefreq: "yearly", priority: "0.3" },
  { path: "/contact", changefreq: "yearly", priority: "0.3" },
  { path: "/chat", changefreq: "monthly", priority: "0.4" },
];

type UrlEntry = { loc: string; changefreq: string; priority: string };

function xmlEscape(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function buildXml(entries: UrlEntry[]): string {
  const urls = entries
    .map(
      (entry) => `  <url>
    <loc>${xmlEscape(entry.loc)}</loc>
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
  </url>`,
    )
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
}

async function fetchDynamicEntries(): Promise<UrlEntry[]> {
  if (!process.env.DATABASE_URL) {
    console.warn(
      "[sitemap] DATABASE_URL is not set; generating static-only sitemap.",
    );
    return [];
  }

  // Imported dynamically (and only after confirming DATABASE_URL is set) so a
  // missing DB configuration can never crash the frontend build — it just
  // falls back to a static-only sitemap.
  const { ne } = await import("drizzle-orm");
  const { pool, db, projectsTable, organizationsTable, documentsTable } = await import(
    "@workspace/db"
  );

  const entries: UrlEntry[] = [];

  try {
    const [projects, organizations, documents] = await Promise.all([
      db
        .select({ id: projectsTable.id })
        .from(projectsTable)
        .where(ne(projectsTable.verificationLevel, "archived")),
      db.select({ slug: organizationsTable.slug }).from(organizationsTable),
      db
        .select({ id: documentsTable.id })
        .from(documentsTable)
        .where(ne(documentsTable.verificationLevel, "archived")),
    ]);

    // Frontend routes are id-based for projects/documents (/projects/:id,
    // /documents/:id) and slug-based for organizations (/organizations/:slug).
    for (const project of projects) {
      entries.push({
        loc: `${SITE_URL}/projects/${project.id}`,
        changefreq: "weekly",
        priority: "0.7",
      });
    }

    for (const org of organizations) {
      entries.push({
        loc: `${SITE_URL}/organizations/${org.slug}`,
        changefreq: "monthly",
        priority: "0.6",
      });
    }

    for (const document of documents) {
      entries.push({
        loc: `${SITE_URL}/documents/${document.id}`,
        changefreq: "monthly",
        priority: "0.5",
      });
    }

    console.log(
      `[sitemap] Included ${projects.length} projects, ${organizations.length} organizations, ${documents.length} documents.`,
    );
  } catch (error) {
    console.warn(
      "[sitemap] Could not reach the database to include dynamic entities; generating static-only sitemap.",
      error instanceof Error ? error.message : error,
    );
    return [];
  } finally {
    await pool.end().catch(() => undefined);
  }

  return entries;
}

async function main() {
  const staticEntries: UrlEntry[] = STATIC_ROUTES.map((route) => ({
    loc: `${SITE_URL}${route.path}`,
    changefreq: route.changefreq,
    priority: route.priority,
  }));

  const dynamicEntries = await fetchDynamicEntries();
  const entries = [...staticEntries, ...dynamicEntries];

  const outputPath = path.resolve(import.meta.dirname, "..", "public", "sitemap.xml");
  fs.writeFileSync(outputPath, buildXml(entries), "utf8");
  console.log(`[sitemap] Wrote ${entries.length} URLs to ${outputPath}`);
}

main().catch((error) => {
  console.error("[sitemap] Failed to generate sitemap:", error);
  process.exit(1);
});
