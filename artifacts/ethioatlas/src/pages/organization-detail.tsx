import { Link, useParams } from "wouter";
import {
  Building2, Globe, MapPin, Calendar, ChevronRight,
  ArrowLeft, Briefcase, CheckCircle2, Clock, FileText,
  BadgeCheck, Upload, BarChart2, UserCircle,
} from "lucide-react";
import { useGetOrganization } from "@workspace/api-client-react";

const TYPE_LABELS: Record<string, string> = {
  ministry: "Federal Ministry",
  agency: "Government Agency",
  enterprise: "Public Enterprise",
  regional: "Regional Government",
  city: "City Administration",
  university: "University",
  other: "Institution",
};

const STATUS_CONFIG = {
  completed: { label: "Completed", className: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  ongoing: { label: "Ongoing", className: "bg-blue-50 text-blue-700 border-blue-200" },
  planned: { label: "Planned", className: "bg-amber-50 text-amber-700 border-amber-200" },
};

const FUTURE_FEATURES = [
  { icon: BadgeCheck, label: "Verified Badge", desc: "Official verified organization status" },
  { icon: Upload, label: "Source Archive", desc: "Public reports and publications" },
  { icon: UserCircle, label: "Research Contacts", desc: "Contacts for factual clarification" },
  { icon: BarChart2, label: "Interactive Stats", desc: "Live project dashboards and timelines" },
  { icon: FileText, label: "Annual Reports", desc: "Year-in-review and development statistics" },
  { icon: Clock, label: "Dev Timeline", desc: "Historical record of all projects over time" },
];

export default function OrganizationDetailPage() {
  const { slug } = useParams<{ slug: string }>();

  const { data: org, isLoading, isError } = useGetOrganization(slug ?? "", {
    query: { enabled: !!slug, staleTime: 60_000 } as any,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="bg-slate-900 h-48 animate-pulse" />
        <div className="container max-w-5xl mx-auto px-6 py-12 space-y-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-28 rounded-xl bg-muted animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (isError || !org) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Building2 className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
          <p className="text-lg font-medium text-foreground mb-2">Organization not found</p>
          <p className="text-sm text-muted-foreground mb-6">This organization may have been removed or the URL is incorrect.</p>
          <Link href="/organizations" className="inline-flex items-center gap-1.5 text-sm text-orange-600 hover:text-orange-700 font-medium">
            <ArrowLeft className="h-4 w-4" />
            Back to directory
          </Link>
        </div>
      </div>
    );
  }

  const statCards = [
    { label: "Total Projects", value: org.stats.totalProjects, icon: Briefcase, color: "text-slate-600" },
    { label: "Completed", value: org.stats.completedProjects, icon: CheckCircle2, color: "text-emerald-600" },
    { label: "Ongoing", value: org.stats.ongoingProjects, icon: Clock, color: "text-blue-600" },
    { label: "Planned", value: org.stats.plannedProjects, icon: FileText, color: "text-amber-600" },
  ];

  return (
    <div className="min-h-screen bg-background">

      {/* ── Hero band ─────────────────────────────────────────────────── */}
      <div className="bg-slate-900 text-white">
        <div className="container max-w-5xl mx-auto px-6 pt-8 pb-12">
          <Link
            href="/organizations"
            className="inline-flex items-center gap-1.5 text-slate-400 hover:text-white text-xs mb-8 transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Organization Directory
          </Link>

          <div className="flex items-start gap-5">
            {/* Logo placeholder */}
            <div className="w-14 h-14 md:w-16 md:h-16 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center shrink-0">
              <Building2 className="h-7 w-7 text-white/60" />
            </div>

            <div className="flex-1 min-w-0">
              <div className="text-slate-400 text-xs font-medium uppercase tracking-widest mb-2">
                {TYPE_LABELS[org.type] ?? "Institution"}
              </div>
              <h1 className="text-2xl md:text-3xl lg:text-4xl font-serif font-bold text-white leading-tight mb-3">
                {org.name}
              </h1>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-slate-300">
                {org.headquarters && (
                  <span className="flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5" />
                    {org.headquarters}
                  </span>
                )}
                {org.establishedYear && (
                  <span className="flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5" />
                    Est. {org.establishedYear}
                  </span>
                )}
                {org.website && (
                  <a
                    href={org.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 hover:text-white transition-colors"
                  >
                    <Globe className="h-3.5 w-3.5" />
                    Official website
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Stats strip ───────────────────────────────────────────────── */}
      <div className="border-b border-border bg-card">
        <div className="container max-w-5xl mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-border">
            {statCards.map((s) => {
              const Icon = s.icon;
              return (
                <div key={s.label} className="py-5 px-4 first:pl-0">
                  <div className="flex items-center gap-2 mb-1">
                    <Icon className={`h-3.5 w-3.5 ${s.color}`} />
                    <span className="text-[10px] font-medium uppercase tracking-widest text-muted-foreground">{s.label}</span>
                  </div>
                  <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="container max-w-5xl mx-auto px-6 py-12 space-y-14">

        {/* ── Overview ──────────────────────────────────────────────────── */}
        <section>
          <div className="flex items-center gap-3 mb-2">
            <span className="w-1 h-5 bg-orange-500 rounded-full shrink-0" />
            <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">Overview</h2>
          </div>
          <p className="text-muted-foreground text-sm md:text-base leading-relaxed pl-4 max-w-3xl">
            {org.description}
          </p>
        </section>

        {/* ── Projects ──────────────────────────────────────────────────── */}
        <section>
          <div className="flex items-center gap-3 mb-2">
            <span className="w-1 h-5 bg-orange-500 rounded-full shrink-0" />
            <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">Projects</h2>
          </div>
          <div className="flex items-center justify-between pl-4 mb-6">
            <h3 className="text-xl md:text-2xl font-serif font-bold text-foreground">
              Development projects
            </h3>
            {org.projects.length > 0 && (
              <Link
                href={`/explore`}
                className="text-xs text-orange-600 hover:text-orange-700 font-medium flex items-center gap-1"
              >
                All projects
                <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>

          {org.projects.length === 0 ? (
            <div className="pl-4">
              <div className="bg-muted/30 border border-border/50 rounded-xl p-8 text-center text-muted-foreground">
                <Briefcase className="h-8 w-8 mx-auto mb-3 opacity-30" />
                <p className="text-sm font-medium mb-1">No projects linked yet</p>
                <p className="text-xs leading-relaxed max-w-sm mx-auto">
                  Projects associated with this organization will appear here as the database grows.
                  Government institutions can{" "}
                  <Link href="/government" className="text-orange-600 hover:underline">
                    contact us
                  </Link>{" "}
                  to share public sources or factual corrections.
                </p>
              </div>
            </div>
          ) : (
            <div className="pl-4 space-y-3">
              {org.projects.map((project) => {
                const sc = STATUS_CONFIG[project.status] ?? STATUS_CONFIG.planned;
                return (
                  <Link
                    key={project.id}
                    href={`/projects/${project.id}`}
                    className="group flex items-center gap-4 bg-card border border-border/60 hover:border-border rounded-xl p-4 transition-all duration-200"
                  >
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-semibold text-foreground group-hover:text-orange-700 transition-colors truncate mb-1">
                        {project.name}
                      </h4>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                        {project.categoryName && <span>{project.categoryName}</span>}
                        {project.regionName && (
                          <>
                            <span>·</span>
                            <span>{project.regionName}</span>
                          </>
                        )}
                        {project.investmentAmount && (
                          <>
                            <span>·</span>
                            <span>{project.investmentAmount}</span>
                          </>
                        )}
                      </div>
                    </div>
                    <span className={`text-[10px] font-semibold uppercase tracking-wider border px-2 py-0.5 rounded-full shrink-0 ${sc.className}`}>
                      {sc.label}
                    </span>
                    <ChevronRight className="h-4 w-4 text-muted-foreground/40 group-hover:text-orange-500 transition-colors shrink-0" />
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        {/* ── Future capabilities ───────────────────────────────────────── */}
        <section>
          <div className="rounded-2xl border border-border/60 bg-slate-50/50 p-8">
            <div className="flex items-center gap-3 mb-2">
              <span className="w-1 h-5 bg-slate-400 rounded-full shrink-0" />
              <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">Platform Roadmap</h2>
            </div>
            <h3 className="text-xl font-serif font-bold text-foreground mb-2">
              Independent Research Features
            </h3>
            <p className="text-sm text-muted-foreground leading-relaxed mb-7 max-w-2xl">
              BuiltEthiopia is expanding its independently maintained research records, source
              archive, verification contacts, comparisons, and historical tracking. Organizations
              may clarify facts or share evidence, but they do not manage or publish records.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {FUTURE_FEATURES.map((f) => {
                const Icon = f.icon;
                return (
                  <div key={f.label} className="bg-white border border-border/40 rounded-xl p-4 opacity-70">
                    <div className="flex items-center gap-2.5 mb-1.5">
                      <Icon className="h-4 w-4 text-slate-400 shrink-0" />
                      <span className="text-xs font-semibold text-slate-500">{f.label}</span>
                      <span className="ml-auto text-[10px] font-medium text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded">Soon</span>
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">{f.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

      </div>
    </div>
  );
}
