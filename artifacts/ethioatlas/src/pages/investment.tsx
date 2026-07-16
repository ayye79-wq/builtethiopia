import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useListProjects } from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import {
  TrendingUp, Factory, Sparkles, Globe, Zap, Users,
  ChevronDown, ChevronUp, Clock, Link2, ShieldCheck,
  MapPin, Briefcase, CheckCircle2,
} from "lucide-react";

/* ─── Status colours ───────────────────────────────────────────────────── */
const STATUS_COLORS: Record<string, string> = {
  completed:   "bg-emerald-500/15 text-emerald-700 border-emerald-500/20",
  ongoing:     "bg-blue-500/15 text-blue-700 border-blue-500/20",
  in_progress: "bg-amber-500/15 text-amber-700 border-amber-500/20",
  planned:     "bg-slate-500/15 text-slate-600 border-slate-500/20",
};
const STATUS_LABELS: Record<string, string> = {
  completed:   "Operational",
  ongoing:     "Under Construction",
  in_progress: "In Development",
  planned:     "Pipeline",
};

/* ─── Hero stats ───────────────────────────────────────────────────────── */
const HIGHLIGHTS = [
  { icon: <Factory className="h-5 w-5" />, value: "13+",   label: "Industrial Parks",      color: "text-blue-600" },
  { icon: <Globe   className="h-5 w-5" />, value: "$5B+",  label: "FDI Attracted",          color: "text-primary" },
  { icon: <Users   className="h-5 w-5" />, value: "100K+", label: "Jobs Created",            color: "text-emerald-600" },
  { icon: <Zap     className="h-5 w-5" />, value: "5,150", label: "MW Clean Energy (GERD)", color: "text-amber-600" },
];

/* ─── Why Ethiopia proof points ────────────────────────────────────────── */
const WHY_ETHIOPIA = [
  { label: "Strategic location",       detail: "Land bridge between Africa, Middle East & Asia" },
  { label: "100M+ consumer market",    detail: "2nd-largest population in Africa" },
  { label: "Renewable energy surplus", detail: "GERD + 11 hydro plants; one of Africa's cheapest power" },
  { label: "10-year tax holidays",     detail: "For qualifying export-oriented industries" },
  { label: "Pan-African trade access", detail: "AfCFTA signatory with AGOA preferential US access" },
];

/* ─── Fantoli questions ────────────────────────────────────────────────── */
const QUICK_QUESTIONS = [
  "What are the best investment opportunities in Ethiopia right now?",
  "Which industrial parks offer 100% foreign ownership?",
  "Investment opportunities in Ethiopian agriculture",
  "What incentives does Ethiopia offer foreign investors?",
];

/* ─── Per-project enrichment ───────────────────────────────────────────── */
interface Snapshot {
  investment: string;
  jobs: string;
  sector: string;
  markets?: string;
}
interface OpportunitySignal {
  label: string;
  level: "high" | "medium" | "low";
}
interface InvestEnrichment {
  snapshot: Snapshot;
  timeline: { year: string; label: string; accent?: boolean }[];
  signals: OpportunitySignal[];
  connectedAssets: string[];
  impacts: { text: string; source?: string }[];
}

const SIGNAL_BAR: Record<"high" | "medium" | "low", { width: string; color: string; text: string }> = {
  high:   { width: "w-4/5",  color: "bg-emerald-500", text: "High" },
  medium: { width: "w-3/5",  color: "bg-amber-400",   text: "Medium" },
  low:    { width: "w-2/5",  color: "bg-slate-300",    text: "Low" },
};

const ENRICHMENT: Record<string, InvestEnrichment> = {
  "Hawassa Industrial Park": {
    snapshot: { investment: "$250M", jobs: "30,000+", sector: "Textiles & Manufacturing", markets: "EU, US, Middle East" },
    timeline: [
      { year: "2014", label: "Groundbreaking" },
      { year: "2016", label: "Operations Begin", accent: true },
      { year: "2020", label: "Full Capacity" },
      { year: "2023", label: "Expansion Phase", accent: true },
    ],
    signals: [
      { label: "Energy Access",    level: "high" },
      { label: "Labour Pool",      level: "high" },
      { label: "Infrastructure",   level: "high" },
      { label: "Export Logistics", level: "medium" },
    ],
    connectedAssets: ["Hawassa International Airport", "Hawassa University", "Lake Hawassa Tourism Corridor", "Addis–Hawassa Expressway"],
    impacts: [
      { text: "30,000+ direct manufacturing jobs created, primarily for women (60%+ female workforce)", source: "Ethiopian Investment Commission" },
      { text: "Major tenants include PVH (Calvin Klein), H&M supply-chain factories, and Indochine Apparel", source: "EIC / Park Management" },
      { text: "Ethiopia's first eco-industrial park with solar power and effluent treatment plant", source: "UNIDO" },
    ],
  },

  "Bole-Lemi Industrial Park": {
    snapshot: { investment: "$100M", jobs: "15,000+", sector: "Textiles, Footwear & Electronics", markets: "EU, US, China" },
    timeline: [
      { year: "2010", label: "Planned" },
      { year: "2014", label: "Phase I Opens", accent: true },
      { year: "2018", label: "Phase II" },
      { year: "2022", label: "Expanded",       accent: true },
    ],
    signals: [
      { label: "Energy Access",    level: "high" },
      { label: "Labour Pool",      level: "high" },
      { label: "Infrastructure",   level: "high" },
      { label: "Export Logistics", level: "high" },
    ],
    connectedAssets: ["Addis Ababa Bole International Airport (3km)", "Ring Road Express Access", "Addis Ababa Light Rail", "Cargo Logistics Hub"],
    impacts: [
      { text: "Located 3km from Bole International Airport, giving direct air-cargo export access", source: "Ethiopian Investment Commission" },
      { text: "Phase II added 52 additional sheds bringing total factory floor to over 300,000 m²", source: "Ethiopian Industrial Parks Development Corporation" },
      { text: "Hosts major global brands including Alibaba supply-chain partners and footwear manufacturers", source: "EIC" },
    ],
  },

  "Mekelle Industrial Park": {
    snapshot: { investment: "$80M", jobs: "8,000+", sector: "Textiles & Light Manufacturing", markets: "EU, Middle East" },
    timeline: [
      { year: "2018", label: "Groundbreaking" },
      { year: "2021", label: "Operational",    accent: true },
      { year: "2023", label: "Recovery Phase" },
      { year: "2025", label: "Re-expansion",   accent: true },
    ],
    signals: [
      { label: "Energy Access",    level: "high" },
      { label: "Labour Pool",      level: "high" },
      { label: "Infrastructure",   level: "medium" },
      { label: "Export Logistics", level: "medium" },
    ],
    connectedAssets: ["Mekelle Airport", "Mekelle University", "Tigray Trade Corridor", "Northern Road Network"],
    impacts: [
      { text: "Anchors the Tigray economic recovery strategy as a primary job-creation vehicle", source: "Tigray Regional Government" },
      { text: "Factory sheds designed for rapid tenant onboarding — plug-and-produce model", source: "Ethiopian IPDC" },
      { text: "Located near Mekelle University providing access to technical and vocational training graduates", source: "Mekelle University" },
    ],
  },

  "Kombolcha Industrial Park": {
    snapshot: { investment: "$60M", jobs: "5,000+", sector: "Agro-Processing & Textiles", markets: "EU, Gulf States" },
    timeline: [
      { year: "2016", label: "Planned" },
      { year: "2019", label: "Construction" },
      { year: "2021", label: "Phase I Opens", accent: true },
      { year: "2024", label: "Full Capacity",  accent: true },
    ],
    signals: [
      { label: "Energy Access",    level: "high" },
      { label: "Labour Pool",      level: "medium" },
      { label: "Infrastructure",   level: "medium" },
      { label: "Export Logistics", level: "medium" },
    ],
    connectedAssets: ["Kombolcha Airport", "Djibouti Rail Corridor", "South Wello Agricultural Hinterland", "Weldiya–Semera Road"],
    impacts: [
      { text: "Positioned at the junction of the Djibouti rail corridor and northern highland agricultural zone", source: "Ethiopian IPDC" },
      { text: "Agro-processing focus serves Ethiopia's coffee, sesame, and pulse export sectors", source: "Ethiopian Export Promotion Authority" },
      { text: "Combined industrial and logistics park model reduces inland transport costs by an estimated 30%", source: "Ethiopian IPDC" },
    ],
  },

  "Eastern Industrial Zone Expansion": {
    snapshot: { investment: "$120M", jobs: "12,000+", sector: "Manufacturing & Assembly", markets: "Africa, EU, Asia" },
    timeline: [
      { year: "2007", label: "EIZ Founded" },
      { year: "2015", label: "Expansion I" },
      { year: "2021", label: "Phase II Opens", accent: true },
      { year: "2024", label: "China Corridor",  accent: true },
    ],
    signals: [
      { label: "Energy Access",    level: "high" },
      { label: "Labour Pool",      level: "high" },
      { label: "Infrastructure",   level: "high" },
      { label: "Export Logistics", level: "high" },
    ],
    connectedAssets: ["Addis Ababa Ring Road", "Djibouti Rail Terminal (20km)", "China-Africa Trade Hub", "Dukem Logistics Cluster"],
    impacts: [
      { text: "Ethiopia's oldest special economic zone, developed with Chinese investment — now serving as a China-Africa trade bridge", source: "Eastern Industrial Zone Authority" },
      { text: "Hosts manufacturers in steel, ceramics, chemicals, electronics, and consumer goods", source: "EIZ" },
      { text: "Direct rail connection to the Addis–Djibouti freight railway reducing export lead times", source: "Ethiopian-Djibouti Railway" },
    ],
  },

  "Dire Dawa Industrial Zone": {
    snapshot: { investment: "$90M", jobs: "7,000 (projected)", sector: "Light Manufacturing & Agro-Processing", markets: "Middle East, Asia" },
    timeline: [
      { year: "2020", label: "Planned" },
      { year: "2022", label: "Site Prepared" },
      { year: "2025", label: "Phase I Launch", accent: true },
      { year: "2027", label: "Full Operations" },
    ],
    signals: [
      { label: "Energy Access",    level: "high" },
      { label: "Labour Pool",      level: "medium" },
      { label: "Infrastructure",   level: "high" },
      { label: "Export Logistics", level: "high" },
    ],
    connectedAssets: ["Dire Dawa International Airport", "Addis–Djibouti Railway Hub", "Dire Dawa Heritage Quarter", "Gulf State Trade Corridor"],
    impacts: [
      { text: "Positioned at Dire Dawa, Ethiopia's second-largest economic city and gateway to Gulf markets", source: "Dire Dawa City Administration" },
      { text: "Addis–Djibouti railway runs through the city — fastest freight corridor to the Indian Ocean", source: "Ethiopian-Djibouti Railway" },
      { text: "Complementary to the city's historic mercantile role as Ethiopia's eastern trade gateway since 1902", source: "Dire Dawa City Administration" },
    ],
  },

  "Adama Industrial Zone": {
    snapshot: { investment: "$75M", jobs: "6,000 (projected)", sector: "Auto Assembly & Manufacturing", markets: "East Africa, EU" },
    timeline: [
      { year: "2019", label: "Planned" },
      { year: "2022", label: "Site Allocated" },
      { year: "2025", label: "Phase I Launch", accent: true },
      { year: "2027", label: "Full Operations" },
    ],
    signals: [
      { label: "Energy Access",    level: "high" },
      { label: "Labour Pool",      level: "medium" },
      { label: "Infrastructure",   level: "high" },
      { label: "Export Logistics", level: "medium" },
    ],
    connectedAssets: ["Adama Wind Farm (153MW)", "Addis–Adama Expressway", "Adama University", "Rift Valley Agricultural Zone"],
    impacts: [
      { text: "Located 100km east of Addis Ababa on Ethiopia's premier expressway — 90-min logistics run to the capital", source: "Ethiopian IPDC" },
      { text: "Adjacent to the Adama wind power cluster — one of Africa's largest wind energy projects", source: "Ethiopian Electric Power" },
      { text: "Designated hub for automotive assembly and white-goods manufacturing under the 10-year industrial plan", source: "Ministry of Industry" },
    ],
  },

  "Jimma Agro-Processing Hub": {
    snapshot: { investment: "$55M", jobs: "4,000 (projected)", sector: "Coffee, Spices & Agro-Processing", markets: "EU, Middle East, US" },
    timeline: [
      { year: "2021", label: "Concept" },
      { year: "2023", label: "Site Work" },
      { year: "2026", label: "Phase I Opens", accent: true },
      { year: "2028", label: "Full Capacity" },
    ],
    signals: [
      { label: "Energy Access",    level: "medium" },
      { label: "Labour Pool",      level: "high" },
      { label: "Infrastructure",   level: "medium" },
      { label: "Export Logistics", level: "medium" },
    ],
    connectedAssets: ["Jimma Airport", "Jimma University", "Kaffa Coffee Forest (UNESCO)", "Gibe III Hydro Dam"],
    impacts: [
      { text: "Located in the birthplace of coffee — Jimma sits at the centre of Ethiopia's $1.4B annual coffee export corridor", source: "Ethiopian Coffee and Tea Authority" },
      { text: "Agro-processing hub will capture value from coffee, spices, and tropical fruits grown in the surrounding highland", source: "Ministry of Industry" },
      { text: "Proximity to Kaffa Biosphere Reserve opens opportunities for certified organic and specialty processing", source: "Ethiopian Organic Agriculture Association" },
    ],
  },

  "Bahir Dar Textile Industrial Park": {
    snapshot: { investment: "$70M", jobs: "5,000 (projected)", sector: "Textiles & Garments", markets: "EU, US" },
    timeline: [
      { year: "2021", label: "Planned" },
      { year: "2023", label: "Site Preparation" },
      { year: "2026", label: "Phase I Opens", accent: true },
      { year: "2028", label: "Full Capacity" },
    ],
    signals: [
      { label: "Energy Access",    level: "high" },
      { label: "Labour Pool",      level: "medium" },
      { label: "Infrastructure",   level: "medium" },
      { label: "Export Logistics", level: "medium" },
    ],
    connectedAssets: ["Bahir Dar International Airport", "Lake Tana Tourism Circuit", "Tana Beles Hydro Complex", "Gondar Heritage Corridor"],
    impacts: [
      { text: "Located on the shores of Lake Tana — Ethiopia's largest lake and source of the Blue Nile", source: "Amhara Regional Government" },
      { text: "Bahir Dar is the capital of Amhara region — population 350,000+, university town with 20,000+ students", source: "Amhara Regional Government" },
      { text: "Combined with nearby Gondar heritage tourism creates a dual industrial-tourism investment corridor", source: "Ministry of Tourism" },
    ],
  },

  "Debre Birhan Industrial Zone": {
    snapshot: { investment: "$50M", jobs: "4,000 (projected)", sector: "Wool, Textiles & Cold-Chain Agro", markets: "EU, US, Gulf" },
    timeline: [
      { year: "2023", label: "Concept Approved" },
      { year: "2025", label: "Site Work" },
      { year: "2027", label: "Phase I Opens",   accent: true },
      { year: "2029", label: "Full Capacity" },
    ],
    signals: [
      { label: "Energy Access",    level: "high" },
      { label: "Labour Pool",      level: "medium" },
      { label: "Infrastructure",   level: "medium" },
      { label: "Export Logistics", level: "low" },
    ],
    connectedAssets: ["Addis Ababa (130km via highway)", "Entoto Natural Park Corridor", "Guassa Plateau Highland", "Debre Birhan University"],
    impacts: [
      { text: "Debre Birhan is Ethiopia's leading sheep and wool production region — natural fit for textile value-chain investment", source: "Ministry of Industry" },
      { text: "Cool highland climate (2,780m) makes it ideal for cold-chain agro-processing and specialty crops", source: "Amhara Agricultural Bureau" },
      { text: "130km from Addis Ababa ring road offers viable overnight logistics to the capital's airport and rail head", source: "Ethiopian Roads Authority" },
    ],
  },

  "Ethiopian Airlines Hub Expansion": {
    snapshot: { investment: "$600M", jobs: "10,000+", sector: "Aviation & Logistics", markets: "Global (90+ countries)" },
    timeline: [
      { year: "1945", label: "Ethiopian Airlines Founded" },
      { year: "2011", label: "Star Alliance" },
      { year: "2023", label: "Hub Expansion", accent: true },
      { year: "2025", label: "Phase I Complete", accent: true },
    ],
    signals: [
      { label: "Strategic Location", level: "high" },
      { label: "Infrastructure",     level: "high" },
      { label: "Market Access",      level: "high" },
      { label: "Growth Trajectory",  level: "high" },
    ],
    connectedAssets: ["Bole International Airport", "Ethiopian MRO Centre", "Ethiopian Aviation Academy", "Cargo Hub (Africa's largest)"],
    impacts: [
      { text: "Ethiopian Airlines is Africa's most profitable airline — revenue over $5B annually (FY2023)", source: "Ethiopian Airlines" },
      { text: "New Terminal 2 at Bole International Airport adds capacity for 22 million additional passengers per year", source: "Ethiopian Civil Aviation Authority" },
      { text: "Addis Ababa is the most connected city in Africa by number of international destinations", source: "OAG / Ethiopian Airlines" },
    ],
  },

  "Addis Ababa Free Trade Zone": {
    snapshot: { investment: "$200M", jobs: "15,000 (projected)", sector: "Trade, Logistics & Services", markets: "Pan-African" },
    timeline: [
      { year: "2022", label: "Policy Framework" },
      { year: "2024", label: "Site Selection" },
      { year: "2027", label: "Phase I Opens",   accent: true },
      { year: "2030", label: "Full Operations" },
    ],
    signals: [
      { label: "Strategic Location", level: "high" },
      { label: "Market Access",      level: "high" },
      { label: "Infrastructure",     level: "high" },
      { label: "Policy Environment", level: "medium" },
    ],
    connectedAssets: ["Bole International Airport", "Addis–Djibouti Rail Terminus", "African Union HQ (5km)", "Eastern Industrial Zone"],
    impacts: [
      { text: "Africa's only free trade zone adjacent to an African Union headquarters — unrivalled diplomatic-commercial synergy", source: "Ministry of Trade and Regional Integration" },
      { text: "Designed to anchor AFCFTA trade flows: Ethiopia is a founding signatory of the continental free trade area", source: "African Union" },
      { text: "Combined with Ethiopian Airlines hub will position Addis Ababa as Africa's primary transit trade node", source: "Ministry of Trade" },
    ],
  },

  "Chaka Smart City Project": {
    snapshot: { investment: "$2B+", jobs: "50,000+ (projected)", sector: "Smart City & Mixed-Use Development", markets: "Pan-African & Global" },
    timeline: [
      { year: "2020", label: "Master Plan" },
      { year: "2022", label: "Infrastructure Start" },
      { year: "2025", label: "Phase I", accent: true },
      { year: "2030", label: "Full Vision" },
    ],
    signals: [
      { label: "Scale & Ambition",   level: "high" },
      { label: "Infrastructure",     level: "high" },
      { label: "Innovation Sector",  level: "high" },
      { label: "Completion Risk",    level: "medium" },
    ],
    connectedAssets: ["Entoto Park & Viewpoint", "Addis Ababa Technology Park", "Ring Road Western Bypass", "Sheger River Corridor"],
    impacts: [
      { text: "Planned as a technology and innovation district — Africa's answer to Silicon Valley anchored in Addis Ababa", source: "Addis Ababa City Administration" },
      { text: "Mixed-use design integrates residential, commercial, technology campuses, and green corridors", source: "Addis Ababa City Administration" },
      { text: "Part of a wider strategy positioning Addis Ababa as Africa's premier startup and innovation capital", source: "Ministry of Innovation and Technology" },
    ],
  },
};

function getEnrichment(name: string): InvestEnrichment | undefined {
  if (ENRICHMENT[name]) return ENRICHMENT[name];
  const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
  const entry = Object.entries(ENRICHMENT).find(([k]) => norm(k) === norm(name));
  return entry?.[1];
}

/* ─── Timeline strip (shared with Heritage) ────────────────────────────── */
function TimelineStrip({ events }: { events: InvestEnrichment["timeline"] }) {
  return (
    <div className="flex items-center gap-0 w-full overflow-x-auto pb-1 scrollbar-none">
      {events.map((e, i) => (
        <div key={i} className="flex items-center flex-shrink-0">
          <div className="flex flex-col items-center">
            <div className={`w-2.5 h-2.5 rounded-full border-2 ${e.accent ? "bg-blue-600 border-blue-600" : "bg-muted-foreground/30 border-muted-foreground/30"}`} />
            <span className="text-[11px] font-medium text-blue-600 mt-1 whitespace-nowrap">{e.year}</span>
            <span className="text-[11px] text-muted-foreground whitespace-nowrap max-w-[64px] text-center leading-tight">{e.label}</span>
          </div>
          {i < events.length - 1 && (
            <div className="h-px w-6 bg-border mx-1 flex-shrink-0 mt-[-18px]" />
          )}
        </div>
      ))}
    </div>
  );
}

/* ─── Opportunity signals bar chart ────────────────────────────────────── */
function SignalBars({ signals }: { signals: InvestEnrichment["signals"] }) {
  return (
    <div className="space-y-1.5">
      {signals.map((s) => {
        const bar = SIGNAL_BAR[s.level];
        return (
          <div key={s.label} className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground w-32 flex-shrink-0">{s.label}</span>
            <div className="flex-1 bg-muted rounded-full h-1.5">
              <div className={`h-1.5 rounded-full ${bar.width} ${bar.color} transition-all`} />
            </div>
            <span className={`text-[11px] w-12 text-right font-medium ${s.level === "high" ? "text-emerald-600" : s.level === "medium" ? "text-amber-500" : "text-muted-foreground"}`}>
              {bar.text}
            </span>
          </div>
        );
      })}
      <p className="text-[11px] text-muted-foreground/60 pt-1 italic">BuiltEthiopia editorial assessment based on published data</p>
    </div>
  );
}

/* ─── Investment Card ───────────────────────────────────────────────────── */
function InvestmentCard({ project, index }: { project: any; index: number }) {
  const [expanded, setExpanded] = useState(false);
  const [, navigate] = useLocation();
  const enrichment = getEnrichment(project.name);
  const statusLabel = STATUS_LABELS[project.status] ?? project.status?.replace("_", " ");
  const statusClass = STATUS_COLORS[project.status] ?? STATUS_COLORS.planned;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
    >
      <Card className="overflow-hidden border-border/50 hover:border-blue-500/30 transition-all duration-300 hover:shadow-md flex flex-col">

        {/* Image */}
        <Link href={`/projects/${project.id}`}>
          <div className="h-48 w-full bg-muted relative overflow-hidden cursor-pointer shrink-0">
            <img
              src={project.imageUrl || "https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?w=800"}
              alt={project.name}
              className="object-cover w-full h-full hover:scale-105 transition-transform duration-500"
              onError={(e) => { (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?w=800"; }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />

            {/* Status badge */}
            <div className="absolute top-3 right-3">
              <span className={`text-xs px-2.5 py-1 rounded-full border font-medium backdrop-blur-sm bg-background/85 ${statusClass}`}>
                {statusLabel}
              </span>
            </div>

            {/* Investment amount badge */}
            {enrichment && (
              <div className="absolute bottom-3 left-3 flex gap-2">
                <span className="text-xs px-2.5 py-1 rounded-full bg-black/55 text-white backdrop-blur font-semibold">
                  {enrichment.snapshot.investment}
                </span>
                <span className="text-xs px-2.5 py-1 rounded-full bg-black/55 text-white backdrop-blur font-medium">
                  {enrichment.snapshot.jobs} jobs
                </span>
              </div>
            )}
          </div>
        </Link>

        <CardHeader className="pb-2">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <Badge variant="outline" className="text-xs text-blue-700 border-blue-500/30 bg-blue-500/5">Investment</Badge>
            <span className="text-xs text-muted-foreground flex items-center gap-1">
              <MapPin className="h-2.5 w-2.5" />{project.regionName}
            </span>
          </div>
          <Link href={`/projects/${project.id}`}>
            <CardTitle className="line-clamp-2 leading-tight text-base hover:text-blue-700 transition-colors cursor-pointer">
              {project.name}
            </CardTitle>
          </Link>
        </CardHeader>

        <CardContent className="space-y-3 pb-3 flex flex-col flex-1">

          {/* Short description */}
          <CardDescription className="line-clamp-2 text-sm">
            {project.shortDescription || project.description}
          </CardDescription>

          {/* Investment snapshot — always visible */}
          {enrichment && (
            <div className="grid grid-cols-2 gap-2">
              <div className="bg-muted/40 rounded-lg p-2">
                <div className="text-[11px] uppercase tracking-wider text-muted-foreground mb-0.5 flex items-center gap-1">
                  <Briefcase className="h-2.5 w-2.5" /> Sector
                </div>
                <div className="text-xs font-medium text-foreground leading-tight">{enrichment.snapshot.sector}</div>
              </div>
              {enrichment.snapshot.markets && (
                <div className="bg-muted/40 rounded-lg p-2">
                  <div className="text-[11px] uppercase tracking-wider text-muted-foreground mb-0.5 flex items-center gap-1">
                    <Globe className="h-2.5 w-2.5" /> Export Markets
                  </div>
                  <div className="text-xs font-medium text-foreground leading-tight">{enrichment.snapshot.markets}</div>
                </div>
              )}
            </div>
          )}

          {/* Timeline — always visible */}
          {enrichment ? (
            <div>
              <div className="flex items-center gap-1.5 mb-2">
                <Clock className="h-3 w-3 text-muted-foreground" />
                <span className="text-[11px] uppercase tracking-wider text-muted-foreground font-medium">Development Timeline</span>
              </div>
              <TimelineStrip events={enrichment.timeline} />
            </div>
          ) : (
            <div className="text-xs text-muted-foreground/50">Development timeline not yet available.</div>
          )}

          {/* Expand toggle */}
          <button
            onClick={() => setExpanded(!expanded)}
            className="w-full flex items-center justify-between text-xs text-muted-foreground hover:text-foreground transition-colors pt-1 border-t border-border/40 mt-auto"
          >
            <span className="font-medium">Investment Deep Dive &amp; Ask Fantoli</span>
            {expanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          </button>

          <AnimatePresence>
            {expanded && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.22 }}
                className="overflow-hidden"
              >
                <div className="space-y-4 pt-1">

                  {/* Opportunity signals */}
                  {enrichment && (
                    <div>
                      <div className="flex items-center gap-1.5 mb-2">
                        <TrendingUp className="h-3.5 w-3.5 text-blue-500" />
                        <span className="text-xs font-semibold text-foreground">Opportunity Signals</span>
                      </div>
                      <SignalBars signals={enrichment.signals} />
                    </div>
                  )}

                  {/* Connected assets */}
                  {enrichment && (
                    <div>
                      <div className="flex items-center gap-1.5 mb-2">
                        <Link2 className="h-3.5 w-3.5 text-indigo-500" />
                        <span className="text-xs font-semibold text-foreground">Connected Assets</span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {enrichment.connectedAssets.map((asset, i) => (
                          <span key={i} className="text-xs px-2.5 py-1 rounded-full bg-indigo-500/8 border border-indigo-500/20 text-indigo-700">
                            {asset}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Investment impact */}
                  {enrichment && (
                    <div>
                      <div className="flex items-center gap-1.5 mb-2">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                        <span className="text-xs font-semibold text-foreground">Investment Impact</span>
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
                      {[
                        `What investment incentives apply to ${project.name}?`,
                        `What sectors operate at ${project.name}?`,
                        `How do I invest in ${project.name}?`,
                      ].map((q, i) => (
                        <button
                          key={i}
                          onClick={() => navigate(`/chat?q=${encodeURIComponent(q)}`)}
                          className="text-sm px-3 py-2 rounded-full border border-blue-500/25 text-blue-700 hover:bg-blue-600 hover:text-white transition-all duration-150"
                        >
                          {q.replace(project.name, "this park")}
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
export default function InvestmentPage() {
  const [search, setSearch] = useState("");
  const [, navigate] = useLocation();

  const { data: projects, isLoading } = useListProjects({ search, category: "investment" });
  const investmentProjects = projects ?? [];

  return (
    <div className="container mx-auto px-4 py-8">

      {/* ── Hero ────────────────────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-2xl mb-10 min-h-[340px] flex items-end"
      >
        <img
          src="https://images.pexels.com/photos/13597866/pexels-photo-13597866.jpeg?auto=compress&cs=tinysrgb&w=1600"
          alt="Ethiopia investment"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent" />
        <div className="relative z-10 p-8 w-full">
          <Badge className="mb-4 bg-blue-600 text-white border-none text-xs tracking-wider uppercase">
            📈 Investment Portal
          </Badge>
          <h1 className="text-3xl md:text-4xl font-serif font-bold text-white leading-tight max-w-2xl mb-3">
            Ethiopia: Africa's Investment Frontier
          </h1>
          <p className="text-white/75 max-w-xl text-sm leading-relaxed mb-6">
            Industrial parks, special economic zones, and mega infrastructure projects — Ethiopia is building the infrastructure for Africa's next economic era.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button
              className="rounded-full gap-2 bg-blue-600 hover:bg-blue-700 text-white border-none"
              onClick={() => navigate(`/chat?q=${encodeURIComponent(QUICK_QUESTIONS[0])}`)}
            >
              <TrendingUp className="h-4 w-4" /> Explore Opportunities
            </Button>
            <Button
              variant="outline"
              className="rounded-full gap-2 border-white/40 text-white hover:bg-white/10 hover:text-white bg-transparent"
              onClick={() => navigate(`/chat?q=${encodeURIComponent("Why should I invest in Ethiopia? Give me 5 specific reasons with data.")}`)}
            >
              <Sparkles className="h-4 w-4" /> Why Ethiopia?
            </Button>
          </div>
        </div>
      </motion.div>

      {/* ── Stats bar — dark blue band ───────────────────────────────────── */}
      <div className="rounded-2xl bg-gradient-to-br from-blue-950 via-slate-900 to-slate-950 px-6 py-6 mb-6 overflow-hidden relative">
        <div className="absolute inset-0 opacity-[0.035]" style={{ backgroundImage: "linear-gradient(#fff 1px,transparent 1px),linear-gradient(90deg,#fff 1px,transparent 1px)", backgroundSize: "40px 40px" }} />
        <div className="relative z-10">
          <div className="text-[11px] uppercase tracking-[0.18em] text-blue-400/70 font-medium mb-5 flex items-center gap-2">
            <span className="inline-block w-4 h-px bg-blue-500" />
            Investment Portal Metrics
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-0 divide-y md:divide-y-0 md:divide-x divide-white/[0.08]">
            {[
              { value: "13+",   label: "Industrial Parks",     sub: "operational zones",        accent: "text-sky-400"     },
              { value: "$5B+",  label: "FDI Attracted",        sub: "committed foreign capital", accent: "text-primary"     },
              { value: "100K+", label: "Jobs Created",         sub: "direct employment",        accent: "text-emerald-400" },
              { value: "5,150", label: "MW Clean Energy",      sub: "GERD + hydro fleet",       accent: "text-amber-400"   },
            ].map(({ value, label, sub, accent }) => (
              <div key={label} className="px-5 py-3 first:pl-0 last:pr-0">
                <div className={`text-4xl md:text-5xl font-serif font-bold leading-none tabular-nums ${accent}`}>{value}</div>
                <div className="text-white/90 text-sm font-medium mt-2">{label}</div>
                <div className="text-slate-500 text-[11px] mt-0.5">{sub}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Why Ethiopia ─────────────────────────────────────────────────── */}
      <div className="mb-8 rounded-xl border border-blue-500/15 bg-blue-500/4 overflow-hidden">
        <div className="px-5 py-3 border-b border-blue-500/10 flex items-center gap-2">
          <Globe className="h-4 w-4 text-blue-600" />
          <span className="text-sm font-semibold text-foreground">Why Ethiopia?</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-5 divide-y sm:divide-y-0 sm:divide-x divide-blue-500/10">
          {WHY_ETHIOPIA.map((item) => (
            <div key={item.label} className="px-4 py-3">
              <div className="text-xs font-semibold text-blue-700 mb-1">{item.label}</div>
              <div className="text-xs text-muted-foreground leading-snug">{item.detail}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Fantoli chips ─────────────────────────────────────────────────── */}
      <div className="mb-8 p-4 bg-blue-500/5 border border-blue-500/15 rounded-xl">
        <div className="flex items-center gap-2 mb-3">
          <Sparkles className="h-4 w-4 text-blue-600" />
          <span className="text-sm font-medium text-foreground">Ask Fantoli about investment</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {QUICK_QUESTIONS.map((q) => (
            <button
              key={q}
              onClick={() => navigate(`/chat?q=${encodeURIComponent(q)}`)}
              className="text-sm px-3.5 py-2 rounded-full border border-blue-500/25 text-blue-700 hover:bg-blue-600 hover:text-white transition-all duration-150"
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      {/* ── Header + Search ───────────────────────────────────────────────── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Factory className="h-5 w-5 text-blue-600" />
            <h2 className="text-2xl font-serif font-bold">Investment Projects</h2>
          </div>
          <p className="text-sm text-muted-foreground">Industrial parks, free trade zones, and strategic infrastructure open for partnership.</p>
        </div>
        <Input
          placeholder="Search investment opportunities..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-xs"
        />
      </div>

      {/* ── Grid ─────────────────────────────────────────────────────────── */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1,2,3,4,5,6].map((i) => <Skeleton key={i} className="h-80 w-full rounded-xl" />)}
        </div>
      ) : investmentProjects.length === 0 ? (
        <div className="text-center py-20 bg-muted/30 rounded-xl border border-border">
          <Factory className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
          <h3 className="text-xl font-medium">No investment projects found</h3>
          <p className="text-muted-foreground mt-2">Try adjusting your search.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {investmentProjects.map((project, i) => (
            <InvestmentCard key={project.id} project={project} index={i} />
          ))}
        </div>
      )}
    </div>
  );
}
