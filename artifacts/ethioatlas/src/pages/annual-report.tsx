import { useRef } from "react";
import { Link, useParams } from "wouter";
import { motion } from "framer-motion";
import { projectImageUrl } from "@/components/ProjectImage";
import {
  useGetPlatformStats,
  useGetStatsByRegion,
  useGetStatsByCategory,
  useGetFeaturedProjects,
  useListOrganizations,
  useListProjects,
} from "@workspace/api-client-react";
import {
  Building2, MapPin, Layers, CheckCircle2, Hammer,
  ClipboardList, ChevronRight, Mail, FileText, ArrowUpRight,
  Globe, Shield, TrendingUp, BookOpen,
} from "lucide-react";

/* ─── Constants ─────────────────────────────────────────────────────────── */
const REPORT_YEAR = 2025;

const SECTIONS = [
  { id: "founder",    label: "Message from Founder" },
  { id: "summary",   label: "Executive Summary" },
  { id: "stats",     label: "National Statistics" },
  { id: "projects",  label: "Major Projects" },
  { id: "regions",   label: "Development by Region" },
  { id: "categories",label: "Development by Category" },
  { id: "orgs",      label: "Organization Highlights" },
  { id: "editorial", label: "Editorial Review" },
  { id: "ahead",     label: "Looking Ahead" },
  { id: "contact",   label: "Contact" },
];

const TYPE_LABEL: Record<string, string> = {
  ministry: "Ministry", agency: "Agency", enterprise: "Enterprise",
  regional: "Regional Gov.", regional_government: "Regional Gov.",
  city: "City Admin.", city_administration: "City Admin.", university: "University", other: "Institution",
};

/* ─── Helpers ────────────────────────────────────────────────────────────── */
function fmt(n: number | undefined | null) {
  if (n == null) return "—";
  return n.toLocaleString();
}
function pct(part: number, total: number) {
  if (!total) return 0;
  return Math.round((part / total) * 100);
}
function scrollTo(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

/* ─── Sub-components ─────────────────────────────────────────────────────── */
function SectionMarker({ label, id }: { label: string; id: string }) {
  return (
    <div id={id} className="flex items-center gap-3 mb-3 scroll-mt-28">
      <span className="w-1 h-5 bg-orange-500 rounded-full shrink-0" />
      <h2 className="text-[11px] font-semibold text-muted-foreground uppercase tracking-widest">{label}</h2>
    </div>
  );
}

function StatBlock({ value, label, color = "text-orange-600" }: { value: string | number; label: string; color?: string }) {
  return (
    <div className="text-center p-5 bg-card border border-border/60 rounded-2xl">
      <p className={`text-3xl md:text-4xl font-bold tabular-nums ${color}`}>{fmt(Number(value))}</p>
      <p className="text-[11px] uppercase tracking-widest text-muted-foreground font-medium mt-1">{label}</p>
    </div>
  );
}

function HBar({ label, count, max, color = "bg-orange-500", rank }: {
  label: string; count: number; max: number; color?: string; rank?: number;
}) {
  return (
    <div className="flex items-center gap-3 group">
      {rank != null && (
        <span className="text-[10px] font-bold text-muted-foreground/40 w-4 text-right shrink-0 tabular-nums">{rank}</span>
      )}
      <div className="w-32 md:w-44 shrink-0 text-xs text-foreground/80 truncate text-right pr-1">{label}</div>
      <div className="flex-1 h-5 bg-muted rounded-md overflow-hidden relative">
        <motion.div
          className={`h-full rounded-md ${color}`}
          initial={{ width: 0 }}
          whileInView={{ width: `${pct(count, max)}%` }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        />
        <span className="absolute right-2 top-0 bottom-0 flex items-center text-[10px] font-semibold text-foreground/60 tabular-nums">
          {count}
        </span>
      </div>
    </div>
  );
}

function Skeleton({ className }: { className?: string }) {
  return <div className={`animate-pulse bg-muted rounded-lg ${className}`} />;
}

function StatusPill({ status }: { status: string }) {
  const cfg: Record<string, string> = {
    completed: "bg-emerald-50 text-emerald-700 border-emerald-200",
    ongoing:   "bg-blue-50 text-blue-700 border-blue-200",
    planned:   "bg-amber-50 text-amber-700 border-amber-200",
  };
  const labels: Record<string, string> = {
    completed: "Completed", ongoing: "Under Construction", planned: "Planned",
  };
  return (
    <span className={`text-[10px] font-semibold uppercase tracking-wider border px-2.5 py-0.5 rounded-full ${cfg[status] ?? "bg-muted text-muted-foreground border-border"}`}>
      {labels[status] ?? status}
    </span>
  );
}

/* ─── Main component ─────────────────────────────────────────────────────── */
export default function AnnualReportPage() {
  const reportRef = useRef<HTMLDivElement>(null);

  const { data: stats, isLoading: statsLoading }          = useGetPlatformStats({});
  const { data: byRegion = [], isLoading: regionLoading } = useGetStatsByRegion({});
  const { data: byCategory = [] }                         = useGetStatsByCategory({});
  const { data: featured = [] }                           = useGetFeaturedProjects({});
  const { data: orgs = [] }                               = useListOrganizations({});
  const { data: allProjects = [] }                        = useListProjects({});

  const total     = stats?.totalProjects ?? 0;
  const completed = stats?.completedProjects ?? 0;
  const ongoing   = stats?.ongoingProjects ?? 0;
  const planned   = stats?.plannedProjects ?? 0;
  const regions   = stats?.totalRegions ?? byRegion.length;
  const orgsCount = orgs.length;

  const sortedRegions   = [...byRegion].sort((a, b) => b.projectCount - a.projectCount);
  const sortedCategory  = [...byCategory].sort((a, b) => b.projectCount - a.projectCount);
  const maxRegion       = sortedRegions[0]?.projectCount ?? 1;
  const maxCategory     = sortedCategory[0]?.projectCount ?? 1;

  const topOrgs = [...orgs]
    .filter(o => (o.projectCount ?? 0) > 0)
    .sort((a, b) => (b.projectCount ?? 0) - (a.projectCount ?? 0))
    .slice(0, 6);

  const isLoading = statsLoading || regionLoading;

  return (
    <div className="min-h-screen bg-background" ref={reportRef}>

      {/* ── COVER ─────────────────────────────────────────────────────────── */}
      <div className="relative bg-slate-950 text-white overflow-hidden">
        {/* Decorative grid */}
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage: "linear-gradient(#fff 1px,transparent 1px),linear-gradient(90deg,#fff 1px,transparent 1px)",
            backgroundSize: "60px 60px",
          }}
        />
        {/* Orange accent bar top */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-orange-600 via-orange-400 to-orange-600" />

        <div className="relative container max-w-5xl mx-auto px-6 pt-20 pb-24 md:pt-28 md:pb-32">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <div className="text-[11px] uppercase tracking-[0.25em] font-medium text-orange-400 mb-6">
              Official Publication · builtethiopia.com
            </div>

            <div className="flex flex-col md:flex-row md:items-end justify-between gap-10 mb-14">
              <div>
                <h1 className="font-serif font-bold text-4xl md:text-5xl lg:text-6xl text-white leading-tight mb-4">
                  Annual<br />Development<br />Report
                </h1>
                <p className="text-slate-400 text-base md:text-lg max-w-xl leading-relaxed">
                  A structured record of Ethiopia's infrastructure, urban development, investment activity,
                  and national transformation — documented and verified by BuiltEthiopia.
                </p>
              </div>

              <div className="flex-shrink-0 text-right">
                <div className="inline-block border border-white/10 rounded-2xl p-6 bg-white/5 backdrop-blur">
                  <p className="text-[11px] uppercase tracking-widest text-slate-400 font-medium mb-1">Report Year</p>
                  <p className="font-serif font-bold text-5xl text-white">{REPORT_YEAR}</p>
                  <p className="text-xs text-slate-500 mt-2">Published {new Date().getFullYear()}</p>
                </div>
              </div>
            </div>

            {/* Cover stats */}
            {isLoading ? (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-20 bg-white/5" />)}
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label: "Projects", value: total },
                  { label: "Completed", value: completed },
                  { label: "Regions", value: regions },
                  { label: "Organizations", value: orgsCount },
                ].map(({ label, value }) => (
                  <div key={label} className="bg-white/5 border border-white/10 rounded-xl p-4 text-center">
                    <p className="text-2xl md:text-3xl font-bold text-white tabular-nums">{fmt(value)}</p>
                    <p className="text-[10px] uppercase tracking-widest text-slate-400 font-medium mt-1">{label}</p>
                  </div>
                ))}
              </div>
            )}

            {/* Section nav hint */}
            <div className="mt-12 flex items-center gap-2 text-xs text-slate-500">
              <ChevronRight className="h-3.5 w-3.5" />
              Scroll to read · Or jump to a section below
            </div>
          </motion.div>
        </div>

        {/* Orange bottom border */}
        <div className="h-px bg-gradient-to-r from-transparent via-orange-500/40 to-transparent" />
      </div>

      {/* ── SECTION NAV (sticky top strip) ───────────────────────────────── */}
      <div className="sticky top-14 z-30 bg-background/95 backdrop-blur border-b border-border/50 hidden md:block">
        <div className="container max-w-5xl mx-auto px-6">
          <div className="flex items-center gap-5 overflow-x-auto py-2.5 text-xs font-medium text-muted-foreground">
            {SECTIONS.map(s => (
              <button
                key={s.id}
                onClick={() => scrollTo(s.id)}
                className="whitespace-nowrap hover:text-foreground transition-colors shrink-0 py-0.5"
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── BODY ──────────────────────────────────────────────────────────── */}
      <div className="container max-w-5xl mx-auto px-6 py-14 space-y-20">

        {/* 01 MESSAGE FROM FOUNDER */}
        <motion.section initial={{ opacity: 0, y: 8 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <SectionMarker label="01 · Message from the Founder" id="founder" />
          <div className="pl-4 grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="md:col-span-2 space-y-4">
              <h3 className="text-2xl md:text-3xl font-serif font-bold text-foreground leading-snug">
                Documenting a Nation<br />in Transformation
              </h3>
              <div className="space-y-4 text-muted-foreground text-sm md:text-base leading-relaxed">
                <p>
                  Ethiopia is building at a scale and pace that is difficult to fully comprehend without a
                  structured record. Roads are completed. Industrial parks open. Rivers are restored. Cities
                  are being replanned from the ground up. What was an announcement becomes a project; what
                  was a project becomes infrastructure that millions of Ethiopians depend on.
                </p>
                <p>
                  BuiltEthiopia was created to document that transformation — permanently, accurately, and
                  accessibly. Not as a news publication, not as a promotional platform, but as a structured
                  institutional record: every project sourced, every milestone documented, every organization
                  connected to the work it is responsible for.
                </p>
                <p>
                  This {REPORT_YEAR} Annual Development Report is our first formal publication. It
                  summarizes what has been documented on the platform: {fmt(total)} projects across {fmt(regions)} regions,
                  spanning roads and railways, hospitals and housing, industrial parks and heritage sites.
                  It reflects the work of the institutions, engineers, planners, and decision-makers who are
                  building modern Ethiopia.
                </p>
                <p>
                  Our commitment is simple: to build a platform that Ethiopia — and the world — can rely on
                  as the authoritative, independent record of the country's development.
                </p>
              </div>
              <div className="pt-4 border-t border-border/60 flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-slate-100 border border-border/60 flex items-center justify-center shrink-0">
                  <span className="text-sm font-semibold text-slate-500">KK</span>
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground">Kalid Kayo</p>
                  <p className="text-xs text-muted-foreground">Founder & Publisher, BuiltEthiopia</p>
                </div>
              </div>
            </div>
            <div className="flex flex-col gap-4">
              <div className="bg-slate-900 text-white rounded-2xl p-6 text-sm leading-relaxed italic">
                <p className="text-slate-300 text-base font-serif leading-snug mb-3">
                  "The story of what is being built in Ethiopia — across all regions, sectors, and scales —
                  must be documented, searchable, and available to anyone who needs it."
                </p>
                <p className="text-slate-500 text-xs not-italic">— Kalid Kayo, Founder</p>
              </div>
              <div className="bg-orange-50 border border-orange-100 rounded-2xl p-5 text-sm text-orange-900">
                <p className="font-semibold mb-1">Annual Report Purpose</p>
                <ul className="space-y-1 text-xs text-orange-700 leading-relaxed">
                  <li>· Platform transparency</li>
                  <li>· Government outreach</li>
                  <li>· Media and press reference</li>
                  <li>· Institutional credibility</li>
                  <li>· Historical documentation</li>
                </ul>
              </div>
            </div>
          </div>
        </motion.section>

        {/* 02 EXECUTIVE SUMMARY */}
        <motion.section initial={{ opacity: 0, y: 8 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <SectionMarker label="02 · Executive Summary" id="summary" />
          <div className="pl-4">
            <h3 className="text-2xl font-serif font-bold text-foreground mb-5">Year in Review</h3>
            {isLoading ? (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28" />)}
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                <StatBlock value={total} label="Total Projects" />
                <StatBlock value={completed} label="Completed" color="text-emerald-600" />
                <StatBlock value={ongoing} label="Under Construction" color="text-blue-600" />
                <StatBlock value={planned} label="Planned" color="text-amber-600" />
              </div>
            )}

            <div className="space-y-4 text-muted-foreground text-sm md:text-base leading-relaxed max-w-3xl">
              <p>
                The BuiltEthiopia database documents <strong className="text-foreground">{fmt(total)} projects</strong> across{" "}
                <strong className="text-foreground">{fmt(regions)} regions</strong>, representing
                Ethiopia's full range of development activity — from federal highway corridors to city-scale
                urban renewal, from industrial parks to heritage preservation.
              </p>
              <p>
                <strong className="text-foreground">{fmt(completed)} projects</strong> ({pct(completed, total)}% of the total)
                are documented as completed during or before the reporting period.{" "}
                <strong className="text-foreground">{fmt(ongoing)} projects</strong> ({pct(ongoing, total)}%) are currently
                under active construction or implementation. A further{" "}
                <strong className="text-foreground">{fmt(planned)} projects</strong> ({pct(planned, total)}%) are in planning or
                pre-implementation stages.
              </p>
              <p>
                The platform tracks <strong className="text-foreground">{fmt(orgsCount)} organizations</strong> — federal
                ministries, regional governments, city administrations, and public enterprises — connected to
                project records. Category coverage spans{" "}
                <strong className="text-foreground">{sortedCategory.length} development sectors</strong>, with the
                largest concentrations in{" "}
                {sortedCategory.slice(0, 3).map(c => c.categoryName).join(", ")}.
              </p>
            </div>

            {/* Progress bar */}
            {!isLoading && total > 0 && (
              <div className="mt-8 bg-card border border-border/60 rounded-2xl p-6 max-w-2xl">
                <div className="flex items-center justify-between mb-3">
                  <p className="text-sm font-semibold text-foreground">National Completion Progress</p>
                  <p className="text-sm font-bold text-emerald-600">{pct(completed, total)}% completed</p>
                </div>
                <div className="h-4 bg-muted rounded-full overflow-hidden flex">
                  <motion.div
                    className="h-full bg-emerald-500"
                    initial={{ width: 0 }}
                    whileInView={{ width: `${pct(completed, total)}%` }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                  />
                  <motion.div
                    className="h-full bg-blue-500"
                    initial={{ width: 0 }}
                    whileInView={{ width: `${pct(ongoing, total)}%` }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.8, ease: "easeOut", delay: 0.2 }}
                  />
                </div>
                <div className="flex items-center gap-5 mt-2 text-[11px] text-muted-foreground">
                  <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-emerald-500 shrink-0" />Completed ({completed})</span>
                  <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-blue-500 shrink-0" />Ongoing ({ongoing})</span>
                  <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-slate-300 shrink-0" />Planned ({planned})</span>
                </div>
              </div>
            )}
          </div>
        </motion.section>

        {/* 03 NATIONAL STATISTICS */}
        <motion.section initial={{ opacity: 0, y: 8 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <SectionMarker label="03 · National Statistics" id="stats" />
          <div className="pl-4">
            <h3 className="text-2xl font-serif font-bold text-foreground mb-5">By the Numbers</h3>
            {isLoading ? (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-24" />)}
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label: "Total Projects",        value: total,       color: "text-foreground" },
                  { label: "Completed Projects",     value: completed,   color: "text-emerald-600" },
                  { label: "Under Construction",     value: ongoing,     color: "text-blue-600" },
                  { label: "Planned Projects",       value: planned,     color: "text-amber-600" },
                  { label: "Organizations",          value: orgsCount,   color: "text-orange-600" },
                  { label: "Regions Covered",        value: regions,     color: "text-orange-600" },
                  { label: "Development Categories", value: sortedCategory.length, color: "text-slate-600" },
                  { label: "Documented Projects",    value: allProjects.filter(p => p.imageUrl).length, color: "text-slate-600" },
                ].map(({ label, value, color }) => (
                  <StatBlock key={label} value={value} label={label} color={color} />
                ))}
              </div>
            )}

            {/* Completion rate callout */}
            {!isLoading && (
              <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
                {[
                  { label: "Completion Rate", value: `${pct(completed, total)}%`, desc: "of documented projects completed" },
                  { label: "Active Rate",     value: `${pct(ongoing, total)}%`,   desc: "currently under construction" },
                  { label: "Pipeline Rate",   value: `${pct(planned, total)}%`,   desc: "in planning or pre-construction" },
                ].map(({ label, value, desc }) => (
                  <div key={label} className="bg-muted/30 border border-border/60 rounded-xl p-5">
                    <p className="text-[11px] uppercase tracking-widest text-muted-foreground font-medium mb-1">{label}</p>
                    <p className="text-3xl font-bold text-foreground tabular-nums">{value}</p>
                    <p className="text-xs text-muted-foreground mt-1">{desc}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </motion.section>

        {/* 04 MAJOR PROJECTS */}
        <motion.section initial={{ opacity: 0, y: 8 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <SectionMarker label="04 · Major Projects of the Year" id="projects" />
          <div className="pl-4">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-2xl font-serif font-bold text-foreground">Flagship Projects</h3>
              <Link href="/explore" className="text-xs text-orange-600 hover:text-orange-700 font-medium flex items-center gap-1">
                View all <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            {featured.length === 0 ? (
              <div className="space-y-3">
                {allProjects.slice(0, 6).map(project => (
                  <ProjectRow key={project.id} project={project} />
                ))}
              </div>
            ) : (
              <>
                {/* Featured hero cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
                  {featured.slice(0, 2).map(project => (
                    <Link key={project.id} href={`/projects/${project.id}`}>
                      <div className="group relative overflow-hidden rounded-2xl border border-border/60 hover:border-orange-300 transition-all duration-200 bg-card h-full">
                        {projectImageUrl(project) && (
                          <div className="h-48 overflow-hidden">
                            <img
                              src={projectImageUrl(project)!}
                              alt={project.name}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                          </div>
                        )}
                        <div className="p-5">
                          <div className="flex items-start justify-between gap-2 mb-2">
                            <h4 className="text-base font-serif font-bold text-foreground group-hover:text-orange-700 transition-colors leading-tight">
                              {project.name}
                            </h4>
                            <ArrowUpRight className="h-4 w-4 text-muted-foreground/40 group-hover:text-orange-500 shrink-0 mt-0.5 transition-colors" />
                          </div>
                          <p className="text-xs text-muted-foreground leading-relaxed mb-3 line-clamp-2">
                            {project.shortDescription}
                          </p>
                          <div className="flex items-center gap-2 flex-wrap">
                            <StatusPill status={project.status} />
                            {project.categoryName && (
                              <span className="text-[10px] text-muted-foreground bg-muted px-2 py-0.5 rounded-full">{project.categoryName}</span>
                            )}
                            {project.regionName && (
                              <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                                <MapPin className="h-3 w-3" />{project.regionName}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>

                {/* Rest as rows */}
                <div className="space-y-2">
                  {featured.slice(2).map(project => (
                    <ProjectRow key={project.id} project={project} />
                  ))}
                </div>
              </>
            )}
          </div>
        </motion.section>

        {/* 05 BY REGION */}
        <motion.section initial={{ opacity: 0, y: 8 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <SectionMarker label="05 · Development by Region" id="regions" />
          <div className="pl-4">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-2xl font-serif font-bold text-foreground">Regional Distribution</h3>
              <Link href="/map" className="text-xs text-orange-600 hover:text-orange-700 font-medium flex items-center gap-1">
                View map <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <p className="text-sm text-muted-foreground leading-relaxed mb-5 max-w-md">
                  Projects are distributed across {fmt(regions)} of Ethiopia's federal regions and city
                  administrations. The following chart shows the number of documented projects per region,
                  ranked by volume.
                </p>
                <div className="space-y-2.5">
                  {sortedRegions.map((r, i) => (
                    <HBar key={r.regionId} label={r.regionName} count={r.projectCount} max={maxRegion} rank={i + 1} />
                  ))}
                </div>
              </div>
              <div className="space-y-3">
                <p className="text-[11px] uppercase tracking-widest font-semibold text-muted-foreground">Status breakdown by region</p>
                <div className="rounded-2xl border border-border overflow-hidden">
                  <div className="divide-y divide-border/60">
                    {sortedRegions.slice(0, 8).map((r) => (
                      <div key={r.regionId} className="flex items-center justify-between px-4 py-3">
                        <span className="text-sm text-foreground">{r.regionName}</span>
                        <div className="flex items-center gap-3">
                          <span className="text-sm font-semibold text-foreground tabular-nums">{r.projectCount} projects</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.section>

        {/* 06 BY CATEGORY */}
        <motion.section initial={{ opacity: 0, y: 8 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <SectionMarker label="06 · Development by Category" id="categories" />
          <div className="pl-4">
            <h3 className="text-2xl font-serif font-bold text-foreground mb-5">Sector Breakdown</h3>
            <p className="text-sm text-muted-foreground leading-relaxed mb-6 max-w-2xl">
              Projects are categorized across {sortedCategory.length} development sectors, from
              transport infrastructure and housing to energy, industry, and heritage preservation.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
              <div className="space-y-2.5">
                {sortedCategory.map((c, i) => (
                  <HBar
                    key={c.categoryId}
                    label={c.categoryName}
                    count={c.projectCount}
                    max={maxCategory}
                    rank={i + 1}
                    color={c.color ? undefined : "bg-orange-500"}
                  />
                ))}
              </div>
              <div className="grid grid-cols-2 gap-3">
                {sortedCategory.map((c) => (
                  <div key={c.categoryId} className="bg-card border border-border/60 rounded-xl p-4">
                    <div className="flex items-center gap-2 mb-1">
                      <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: c.color || "#f97316" }} />
                      <p className="text-xs font-semibold text-foreground truncate">{c.categoryName}</p>
                    </div>
                    <p className="text-xl font-bold text-foreground tabular-nums">{c.projectCount}</p>
                    <p className="text-[10px] text-muted-foreground">{pct(c.projectCount, total)}% of total</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.section>

        {/* 07 ORGANIZATION HIGHLIGHTS */}
        <motion.section initial={{ opacity: 0, y: 8 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <SectionMarker label="07 · Organization Highlights" id="orgs" />
          <div className="pl-4">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-2xl font-serif font-bold text-foreground">Key Institutions</h3>
              <Link href="/organizations" className="text-xs text-orange-600 hover:text-orange-700 font-medium flex items-center gap-1">
                Directory <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed mb-6 max-w-2xl">
              BuiltEthiopia tracks {fmt(orgsCount)} organizations involved in Ethiopia's national development.
              The following institutions have the largest number of documented projects in the database.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {topOrgs.map((org, i) => (
                <Link key={org.id} href={`/organizations/${org.slug}`}>
                  <div className="group bg-card border border-border/60 hover:border-orange-300 rounded-2xl p-5 transition-all duration-200 h-full flex flex-col">
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <div className="w-10 h-10 rounded-xl bg-slate-100 border border-border/60 flex items-center justify-center shrink-0">
                        <Building2 className="h-4.5 w-4.5 text-slate-400" />
                      </div>
                      <span className="text-[10px] font-semibold text-muted-foreground/60 bg-muted/50 px-2 py-0.5 rounded-full">
                        #{i + 1}
                      </span>
                    </div>
                    <h4 className="text-sm font-semibold text-foreground group-hover:text-orange-700 transition-colors leading-snug mb-1.5 flex-1">
                      {org.name}
                    </h4>
                    <p className="text-[11px] text-muted-foreground mb-3">
                      {TYPE_LABEL[org.type] ?? "Institution"}
                    </p>
                    <div className="flex items-center justify-between pt-3 border-t border-border/40">
                      <div>
                        <p className="text-lg font-bold text-orange-600 tabular-nums">{org.projectCount ?? 0}</p>
                        <p className="text-[10px] text-muted-foreground uppercase tracking-widest">projects</p>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </motion.section>

        {/* 08 EDITORIAL REVIEW */}
        <motion.section initial={{ opacity: 0, y: 8 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <SectionMarker label="08 · Editorial Review" id="editorial" />
          <div className="pl-4">
            <h3 className="text-2xl font-serif font-bold text-foreground mb-5">Editorial Standards</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4 text-sm md:text-base text-muted-foreground leading-relaxed">
                <p>
                  All information published on BuiltEthiopia is sourced from verifiable official or credible
                  public sources. The platform operates independently of government, commercial, and political
                  influence. Our obligation is to the historical record, not to any institutional agenda.
                </p>
                <p>
                  Project updates submitted through our public portal enter a structured editorial review
                  pipeline before any information is published. Each submission is verified against official
                  sources before approval.
                </p>
                <p>
                  Errors in published records are corrected transparently and promptly. All significant
                  corrections are noted and dated. Records are not silently altered. For details, see our
                  published Editorial Policy and Corrections Policy.
                </p>
                <div className="flex flex-wrap gap-3 pt-2">
                  <Link href="/editorial-policy" className="inline-flex items-center gap-1.5 text-sm font-medium text-orange-600 hover:text-orange-700 transition-colors">
                    Editorial Policy <ChevronRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link href="/corrections-policy" className="inline-flex items-center gap-1.5 text-sm font-medium text-orange-600 hover:text-orange-700 transition-colors">
                    Corrections Policy <ChevronRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
              <div className="space-y-3">
                {[
                  { icon: Shield, title: "Source Verification", desc: "Every published project record is traced to official government publications, credible news sources, or on-the-ground documentation." },
                  { icon: FileText, title: "Submission Review Pipeline", desc: "Submitted → Under Review → Needs Clarification → Approved → Published. Multi-stage editorial review before any submission is published." },
                  { icon: BookOpen, title: "Living Records", desc: "Project records are updated as new milestones are reached. Historical information is preserved, not deleted — it is contextualized." },
                  { icon: Globe, title: "Institutional Independence", desc: "Editorial decisions are made independently of government, commercial, or political influence. No party controls our record of their projects." },
                ].map(({ icon: Icon, title, desc }) => (
                  <div key={title} className="flex items-start gap-3 bg-card border border-border/60 rounded-xl p-4">
                    <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                      <Icon className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-foreground mb-0.5">{title}</p>
                      <p className="text-xs text-muted-foreground leading-relaxed">{desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.section>

        {/* 09 LOOKING AHEAD */}
        <motion.section initial={{ opacity: 0, y: 8 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <SectionMarker label="09 · Looking Ahead" id="ahead" />
          <div className="pl-4">
            <h3 className="text-2xl font-serif font-bold text-foreground mb-5">Platform Goals & Ethiopia's Outlook</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-4 text-sm md:text-base text-muted-foreground leading-relaxed">
                <p>
                  Ethiopia's development trajectory continues to accelerate. With the Grand Ethiopian
                  Renaissance Dam entering full operation, the Addis Ababa corridor transformation reaching
                  completion, and new industrial parks opening across the country, the next reporting period
                  will document a substantial expansion of completed infrastructure.
                </p>
                <p>
                  BuiltEthiopia's platform goals for the coming period include:
                </p>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  {[
                    "Expand project database to all 13 regions with equal depth",
                    "Expand independent research and field verification capacity",
                    "Build selective evidence-sharing relationships with trusted sources",
                    "Introduce project-level financial tracking and investment data",
                    "Publish quarterly development bulletins",
                    "Launch a structured API for researchers and data partners",
                    "Archive year-over-year annual reports for longitudinal comparison",
                  ].map(goal => (
                    <li key={goal} className="flex items-start gap-2">
                      <TrendingUp className="h-4 w-4 text-orange-500 shrink-0 mt-0.5" />
                      {goal}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-2xl bg-gradient-to-br from-slate-950 via-slate-900 to-zinc-900 p-8 text-white">
                <p className="text-[11px] uppercase tracking-widest font-medium text-slate-400 mb-4">Future Annual Reports</p>
                <p className="text-base text-slate-200 leading-relaxed mb-6">
                  This platform is architected to produce annual reports for every year from {REPORT_YEAR} forward.
                  Each report will be permanently accessible at a year-specific URL.
                </p>
                <div className="space-y-2">
                  {[REPORT_YEAR, REPORT_YEAR + 1, REPORT_YEAR + 2].map((yr, i) => (
                    <div key={yr} className={`flex items-center justify-between px-4 py-2.5 rounded-xl ${i === 0 ? "bg-orange-500/20 border border-orange-500/30" : "bg-white/5 border border-white/10 opacity-50"}`}>
                      <span className="text-sm font-medium text-white">{yr} Annual Report</span>
                      {i === 0 ? (
                        <span className="text-[10px] font-semibold text-orange-300 bg-orange-500/20 px-2 py-0.5 rounded-full">Published</span>
                      ) : (
                        <span className="text-[10px] font-semibold text-slate-400 bg-white/5 px-2 py-0.5 rounded-full">Soon</span>
                      )}
                    </div>
                  ))}
                </div>
                <p className="text-xs text-slate-500 mt-4">
                  Future: <code className="text-slate-400">/annual-report/2026</code>, <code className="text-slate-400">/annual-report/2027</code>
                </p>
              </div>
            </div>
          </div>
        </motion.section>

        {/* 10 CONTACT */}
        <motion.section initial={{ opacity: 0, y: 8 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <SectionMarker label="10 · Contact" id="contact" />
          <div className="pl-4">
            <h3 className="text-2xl font-serif font-bold text-foreground mb-5">Get in Touch</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
              {[
                { label: "Government Relations", email: "government@builtethiopia.com", desc: "Institutional partnerships, data sharing, and official cooperation", color: "border-l-orange-500" },
                { label: "Editorial",            email: "editor@builtethiopia.com",      desc: "Corrections, sourcing questions, and editorial enquiries", color: "border-l-blue-500" },
                { label: "Media",                email: "media@builtethiopia.com",        desc: "Press resources, interviews, and broadcast enquiries", color: "border-l-slate-500" },
                { label: "General",              email: "info@builtethiopia.com",         desc: "General questions and platform feedback", color: "border-l-emerald-500" },
              ].map(({ label, email, desc, color }) => (
                <a
                  key={email}
                  href={`mailto:${email}`}
                  className={`group bg-card border border-border/60 border-l-4 ${color} rounded-xl p-5 hover:border-border transition-all`}
                >
                  <p className="text-[11px] uppercase tracking-widest text-muted-foreground font-medium mb-1">{label}</p>
                  <p className="text-sm font-semibold text-foreground group-hover:text-orange-600 transition-colors mb-1.5 flex items-center gap-1.5">
                    <Mail className="h-3.5 w-3.5 shrink-0" />{email}
                  </p>
                  <p className="text-xs text-muted-foreground leading-relaxed">{desc}</p>
                </a>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Link href="/government">
                <div className="bg-slate-900 text-white rounded-2xl p-6 hover:bg-slate-800 transition-colors group">
                  <p className="text-[11px] uppercase tracking-widest text-slate-400 font-medium mb-2">Government Partnership</p>
                  <h4 className="text-base font-serif font-bold text-white mb-2">Collaborate with BuiltEthiopia</h4>
                  <p className="text-sm text-slate-300 leading-relaxed mb-4">
                    Institutions can discuss selective research cooperation, evidence sharing, and factual
                    clarification while BuiltEthiopia retains editorial control.
                  </p>
                  <span className="inline-flex items-center gap-1.5 text-sm font-medium text-orange-400 group-hover:text-orange-300 transition-colors">
                    Learn more <ChevronRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
              <Link href="/submit">
                <div className="border border-border bg-card rounded-2xl p-6 hover:border-orange-300 transition-colors group">
                  <p className="text-[11px] uppercase tracking-widest text-muted-foreground font-medium mb-2">Share Information</p>
                  <h4 className="text-base font-serif font-bold text-foreground mb-2">Contribute to the Record</h4>
                  <p className="text-sm text-muted-foreground leading-relaxed mb-4">
                    Share source material, research leads, or factual corrections for independent review.
                  </p>
                  <span className="inline-flex items-center gap-1.5 text-sm font-medium text-orange-600 group-hover:text-orange-700 transition-colors">
                    Share information <ChevronRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            </div>
          </div>
        </motion.section>

      </div>

      {/* ── REPORT FOOTER ─────────────────────────────────────────────────── */}
      <div className="border-t border-border/60 bg-slate-950 text-slate-400 mt-4">
        <div className="container max-w-5xl mx-auto px-6 py-10 flex flex-col md:flex-row items-start justify-between gap-6">
          <div>
            <p className="font-serif font-bold text-white text-lg mb-1">BuiltEthiopia</p>
            <p className="text-sm text-slate-500 max-w-sm leading-relaxed">
              {REPORT_YEAR} Annual Development Report · Ethiopia's national development intelligence platform
            </p>
            <p className="text-xs text-slate-600 mt-2">
              Published {new Date().getFullYear()} · builtethiopia.com
            </p>
          </div>
          <div className="flex flex-wrap gap-5 text-sm">
            <Link href="/explore" className="hover:text-white transition-colors">Projects</Link>
            <Link href="/map" className="hover:text-white transition-colors">Map</Link>
            <Link href="/dashboard" className="hover:text-white transition-colors">Dashboard</Link>
            <Link href="/organizations" className="hover:text-white transition-colors">Organizations</Link>
            <Link href="/editorial-policy" className="hover:text-white transition-colors">Editorial Policy</Link>
            <Link href="/contact" className="hover:text-white transition-colors">Contact</Link>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── ProjectRow (used in Major Projects section) ───────────────────────── */
function ProjectRow({ project }: { project: {
  id: number; name: string; status: string; categoryName?: string | null;
  regionName?: string | null; shortDescription?: string | null; investmentAmount?: string | null;
}}) {
  return (
    <Link href={`/projects/${project.id}`}>
      <div className="group flex items-center gap-4 bg-card border border-border/60 hover:border-orange-300 rounded-xl p-4 transition-all duration-200">
        <div className="flex-1 min-w-0">
          <h4 className="text-sm font-semibold text-foreground group-hover:text-orange-700 transition-colors truncate mb-1">
            {project.name}
          </h4>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
            {project.categoryName && <span>{project.categoryName}</span>}
            {project.regionName && <><span>·</span><span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{project.regionName}</span></>}
            {project.investmentAmount && <><span>·</span><span>{project.investmentAmount}</span></>}
          </div>
        </div>
        <StatusPill status={project.status} />
        <ChevronRight className="h-4 w-4 text-muted-foreground/30 group-hover:text-orange-500 transition-colors shrink-0" />
      </div>
    </Link>
  );
}
