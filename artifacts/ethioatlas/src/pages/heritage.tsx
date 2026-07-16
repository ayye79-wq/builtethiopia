import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useListProjects } from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { motion, AnimatePresence } from "framer-motion";
import { Landmark, ChevronDown, ChevronUp, Sparkles, ArrowRight, TrendingUp, Clock, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";

/* ─── Featured Story ───────────────────────────────────────────────────── */
const FEATURED_STORY = {
  badge: "Featured Transformation Story",
  title: "The Restoration and Modernization of Lalibela",
  subtitle:
    "Ethiopia's most sacred living city — 11 monolithic churches carved from solid rock in the 12th century — is being connected to the modern world without losing a single stone of its soul.",
  stats: [
    { value: "11",   label: "Rock-hewn churches" },
    { value: "1978", label: "UNESCO listed" },
    { value: "2023", label: "Road access completed" },
    { value: "60%",  label: "Tourism growth since 2018" },
  ],
  image: "https://images.pexels.com/photos/7438884/pexels-photo-7438884.jpeg?auto=compress&cs=tinysrgb&w=1600",
  projectName: "Lalibela Rock-Hewn Churches",
  aiPrompt: "Tell me the full story of Lalibela — its history, its restoration, and what has changed since 2018.",
};

/* ─── Heritage badge — replaces meaningless "Completed" ───────────────── */
interface HeritageBadge { label: string; className: string }

function getHeritageBadge(name: string, hasUNESCO: boolean): HeritageBadge {
  if (hasUNESCO)
    return { label: "UNESCO World Heritage", className: "bg-amber-500/15 text-amber-700 border-amber-500/20" };
  if (/museum/i.test(name))
    return { label: "Active Museum",         className: "bg-blue-500/15 text-blue-700 border-blue-500/20" };
  if (/national park|wildlife/i.test(name))
    return { label: "Protected Area",        className: "bg-emerald-500/15 text-emerald-700 border-emerald-500/20" };
  if (/memorial|adwa zero/i.test(name))
    return { label: "National Memorial",     className: "bg-red-500/15 text-red-700 border-red-500/20" };
  if (/walled city|jugol/i.test(name))
    return { label: "Living Heritage City",  className: "bg-purple-500/15 text-purple-700 border-purple-500/20" };
  if (/conservation|restoration/i.test(name))
    return { label: "Active Restoration",    className: "bg-teal-500/15 text-teal-700 border-teal-500/20" };
  if (/library/i.test(name))
    return { label: "Cultural Institution",  className: "bg-indigo-500/15 text-indigo-700 border-indigo-500/20" };
  if (/pan-african|pan african/i.test(name))
    return { label: "Pan-African Monument",  className: "bg-orange-500/15 text-orange-700 border-orange-500/20" };
  return { label: "Heritage Site",           className: "bg-amber-500/15 text-amber-700 border-amber-500/20" };
}

/* ─── Per-site enrichment ──────────────────────────────────────────────── */
interface Impact { text: string; source?: string }
interface SiteEnrichment {
  timeline: { year: string; label: string; accent?: boolean }[];
  impacts: Impact[];
}

/* Keys match exact DB project names. Normalizer below handles fuzzy fallback. */
const ENRICHMENT: Record<string, SiteEnrichment> = {
  "Lalibela Rock-Hewn Churches": {
    timeline: [
      { year: "1181",  label: "Founded" },
      { year: "1978",  label: "UNESCO Listed", accent: true },
      { year: "2019",  label: "Restoration" },
      { year: "2023",  label: "Road Access",   accent: true },
    ],
    impacts: [
      { text: "New all-weather road connecting Lalibela to the Weldiya Corridor completed (2023)", source: "Ethiopian Roads Authority" },
      { text: "Visitor interpretation centre and heritage museum opened", source: "Ministry of Tourism" },
      { text: "Tourist arrivals grew approximately 60% between 2018 and 2022", source: "ENA / Ministry of Tourism" },
    ],
  },

  "Lalibela Rock Churches Conservation": {
    timeline: [
      { year: "1181",  label: "Founded" },
      { year: "1978",  label: "UNESCO Listed", accent: true },
      { year: "2019",  label: "Phase I" },
      { year: "2024",  label: "Phase II",      accent: true },
    ],
    impacts: [
      { text: "Multi-phase structural conservation of 11 monolithic churches under active management", source: "UNESCO / Ethiopian Heritage Authority" },
      { text: "Protective roofing structures installed over key churches to prevent water damage", source: "UNESCO / AWHF" },
      { text: "Local community trained as certified heritage guides and conservators", source: "Ministry of Tourism" },
    ],
  },

  "Aksum Obelisks Heritage Site": {
    timeline: [
      { year: "~300 AD", label: "Kingdom Peak" },
      { year: "1980",    label: "UNESCO Listed", accent: true },
      { year: "2017",    label: "New Museum" },
      { year: "2023",    label: "Airport Upgrade", accent: true },
    ],
    impacts: [
      { text: "Aksum Airport expanded to handle regional jets for direct connections", source: "Ethiopian Civil Aviation Authority" },
      { text: "Stele Park visitor centre and landscaping completed", source: "Ministry of Tourism" },
      { text: "Heritage trail coverage around the site increased by approximately 45%", source: "Ethiopian Heritage Authority" },
    ],
  },

  "Aksum Archaeological Park": {
    timeline: [
      { year: "~300 AD", label: "Kingdom Peak" },
      { year: "1980",    label: "UNESCO Listed", accent: true },
      { year: "2021",    label: "Park Created" },
      { year: "2024",    label: "Expanded",      accent: true },
    ],
    impacts: [
      { text: "Dedicated archaeological park protecting the Stele Field and Queen of Sheba's Palace", source: "Ethiopian Heritage Authority" },
      { text: "On-site museum housing Axumite coinage, inscriptions, and artefacts", source: "Ministry of Tourism" },
      { text: "Research partnerships with Addis Ababa University and international institutes", source: "AAU" },
    ],
  },

  "Fasil Ghebbi Conservation Project": {
    timeline: [
      { year: "1636",  label: "Castle Built" },
      { year: "1979",  label: "UNESCO Listed", accent: true },
      { year: "2021",  label: "Renovation" },
      { year: "2024",  label: "Visitor Hub",   accent: true },
    ],
    impacts: [
      { text: "Fasilidas Bath fully restored and re-opened with interpretive signage", source: "Ethiopian Heritage Authority" },
      { text: "Gondar–Bahir Dar expressway improved access to the royal city", source: "Ethiopian Roads Authority" },
      { text: "Night-time illumination of the castle complex completed", source: "Ministry of Tourism" },
    ],
  },

  "Harar Jugol Walled City": {
    timeline: [
      { year: "1520",  label: "Walls Built" },
      { year: "2006",  label: "UNESCO Listed", accent: true },
      { year: "2019",  label: "Heritage Trail" },
      { year: "2024",  label: "Active Hub",    accent: true },
    ],
    impacts: [
      { text: "Heritage trail maps and signage installed throughout the 82 mosques and five gates", source: "Harari Regional Heritage Bureau" },
      { text: "Hyena feeding ritual formalized as a protected cultural tourism product", source: "Ministry of Tourism" },
      { text: "Old Town restoration programme covering 150+ traditional Harari houses", source: "Harari Regional Government" },
    ],
  },

  "Harar Jugol Conservation Phase II": {
    timeline: [
      { year: "1520",  label: "Walls Built" },
      { year: "2006",  label: "UNESCO Listed", accent: true },
      { year: "2022",  label: "Phase II Start" },
      { year: "2025",  label: "Ongoing",        accent: true },
    ],
    impacts: [
      { text: "Structural reinforcement of the Jugol wall sections prone to monsoon erosion", source: "UNESCO / Harari Heritage Bureau" },
      { text: "150+ vernacular Harari houses assessed for structural and aesthetic restoration", source: "Harari Regional Government" },
      { text: "Digital mapping of all 82 mosques and cultural landmarks within the walled city", source: "Ethiopian Heritage Authority" },
    ],
  },

  "National Museum of Ethiopia": {
    timeline: [
      { year: "1944",  label: "Founded" },
      { year: "1974",  label: "Lucy Acquired",  accent: true },
      { year: "2000s", label: "Modernisation" },
      { year: "2024",  label: "Renovation",     accent: true },
    ],
    impacts: [
      { text: "Home to 'Lucy' (Australopithecus afarensis) — one of the most significant fossils in human history", source: "National Museum of Ethiopia" },
      { text: "Ongoing modernisation of display halls and conservation facilities", source: "Ministry of Culture and Sport" },
      { text: "New digital archive of Ethiopian artefacts and manuscripts in development", source: "Ministry of Culture and Sport" },
    ],
  },

  "Ethiopian Civilizations Museum": {
    timeline: [
      { year: "2019",  label: "Planned" },
      { year: "2022",  label: "Foundation" },
      { year: "2025",  label: "Construction",   accent: true },
      { year: "2027",  label: "Opening (est.)" },
    ],
    impacts: [
      { text: "World-class museum dedicated to Ethiopia's multi-civilizational heritage from Axum to the modern era", source: "Ministry of Culture and Sport" },
      { text: "Planned anchor institution for cultural tourism on the Sheger Corridor", source: "Addis Ababa City Administration" },
      { text: "International architectural competition held; design selected (2023)", source: "Ministry of Culture and Sport" },
    ],
  },

  "Adwa Zero Kilometer Project": {
    timeline: [
      { year: "1896",  label: "Battle of Adwa" },
      { year: "1996",  label: "Centenary" },
      { year: "2022",  label: "Project Launched" },
      { year: "2024",  label: "Completed",        accent: true },
    ],
    impacts: [
      { text: "Pan-African monument and public plaza marking Ethiopia's victory over colonial forces in 1896", source: "Addis Ababa City Administration" },
      { text: "Cultural anchor on the Sheger Riverside Corridor linking heritage to urban renewal", source: "Addis Ababa City Administration" },
      { text: "Diplomatic significance — celebrates Africa's first military victory over colonial forces", source: "Ministry of Foreign Affairs" },
    ],
  },

  "Adwa Pan-African Museum": {
    timeline: [
      { year: "1896",  label: "Battle of Adwa" },
      { year: "2022",  label: "Museum Begun" },
      { year: "2024",  label: "Opening",         accent: true },
    ],
    impacts: [
      { text: "National museum and memorial dedicated to the 1896 Battle of Adwa — Africa's symbol of independence", source: "Ministry of Culture and Sport" },
      { text: "Pan-African diplomatic significance: delegations from 50+ African nations attended the opening", source: "Ministry of Foreign Affairs" },
      { text: "Anchors the Sheger Corridor as Ethiopia's cultural promenade", source: "Addis Ababa City Administration" },
    ],
  },

  "Tiya Stelae Field": {
    timeline: [
      { year: "~1200", label: "Steles Erected" },
      { year: "1980",  label: "UNESCO Listed",  accent: true },
      { year: "2018",  label: "Research Centre" },
      { year: "2022",  label: "Site Protected", accent: true },
    ],
    impacts: [
      { text: "Protective fencing and anti-looting perimeter installed around all 46 steles", source: "Ethiopian Heritage Authority" },
      { text: "Archaeological research centre established with Ethiopian university partners", source: "AAU / SNNPR Heritage Bureau" },
      { text: "Access road from Butajira upgraded to all-weather standard", source: "Ethiopian Roads Authority" },
    ],
  },

  "Omo Valley Heritage and Ecotourism Initiative": {
    timeline: [
      { year: "3.3M BC", label: "Oldest Fossils" },
      { year: "1980",    label: "UNESCO Listed", accent: true },
      { year: "2020",    label: "New Finds" },
      { year: "2025",    label: "Visitor Centre", accent: true },
    ],
    impacts: [
      { text: "New visitor centre at Konso Cultural Landscape opened (2023)", source: "Ministry of Tourism" },
      { text: "South Omo Museum upgraded with expanded fossil and cultural exhibits", source: "SNNPR Heritage Bureau" },
      { text: "Research partnerships with Harvard University and Addis Ababa University active", source: "AAU / Harvard" },
    ],
  },

  "South Omo Museum and Research Center": {
    timeline: [
      { year: "2010",  label: "Established" },
      { year: "2019",  label: "Expansion" },
      { year: "2022",  label: "New Galleries",   accent: true },
      { year: "2024",  label: "Ongoing Research" },
    ],
    impacts: [
      { text: "Documents the living cultures of 16 indigenous ethnic groups in the Omo Valley", source: "SNNPR Heritage Bureau" },
      { text: "Research centre for palaeontology, anthropology, and cultural heritage studies", source: "AAU" },
      { text: "Connected to ecotourism routes linking visitors to Omo Valley cultural communities", source: "Ministry of Tourism" },
    ],
  },

  "Simien Mountains National Park": {
    timeline: [
      { year: "~30M BC", label: "Formation" },
      { year: "1978",    label: "UNESCO Listed", accent: true },
      { year: "2019",    label: "Road Upgrade" },
      { year: "2023",    label: "Eco-Lodges",   accent: true },
    ],
    impacts: [
      { text: "Main trekking route from Debark upgraded to reduce erosion damage", source: "Ethiopian Roads Authority" },
      { text: "Ranger stations and patrol infrastructure strengthened across the park", source: "Ethiopian Wildlife Conservation Authority" },
      { text: "Walia ibex population recovered from approximately 150 to over 1,200 individuals", source: "EWCA" },
    ],
  },

  "Jimma Palace Museum": {
    timeline: [
      { year: "1930s", label: "Palace Built" },
      { year: "1990",  label: "Museum Opened" },
      { year: "2019",  label: "Renovation" },
      { year: "2022",  label: "Upgraded",     accent: true },
    ],
    impacts: [
      { text: "Restored Ottoman-influenced palace showcasing the history of the Kaffa Kingdom and Jimma Sultanate", source: "Oromia Cultural Bureau" },
      { text: "New exhibition halls added covering Oromo cultural heritage and coffee history", source: "Ministry of Tourism" },
      { text: "Connected to the Jimma–Hawassa tourism corridor development", source: "Ministry of Tourism" },
    ],
  },

  "Yohannes IV Palace Restoration": {
    timeline: [
      { year: "1880s", label: "Palace Built" },
      { year: "1990s", label: "Neglected" },
      { year: "2019",  label: "Restoration" },
      { year: "2021",  label: "Reopened",    accent: true },
    ],
    impacts: [
      { text: "Palace of Emperor Yohannes IV fully restored and reopened as a heritage museum in Mekelle", source: "Tigray Cultural Bureau" },
      { text: "Documents the reign of Emperor Yohannes IV (1871–1889) and Ethiopia's northern history", source: "Ministry of Culture and Sport" },
      { text: "Part of Tigray's broader post-conflict heritage recovery programme", source: "Tigray Regional Government" },
    ],
  },

  "Dire Dawa Heritage Quarter": {
    timeline: [
      { year: "1902",  label: "City Founded" },
      { year: "1980s", label: "Railway Peak" },
      { year: "2020",  label: "Heritage Plan" },
      { year: "2024",  label: "Restoration",  accent: true },
    ],
    impacts: [
      { text: "Preservation of the historic French-era railway town architecture in Kezira district", source: "Dire Dawa City Administration" },
      { text: "Heritage trail linking the historic station, market, and French Quarter landmarks", source: "Ministry of Tourism" },
      { text: "Dire Dawa positioned as an eastern gateway heritage destination on the rail tourism corridor", source: "Ethiopian Tourism Organization" },
    ],
  },

  "Ethiopia Museum of Art and Science": {
    timeline: [
      { year: "2018",  label: "Planned" },
      { year: "2020",  label: "Construction" },
      { year: "2022",  label: "Opened",       accent: true },
      { year: "2024",  label: "Expanding" },
    ],
    impacts: [
      { text: "First dedicated museum of art and science in Ethiopia, located in Addis Ababa", source: "Ministry of Culture and Sport" },
      { text: "Houses rotating exhibitions of Ethiopian contemporary art alongside science exhibits", source: "Ethiopia Museum of Art and Science" },
      { text: "Educational programme serving 50,000+ school visitors annually", source: "Ministry of Education" },
    ],
  },

  "National Library of Ethiopia Modernization": {
    timeline: [
      { year: "1944",  label: "Founded" },
      { year: "2015",  label: "Digital Push" },
      { year: "2021",  label: "Renovation" },
      { year: "2023",  label: "Modernised",   accent: true },
    ],
    impacts: [
      { text: "Digitisation of over 200,000 Ethiopian manuscripts, books, and archival documents", source: "National Library of Ethiopia" },
      { text: "Expanded public reading halls and research facilities serving researchers and students", source: "Ministry of Culture and Sport" },
      { text: "Open-access digital portal for Ethiopian heritage literature in development", source: "National Library of Ethiopia" },
    ],
  },
};

/* ─── Fuzzy name match — handles parentheses/spacing differences ──────── */
function normalise(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function getEnrichment(projectName: string): SiteEnrichment | undefined {
  if (ENRICHMENT[projectName]) return ENRICHMENT[projectName];
  const norm = normalise(projectName);
  const entry = Object.entries(ENRICHMENT).find(([k]) => normalise(k) === norm);
  return entry?.[1];
}

/* ─── Heritage badge derivation ────────────────────────────────────────── */
function deriveHeritageBadge(name: string, enrichment?: SiteEnrichment): HeritageBadge {
  const hasUNESCO = enrichment?.timeline.some((e) => e.label.toLowerCase().includes("unesco")) ?? false;
  return getHeritageBadge(name, hasUNESCO);
}

/* ─── AI questions ─────────────────────────────────────────────────────── */
const AI_QUESTIONS = (name: string) => [
  `Why is ${name} important to Ethiopia?`,
  `What development projects are near ${name}?`,
  `What has changed at ${name} since 2018?`,
  `How do I visit ${name}?`,
];

/* ─── Timeline strip ───────────────────────────────────────────────────── */
function TimelineStrip({ events }: { events: SiteEnrichment["timeline"] }) {
  return (
    <div className="flex items-center gap-0 w-full overflow-x-auto pb-1 scrollbar-none">
      {events.map((e, i) => (
        <div key={i} className="flex items-center flex-shrink-0">
          <div className="flex flex-col items-center">
            <div className={`w-2.5 h-2.5 rounded-full border-2 ${e.accent ? "bg-primary border-primary" : "bg-muted-foreground/30 border-muted-foreground/30"}`} />
            <span className="text-[11px] font-medium text-primary mt-1 whitespace-nowrap">{e.year}</span>
            <span className="text-[11px] text-muted-foreground whitespace-nowrap max-w-[60px] text-center leading-tight">{e.label}</span>
          </div>
          {i < events.length - 1 && (
            <div className="h-px w-6 bg-border mx-1 flex-shrink-0 mt-[-18px]" />
          )}
        </div>
      ))}
    </div>
  );
}

/* ─── Heritage Card ────────────────────────────────────────────────────── */
function HeritageCard({ project, index }: { project: any; index: number }) {
  const [expanded, setExpanded] = useState(false);
  const [, navigate] = useLocation();
  const enrichment = getEnrichment(project.name);
  const badge = deriveHeritageBadge(project.name, enrichment);
  const aiQs = AI_QUESTIONS(project.name);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
    >
      <Card className="overflow-hidden border-border/50 hover:border-primary/30 transition-all duration-300 hover:shadow-md flex flex-col">
        {/* Image */}
        <Link href={`/projects/${project.id}`}>
          <div className="h-48 w-full bg-muted relative overflow-hidden cursor-pointer shrink-0">
            <img
              src={project.imageUrl || "https://images.unsplash.com/photo-1531366936337-7c912a4589a7?w=800"}
              alt={project.name}
              className="object-cover w-full h-full hover:scale-105 transition-transform duration-500"
              onError={(e) => { (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1531366936337-7c912a4589a7?w=800"; }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
            {/* Context-appropriate badge — not "Completed" */}
            <div className="absolute top-3 right-3">
              <span className={`text-xs px-2.5 py-1 rounded-full border font-medium backdrop-blur-sm bg-background/85 ${badge.className}`}>
                {badge.label}
              </span>
            </div>
          </div>
        </Link>

        <CardHeader className="pb-2">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <Badge variant="outline" className="text-xs text-amber-700 border-amber-500/30 bg-amber-500/5">
              Heritage & Culture
            </Badge>
            <span className="text-xs text-muted-foreground">{project.regionName}</span>
          </div>
          <Link href={`/projects/${project.id}`}>
            <CardTitle className="line-clamp-2 leading-tight text-base hover:text-primary transition-colors cursor-pointer">
              {project.name}
            </CardTitle>
          </Link>
        </CardHeader>

        <CardContent className="space-y-3 pb-3 flex flex-col flex-1">
          <CardDescription className="line-clamp-2 text-sm">
            {project.shortDescription || project.description}
          </CardDescription>

          {/* Timeline */}
          {enrichment ? (
            <div>
              <div className="flex items-center gap-1.5 mb-2">
                <Clock className="h-3 w-3 text-muted-foreground" />
                <span className="text-[11px] uppercase tracking-wider text-muted-foreground font-medium">Timeline</span>
              </div>
              <TimelineStrip events={enrichment.timeline} />
            </div>
          ) : (
            /* Placeholder for sites without enrichment yet */
            <div className="text-xs text-muted-foreground/50">
              Historical timeline not yet available for this site.
            </div>
          )}

          {/* Expand toggle */}
          <button
            onClick={() => setExpanded(!expanded)}
            className="w-full flex items-center justify-between text-xs text-muted-foreground hover:text-foreground transition-colors pt-1 border-t border-border/40 mt-auto"
          >
            <span className="font-medium">Transformation Impact &amp; Ask Fantoli</span>
            {expanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          </button>

          <AnimatePresence>
            {expanded && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div className="space-y-4 pt-1">

                  {/* Transformation Impact */}
                  {enrichment && (
                    <div>
                      <div className="flex items-center gap-1.5 mb-2">
                        <TrendingUp className="h-3.5 w-3.5 text-emerald-500" />
                        <span className="text-xs font-semibold text-foreground">Transformation Impact</span>
                      </div>
                      <ul className="space-y-2">
                        {enrichment.impacts.map((impact, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-emerald-500 flex-shrink-0" />
                            <div>
                              <p className="text-xs text-muted-foreground leading-relaxed">{impact.text}</p>
                              {impact.source && (
                                <p className="text-[11px] text-muted-foreground/70 mt-0.5 flex items-center gap-1">
                                  <ShieldCheck className="h-2.5 w-2.5" /> Source: {impact.source}
                                </p>
                              )}
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Ask Fantoli */}
                  <div>
                    <div className="flex items-center gap-1.5 mb-2">
                      <Sparkles className="h-3.5 w-3.5 text-primary" />
                      <span className="text-xs font-semibold text-foreground">Ask Fantoli</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {aiQs.map((q, i) => (
                        <button
                          key={i}
                          onClick={() => navigate(`/chat?q=${encodeURIComponent(q)}`)}
                          className="text-sm px-3 py-2 rounded-full border border-primary/25 text-primary hover:bg-primary hover:text-white transition-all duration-150"
                        >
                          {q.replace(project.name, "this site")}
                        </button>
                      ))}
                    </div>
                  </div>

                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </CardContent>
      </Card>
    </motion.div>
  );
}

/* ─── Page ─────────────────────────────────────────────────────────────── */
export default function HeritagePage() {
  const [search, setSearch] = useState("");
  const [, navigate] = useLocation();

  const { data: projects, isLoading } = useListProjects({ search, category: "heritage-culture" });
  const { data: allProjects } = useListProjects({ search });

  const heritageProjects = (() => {
    const byCategory = projects ?? [];
    if (byCategory.length >= 3) return byCategory;
    return (allProjects ?? []).filter((p) =>
      ["heritage", "culture", "museum", "church", "castle", "obelisk", "archaeological", "historic", "walled", "lalibela", "aksum", "gondar", "harar", "simien", "adwa", "tiya", "omo"].some(
        (kw) =>
          p.name.toLowerCase().includes(kw) ||
          (p.shortDescription ?? "").toLowerCase().includes(kw) ||
          (p.categoryName ?? "").toLowerCase().includes(kw)
      )
    );
  })();

  return (
    <div className="container mx-auto px-4 py-8">

      {/* ── Featured Story ──────────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-2xl mb-6 min-h-[380px] flex items-end"
      >
        <img
          src={FEATURED_STORY.image}
          alt={FEATURED_STORY.title}
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/10" />
        <div className="relative z-10 p-8 w-full">
          <Badge className="mb-4 bg-primary text-white border-none text-xs tracking-wider uppercase">
            ✦ Featured Transformation Story
          </Badge>
          <h2 className="text-3xl md:text-4xl font-serif font-bold text-white leading-tight max-w-2xl mb-3">
            {FEATURED_STORY.title}
          </h2>
          <p className="text-white/75 max-w-xl text-sm leading-relaxed mb-6">
            {FEATURED_STORY.subtitle}
          </p>
          <div className="flex flex-wrap gap-6 mb-6">
            {FEATURED_STORY.stats.map((s) => (
              <div key={s.label}>
                <div className="text-xl font-bold text-white font-serif">{s.value}</div>
                <div className="text-white/60 text-xs">{s.label}</div>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap gap-3">
            <Button
              className="bg-primary hover:bg-primary/90 text-white rounded-full gap-2"
              onClick={() => {
                const p = heritageProjects.find((p) => p.name === FEATURED_STORY.projectName);
                if (p) navigate(`/projects/${p.id}`);
              }}
            >
              Read the Full Story <ArrowRight className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              className="rounded-full gap-2 border-white/40 text-white hover:bg-white/10 hover:text-white bg-transparent"
              onClick={() => navigate(`/chat?q=${encodeURIComponent(FEATURED_STORY.aiPrompt)}`)}
            >
              <Sparkles className="h-4 w-4" /> Ask Fantoli
            </Button>
          </div>
        </div>
      </motion.div>

      {/* ── Page header + Stats — dark amber band ───────────────────────── */}
      <div className="rounded-2xl bg-gradient-to-br from-stone-950 via-amber-950/60 to-slate-950 px-6 py-6 mb-6 overflow-hidden relative">
        <div className="absolute inset-0 opacity-[0.035]" style={{ backgroundImage: "linear-gradient(#fff 1px,transparent 1px),linear-gradient(90deg,#fff 1px,transparent 1px)", backgroundSize: "40px 40px" }} />
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-1.5">
            <span className="inline-block w-4 h-px bg-primary" />
            <span className="text-[11px] uppercase tracking-[0.18em] text-amber-400/70 font-medium">Heritage &amp; Culture</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-serif font-bold text-white mb-1">Heritage Explorer</h1>
          <p className="text-slate-400 text-sm mb-6 max-w-xl">
            Ethiopia is home to some of the world's oldest civilizations. Each site shows its history, transformation impact, and connections to modern development.
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-0 divide-y md:divide-y-0 md:divide-x divide-white/[0.08]">
            {[
              { label: "UNESCO Sites",         value: "9",      sub: "world heritage listed",    accent: "text-amber-400"   },
              { label: "Rock-Hewn Churches",   value: "11",     sub: "carved from solid rock",   accent: "text-primary"     },
              { label: "Ancient Obelisks",     value: "3+",     sub: "axumite empire",           accent: "text-sky-400"     },
              { label: "Centuries of History", value: "3,000+", sub: "documented civilisation",  accent: "text-emerald-400" },
            ].map(({ label, value, sub, accent }) => (
              <div key={label} className="px-5 py-3 first:pl-0 last:pr-0">
                <div className={`text-4xl md:text-5xl font-serif font-bold leading-none tabular-nums ${accent}`}>{value}</div>
                <div className="text-white/90 text-sm font-medium mt-2">{label}</div>
                <div className="text-slate-500 text-[11px] mt-0.5">{sub}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Search ───────────────────────────────────────────────────────── */}
      <div className="mb-8">
        <Input
          placeholder="Search heritage sites..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-sm"
        />
      </div>

      {/* ── Grid ─────────────────────────────────────────────────────────── */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1,2,3,4,5,6].map((i) => <Skeleton key={i} className="h-96 w-full rounded-xl" />)}
        </div>
      ) : heritageProjects.length === 0 ? (
        <div className="text-center py-20 bg-muted/30 rounded-xl border border-border">
          <Landmark className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
          <h3 className="text-xl font-medium">No heritage sites found</h3>
          <p className="text-muted-foreground mt-2">Try adjusting your search.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {heritageProjects.map((project, i) => (
            <HeritageCard key={project.id} project={project} index={i} />
          ))}
        </div>
      )}
    </div>
  );
}
