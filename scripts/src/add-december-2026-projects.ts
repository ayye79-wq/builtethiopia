/**
 * Adds three projects announced 17–20 December 2026, and the category two of
 * them need. Every figure comes from the source linked on the record.
 *
 * Previews by default and changes nothing. Pass --apply to write.
 * Safe to run twice: rows whose slug already exists are left alone.
 */
import { categoriesTable, db, pool, projectsTable, regionsTable } from "@workspace/db";

const apply = process.argv.includes("--apply");

const category = {
  name: "Infrastructure & Energy",
  slug: "infrastructure-energy",
  description: "Power, transport and other networks.",
  color: "#DC2626",
  icon: "Zap",
};

const EEU = "https://eeu.gov.et/en/media/news";

const projects = [
  {
    categorySlug: "corridor-development",
    regionSlug: "addis-ababa",
    name: "Selam Road–Bole Karamara Bridge Riverside Project (Selam Park)",
    slug: "selam-road-bole-karamara-riverside",
    status: "completed" as const,
    completionYear: 2026,
    investmentAmount: null,
    shortDescription:
      "A 50-hectare riverside park in Addis Ababa, on the former Peacock Park, inaugurated in December 2026.",
    description:
      "The Selam Road–Bole Karamara Bridge Riverside Project covers 50 hectares of central Addis Ababa, including the area known as Peacock Park. The Ethiopian News Agency reported its inauguration on 20 December 2026 and describes it as part of the city's corridor development programme. It has artificial lakes with boating, cycling and walking paths, a water park, sports facilities, shops, restaurants and electric vehicle charging stations. The map marker shows Peacock Park, not the project's full boundary.",
    latitude: 9.0013,
    longitude: 38.7758,
    sourceOrganization: "Ethiopian News Agency",
    sources: [
      {
        title: "50-hectare riverside development inaugurated, 2026 (Ethiopian News Agency)",
        url: "https://www.ena.et/web/eng/w/eng_10122061",
      },
    ],
  },
  {
    categorySlug: category.slug,
    regionSlug: "snnpr",
    name: "PRIME-1 Electricity Network Upgrade, Phase 1 Lot 3",
    slug: "prime-1-phase-1-lot-3",
    status: "planned" as const,
    completionYear: null,
    investmentAmount: "$33 million USD",
    shortDescription:
      "Planned upgrade of the electricity network in nine cities, with 410 transformers and 565 km of lines.",
    description:
      "Ethiopian Electric Utility signed an agreement with the Indian company Alpha T&D, announced on 17 December 2026, to upgrade electricity distribution in nine cities: Gambella, Arba Minch, Konso, Yirgacheffe, Wolkite, Butajira, Worabe, Alaba and Durame. The work covers 410 distribution transformers and 565 kilometres of medium-voltage lines, and is planned to take 24 months. The budget is 33 million US dollars, financed by a World Bank loan and the Government of Ethiopia. The map marker is approximate because the work is spread across nine cities.",
    latitude: 7.05,
    longitude: 37.95,
    sourceOrganization: "Ethiopian Electric Utility",
    sources: [
      {
        title: "Agreement on electricity supply in nine cities, 2026 (Ethiopian Electric Utility)",
        url: `${EEU}/eeu-inks-agreement-to-enhance-electricity-supply-reliability-in-nine-cities`,
      },
    ],
  },
  {
    categorySlug: category.slug,
    regionSlug: "oromia",
    name: "ADELE Off-Grid Solar for Schools and Health Facilities, Lot 2",
    slug: "adele-off-grid-solar-lot-2",
    status: "planned" as const,
    completionYear: null,
    investmentAmount: "US$6.68 million + ETB 93 million",
    shortDescription:
      "Planned solar power for 211 schools and health facilities in Somali Region and eastern Oromia.",
    description:
      "Ethiopian Electric Utility signed an agreement with the Chinese company Instec Sinosolar, announced on 17 December 2026, to install standalone solar systems at 211 institutions. They are 45 secondary schools and 44 health centres in Somali Region, and 38 secondary schools and 84 health facilities in eastern Oromia. The work is planned to finish within two years and is funded by the World Bank. It is Lot 2 of Component 4 of the ADELE off-grid programme. The map marker is approximate because the sites are spread across two regions.",
    latitude: 9.2256,
    longitude: 42.3322,
    sourceOrganization: "Ethiopian Electric Utility",
    sources: [
      {
        title: "Solar electricity for 211 institutions, 2026 (Ethiopian Electric Utility)",
        url: `${EEU}/eeu-to-provide-electricity-access-to-211-social-institutions`,
      },
    ],
  },
];

async function run() {
  const regions = await db.select().from(regionsTable);
  const categories = await db.select().from(categoriesTable);
  const existing = new Set((await db.select({ slug: projectsTable.slug }).from(projectsTable)).map((p) => p.slug));

  const regionId = (slug: string) => {
    const region = regions.find((r) => r.slug === slug);
    if (!region) throw new Error(`Region "${slug}" not found`);
    return region.id;
  };
  const toRow = (project: (typeof projects)[number], categoryId: number) => {
    const { categorySlug: _category, regionSlug, sources, ...fields } = project;
    return {
      ...fields,
      categoryId,
      regionId: regionId(regionSlug),
      sourceLinks: JSON.stringify(sources),
      updatedAt: new Date(),
    };
  };

  const pending = projects.filter((p) => !existing.has(p.slug));

  if (!apply) {
    const newId = 0; // shown for a category that does not exist yet
    const rows = pending.map((p) => toRow(p, categories.find((c) => c.slug === p.categorySlug)?.id ?? newId));
    console.log(JSON.stringify({ addCategory: !categories.some((c) => c.slug === category.slug), category, rows }, null, 2));
    console.error(`Preview only: ${rows.length} project(s) would be added. Run with --apply to write.`);
    return;
  }

  await db.transaction(async (tx) => {
    await tx.insert(categoriesTable).values(category).onConflictDoNothing({ target: categoriesTable.slug });
    const current = await tx.select().from(categoriesTable);
    for (const project of pending) {
      const match = current.find((c) => c.slug === project.categorySlug);
      if (!match) throw new Error(`Category "${project.categorySlug}" not found`);
      const [added] = await tx
        .insert(projectsTable)
        .values(toRow(project, match.id))
        .onConflictDoNothing({ target: projectsTable.slug })
        .returning({ id: projectsTable.id, name: projectsTable.name });
      if (added) console.log(`Added ${added.id}: ${added.name}`);
    }
  });
}

run()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
