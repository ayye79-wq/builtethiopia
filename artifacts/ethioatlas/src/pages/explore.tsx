import { useState, useMemo } from "react";
import { Link, useLocation } from "wouter";
import {
  useListProjects,
  useListCategories,
  useGetPlatformStats,
} from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutGrid, Clock, Map, Sparkles, TrendingUp,
  CheckCircle2, Loader2, CircleDashed, Building2, Users,
  Globe, X,
} from "lucide-react";
import { VerificationPill, type VerificationLevel } from "@/components/ui/verification-badge";

/* ── Category color system (by slug) ──────────────────────── */
const CAT_STYLE: Record<string, { dot: string; pill: string; text: string }> = {
  "corridor-development":   { dot: "bg-blue-500",    pill: "bg-blue-500/10 border-blue-500/25",    text: "text-blue-700" },
  "heritage-culture":       { dot: "bg-amber-500",   pill: "bg-amber-500/10 border-amber-500/25",  text: "text-amber-700" },
  "tourism":                { dot: "bg-emerald-500", pill: "bg-emerald-500/10 border-emerald-500/25", text: "text-emerald-700" },
  "investment":             { dot: "bg-yellow-500",  pill: "bg-yellow-500/10 border-yellow-500/25", text: "text-yellow-700" },
  "infrastructure-energy":  { dot: "bg-purple-500",  pill: "bg-purple-500/10 border-purple-500/25", text: "text-purple-700" },
  "urban-renewal":          { dot: "bg-pink-500",    pill: "bg-pink-500/10 border-pink-500/25",    text: "text-pink-700" },
  "river-water":            { dot: "bg-cyan-500",    pill: "bg-cyan-500/10 border-cyan-500/25",    text: "text-cyan-700" },
  "science-innovation":     { dot: "bg-indigo-500",  pill: "bg-indigo-500/10 border-indigo-500/25", text: "text-indigo-700" },
  "housing":                { dot: "bg-orange-500",  pill: "bg-orange-500/10 border-orange-500/25", text: "text-orange-700" },
};

function catStyle(slug?: string | null) {
  return CAT_STYLE[slug ?? ""] ?? { dot: "bg-muted-foreground", pill: "bg-muted border-border", text: "text-muted-foreground" };
}

/* Hex values matching CAT_STYLE for inline borderTop */
const CAT_HEX: Record<string, string> = {
  "corridor-development":   "#3b82f6",
  "heritage-culture":       "#f59e0b",
  "tourism":                "#10b981",
  "investment":             "#eab308",
  "infrastructure-energy":  "#a855f7",
  "urban-renewal":          "#ec4899",
  "river-water":            "#06b6d4",
  "science-innovation":     "#6366f1",
  "housing":                "#f97316",
};

/* ── Why It Matters per category ──────────────────────────── */
const WHY_MATTERS: Record<string, string> = {
  "corridor-development":  "Unlocking urban mobility and economic connectivity across cities.",
  "heritage-culture":      "Preserving Ethiopia's ancient identity for future generations.",
  "tourism":               "Building the infrastructure that brings the world to Ethiopia.",
  "investment":            "Creating jobs, exports, and manufacturing capacity.",
  "infrastructure-energy": "The backbone of national development — power, roads, airports.",
  "urban-renewal":         "Transforming city spaces into livable, green public environments.",
  "river-water":           "Restoring watersheds and securing water for communities.",
  "science-innovation":    "Positioning Ethiopia as Africa's knowledge economy leader.",
  "housing":               "Delivering affordable homes at national scale.",
};

const STATUS_META = {
  completed: { label: "Completed",   icon: <CheckCircle2 className="h-3 w-3" />, class: "bg-emerald-500/15 text-emerald-700 border-emerald-500/20" },
  ongoing:   { label: "In Progress", icon: <Loader2     className="h-3 w-3 animate-spin" />, class: "bg-blue-500/15 text-blue-700 border-blue-500/20" },
  planned:   { label: "Planned",     icon: <CircleDashed className="h-3 w-3" />, class: "bg-slate-500/15 text-slate-600 border-slate-500/20" },
};

/* ── Timeline year data ───────────────────────────────────── */
const MILESTONE_YEARS = [2025, 2024, 2023, 2022, 2021, 2020, 2019, 2018, 2017, 2016, 2015, 2014];

/* ── Category icon emojis ─────────────────────────────────── */
const CAT_EMOJI: Record<string, string> = {
  "corridor-development":  "🛣️",
  "heritage-culture":      "🏛️",
  "tourism":               "🌍",
  "investment":            "🏭",
  "infrastructure-energy": "⚡",
  "urban-renewal":         "🌿",
  "river-water":           "💧",
  "science-innovation":    "🔬",
  "housing":               "🏠",
};

export default function ExplorePage() {
  const [search, setSearch]   = useState("");
  const [status, setStatus]   = useState<string>("");
  const [category, setCategory] = useState<string>("");
  const [view, setView]       = useState<"grid" | "timeline">("grid");
  const [, navigate]          = useLocation();

  const { data: stats }      = useGetPlatformStats();
  const { data: categories } = useListCategories();

  const { data: projects, isLoading } = useListProjects({
    search: search || undefined,
    status: (status as any) || undefined,
    category: category || undefined,
  });

  /* fetch completed projects for timeline (only when needed) */
  const { data: completedAll, isLoading: timelineLoading } = useListProjects(
    { status: "completed", limit: 200 } as any,
    { enabled: view === "timeline" } as any,
  );

  /* group timeline projects by year */
  const timelineByYear = useMemo(() => {
    if (!completedAll) return {};
    const map: Record<number, typeof completedAll> = {};
    completedAll.forEach((p) => {
      const yr = p.completionYear;
      if (yr && yr >= 2010) {
        (map[yr] = map[yr] ?? []).push(p);
      }
    });
    return map;
  }, [completedAll]);

  const activeCategory = categories?.find((c) => c.slug === category);

  return (
    <div className="container mx-auto px-4 pt-6 pb-8 overflow-x-hidden">

      {/* ── Dark KPI Dashboard Band ───────────────────────────── */}
      <div className="rounded-2xl bg-gradient-to-br from-slate-950 via-slate-900 to-zinc-900 px-6 py-7 mb-6 overflow-hidden relative">
        {/* Subtle grid texture */}
        <div className="absolute inset-0 opacity-[0.04]" style={{ backgroundImage: "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)", backgroundSize: "40px 40px" }} />

        <div className="relative z-10">
          {/* Super-label + title row */}
          <div className="flex items-start justify-between flex-wrap gap-4 mb-6">
            <div>
              <div className="text-[11px] uppercase tracking-[0.18em] text-slate-400 font-medium mb-1.5 flex items-center gap-2">
                <span className="inline-block w-4 h-px bg-primary" />
                National Transformation Dashboard
              </div>
              <h1 className="text-3xl md:text-4xl font-serif font-bold text-white leading-tight">Project Explorer</h1>
              <p className="text-slate-400 mt-1 text-sm">Every documented project — from corridors to heritage to energy.</p>
            </div>
            <div className="flex items-center gap-2 self-end">
              <button
                onClick={() => setView("grid")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                  view === "grid"
                    ? "bg-primary text-white"
                    : "border border-white/20 text-slate-300 hover:bg-white/10"
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" /> Grid
              </button>
              <button
                onClick={() => setView("timeline")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                  view === "timeline"
                    ? "bg-primary text-white"
                    : "border border-white/20 text-slate-300 hover:bg-white/10"
                }`}
              >
                <Clock className="h-3.5 w-3.5" /> Timeline
              </button>
            </div>
          </div>

          {/* KPI row */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-0 divide-y md:divide-y-0 md:divide-x divide-white/8">
            {[
              { value: stats?.totalProjects ?? 113, label: "Projects Documented", accent: "text-primary",      sublabel: "across 10 categories" },
              { value: "$18.4B+",                   label: "Investment Recorded",  accent: "text-amber-400",   sublabel: "public & private capital" },
              { value: stats?.completedProjects ?? 47, label: "Completed",         accent: "text-emerald-400", sublabel: "fully delivered" },
              { value: stats?.totalRegions ?? 13,   label: "Regions Covered",      accent: "text-sky-400",     sublabel: "nationwide reach" },
            ].map(({ value, label, accent, sublabel }) => (
              <div key={label} className="px-5 py-3 first:pl-0 last:pr-0">
                <div className={`text-4xl md:text-5xl font-serif font-bold ${accent} leading-none tabular-nums`}>{value}</div>
                <div className="text-white/90 text-sm font-medium mt-2">{label}</div>
                <div className="text-slate-500 text-[11px] mt-0.5">{sublabel}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── GRID VIEW ────────────────────────────────────────── */}
      <AnimatePresence mode="wait">
      {view === "grid" && (
        <motion.div key="grid" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>

          {/* Category chip filter */}
          <div className="mb-5 -mx-4 px-4 sm:mx-0 sm:px-0 overflow-x-auto scrollbar-none">
          <div className="flex flex-nowrap sm:flex-wrap gap-2 items-center pb-1 sm:pb-0">
            <button
              onClick={() => setCategory("")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-medium transition-all ${
                !category
                  ? "bg-foreground text-background border-foreground"
                  : "bg-background border-border text-muted-foreground hover:border-foreground/40"
              }`}
            >
              All Projects
              {!category && <span className="ml-1 opacity-70">{stats?.totalProjects ?? 113}</span>}
            </button>

            {categories?.map((cat) => {
              const cs = catStyle(cat.slug);
              const active = category === cat.slug;
              return (
                <button
                  key={cat.slug}
                  onClick={() => setCategory(active ? "" : cat.slug)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-medium transition-all ${
                    active
                      ? `${cs.pill} ${cs.text} border-current`
                      : "bg-background border-border text-muted-foreground hover:border-foreground/30"
                  }`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${cs.dot}`} />
                  {CAT_EMOJI[cat.slug ?? ""] ?? ""} {cat.name}
                  <span className="opacity-60">{cat.projectCount}</span>
                </button>
              );
            })}
          </div>
          </div>

          {/* Search + Status row */}
          <div className="flex flex-col sm:flex-row gap-3 mb-8">
            <div className="relative flex-1 max-w-xs">
              <Input
                placeholder="Search projects..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pr-8"
              />
              {search && (
                <button onClick={() => setSearch("")} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
            <Select value={status || "all"} onValueChange={(v) => setStatus(v === "all" ? "" : v)}>
              <SelectTrigger className="w-full sm:w-40">
                <SelectValue placeholder="All Statuses" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="completed">✓ Completed</SelectItem>
                <SelectItem value="ongoing">● In Progress</SelectItem>
                <SelectItem value="planned">◌ Planned</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Active category context */}
          {activeCategory && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              className={`mb-6 px-4 py-3 rounded-xl border flex items-start gap-3 ${catStyle(activeCategory.slug).pill}`}
            >
              <span className="text-xl">{CAT_EMOJI[activeCategory.slug ?? ""] ?? "📌"}</span>
              <div className="flex-1">
                <div className={`text-sm font-semibold ${catStyle(activeCategory.slug).text}`}>{activeCategory.name}</div>
                <div className="text-sm text-muted-foreground mt-0.5">{WHY_MATTERS[activeCategory.slug ?? ""] ?? activeCategory.description}</div>
              </div>
              <button onClick={() => setCategory("")} className="text-muted-foreground hover:text-foreground mt-0.5">
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          )}

          {/* Grid */}
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1,2,3,4,5,6].map((i) => <Skeleton key={i} className="h-96 w-full rounded-xl" />)}
            </div>
          ) : projects?.length === 0 ? (
            <div className="text-center py-20 bg-muted/30 rounded-xl border border-border">
              <Building2 className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
              <h3 className="text-xl font-medium">No projects found</h3>
              <p className="text-muted-foreground mt-2">Try adjusting your search or filters.</p>
            </div>
          ) : (
            <div className="flex flex-wrap justify-center gap-6">
              {projects?.map((project, i) => {
                const cs     = catStyle(project.categoryName ? slugify(project.categoryName) : undefined);
                const sm     = STATUS_META[project.status as keyof typeof STATUS_META] ?? STATUS_META.planned;
                const catSlug = project.categoryName ? slugify(project.categoryName) : "";
                const why    = WHY_MATTERS[catSlug];

                return (
                  <motion.div
                    key={project.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: Math.min(i * 0.04, 0.4) }}
                    className="w-full md:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)]"
                  >
                    <Card className="h-full overflow-hidden hover:shadow-lg transition-all duration-300 border-border/50 hover:border-primary/30 cursor-pointer group flex flex-col" style={{ borderTop: `3px solid ${CAT_HEX[catSlug] ?? "#94a3b8"}` }}>
                      {/* Image */}
                      <Link href={`/projects/${project.id}`}>
                        <div className="h-48 w-full bg-muted relative overflow-hidden shrink-0">
                          <img
                            src={project.imageUrl || ""}
                            alt={project.imageAltText ?? project.name}
                            className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500"
                            onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
                          {/* Status */}
                          <div className="absolute top-3 right-3">
                            <span className={`inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full border font-medium backdrop-blur-sm bg-background/80 ${sm.class}`}>
                              {sm.icon} {sm.label}
                            </span>
                          </div>
                          {/* Investment overlay */}
                          {project.investmentAmount && (
                            <div className="absolute bottom-3 left-3">
                              <span className="text-xs px-2 py-1 rounded-full bg-black/60 text-white backdrop-blur font-medium">
                                💰 {project.investmentAmount}
                              </span>
                            </div>
                          )}
                        </div>
                      </Link>

                      <CardHeader className="pb-2 pt-4">
                        {/* Category badge + region */}
                        <div className="flex items-center gap-2 flex-wrap mb-2">
                          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-xs font-medium ${cs.pill} ${cs.text}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${cs.dot}`} />
                            {project.categoryName}
                          </span>
                          {project.regionName && (
                            <span className="text-xs text-muted-foreground">{project.regionName}</span>
                          )}
                        </div>
                        <Link href={`/projects/${project.id}`}>
                          <CardTitle className="line-clamp-2 leading-snug text-lg group-hover:text-primary transition-colors">
                            {project.name}
                          </CardTitle>
                        </Link>
                      </CardHeader>

                      <CardContent className="flex flex-col flex-1 gap-3">
                        <CardDescription className="line-clamp-2 text-sm">
                          {project.shortDescription || project.description}
                        </CardDescription>

                        {/* Why it matters */}
                        {why && (
                          <div className="text-xs text-muted-foreground/80 italic border-l-2 border-border pl-2 leading-relaxed">
                            {why}
                          </div>
                        )}

                        {/* Metrics row */}
                        {(project.completionYear || project.investmentAmount) && (
                          <div className="flex gap-2">
                            {project.completionYear && (
                              <div className="flex-1 bg-muted/50 rounded-lg px-2.5 py-2 text-center">
                                <div className="text-sm font-bold">{project.completionYear}</div>
                                <div className="text-[11px] text-muted-foreground uppercase tracking-wide">Year</div>
                              </div>
                            )}
                            {project.investmentAmount && (
                              <div className="flex-1 bg-muted/50 rounded-lg px-2.5 py-2 text-center">
                                <div className="text-sm font-bold text-primary leading-tight">{project.investmentAmount}</div>
                                <div className="text-[11px] text-muted-foreground uppercase tracking-wide">Investment</div>
                              </div>
                            )}
                          </div>
                        )}

                        {/* Footer actions */}
                        <div className="flex items-center justify-between pt-1 mt-auto">
                          <div className="flex items-center gap-2">
                            <VerificationPill level={(project.verificationLevel ?? "research") as VerificationLevel} />
                          </div>
                          <div className="flex items-center gap-3">
                            <button
                              onClick={() => navigate(`/chat?q=${encodeURIComponent(`Tell me about ${project.name}: what was built, invested, and transformed?`)}`)}
                              className="flex items-center gap-1.5 text-xs text-primary hover:text-primary/80 transition-colors"
                            >
                              <Sparkles className="h-3 w-3" /> Ask Fantoli
                            </button>
                            <Link href={`/map?project=${project.id}`}>
                              <span className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors">
                                <Map className="h-3 w-3" /> View on Map
                              </span>
                            </Link>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          )}
        </motion.div>
      )}

      {/* ── TIMELINE VIEW ────────────────────────────────────── */}
      {view === "timeline" && (
        <motion.div key="timeline" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="mb-6">
            <h2 className="text-2xl font-serif font-bold mb-1">Transformation Timeline</h2>
            <p className="text-sm text-muted-foreground">Ethiopia's completed projects, year by year — a chronicle of national development.</p>
          </div>

          {timelineLoading ? (
            <div className="space-y-8">
              {[1,2,3].map((i) => <Skeleton key={i} className="h-32 w-full rounded-xl" />)}
            </div>
          ) : (
            <div className="relative">
              {/* Vertical line */}
              <div className="absolute left-[88px] top-0 bottom-0 w-px bg-border hidden md:block" />

              <div className="space-y-0">
                {MILESTONE_YEARS.filter((yr) => timelineByYear[yr]?.length).map((year, yi) => (
                  <motion.div
                    key={year}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: yi * 0.06 }}
                    className="flex gap-0 md:gap-6 mb-10 items-start"
                  >
                    {/* Year label */}
                    <div className="hidden md:flex flex-col items-end w-20 shrink-0 pt-1">
                      <span className="text-2xl font-serif font-bold text-primary">{year}</span>
                    </div>

                    {/* Timeline dot */}
                    <div className="hidden md:flex items-start justify-center w-6 shrink-0 pt-2">
                      <div className="w-3 h-3 rounded-full bg-primary ring-4 ring-background ring-offset-0 shrink-0 mt-0.5" />
                    </div>

                    {/* Cards */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-3 md:hidden">
                        <div className="w-2.5 h-2.5 rounded-full bg-primary" />
                        <span className="text-xl font-serif font-bold text-primary">{year}</span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                        {timelineByYear[year]?.map((project) => {
                          const cs     = catStyle(project.categoryName ? slugify(project.categoryName) : undefined);
                          const catSlug = project.categoryName ? slugify(project.categoryName) : "";
                          return (
                            <Link key={project.id} href={`/projects/${project.id}`}>
                              <div className="p-3 rounded-xl border border-border/60 bg-background hover:border-primary/30 hover:shadow-sm transition-all group">
                                {/* Mini image */}
                                {project.imageUrl && (
                                  <div className="h-28 rounded-lg overflow-hidden mb-2.5 bg-muted">
                                    <img
                                      src={project.imageUrl}
                                      alt={project.name}
                                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                      onError={(e) => { (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=400"; }}
                                    />
                                  </div>
                                )}
                                <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-xs font-medium mb-1.5 ${cs.pill} ${cs.text}`}>
                                  <span className={`w-1 h-1 rounded-full ${cs.dot}`} />
                                  {CAT_EMOJI[catSlug] ?? ""} {project.categoryName}
                                </span>
                                <div className="text-sm font-semibold leading-tight line-clamp-2 group-hover:text-primary transition-colors">
                                  {project.name}
                                </div>
                                {project.regionName && (
                                  <div className="text-xs text-muted-foreground mt-1">{project.regionName}</div>
                                )}
                                {project.investmentAmount && (
                                  <div className="text-xs text-primary font-medium mt-1">💰 {project.investmentAmount}</div>
                                )}
                              </div>
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  </motion.div>
                ))}

                {/* Pre-modern anchor */}
                {Object.keys(timelineByYear).some((yr) => Number(yr) < 2010) && (
                  <div className="flex gap-6 items-start opacity-60">
                    <div className="hidden md:block text-right w-20 shrink-0 pt-1">
                      <span className="text-lg font-serif font-bold text-muted-foreground">Earlier</span>
                    </div>
                    <div className="hidden md:flex items-start justify-center w-6 shrink-0 pt-2">
                      <div className="w-3 h-3 rounded-full bg-muted-foreground ring-4 ring-background" />
                    </div>
                    <div className="flex-1 text-sm text-muted-foreground italic pt-1">
                      Ancient & historical sites included in the platform's heritage record.
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Back to grid CTA */}
          <div className="mt-12 text-center">
            <Button variant="outline" onClick={() => setView("grid")} className="rounded-full gap-2">
              <LayoutGrid className="h-4 w-4" /> Browse All Projects
            </Button>
          </div>
        </motion.div>
      )}
      </AnimatePresence>
    </div>
  );
}

/* tiny helper: "Heritage & Culture" → "heritage-culture" */
function slugify(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}
