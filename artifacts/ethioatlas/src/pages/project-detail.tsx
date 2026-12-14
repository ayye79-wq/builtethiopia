import { useState } from "react";
import { useParams, Link } from "wouter";
import { useGetProject } from "@workspace/api-client-react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  MapPin,
  Calendar,
  DollarSign,
  Building2,
  BookOpen,
  Star,
  Map,
  Sparkles,
  History,
  ShieldCheck,
  BriefcaseBusiness,
} from "lucide-react";
import {
  VerificationPanel,
  VerificationPill,
  type VerificationLevel,
} from "@/components/ui/verification-badge";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";
import { BeforeAfterSlider } from "@/components/ui/before-after-slider";
import { ProjectMiniMap } from "@/components/ui/project-mini-map";
import { ProjectImage, projectImageUrl } from "@/components/ProjectImage";
import { formatInvestment, formatYear, isHeritage, statusLabel, yearLabel } from "@/lib/project-format";
import { ProjectTimeline } from "@/components/ui/project-timeline";

const STATUS_CONFIG: Record<string, { label: string; color: string }> = {
  completed: {
    label: "Completed",
    color: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20",
  },
  ongoing: {
    label: "Ongoing",
    color: "bg-blue-500/10 text-blue-600 border-blue-500/20",
  },
  in_progress: {
    label: "In Progress",
    color: "bg-blue-500/10 text-blue-600 border-blue-500/20",
  },
  planned: {
    label: "Planned",
    color: "bg-muted text-muted-foreground border-border",
  },
  planning: {
    label: "Planning",
    color: "bg-muted text-muted-foreground border-border",
  },
};

type Tab = "overview" | "timeline";

function ProjectSkeleton() {
  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <Skeleton className="h-6 w-32 mb-6" />
      <Skeleton className="h-10 w-2/3 mb-4" />
      <Skeleton className="h-5 w-48 mb-8" />
      <Skeleton className="h-80 w-full rounded-2xl mb-8" />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[1, 2, 3, 4].map((i) => (
          <Skeleton key={i} className="h-20 rounded-xl" />
        ))}
      </div>
      <Skeleton className="h-40 w-full" />
    </div>
  );
}

export default function ProjectDetail() {
  const { id } = useParams<{ id: string }>();
  const numId = parseInt(id ?? "0", 10);
  const [activeTab, setActiveTab] = useState<Tab>("overview");

  const {
    data: project,
    isLoading,
    error,
  } = useGetProject(numId, {
    query: { enabled: !isNaN(numId) && numId > 0 } as any,
  });

  if (isLoading) return <ProjectSkeleton />;

  if (error || !project) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <p className="text-muted-foreground">Project not found.</p>
        <Link
          href="/explore"
          className="text-primary text-sm mt-2 inline-block hover:underline"
        >
          ← Back to Projects
        </Link>
      </div>
    );
  }

  const statusCfg = STATUS_CONFIG[project.status] ?? {
    label: project.status,
    color: "bg-muted text-muted-foreground",
  };
  const hasBeforeAfter = !!(project.beforeImageUrl && project.afterImageUrl);

  const infoCards = [
    project.regionName && {
      icon: MapPin,
      label: "Region",
      value: project.regionName,
    },
    project.categoryName && {
      icon: Building2,
      label: "Category",
      value: project.categoryName,
    },
    project.completionYear && {
      icon: Calendar,
      label: yearLabel(project),
      value: formatYear(project.completionYear),
    },
    project.investmentAmount && {
      icon: DollarSign,
      label: "Investment",
      value: formatInvestment(project.investmentAmount),
    },
  ].filter(Boolean) as { icon: typeof MapPin; label: string; value: string }[];

  const TABS: { id: Tab; label: string; icon: typeof History }[] = [
    { id: "overview", label: "Overview", icon: BookOpen },
    { id: "timeline", label: "Timeline", icon: History },
  ];

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Breadcrumb */}
        <Link
          href="/explore"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Projects
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {/* Header */}
          <div className="mb-6">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <Badge variant="outline" className={`text-xs ${statusCfg.color}`}>
                {isHeritage(project) ? statusLabel(project) : statusCfg.label}
              </Badge>
              <VerificationPill
                level={
                  (project.verificationLevel ?? "research") as VerificationLevel
                }
              />
              {project.categoryName && (
                <Badge
                  variant="outline"
                  className="text-xs text-primary border-primary/30"
                >
                  {project.categoryName}
                </Badge>
              )}
              {project.regionName && (
                <span className="flex items-center gap-1 text-xs text-muted-foreground">
                  <MapPin className="h-3 w-3" />
                  {project.regionName}
                </span>
              )}
            </div>
            <h1 className="text-3xl md:text-4xl font-serif font-bold text-foreground leading-tight">
              {project.name}
            </h1>
            {project.shortDescription && (
              <p className="text-muted-foreground mt-2 text-base leading-relaxed max-w-2xl">
                {project.shortDescription}
              </p>
            )}
          </div>

          {/* Image / Before-After */}
          {hasBeforeAfter ? (
            <div className="mb-8">
              <BeforeAfterSlider
                beforeUrl={project.beforeImageUrl!}
                afterUrl={project.afterImageUrl!}
                beforeLabel="Before"
                afterLabel="After"
                className="rounded-2xl overflow-hidden aspect-video w-full"
              />
              <p className="text-xs text-muted-foreground mt-2 text-center">
                Drag the handle to compare before &amp; after
              </p>
            </div>
          ) : (
            <div className="mb-8">
              <div className="rounded-2xl overflow-hidden aspect-video bg-muted">
                <ProjectImage project={project} />
              </div>
              {project.imageCredit && projectImageUrl(project) && (
                <p className="text-xs text-muted-foreground mt-1.5 text-right pr-1">
                  Photo:{" "}
                  {project.imageSourceUrl ? (
                    <a
                      href={project.imageSourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline hover:text-foreground"
                    >
                      {project.imageCredit}
                    </a>
                  ) : (
                    project.imageCredit
                  )}
                </p>
              )}
            </div>
          )}

          {/* Key Info — dark stat strip */}
          {infoCards.length > 0 && (
            <div className="rounded-2xl bg-gradient-to-br from-slate-950 via-slate-900 to-zinc-900 px-6 py-5 mb-8">
              <div
                className={`grid grid-cols-2 ${infoCards.length > 3 ? "md:grid-cols-4" : "md:grid-cols-3"} divide-y md:divide-y-0 md:divide-x divide-white/[0.08]`}
              >
                {infoCards.map(({ icon: Icon, label, value }) => {
                  const isInvestment = label === "Investment";
                  const isYear = label === yearLabel(project);
                  return (
                    <div key={label} className="px-5 py-3 first:pl-0 last:pr-0">
                      <div className="text-[11px] uppercase tracking-wider text-slate-400 font-medium mb-2 flex items-center gap-1.5">
                        <Icon className="h-3 w-3" />
                        {label}
                      </div>
                      <div
                        className={`font-serif font-bold leading-tight ${
                          isInvestment
                            ? "text-2xl md:text-3xl text-amber-400"
                            : isYear
                              ? "text-2xl md:text-3xl text-emerald-400"
                              : "text-lg text-white"
                        }`}
                      >
                        {value}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Tab bar */}
          <div className="flex gap-1 mb-8 border-b border-border/60">
            {TABS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className={`relative flex items-center gap-2 px-4 py-3 text-sm font-medium transition-colors ${
                  activeTab === id
                    ? "text-primary"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Icon className="h-4 w-4" />
                {label}
                {activeTab === id && (
                  <motion.div
                    layoutId="tab-underline"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-full"
                  />
                )}
              </button>
            ))}
          </div>

          {/* Tab content */}
          <AnimatePresence mode="wait">
            {activeTab === "overview" ? (
              <motion.div
                key="overview"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
              >
                {/* Description */}
                <div className="mb-8">
                  <h2 className="text-lg font-semibold text-foreground mb-3 flex items-center gap-2">
                    <BookOpen className="h-4 w-4 text-primary" /> About This
                    Project
                  </h2>
                  <div className="prose prose-sm max-w-none text-foreground/85 leading-relaxed">
                    {project.description.split("\n\n").map((para, i) => (
                      <p key={i} className="mb-3">
                        {para}
                      </p>
                    ))}
                  </div>
                </div>

                {/* Historical Significance */}
                {project.historicalSignificance && (
                  <div className="mb-8 bg-primary/5 border border-primary/15 rounded-xl p-5">
                    <h2 className="text-sm font-semibold text-primary uppercase tracking-wide mb-3 flex items-center gap-2">
                      <Star className="h-4 w-4" /> Historical Significance
                    </h2>
                    <p className="text-sm text-foreground/85 leading-relaxed">
                      {project.historicalSignificance}
                    </p>
                  </div>
                )}

                {/* Source & Verification */}
                <div className="mb-8">
                  <h2 className="text-lg font-semibold text-foreground mb-3 flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-primary" /> Source &
                    Verification
                  </h2>
                  <VerificationPanel
                    info={{
                      verificationLevel: (project.verificationLevel ??
                        "research") as VerificationLevel,
                      verifiedAt: project.verifiedAt,
                      sourceOrganization: project.sourceOrganization,
                      sourceLinks: project.sourceLinks,
                      reviewedBy: project.reviewedBy,
                      updatedAt: project.updatedAt,
                      createdAt: project.createdAt,
                    }}
                  />
                </div>

                {/* Embedded mini-map */}
                <div className="mb-8">
                  <h2 className="text-lg font-semibold text-foreground mb-3 flex items-center gap-2">
                    <Map className="h-4 w-4 text-primary" /> Location
                  </h2>
                  <div className="rounded-xl overflow-hidden border border-border/60 h-64 relative">
                    <ProjectMiniMap
                      latitude={project.latitude}
                      longitude={project.longitude}
                      projectName={project.name}
                      categoryName={project.categoryName}
                    />
                    <div className="absolute bottom-3 left-3 z-[1000] flex gap-2">
                      <Link href={`/map?project=${project.id}`}>
                        <span className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full bg-white/90 backdrop-blur border border-border/60 shadow-sm hover:bg-white text-foreground font-medium transition-all">
                          <Map className="h-3 w-3 text-primary" /> All projects
                          on map
                        </span>
                      </Link>
                      <a
                        href={`https://www.openstreetmap.org/?mlat=${project.latitude}&mlon=${project.longitude}&zoom=15`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full bg-white/90 backdrop-blur border border-border/60 shadow-sm hover:bg-white text-foreground font-medium transition-all"
                      >
                        <MapPin className="h-3 w-3 text-primary" /> Open in
                        OpenStreetMap
                      </a>
                    </div>
                  </div>
                </div>

                {/* Ask Fantoli */}
                <div className="mb-8 p-4 bg-primary/5 border border-primary/15 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 mb-0.5">
                      <Sparkles className="h-4 w-4 text-primary" />
                      <span className="text-sm font-semibold">
                        Ask Fantoli about this project
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      What was invested, built, and transformed here?
                    </p>
                  </div>
                  <Link
                    href={`/chat?q=${encodeURIComponent(`Tell me about ${project.name}: what was built, how much was invested, and what impact has it had on Ethiopia?`)}`}
                  >
                    <span className="inline-flex items-center gap-1.5 text-xs px-4 py-2 rounded-full bg-primary text-white hover:bg-primary/90 transition-colors font-medium shrink-0">
                      <Sparkles className="h-3 w-3" /> Ask Fantoli
                    </span>
                  </Link>
                </div>

                <div className="mb-8 p-5 bg-slate-950 text-white rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <BriefcaseBusiness className="h-4 w-4 text-primary" />
                      <span className="text-sm font-semibold">
                        Need decision-ready support?
                      </span>
                    </div>
                    <p className="text-xs text-slate-400">
                      Request a source pack, project briefing, stakeholder map,
                      or site visit for this project.
                    </p>
                  </div>
                  <a
                    href={`mailto:hello@builtethiopia.com?subject=${encodeURIComponent(`Briefing request: ${project.name}`)}`}
                    className="inline-flex items-center gap-1.5 text-xs px-4 py-2 rounded-full bg-primary text-white hover:bg-primary/90 transition-colors font-medium shrink-0"
                  >
                    Request briefing
                  </a>
                </div>

                {/* Nearby Attractions */}
                {project.attractions && project.attractions.length > 0 && (
                  <div className="mb-8">
                    <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-primary" /> Nearby
                      Attractions
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {project.attractions.map((attr) => (
                        <Card
                          key={attr.id}
                          className="border-border/50 hover:shadow-sm transition-shadow"
                        >
                          <CardContent className="p-4 flex gap-3">
                            {attr.imageUrl && (
                              <img
                                src={attr.imageUrl}
                                alt={attr.name}
                                className="h-14 w-14 rounded-lg object-cover shrink-0"
                                onError={(e) => {
                                  (e.target as HTMLImageElement).style.display =
                                    "none";
                                }}
                              />
                            )}
                            <div>
                              <div className="text-sm font-semibold text-foreground">
                                {attr.name}
                              </div>
                              {attr.description && (
                                <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
                                  {attr.description}
                                </p>
                              )}
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            ) : (
              <motion.div
                key="timeline"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
              >
                {/* Timeline header */}
                <div className="mb-8 rounded-2xl bg-gradient-to-br from-slate-950 via-slate-900 to-zinc-900 px-6 py-5">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                      <History className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <div className="text-[11px] uppercase tracking-wider text-slate-400 font-medium mb-0.5">
                        Project History
                      </div>
                      <div className="text-white font-serif font-bold text-lg leading-tight">
                        {project.name}
                      </div>
                      <div className="text-slate-400 text-xs mt-0.5">
                        Chronological record — from announcement to completion
                      </div>
                    </div>
                  </div>
                </div>

                <ProjectTimeline projectId={numId} />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}
