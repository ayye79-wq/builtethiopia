import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useListProjects } from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { Compass, Sparkles, Mountain, Globe, TrendingUp, Map, ArrowRight, Building2, Route } from "lucide-react";

/* ── Category badge system ───────────────────────────────── */
const CATEGORY_BADGE: Record<string, { label: string; className: string; dot: string }> = {
  "corridor development":     { label: "Corridor Development",     className: "bg-blue-500/10 text-blue-700 border-blue-500/25",    dot: "bg-blue-500" },
  "heritage & culture":       { label: "Heritage Restoration",     className: "bg-amber-500/10 text-amber-700 border-amber-500/25", dot: "bg-amber-500" },
  "tourism development":      { label: "Tourism Development",      className: "bg-emerald-500/10 text-emerald-700 border-emerald-500/25", dot: "bg-emerald-500" },
  "investment":               { label: "Investment Opportunity",   className: "bg-yellow-500/10 text-yellow-700 border-yellow-500/25", dot: "bg-yellow-500" },
  "infrastructure & energy":  { label: "Infrastructure",           className: "bg-purple-500/10 text-purple-700 border-purple-500/25", dot: "bg-purple-500" },
  "urban renewal":            { label: "Urban Renewal",            className: "bg-teal-500/10 text-teal-700 border-teal-500/25",     dot: "bg-teal-500" },
  "river & water":            { label: "River & Water",            className: "bg-cyan-500/10 text-cyan-700 border-cyan-500/25",     dot: "bg-cyan-500" },
  "science & innovation":     { label: "Science & Innovation",     className: "bg-indigo-500/10 text-indigo-700 border-indigo-500/25", dot: "bg-indigo-500" },
  "housing":                  { label: "Housing",                  className: "bg-orange-500/10 text-orange-700 border-orange-500/25", dot: "bg-orange-500" },
};

function getCategoryBadge(categoryName?: string | null) {
  const key = (categoryName ?? "").toLowerCase();
  return CATEGORY_BADGE[key] ?? { label: categoryName ?? "Project", className: "bg-muted text-muted-foreground border-border", dot: "bg-muted-foreground" };
}

const STATUS_COLORS: Record<string, string> = {
  completed:   "bg-emerald-500/15 text-emerald-700 border-emerald-500/20",
  ongoing:     "bg-blue-500/15 text-blue-700 border-blue-500/20",
  planned:     "bg-slate-500/15 text-slate-600 border-slate-500/20",
};

const STATUS_LABEL: Record<string, string> = {
  completed: "✓ Completed",
  ongoing:   "● In Progress",
  planned:   "◌ Planned",
};

/* ── Page-level stats ────────────────────────────────────── */
const HIGHLIGHTS = [
  { icon: <Mountain className="h-5 w-5" />,   value: "$2.4B+",  label: "Tourism Investment",      color: "text-primary" },
  { icon: <Globe    className="h-5 w-5" />,   value: "9",       label: "UNESCO Heritage Sites",   color: "text-primary" },
  { icon: <TrendingUp className="h-5 w-5" />, value: "680K+",   label: "Annual Visitors",         color: "text-primary" },
  { icon: <Building2 className="h-5 w-5" />,  value: "40+",     label: "Sites Developed 2018–25", color: "text-primary" },
];

/* ── Fantoli prompts — development-focused ───────────────── */
const QUICK_QUESTIONS = [
  "What tourism projects were developed since 2018?",
  "Show tourism corridors by region",
  "Which destinations received new infrastructure investment?",
  "Create a heritage and development itinerary for Ethiopia",
  "How many jobs did tourism projects create?",
  "What roads and airports serve the Simien Mountains?",
];

/* ── Nearby infrastructure links per region ─────────────── */
const REGION_NEARBY: Record<string, { label: string; href: string }[]> = {
  "amhara": [
    { label: "Lalibela Airport Upgrade", href: "/explore?search=lalibela+airport" },
    { label: "Simien Mountains Road", href: "/explore?search=simien" },
  ],
  "oromia": [
    { label: "Hawassa Industrial Park", href: "/explore?search=hawassa" },
    { label: "Adama–Moyale Highway", href: "/explore?search=adama" },
  ],
  "addis ababa": [
    { label: "Addis Ababa Corridor Projects", href: "/explore?category=corridor-development" },
    { label: "Sheger River Park", href: "/projects/2" },
  ],
  "afar": [
    { label: "Afar Road Network", href: "/explore?search=afar" },
  ],
  "snnpr": [
    { label: "Hawassa Industrial Park", href: "/explore?search=hawassa" },
    { label: "Omo Valley Tourism Corridor", href: "/explore?search=omo" },
  ],
};

export default function TourismPage() {
  const [search, setSearch] = useState("");
  const [, navigate] = useLocation();

  const { data: projects, isLoading } = useListProjects({ search, category: "tourism" });
  const tourismProjects = projects ?? [];

  return (
    <div className="container mx-auto px-4 py-8 overflow-x-hidden">

      {/* ── Hero ─────────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-2xl mb-12 min-h-[380px] flex items-end"
      >
        <img
          src="https://images.pexels.com/photos/6742951/pexels-photo-6742951.jpeg?auto=compress&cs=tinysrgb&w=1600"
          alt="Simien Mountains Ethiopia"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent" />
        <div className="relative z-10 p-6 md:p-10 w-full">
          <Badge className="mb-4 bg-emerald-600/90 text-white border-none text-xs tracking-wider uppercase">
            🌍 Tourism Transformation
          </Badge>
          <h1 className="text-3xl md:text-5xl font-serif font-bold text-white leading-tight max-w-3xl mb-3">
            How Ethiopia is Building its Tourism Future
          </h1>
          <p className="text-white/75 max-w-2xl text-sm md:text-base leading-relaxed mb-6">
            Every destination on this page is backed by real investment — roads completed, facilities upgraded,
            communities served. This is not a travel guide. It is Ethiopia's transformation story.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button
              className="rounded-full gap-2 bg-emerald-600 hover:bg-emerald-700 text-white border-none"
              onClick={() => navigate(`/chat?q=${encodeURIComponent(QUICK_QUESTIONS[0])}`)}
            >
              <Sparkles className="h-4 w-4" /> Ask Fantoli
            </Button>
            <Link href="/map">
              <Button className="rounded-full gap-2 bg-white/15 hover:bg-white/25 text-white border border-white/30 backdrop-blur">
                <Map className="h-4 w-4" /> View on Map
              </Button>
            </Link>
          </div>
        </div>
      </motion.div>

      {/* ── Development Stats — dark emerald band ─────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl bg-gradient-to-br from-emerald-950 via-slate-900 to-slate-950 px-6 py-6 mb-8 overflow-hidden relative"
      >
        <div className="absolute inset-0 opacity-[0.035]" style={{ backgroundImage: "linear-gradient(#fff 1px,transparent 1px),linear-gradient(90deg,#fff 1px,transparent 1px)", backgroundSize: "40px 40px" }} />
        <div className="relative z-10">
          <div className="text-[11px] uppercase tracking-[0.18em] text-emerald-400/70 font-medium mb-5 flex items-center gap-2">
            <span className="inline-block w-4 h-px bg-emerald-500" />
            Tourism Development Metrics
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-0 divide-y md:divide-y-0 md:divide-x divide-white/[0.08]">
            {[
              { value: "$2.4B+", label: "Tourism Investment",      sub: "committed 2018–25",      accent: "text-primary" },
              { value: "9",      label: "UNESCO Heritage Sites",    sub: "world-recognised",       accent: "text-primary" },
              { value: "680K+",  label: "Annual Visitors",          sub: "pre-pandemic baseline",  accent: "text-primary" },
              { value: "40+",    label: "Sites Developed 2018–25", sub: "roads, lodges, centers", accent: "text-primary" },
            ].map(({ value, label, sub, accent }) => (
              <div key={label} className="px-5 py-3 first:pl-0 last:pr-0">
                <div className={`text-4xl md:text-5xl font-serif font-bold leading-none tabular-nums ${accent}`}>{value}</div>
                <div className="text-white/90 text-sm font-medium mt-2">{label}</div>
                <div className="text-slate-500 text-[11px] mt-0.5">{sub}</div>
              </div>
            ))}
          </div>
        </div>
      </motion.div>

      {/* ── Badge Legend ──────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="mb-8 p-4 bg-muted/30 border border-border/40 rounded-xl"
      >
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Development Category</p>
        <div className="flex flex-wrap gap-2">
          {Object.values(CATEGORY_BADGE).map(({ label, className, dot }) => (
            <span key={label} className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-medium ${className}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${dot}`} />
              {label}
            </span>
          ))}
        </div>
      </motion.div>

      {/* ── Ask Fantoli — Development Questions ───────────────── */}
      <div className="mb-10 p-5 bg-primary/5 border border-primary/15 rounded-xl">
        <div className="flex items-center gap-2 mb-1">
          <Sparkles className="h-4 w-4 text-primary" />
          <span className="text-sm font-semibold text-foreground">Ask Fantoli about Tourism Transformation</span>
        </div>
        <p className="text-xs text-muted-foreground mb-3">What was built, invested, and transformed — not just where to go.</p>
        <div className="flex flex-wrap gap-2">
          {QUICK_QUESTIONS.map((q) => (
            <button
              key={q}
              onClick={() => navigate(`/chat?q=${encodeURIComponent(q)}`)}
              className="text-sm px-3.5 py-2 rounded-full border border-primary/25 text-primary hover:bg-primary hover:text-white transition-all duration-150"
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      {/* ── Section Header + Search ───────────────────────────── */}
      <div className="mb-8">
        <div className="flex items-center justify-between gap-4 mb-1">
          <div className="flex items-center gap-2">
            <Compass className="h-5 w-5 text-primary" />
            <h2 className="text-2xl font-serif font-bold">Tourism Development Projects</h2>
          </div>
          <Input
            placeholder="Search destinations..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-56 shrink-0"
          />
        </div>
        <p className="text-sm text-muted-foreground mt-1">
          Each site reflects real infrastructure built, investment made, and communities transformed.
        </p>
      </div>

      {/* ── Project Grid ─────────────────────────────────────── */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1,2,3,4,5,6].map((i) => <Skeleton key={i} className="h-96 w-full rounded-xl" />)}
        </div>
      ) : tourismProjects.length === 0 ? (
        <div className="text-center py-20 bg-muted/30 rounded-xl border border-border">
          <Compass className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
          <h3 className="text-xl font-medium">No destinations found</h3>
          <p className="text-muted-foreground mt-2">Try adjusting your search.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tourismProjects.map((project, i) => {
            const badge = getCategoryBadge(project.categoryName);
            const regionKey = (project.regionName ?? "").toLowerCase();
            const nearbyLinks = REGION_NEARBY[regionKey] ?? [];

            return (
              <motion.div
                key={project.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <Card className="h-full overflow-hidden hover:shadow-md transition-all duration-300 border-border/50 hover:border-emerald-500/30 cursor-pointer group flex flex-col">
                  {/* Image */}
                  <Link href={`/projects/${project.id}`}>
                    <div className="h-48 w-full bg-muted relative overflow-hidden shrink-0">
                      <img
                        src={project.imageUrl || "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800"}
                        alt={project.name}
                        className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500"
                        onError={(e) => { (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800"; }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
                      {/* Status pill */}
                      <div className="absolute top-3 right-3">
                        <span className={`text-xs px-2 py-1 rounded-full border font-medium ${STATUS_COLORS[project.status] ?? STATUS_COLORS.planned}`}>
                          {STATUS_LABEL[project.status] ?? project.status}
                        </span>
                      </div>
                      {/* Investment pill */}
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
                    <div className="flex items-center gap-2 mb-2 flex-wrap">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-xs font-medium ${badge.className}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${badge.dot}`} />
                        {badge.label}
                      </span>
                      {project.regionName && (
                        <span className="text-xs text-muted-foreground">{project.regionName}</span>
                      )}
                    </div>
                    <Link href={`/projects/${project.id}`}>
                      <CardTitle className="line-clamp-2 leading-tight text-base group-hover:text-emerald-700 transition-colors">
                        {project.name}
                      </CardTitle>
                    </Link>
                  </CardHeader>

                  <CardContent className="flex flex-col flex-1 gap-3">
                    <CardDescription className="line-clamp-2 text-sm">
                      {project.shortDescription || project.description}
                    </CardDescription>

                    {/* Development metrics row */}
                    {(project.completionYear || project.investmentAmount) && (
                      <div className="flex gap-3 pt-1">
                        {project.completionYear && (
                          <div className="flex-1 bg-muted/50 rounded-lg px-3 py-2 text-center">
                            <div className="text-sm font-bold text-foreground">{project.completionYear}</div>
                            <div className="text-[10px] text-muted-foreground uppercase tracking-wide">Completed</div>
                          </div>
                        )}
                        {project.investmentAmount && (
                          <div className="flex-1 bg-muted/50 rounded-lg px-3 py-2 text-center">
                            <div className="text-sm font-bold text-primary">{project.investmentAmount}</div>
                            <div className="text-[10px] text-muted-foreground uppercase tracking-wide">Investment</div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Nearby BuiltEthiopia projects */}
                    {nearbyLinks.length > 0 && (
                      <div className="border-t border-border/40 pt-3">
                        <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-2 flex items-center gap-1">
                          <Route className="h-3 w-3" /> Nearby BuiltEthiopia Projects
                        </p>
                        <div className="flex flex-col gap-1">
                          {nearbyLinks.slice(0, 2).map((link) => (
                            <Link key={link.href} href={link.href}>
                              <span className="text-xs text-primary hover:underline flex items-center gap-1">
                                <ArrowRight className="h-2.5 w-2.5" /> {link.label}
                              </span>
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Footer actions */}
                    <div className="flex items-center justify-between pt-1 mt-auto">
                      <button
                        onClick={() => navigate(`/chat?q=${encodeURIComponent(`What was built and developed at ${project.name}? Show investment, infrastructure, and transformation impact.`)}`)}
                        className="flex items-center gap-1.5 text-xs text-primary hover:text-primary/80 transition-colors"
                      >
                        <Sparkles className="h-3 w-3" /> What was built here?
                      </button>
                      <Link href={`/map?region=${encodeURIComponent(project.regionName ?? "")}`}>
                        <span className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1 transition-colors">
                          <Map className="h-3 w-3" /> Map
                        </span>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* ── Platform connection CTA ───────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="mt-16 rounded-2xl bg-gradient-to-br from-emerald-900/20 via-background to-blue-900/10 border border-emerald-500/20 p-8 text-center"
      >
        <h3 className="text-2xl font-serif font-bold mb-2">Tourism is Connected to Everything</h3>
        <p className="text-muted-foreground max-w-2xl mx-auto mb-6 text-sm">
          Every destination on BuiltEthiopia links to the roads that reach it, the investments that fund it,
          the heritage that defines it, and the infrastructure that serves it.
          Explore the full picture across all platform pillars.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link href="/heritage">
            <Button variant="outline" className="rounded-full gap-2 border-amber-500/40 text-amber-700 hover:bg-amber-500/10">
              <Globe className="h-4 w-4" /> Heritage Sites
            </Button>
          </Link>
          <Link href="/investment">
            <Button variant="outline" className="rounded-full gap-2 border-yellow-500/40 text-yellow-700 hover:bg-yellow-500/10">
              <TrendingUp className="h-4 w-4" /> Investment Zones
            </Button>
          </Link>
          <Link href="/map">
            <Button variant="outline" className="rounded-full gap-2 border-blue-500/40 text-blue-700 hover:bg-blue-500/10">
              <Map className="h-4 w-4" /> Interactive Map
            </Button>
          </Link>
          <Link href="/explore">
            <Button className="rounded-full gap-2 bg-primary hover:bg-primary/90">
              <Building2 className="h-4 w-4" /> All Projects
            </Button>
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
