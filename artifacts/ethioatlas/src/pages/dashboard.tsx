import { Link } from "wouter";
import {
  useGetPlatformStats,
  useGetStatsByRegion,
  useGetStatsByCategory,
  useListOrganizations,
  useListProjects,
} from "@workspace/api-client-react";
import {
  Building2, MapPin, Layers, CheckCircle2, Hammer,
  ClipboardList, ChevronRight, Globe2,
  BarChart3, ArrowRight, FileText,
} from "lucide-react";
import { ActivityFeedList } from "@/components/ActivityFeedList";

/* ─── Helpers ─────────────────────────────────────────────────────────────── */
function fmt(n: number | undefined | null) {
  if (n == null) return "—";
  return n.toLocaleString();
}

function pct(part: number, total: number) {
  if (!total) return 0;
  return Math.round((part / total) * 100);
}

const STATUS_BAR: Record<string, string> = {
  completed: "bg-emerald-500",
  ongoing: "bg-blue-500",
  planned: "bg-slate-300",
};

/* ─── Stat card ───────────────────────────────────────────────────────────── */
function StatCard({
  label, value, icon: Icon, accent, sub,
}: {
  label: string; value: string | number; icon: React.ElementType;
  accent?: string; sub?: string;
}) {
  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl p-5 flex flex-col gap-3">
      <div className={`h-9 w-9 rounded-xl flex items-center justify-center ${accent ?? "bg-white/10"}`}>
        <Icon className="h-4.5 w-4.5 text-white" style={{ height: 18, width: 18 }} />
      </div>
      <div>
        <div className="text-2xl md:text-3xl font-bold text-white tabular-nums">{value}</div>
        <div className="text-xs font-medium text-slate-400 mt-0.5 uppercase tracking-wide">{label}</div>
        {sub && <div className="text-[11px] text-slate-500 mt-1">{sub}</div>}
      </div>
    </div>
  );
}

/* ─── Section wrapper ─────────────────────────────────────────────────────── */
function Section({ title, sub, action, children }: {
  title: string; sub?: string; action?: React.ReactNode; children: React.ReactNode;
}) {
  return (
    <section>
      <div className="flex items-end justify-between mb-5">
        <div>
          <h2 className="text-lg font-serif font-bold text-foreground">{title}</h2>
          {sub && <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

/* ─── Category bar chart ──────────────────────────────────────────────────── */
function CategoryBars({ data }: { data: { categoryName: string; projectCount: number; color: string }[] }) {
  const sorted = [...data].sort((a, b) => b.projectCount - a.projectCount);
  const max = sorted[0]?.projectCount ?? 1;
  return (
    <div className="space-y-2.5">
      {sorted.map(c => (
        <div key={c.categoryName} className="flex items-center gap-3">
          <div className="w-36 shrink-0 text-xs text-foreground/80 truncate text-right pr-1">
            {c.categoryName}
          </div>
          <div className="flex-1 h-5 bg-muted rounded-md overflow-hidden relative">
            <div
              className="h-full rounded-md transition-all"
              style={{ width: `${pct(c.projectCount, max)}%`, backgroundColor: c.color || "#94a3b8" }}
            />
            <span className="absolute right-2 top-0 bottom-0 flex items-center text-[10px] font-semibold text-foreground/60 tabular-nums">
              {c.projectCount}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ─── Region ranked list ──────────────────────────────────────────────────── */
function RegionRankings({ data }: { data: { regionId: number; regionName: string; projectCount: number }[] }) {
  const sorted = [...data].sort((a, b) => b.projectCount - a.projectCount);
  const max = sorted[0]?.projectCount ?? 1;
  return (
    <div className="space-y-2">
      {sorted.map((r, i) => (
        <div key={r.regionId} className="flex items-center gap-3 group">
          <span className="text-[10px] font-bold text-muted-foreground/50 w-4 text-right tabular-nums shrink-0">{i + 1}</span>
          <div className="flex-1">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-medium text-foreground">{r.regionName}</span>
              <span className="text-xs font-semibold text-foreground tabular-nums">{r.projectCount}</span>
            </div>
            <div className="h-1.5 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full rounded-full bg-orange-500 transition-all"
                style={{ width: `${pct(r.projectCount, max)}%` }}
              />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ─── Org card ────────────────────────────────────────────────────────────── */
function OrgCard({ org }: { org: { id: number; slug: string; name: string; type: string; description: string } }) {
  const typeColors: Record<string, string> = {
    ministry: "bg-blue-50 text-blue-700 border-blue-200",
    agency: "bg-orange-50 text-orange-700 border-orange-200",
    enterprise: "bg-emerald-50 text-emerald-700 border-emerald-200",
    regional_government: "bg-purple-50 text-purple-700 border-purple-200",
    city_administration: "bg-slate-50 text-slate-700 border-slate-200",
    university: "bg-amber-50 text-amber-700 border-amber-200",
  };
  const typeLabel: Record<string, string> = {
    ministry: "Ministry", agency: "Agency", enterprise: "Enterprise",
    regional_government: "Regional Gov.", city_administration: "City Admin.",
    university: "University",
  };
  return (
    <Link href={`/organizations/${org.slug}`}>
      <div className="group bg-card border border-border/60 rounded-xl p-4 hover:border-orange-300 hover:shadow-sm transition-all cursor-pointer h-full">
        <div className="flex items-start justify-between gap-2 mb-2">
          <div className={`h-8 w-8 rounded-lg flex items-center justify-center shrink-0 bg-slate-100`}>
            <Building2 className="h-4 w-4 text-slate-500" />
          </div>
          <span className={`text-[10px] font-semibold uppercase tracking-wide border px-1.5 py-0.5 rounded-full ${typeColors[org.type] ?? "bg-slate-50 text-slate-600 border-slate-200"}`}>
            {typeLabel[org.type] ?? org.type}
          </span>
        </div>
        <p className="text-xs font-semibold text-foreground leading-snug line-clamp-2 mb-1">{org.name}</p>
        <p className="text-[11px] text-muted-foreground line-clamp-2 leading-relaxed">{org.description}</p>
        <div className="flex items-center gap-1 text-orange-500 text-[11px] font-medium mt-3 opacity-0 group-hover:opacity-100 transition-opacity">
          View Profile <ChevronRight className="h-3 w-3" />
        </div>
      </div>
    </Link>
  );
}

/* ─── Recent project row ──────────────────────────────────────────────────── */
function RecentProjectRow({ project }: { project: {
  id: number; name: string; status: string; categoryName?: string | null; regionName?: string | null; shortDescription?: string | null;
}}) {
  const statusDot: Record<string, string> = {
    completed: "bg-emerald-500", ongoing: "bg-blue-500", planned: "bg-slate-400",
  };
  return (
    <Link href={`/projects/${project.id}`}>
      <div className="flex items-center gap-3 px-4 py-3 border-b border-border/40 hover:bg-muted/30 transition-colors cursor-pointer group">
        <span className={`h-2 w-2 rounded-full shrink-0 ${statusDot[project.status] ?? "bg-slate-400"}`} />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-foreground truncate">{project.name}</p>
          <p className="text-xs text-muted-foreground">
            {project.categoryName ?? "General"}{project.regionName ? ` · ${project.regionName}` : ""}
          </p>
        </div>
        <ChevronRight className="h-4 w-4 text-muted-foreground/30 group-hover:text-orange-500 transition-colors shrink-0" />
      </div>
    </Link>
  );
}

/* ─── Future feature placeholder ──────────────────────────────────────────── */
function FutureTile({ icon: Icon, title, description }: {
  icon: React.ElementType; title: string; description: string;
}) {
  return (
    <div className="border-2 border-dashed border-border/40 rounded-xl p-5 flex flex-col gap-2 opacity-50 cursor-not-allowed">
      <Icon className="h-5 w-5 text-muted-foreground" />
      <p className="text-xs font-semibold text-foreground">{title}</p>
      <p className="text-[11px] text-muted-foreground leading-relaxed">{description}</p>
      <span className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground/60 border border-dashed border-border rounded px-1.5 py-0.5 self-start">Coming Soon</span>
    </div>
  );
}

/* ─── Skeleton ────────────────────────────────────────────────────────────── */
function Skeleton({ className }: { className?: string }) {
  return <div className={`animate-pulse bg-muted rounded-lg ${className}`} />;
}

/* ─── Main component ──────────────────────────────────────────────────────── */
export default function DashboardPage() {
  const { data: stats, isLoading: statsLoading } = useGetPlatformStats({});
  const { data: byRegion = [], isLoading: regionLoading } = useGetStatsByRegion({});
  const { data: byCategory = [], isLoading: catLoading } = useGetStatsByCategory({});
  const { data: orgs = [] } = useListOrganizations({});
  const { data: allProjects = [] } = useListProjects({});

  const recentProjects = [...allProjects]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 10);

  const totalProjects = stats?.totalProjects ?? 0;
  const completed = stats?.completedProjects ?? 0;
  const ongoing = stats?.ongoingProjects ?? 0;
  const planned = stats?.plannedProjects ?? 0;

  return (
    <div className="min-h-screen bg-background">

      {/* ── Hero ───────────────────────────────────────────────────────── */}
      <div className="bg-slate-900 text-white">
        <div className="container max-w-7xl mx-auto px-6 pt-12 pb-10">
          <div className="flex items-center gap-2 text-slate-400 text-xs font-medium uppercase tracking-widest mb-5">
            <span className="w-5 h-px bg-slate-600" />
            National Development Dashboard
          </div>
          <div className="flex flex-col md:flex-row md:items-end gap-6 mb-10">
            <div className="flex-1">
              <h1 className="text-3xl md:text-4xl font-serif font-bold text-white leading-tight">
                Ethiopia's Development Intelligence Hub
              </h1>
              <p className="text-slate-400 text-sm mt-3 max-w-2xl leading-relaxed">
                A real-time overview of infrastructure, investment, and development activities
                across all regions of Ethiopia. Updated as new projects are added and verified.
              </p>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <Link href="/map">
                <button className="flex items-center gap-2 border border-white/20 text-white/80 hover:text-white hover:border-white/40 text-xs font-medium px-4 py-2.5 rounded-xl transition-colors">
                  <Globe2 className="h-3.5 w-3.5" />
                  View Map
                </button>
              </Link>
              <Link href="/explore">
                <button className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white text-xs font-semibold px-4 py-2.5 rounded-xl transition-colors">
                  All Projects <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </Link>
            </div>
          </div>

          {/* ── Stat cards grid ─────────────────────────────────────────── */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            <StatCard label="Total Projects" icon={BarChart3}
              value={statsLoading ? "…" : fmt(totalProjects)}
              accent="bg-orange-500/80" sub="Across all regions" />
            <StatCard label="Completed" icon={CheckCircle2}
              value={statsLoading ? "…" : fmt(completed)}
              accent="bg-emerald-600/80" sub={`${pct(completed, totalProjects)}% complete`} />
            <StatCard label="Under Construction" icon={Hammer}
              value={statsLoading ? "…" : fmt(ongoing)}
              accent="bg-blue-600/80" sub="Active work ongoing" />
            <StatCard label="Planned" icon={ClipboardList}
              value={statsLoading ? "…" : fmt(planned)}
              accent="bg-slate-600" sub="In pipeline" />
            <StatCard label="Regions Covered" icon={MapPin}
              value={statsLoading ? "…" : fmt(stats?.totalRegions)}
              accent="bg-purple-600/80" sub="Federal & regional" />
            <StatCard label="Organizations" icon={Building2}
              value={orgs.length || "…"}
              accent="bg-amber-600/80" sub="Institutions tracked" />
          </div>

          {/* ── Overall progress bar ─────────────────────────────────────── */}
          {!statsLoading && totalProjects > 0 && (
            <div className="mt-6 bg-white/5 border border-white/10 rounded-2xl px-5 py-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-300">National Completion Progress</span>
                <span className="text-xs text-slate-400 tabular-nums">{pct(completed, totalProjects)}% completed</span>
              </div>
              <div className="h-3 bg-white/10 rounded-full overflow-hidden flex">
                <div className="h-full bg-emerald-500 transition-all" style={{ width: `${pct(completed, totalProjects)}%` }} />
                <div className="h-full bg-blue-500 transition-all" style={{ width: `${pct(ongoing, totalProjects)}%` }} />
                <div className="h-full bg-slate-500/60 transition-all" style={{ width: `${pct(planned, totalProjects)}%` }} />
              </div>
              <div className="flex items-center gap-5 mt-2">
                {[
                  { label: "Completed", color: "bg-emerald-500", count: completed },
                  { label: "Ongoing", color: "bg-blue-500", count: ongoing },
                  { label: "Planned", color: "bg-slate-400", count: planned },
                ].map(s => (
                  <span key={s.label} className="flex items-center gap-1.5 text-[11px] text-slate-400">
                    <span className={`h-2 w-2 rounded-full ${s.color}`} />
                    {s.label} ({s.count})
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── Body ───────────────────────────────────────────────────────── */}
      <div className="container max-w-7xl mx-auto px-6 py-12 space-y-14">

        {/* ── Latest Updates ───────────────────────────────────────────── */}
        <Section title="Latest Updates" sub="The newest verified activity across BuiltEthiopia">
          <ActivityFeedList limit={8} grid />
        </Section>

        {/* ── Category + Region ────────────────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">

          {/* Category bars */}
          <Section title="Projects by Category" sub="Distribution across development sectors">
            {catLoading ? (
              <div className="space-y-3">{Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-5 w-full" />)}</div>
            ) : (
              <div className="bg-card border border-border/60 rounded-2xl p-6">
                <CategoryBars data={byCategory} />
              </div>
            )}
          </Section>

          {/* Region rankings */}
          <Section title="Projects by Region"
            sub="Ranked by number of development projects"
            action={
              <Link href="/map">
                <button className="text-xs text-orange-600 hover:text-orange-700 font-medium flex items-center gap-1">
                  View Map <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </Link>
            }>
            {regionLoading ? (
              <div className="space-y-3">{Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-7 w-full" />)}</div>
            ) : (
              <div className="bg-card border border-border/60 rounded-2xl p-6">
                <RegionRankings data={byRegion} />
              </div>
            )}
          </Section>
        </div>

        {/* ── Organizations ────────────────────────────────────────────── */}
        <Section title="Institutions & Organizations"
          sub="Government ministries, public enterprises, and development agencies"
          action={
            <Link href="/organizations">
              <button className="text-xs text-orange-600 hover:text-orange-700 font-medium flex items-center gap-1">
                View all <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </Link>
          }>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {orgs.slice(0, 8).map(org => (
              <OrgCard key={org.id} org={org} />
            ))}
          </div>
        </Section>

        {/* ── Recent Projects ──────────────────────────────────────────── */}
        <Section title="Recently Added Projects"
          sub="Latest entries in the national development database"
          action={
            <Link href="/explore">
              <button className="text-xs text-orange-600 hover:text-orange-700 font-medium flex items-center gap-1">
                All projects <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </Link>
          }>
          <div className="bg-card border border-border/60 rounded-2xl overflow-hidden">
            {recentProjects.length === 0 ? (
              <div className="py-12 text-center text-muted-foreground text-sm">Loading projects…</div>
            ) : (
              recentProjects.map(p => <RecentProjectRow key={p.id} project={p} />)
            )}
            <div className="px-4 py-3 bg-muted/20 border-t border-border/40">
              <Link href="/explore">
                <button className="text-xs text-orange-600 hover:text-orange-700 font-medium flex items-center gap-1 mx-auto">
                  Explore all {fmt(totalProjects)} projects <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </Link>
            </div>
          </div>
        </Section>

        {/* ── Quick navigation band ────────────────────────────────────── */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { href: "/map", icon: Globe2, label: "Interactive Map", desc: "Explore projects by location" },
            { href: "/explore", icon: BarChart3, label: "Project Explorer", desc: "Search and filter all projects" },
            { href: "/organizations", icon: Building2, label: "Organizations", desc: "Government institutions directory" },
            { href: "/submit", icon: FileText, label: "Share Information", desc: "Send a source lead or correction" },
          ].map(n => (
            <Link key={n.href} href={n.href}>
              <div className="group bg-card border border-border/60 rounded-xl p-4 hover:border-orange-300 hover:shadow-sm transition-all cursor-pointer">
                <div className="h-8 w-8 rounded-lg bg-orange-50 border border-orange-100 flex items-center justify-center mb-3">
                  <n.icon className="h-4 w-4 text-orange-600" />
                </div>
                <p className="text-sm font-semibold text-foreground">{n.label}</p>
                <p className="text-[11px] text-muted-foreground mt-0.5">{n.desc}</p>
              </div>
            </Link>
          ))}
        </div>


      </div>

      {/* ── Footer note ────────────────────────────────────────────────── */}
      <div className="border-t border-border bg-muted/20">
        <div className="container max-w-7xl mx-auto px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-muted-foreground">
            Data reflects verified projects in the BuiltEthiopia national database. Updated continuously.
          </p>
          <Link href="/submit">
            <button className="text-xs text-orange-600 hover:text-orange-700 font-medium flex items-center gap-1">
              Submit a project update <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </Link>
        </div>
      </div>
    </div>
  );
}
