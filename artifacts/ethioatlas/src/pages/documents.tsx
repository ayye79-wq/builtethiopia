import { useState, useMemo } from "react";
import { Link } from "wouter";
import { useListDocuments } from "@workspace/api-client-react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search, FileText, FileBarChart2, Map as MapIcon, BookOpen,
  Download, ExternalLink, Loader2, Filter, X, Archive,
  ScrollText, Globe, Building2, CalendarDays, FileType2,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { VerificationPill, type VerificationLevel } from "@/components/ui/verification-badge";
import type { Document as ApiDocument } from "@workspace/api-client-react";

/* ── Category metadata ──────────────────────────────────────── */
export const DOC_CATEGORY_META: Record<string, { label: string; group: string; color: string; icon: React.ReactNode }> = {
  master_plan:         { label: "Master Plan",          group: "Plans",         color: "bg-blue-500/10 border-blue-500/25 text-blue-700",    icon: <MapIcon className="h-3 w-3" /> },
  strategic_plan:      { label: "Strategic Plan",        group: "Plans",         color: "bg-blue-500/10 border-blue-500/25 text-blue-700",    icon: <MapIcon className="h-3 w-3" /> },
  urban_plan:          { label: "Urban Plan",            group: "Plans",         color: "bg-blue-500/10 border-blue-500/25 text-blue-700",    icon: <MapIcon className="h-3 w-3" /> },
  transportation_plan: { label: "Transportation Plan",   group: "Plans",         color: "bg-blue-500/10 border-blue-500/25 text-blue-700",    icon: <MapIcon className="h-3 w-3" /> },
  water_energy_plan:   { label: "Water & Energy Plan",  group: "Plans",         color: "bg-blue-500/10 border-blue-500/25 text-blue-700",    icon: <MapIcon className="h-3 w-3" /> },
  housing_plan:        { label: "Housing Plan",          group: "Plans",         color: "bg-blue-500/10 border-blue-500/25 text-blue-700",    icon: <MapIcon className="h-3 w-3" /> },
  project_report:      { label: "Project Report",        group: "Reports",       color: "bg-emerald-500/10 border-emerald-500/25 text-emerald-700", icon: <FileBarChart2 className="h-3 w-3" /> },
  annual_report:       { label: "Annual Report",         group: "Reports",       color: "bg-emerald-500/10 border-emerald-500/25 text-emerald-700", icon: <FileBarChart2 className="h-3 w-3" /> },
  statistical_report:  { label: "Statistical Report",    group: "Reports",       color: "bg-emerald-500/10 border-emerald-500/25 text-emerald-700", icon: <FileBarChart2 className="h-3 w-3" /> },
  research_paper:      { label: "Research Paper",        group: "Reports",       color: "bg-emerald-500/10 border-emerald-500/25 text-emerald-700", icon: <BookOpen className="h-3 w-3" /> },
  eia:                 { label: "Environmental Impact Assessment", group: "Studies", color: "bg-teal-500/10 border-teal-500/25 text-teal-700", icon: <FileText className="h-3 w-3" /> },
  feasibility_study:   { label: "Feasibility Study",    group: "Studies",       color: "bg-teal-500/10 border-teal-500/25 text-teal-700",    icon: <FileText className="h-3 w-3" /> },
  procurement:         { label: "Procurement Document",  group: "Legal",         color: "bg-amber-500/10 border-amber-500/25 text-amber-700", icon: <ScrollText className="h-3 w-3" /> },
  tender:              { label: "Tender Notice",         group: "Legal",         color: "bg-amber-500/10 border-amber-500/25 text-amber-700", icon: <ScrollText className="h-3 w-3" /> },
  contract:            { label: "Contract",              group: "Legal",         color: "bg-amber-500/10 border-amber-500/25 text-amber-700", icon: <ScrollText className="h-3 w-3" /> },
  budget:              { label: "Budget Document",       group: "Legal",         color: "bg-amber-500/10 border-amber-500/25 text-amber-700", icon: <ScrollText className="h-3 w-3" /> },
  press_release:       { label: "Press Release",         group: "Communications",color: "bg-purple-500/10 border-purple-500/25 text-purple-700",icon: <Globe className="h-3 w-3" /> },
  official_statement:  { label: "Official Statement",    group: "Communications",color: "bg-purple-500/10 border-purple-500/25 text-purple-700",icon: <Globe className="h-3 w-3" /> },
  map:                 { label: "Map",                   group: "Reference",     color: "bg-orange-500/10 border-orange-500/25 text-orange-700",icon: <MapIcon className="h-3 w-3" /> },
  engineering_drawing: { label: "Engineering Drawing",   group: "Reference",     color: "bg-orange-500/10 border-orange-500/25 text-orange-700",icon: <FileType2 className="h-3 w-3" /> },
  investment_guide:    { label: "Investment Guide",      group: "Reference",     color: "bg-orange-500/10 border-orange-500/25 text-orange-700",icon: <FileText className="h-3 w-3" /> },
  policy:              { label: "Development Policy",    group: "Policy",        color: "bg-slate-500/10 border-slate-500/25 text-slate-700", icon: <Archive className="h-3 w-3" /> },
  tourism_document:    { label: "Tourism Document",      group: "Policy",        color: "bg-slate-500/10 border-slate-500/25 text-slate-700", icon: <Archive className="h-3 w-3" /> },
  other:               { label: "Other",                 group: "Other",         color: "bg-gray-500/10 border-gray-500/25 text-gray-600",    icon: <FileText className="h-3 w-3" /> },
};

const CATEGORY_GROUPS = ["All", "Plans", "Reports", "Studies", "Legal", "Communications", "Reference", "Policy", "Other"];

const FILE_TYPE_COLOR: Record<string, string> = {
  pdf:  "bg-red-500/10 text-red-700 border-red-500/25",
  docx: "bg-blue-500/10 text-blue-700 border-blue-500/25",
  xlsx: "bg-emerald-500/10 text-emerald-700 border-emerald-500/25",
  pptx: "bg-orange-500/10 text-orange-700 border-orange-500/25",
  csv:  "bg-teal-500/10 text-teal-700 border-teal-500/25",
};

function fileTypeColor(ft: string | null | undefined) {
  if (!ft) return "bg-muted text-muted-foreground border-border";
  return FILE_TYPE_COLOR[ft.toLowerCase()] ?? "bg-muted text-muted-foreground border-border";
}

/* ── Skeleton card ───────────────────────────────────────────── */
function DocCardSkeleton() {
  return (
    <div className="rounded-xl border border-border bg-card p-5 flex flex-col gap-3">
      <Skeleton className="h-4 w-24 rounded-full" />
      <Skeleton className="h-5 w-4/5" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-3/4" />
      <div className="flex gap-2 mt-2">
        <Skeleton className="h-6 w-16 rounded-full" />
        <Skeleton className="h-6 w-16 rounded-full" />
      </div>
    </div>
  );
}

/* ── Document card ──────────────────────────────────────────── */
function DocCard({ doc }: { doc: ApiDocument }) {
  const meta = DOC_CATEGORY_META[doc.category] ?? DOC_CATEGORY_META.other;
  const pubYear = doc.publicationDate ? doc.publicationDate.slice(0, 4) : null;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className="group rounded-xl border border-border bg-card hover:border-primary/30 hover:shadow-md transition-all duration-200 flex flex-col"
    >
      <div className="p-5 flex flex-col gap-3 flex-1">
        {/* Category + file type */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full border text-xs font-medium ${meta.color}`}>
            {meta.icon}
            {meta.label}
          </span>
          {doc.fileType && (
            <span className={`inline-flex items-center px-2 py-0.5 rounded-full border text-xs font-mono uppercase font-semibold ${fileTypeColor(doc.fileType)}`}>
              {doc.fileType}
            </span>
          )}
          {doc.featured && (
            <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-primary/10 border border-primary/25 text-xs font-medium text-primary">
              Featured
            </span>
          )}
        </div>

        {/* Title */}
        <Link href={`/documents/${doc.id}`}>
          <h3 className="font-semibold text-foreground leading-snug line-clamp-2 group-hover:text-primary transition-colors cursor-pointer">
            {doc.title}
          </h3>
        </Link>

        {/* Meta row */}
        <div className="flex flex-col gap-1 text-xs text-muted-foreground">
          {doc.organizationName && (
            <span className="flex items-center gap-1.5">
              <Building2 className="h-3 w-3 shrink-0" />
              {doc.organizationName}
            </span>
          )}
          <div className="flex items-center gap-3">
            {doc.regionName && (
              <span className="flex items-center gap-1">
                <Globe className="h-3 w-3 shrink-0" />
                {doc.regionName}
              </span>
            )}
            {pubYear && (
              <span className="flex items-center gap-1">
                <CalendarDays className="h-3 w-3 shrink-0" />
                {pubYear}
              </span>
            )}
            {doc.language && doc.language !== "en" && (
              <span className="uppercase font-mono">{doc.language}</span>
            )}
          </div>
        </div>

        {/* Description */}
        {doc.description && (
          <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
            {doc.description}
          </p>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between pt-1 mt-auto">
          <VerificationPill level={(doc.verificationLevel ?? "research") as VerificationLevel} />
          <div className="flex items-center gap-2">
            {doc.fileUrl && (
              <a
                href={doc.fileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs text-primary hover:text-primary/80 font-medium transition-colors"
                onClick={e => e.stopPropagation()}
              >
                <Download className="h-3 w-3" /> Download
              </a>
            )}
            <Link href={`/documents/${doc.id}`}>
              <span className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors">
                <ExternalLink className="h-3 w-3" /> Details
              </span>
            </Link>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

/* ── Main page ──────────────────────────────────────────────── */
export default function DocumentsPage() {
  const [search, setSearch] = useState("");
  const [selectedGroup, setSelectedGroup] = useState("All");
  const [selectedYear, setSelectedYear] = useState<string>("all");
  const [selectedLang, setSelectedLang] = useState<string>("all");

  const { data: allDocs, isLoading } = useListDocuments({});

  const filteredDocs = useMemo(() => {
    if (!allDocs) return [];
    return allDocs.filter(doc => {
      const meta = DOC_CATEGORY_META[doc.category] ?? DOC_CATEGORY_META.other;
      if (selectedGroup !== "All" && meta.group !== selectedGroup) return false;
      if (search && !doc.title.toLowerCase().includes(search.toLowerCase()) &&
          !(doc.description ?? "").toLowerCase().includes(search.toLowerCase()) &&
          !(doc.organizationName ?? "").toLowerCase().includes(search.toLowerCase())) return false;
      if (selectedYear !== "all" && (!doc.publicationDate || doc.publicationDate.slice(0, 4) !== selectedYear)) return false;
      if (selectedLang !== "all" && doc.language !== selectedLang) return false;
      return true;
    });
  }, [allDocs, search, selectedGroup, selectedYear, selectedLang]);

  const totalCount = allDocs?.length ?? 0;
  const hasFilters = search || selectedGroup !== "All" || selectedYear !== "all" || selectedLang !== "all";

  const years = useMemo(() => {
    if (!allDocs) return [];
    const set = new Set<string>();
    allDocs.forEach(d => { if (d.publicationDate) set.add(d.publicationDate.slice(0, 4)); });
    return Array.from(set).sort((a, b) => +b - +a);
  }, [allDocs]);

  const languages = useMemo(() => {
    if (!allDocs) return [];
    const set = new Set<string>();
    allDocs.forEach(d => { if (d.language) set.add(d.language); });
    return Array.from(set).sort();
  }, [allDocs]);

  const groupCounts = useMemo(() => {
    const map: Record<string, number> = { All: allDocs?.length ?? 0 };
    allDocs?.forEach(d => {
      const g = DOC_CATEGORY_META[d.category]?.group ?? "Other";
      map[g] = (map[g] ?? 0) + 1;
    });
    return map;
  }, [allDocs]);

  return (
    <div className="min-h-screen bg-background">
      {/* Hero */}
      <div className="bg-slate-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="flex items-center gap-2 text-primary text-sm font-semibold uppercase tracking-widest mb-4">
            <span className="w-6 h-0.5 bg-primary inline-block" />
            DIGITAL ARCHIVE
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold mb-3">Document Library</h1>
          <p className="text-slate-400 text-lg max-w-2xl mb-10">
            Ethiopia's centralized repository of development plans, official reports, environmental assessments, and policy documents.
          </p>

          {/* Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { label: "Documents", value: isLoading ? "—" : totalCount.toString() },
              { label: "Categories", value: "24" },
              { label: "Organizations", value: isLoading ? "—" : String(new Set(allDocs?.map(d => d.organizationId).filter(Boolean)).size || "—") },
              { label: "Languages", value: isLoading ? "—" : String(languages.length || "—") },
            ].map(stat => (
              <div key={stat.label} className="bg-white/5 border border-white/10 rounded-xl px-4 py-4">
                <div className="text-2xl font-bold text-primary">{stat.value}</div>
                <div className="text-xs text-slate-400 uppercase tracking-wide mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="sticky top-0 z-10 bg-background/95 backdrop-blur border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <div className="flex flex-col sm:flex-row gap-3">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
              <Input
                placeholder="Search documents, organizations…"
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="pl-9 h-9"
              />
              {search && (
                <button
                  onClick={() => setSearch("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {/* Year */}
            <Select value={selectedYear} onValueChange={setSelectedYear}>
              <SelectTrigger className="h-9 w-36">
                <SelectValue placeholder="Year" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Years</SelectItem>
                {years.map(y => <SelectItem key={y} value={y}>{y}</SelectItem>)}
              </SelectContent>
            </Select>

            {/* Language */}
            {languages.length > 1 && (
              <Select value={selectedLang} onValueChange={setSelectedLang}>
                <SelectTrigger className="h-9 w-36">
                  <SelectValue placeholder="Language" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Languages</SelectItem>
                  {languages.map(l => <SelectItem key={l} value={l}>{l.toUpperCase()}</SelectItem>)}
                </SelectContent>
              </Select>
            )}

            {hasFilters && (
              <button
                onClick={() => { setSearch(""); setSelectedGroup("All"); setSelectedYear("all"); setSelectedLang("all"); }}
                className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors px-2"
              >
                <X className="h-3.5 w-3.5" /> Clear
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Group tabs */}
        <div className="flex gap-2 flex-wrap mb-7 overflow-x-auto pb-1">
          {CATEGORY_GROUPS.map(group => {
            const count = groupCounts[group];
            const active = selectedGroup === group;
            return (
              <button
                key={group}
                onClick={() => setSelectedGroup(group)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap border transition-all ${
                  active
                    ? "bg-slate-900 text-white border-slate-900"
                    : "bg-card text-muted-foreground border-border hover:border-primary/40 hover:text-foreground"
                }`}
              >
                {group}
                {count !== undefined && count > 0 && (
                  <span className={`text-xs px-1.5 py-0.5 rounded-full ${active ? "bg-white/20" : "bg-muted"}`}>
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Results header */}
        <div className="flex items-center justify-between mb-5">
          <p className="text-sm text-muted-foreground">
            {isLoading ? "Loading…" : `${filteredDocs.length} document${filteredDocs.length !== 1 ? "s" : ""}`}
            {hasFilters && <span className="ml-1">matching filters</span>}
          </p>
        </div>

        {/* Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {Array.from({ length: 6 }).map((_, i) => <DocCardSkeleton key={i} />)}
          </div>
        ) : filteredDocs.length === 0 ? (
          <div className="text-center py-24">
            <FileText className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
            <p className="text-lg font-medium text-muted-foreground">No documents found</p>
            <p className="text-sm text-muted-foreground/70 mt-1">
              {totalCount === 0
                ? "The document library is being populated — check back soon."
                : "Try adjusting your search or filters."}
            </p>
            {hasFilters && (
              <button
                onClick={() => { setSearch(""); setSelectedGroup("All"); setSelectedYear("all"); setSelectedLang("all"); }}
                className="mt-4 text-sm text-primary hover:text-primary/80"
              >
                Clear all filters
              </button>
            )}
          </div>
        ) : (
          <AnimatePresence mode="popLayout">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredDocs.map(doc => (
                <DocCard key={doc.id} doc={doc} />
              ))}
            </div>
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}
