import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useListProjectMilestones } from "@workspace/api-client-react";
import type { ProjectMilestone } from "@workspace/api-client-react";
import {
  Megaphone, ClipboardList, DollarSign, Hammer, HardHat,
  TrendingUp, Target, CheckCircle2, Ribbon, Users,
  ArrowUpRight, Wrench, Circle, ChevronDown, ChevronUp,
  Filter, Calendar, ExternalLink, FileText, AlertCircle,
  Loader2, History, SortAsc, SortDesc,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

type MilestoneType = ProjectMilestone["milestoneType"];

const MILESTONE_CONFIG: Record<MilestoneType, {
  icon: React.ElementType;
  label: string;
  color: string;        // bg + text
  dot: string;          // border + bg for timeline dot
  filterGroup: string;
}> = {
  announcement:       { icon: Megaphone,     label: "Announcement",       color: "text-sky-700 bg-sky-50 border-sky-200",          dot: "border-sky-400 bg-sky-400",       filterGroup: "Government Announcement" },
  planning:           { icon: ClipboardList, label: "Planning",            color: "text-violet-700 bg-violet-50 border-violet-200",  dot: "border-violet-400 bg-violet-400", filterGroup: "Planning" },
  funding:            { icon: DollarSign,    label: "Funding",             color: "text-emerald-700 bg-emerald-50 border-emerald-200", dot: "border-emerald-400 bg-emerald-400", filterGroup: "Funding" },
  groundbreaking:     { icon: Hammer,        label: "Groundbreaking",      color: "text-orange-700 bg-orange-50 border-orange-200",  dot: "border-orange-400 bg-orange-400", filterGroup: "Construction" },
  construction_start: { icon: HardHat,       label: "Construction Start",  color: "text-amber-700 bg-amber-50 border-amber-200",    dot: "border-amber-400 bg-amber-400",   filterGroup: "Construction" },
  progress:           { icon: TrendingUp,    label: "Progress Update",     color: "text-blue-700 bg-blue-50 border-blue-200",       dot: "border-blue-400 bg-blue-400",     filterGroup: "Construction" },
  near_completion:    { icon: Target,        label: "Near Completion",     color: "text-teal-700 bg-teal-50 border-teal-200",       dot: "border-teal-400 bg-teal-400",     filterGroup: "Construction" },
  completed:          { icon: CheckCircle2,  label: "Completed",           color: "text-green-700 bg-green-50 border-green-200",    dot: "border-green-500 bg-green-500",   filterGroup: "Completion" },
  opening:            { icon: Ribbon,        label: "Official Opening",    color: "text-rose-700 bg-rose-50 border-rose-200",       dot: "border-rose-500 bg-rose-500",     filterGroup: "Completion" },
  government_visit:   { icon: Users,         label: "Government Visit",    color: "text-indigo-700 bg-indigo-50 border-indigo-200", dot: "border-indigo-400 bg-indigo-400", filterGroup: "Government Announcement" },
  expansion:          { icon: ArrowUpRight,  label: "Expansion",           color: "text-cyan-700 bg-cyan-50 border-cyan-200",       dot: "border-cyan-400 bg-cyan-400",     filterGroup: "Construction" },
  renovation:         { icon: Wrench,        label: "Renovation",          color: "text-yellow-700 bg-yellow-50 border-yellow-200", dot: "border-yellow-400 bg-yellow-400", filterGroup: "Construction" },
  other:              { icon: Circle,        label: "Other",               color: "text-slate-700 bg-slate-50 border-slate-200",    dot: "border-slate-400 bg-slate-400",   filterGroup: "Other" },
};

const FILTER_GROUPS = [
  "All",
  "Construction",
  "Government Announcement",
  "Funding",
  "Completion",
  "Planning",
  "Other",
] as const;

function formatDate(dateStr: string): string {
  try {
    const d = new Date(dateStr + "T00:00:00");
    return d.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
  } catch {
    return dateStr;
  }
}

function MilestoneCard({ milestone, isFirst }: { milestone: ProjectMilestone; isFirst: boolean }) {
  const [expanded, setExpanded] = useState(isFirst);
  const cfg = MILESTONE_CONFIG[milestone.milestoneType] ?? MILESTONE_CONFIG.other;
  const Icon = cfg.icon;

  return (
    <motion.div
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.25 }}
      className="relative flex gap-5"
    >
      {/* Timeline spine dot */}
      <div className="flex flex-col items-center shrink-0">
        <div className={`w-4 h-4 rounded-full border-2 mt-1 z-10 ${cfg.dot}`} />
      </div>

      {/* Card */}
      <div className="flex-1 pb-8">
        <button
          onClick={() => setExpanded(v => !v)}
          className="w-full text-left group"
        >
          <div className="flex flex-wrap items-start gap-2 mb-1">
            <Badge
              variant="outline"
              className={`text-[11px] font-medium border px-2 py-0.5 flex items-center gap-1 ${cfg.color}`}
            >
              <Icon className="h-3 w-3" />
              {cfg.label}
            </Badge>
            {milestone.progressPercentage != null && (
              <Badge variant="outline" className="text-[11px] border-slate-200 text-slate-600 bg-slate-50 font-mono">
                {Math.round(milestone.progressPercentage)}% complete
              </Badge>
            )}
          </div>

          <div className="flex items-start justify-between gap-2">
            <h3 className="text-base font-semibold text-foreground leading-snug group-hover:text-primary transition-colors">
              {milestone.title}
            </h3>
            <span className="shrink-0 mt-0.5 text-muted-foreground">
              {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </span>
          </div>

          <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-0.5">
            <Calendar className="h-3 w-3" />
            {formatDate(milestone.milestoneDate)}
            {milestone.officialSource && (
              <>
                <span className="mx-1 opacity-40">·</span>
                <span className="opacity-70">{milestone.officialSource}</span>
              </>
            )}
          </div>
        </button>

        <AnimatePresence initial={false}>
          {expanded && (
            <motion.div
              key="body"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.22, ease: "easeInOut" }}
              className="overflow-hidden"
            >
              <div className="pt-3 space-y-3">
                {/* Progress bar */}
                {milestone.progressPercentage != null && (
                  <div className="flex items-center gap-3">
                    <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <motion.div
                        className="h-full bg-primary rounded-full"
                        initial={{ width: 0 }}
                        animate={{ width: `${milestone.progressPercentage}%` }}
                        transition={{ duration: 0.8, ease: "easeOut" }}
                      />
                    </div>
                    <span className="text-xs text-muted-foreground font-mono shrink-0">
                      {Math.round(milestone.progressPercentage)}%
                    </span>
                  </div>
                )}

                {/* Description */}
                {milestone.description && (
                  <p className="text-sm text-foreground/80 leading-relaxed">
                    {milestone.description}
                  </p>
                )}

                {/* Links */}
                <div className="flex flex-wrap gap-2">
                  {milestone.sourceUrl && (
                    <a
                      href={milestone.sourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-md bg-muted hover:bg-muted/80 text-foreground/70 transition-colors"
                    >
                      <ExternalLink className="h-3 w-3" /> Source
                    </a>
                  )}
                  {milestone.relatedArticleUrl && (
                    <a
                      href={milestone.relatedArticleUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-md bg-muted hover:bg-muted/80 text-foreground/70 transition-colors"
                    >
                      <FileText className="h-3 w-3" /> Related Article
                    </a>
                  )}
                  {milestone.documentLinks && (
                    <a
                      href={milestone.documentLinks}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-md bg-muted hover:bg-muted/80 text-foreground/70 transition-colors"
                    >
                      <FileText className="h-3 w-3" /> Documents
                    </a>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

interface ProjectTimelineProps {
  projectId: number;
}

export function ProjectTimeline({ projectId }: ProjectTimelineProps) {
  const [order, setOrder] = useState<"desc" | "asc">("desc");
  const [activeFilter, setActiveFilter] = useState<string>("All");

  const { data: milestones, isLoading, error } = useListProjectMilestones(
    projectId,
    { order },
    { query: { enabled: projectId > 0 } as any }
  );

  const filtered = useMemo(() => {
    if (!milestones) return [];
    if (activeFilter === "All") return milestones;
    return milestones.filter(m => {
      const cfg = MILESTONE_CONFIG[m.milestoneType] ?? MILESTONE_CONFIG.other;
      return cfg.filterGroup === activeFilter;
    });
  }, [milestones, activeFilter]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16 gap-2 text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" />
        <span className="text-sm">Loading timeline…</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center gap-2 text-sm text-destructive py-8">
        <AlertCircle className="h-4 w-4" />
        Failed to load timeline.
      </div>
    );
  }

  if (!milestones || milestones.length === 0) {
    return (
      <div className="text-center py-16 space-y-3">
        <History className="h-10 w-10 text-muted-foreground/30 mx-auto" />
        <p className="text-sm text-muted-foreground">No timeline milestones recorded yet.</p>
        <p className="text-xs text-muted-foreground/60">
          The full project history from announcement to completion will appear here.
        </p>
      </div>
    );
  }

  const totalMilestones = milestones.length;

  return (
    <div>
      {/* Header bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">
            {totalMilestones} milestone{totalMilestones !== 1 ? "s" : ""}
          </span>
        </div>

        {/* Sort toggle */}
        <button
          onClick={() => setOrder(o => o === "desc" ? "asc" : "desc")}
          className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full border border-border bg-background hover:bg-muted transition-colors"
        >
          {order === "desc" ? (
            <><SortDesc className="h-3 w-3" /> Newest first</>
          ) : (
            <><SortAsc className="h-3 w-3" /> Oldest first</>
          )}
        </button>
      </div>

      {/* Filter chips */}
      <div className="flex flex-wrap gap-1.5 mb-6">
        <span className="inline-flex items-center gap-1 text-xs text-muted-foreground mr-1">
          <Filter className="h-3 w-3" />
        </span>
        {FILTER_GROUPS.map(group => (
          <button
            key={group}
            onClick={() => setActiveFilter(group)}
            className={`text-xs px-2.5 py-1 rounded-full border transition-all ${
              activeFilter === group
                ? "bg-primary text-white border-primary"
                : "bg-background border-border text-muted-foreground hover:text-foreground hover:border-foreground/30"
            }`}
          >
            {group}
          </button>
        ))}
      </div>

      {/* Timeline */}
      {filtered.length === 0 ? (
        <div className="text-center py-10 text-sm text-muted-foreground">
          No milestones in this category.
        </div>
      ) : (
        <div className="relative">
          {/* Vertical spine line */}
          <div className="absolute left-2 top-0 bottom-0 w-px bg-border/60 -translate-x-1/2" />

          <div className="relative">
            {filtered.map((m, idx) => (
              <MilestoneCard key={m.id} milestone={m} isFirst={idx === 0} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
