import { useState, useEffect, useRef, useCallback } from "react";
import { MapContainer, TileLayer, CircleMarker, Circle, useMap, Tooltip } from "react-leaflet";
import { useListProjects, useListRegions, useListCategories } from "@workspace/api-client-react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Map as MapIcon, X, Search, ArrowRight, ChevronRight,
  PanelLeft, Layers, SlidersHorizontal, Navigation,
} from "lucide-react";
import { Link } from "wouter";
import type { Project } from "@workspace/api-client-react";

/* ─── Category colours ────────────────────────────────────────────────────── */
const CATEGORY_COLORS: Record<string, string> = {
  "Corridor Development":    "#e8650a",
  "Heritage & Culture":      "#d97706",
  "Tourism":                 "#16a34a",
  "Investment":              "#2563eb",
  "Urban Renewal":           "#7c3aed",
  "River & Water":           "#0891b2",
  "Science & Innovation":    "#06b6d4",
  "Housing":                 "#f59e0b",
  "Infrastructure & Energy": "#dc2626",
  "Agriculture":             "#65a30d",
};
const DEFAULT_COLOR = "#94a3b8";
function categoryColor(name?: string | null) {
  return name ? (CATEGORY_COLORS[name] ?? DEFAULT_COLOR) : DEFAULT_COLOR;
}

/* ─── Status helpers ──────────────────────────────────────────────────────── */
const STATUS_LABEL: Record<string, string> = {
  completed: "Completed", ongoing: "Ongoing", planned: "Planned",
  in_progress: "In Progress", planning: "Planning",
};
const STATUS_DOT: Record<string, string> = {
  completed: "bg-emerald-500", ongoing: "bg-blue-500",
  in_progress: "bg-amber-500", planned: "bg-slate-400", planning: "bg-slate-400",
};
const STATUS_BAR: Record<string, string> = {
  completed: "bg-emerald-500", ongoing: "bg-blue-500",
  in_progress: "bg-amber-500", planned: "bg-slate-300", planning: "bg-slate-300",
};

function derivedProgress(p: Project): number {
  if (p.status === "completed") return 100;
  if (p.status === "ongoing") {
    if (p.completionYear) {
      const base = p.completionYear - 4;
      const now = new Date().getFullYear();
      return Math.min(92, Math.max(18, Math.round(((now - base) / (p.completionYear - base)) * 100)));
    }
    return 58;
  }
  return 12;
}

/* ─── Map helpers ─────────────────────────────────────────────────────────── */
function MapFly({ target }: { target: { lat: number; lng: number; zoom: number } | null }) {
  const map = useMap();
  useEffect(() => {
    if (target) map.flyTo([target.lat, target.lng], target.zoom, { duration: 1.1 });
  }, [target, map]);
  return null;
}

function haversineKm(a: number, b: number, c: number, d: number) {
  const R = 6371, dLat = ((c - a) * Math.PI) / 180, dLng = ((d - b) * Math.PI) / 180;
  const x = Math.sin(dLat / 2) ** 2 + Math.cos((a * Math.PI) / 180) * Math.cos((c * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
}

/* ─── Progress bar ────────────────────────────────────────────────────────── */
function ProgressBar({ pct, status }: { pct: number; status: string }) {
  return (
    <div>
      <div className="flex justify-between items-center mb-1">
        <span className="text-[11px] text-muted-foreground">Progress</span>
        <span className="text-[11px] font-semibold tabular-nums">{pct}%</span>
      </div>
      <div className="h-1.5 rounded-full bg-muted overflow-hidden">
        <div
          className={`h-full rounded-full transition-all ${STATUS_BAR[status] ?? "bg-slate-400"}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

/* ─── Sidebar project card ────────────────────────────────────────────────── */
function SidebarCard({ project, selected, onFocus }: {
  project: Project; selected: boolean; onFocus: () => void;
}) {
  const color = categoryColor(project.categoryName);
  const pct = derivedProgress(project);
  return (
    <div
      className={`w-full px-4 py-3.5 border-b border-border/30 transition-colors hover:bg-muted/40 ${selected ? "bg-orange-50/60 border-l-2 border-l-orange-500" : "border-l-2 border-l-transparent"}`}
    >
      <div className="flex items-start gap-2.5">
        <span className="h-2.5 w-2.5 rounded-full shrink-0 mt-1" style={{ backgroundColor: color }} />
        <Link href={`/projects/${project.id}`} className="flex-1 min-w-0">
          <p className="text-xs font-semibold text-foreground leading-snug line-clamp-2 hover:underline">{project.name}</p>
          <div className="flex items-center gap-1.5 mt-1 flex-wrap">
            <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${STATUS_DOT[project.status ?? "planned"] ?? "bg-slate-400"}`} />
            <span className="text-[10px] text-muted-foreground">{STATUS_LABEL[project.status ?? "planned"] ?? project.status}</span>
            {project.regionName && (
              <>
                <span className="text-muted-foreground/30">·</span>
                <span className="text-[10px] text-muted-foreground truncate">{project.regionName}</span>
              </>
            )}
          </div>
          <div className="mt-2">
            <div className="h-1 rounded-full bg-muted overflow-hidden">
              <div className={`h-full rounded-full ${STATUS_BAR[project.status ?? "planned"] ?? "bg-slate-300"}`} style={{ width: `${pct}%` }} />
            </div>
          </div>
        </Link>
        <button
          onClick={onFocus}
          title="Focus on map"
          aria-label={`Focus ${project.name} on map`}
          className="shrink-0 mt-0.5 p-0.5 rounded hover:bg-muted"
        >
          <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/40" />
        </button>
      </div>
    </div>
  );
}

/* ─── Right detail panel ──────────────────────────────────────────────────── */
function DetailPanel({ project, onClose }: { project: Project; onClose: () => void }) {
  const color = categoryColor(project.categoryName);
  const pct = derivedProgress(project);
  const status = project.status ?? "planned";
  return (
    <motion.div
      key={project.id}
      initial={{ x: 340, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: 340, opacity: 0 }}
      transition={{ type: "spring", stiffness: 340, damping: 32 }}
      style={{ position: "absolute", top: 96, right: 8, bottom: 32, zIndex: 1600, width: "min(316px, calc(100vw - 16px))" }}
      className="flex flex-col rounded-2xl overflow-hidden shadow-2xl border border-border/60 bg-background"
    >
      {/* Image */}
      <div className="relative h-44 shrink-0 bg-muted">
        {project.imageUrl ? (
          <img src={project.imageUrl} alt={project.name} className="w-full h-full object-cover"
            onError={e => { (e.target as HTMLImageElement).style.display = "none"; }} />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-slate-100">
            <MapIcon className="h-8 w-8 text-muted-foreground/20" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
        <button onClick={onClose}
          className="absolute top-2.5 right-2.5 h-7 w-7 rounded-full bg-black/50 hover:bg-black/80 text-white flex items-center justify-center backdrop-blur-sm transition-colors">
          <X className="h-3.5 w-3.5" />
        </button>
        <div className="absolute bottom-3 left-3 px-2 py-0.5 rounded-full text-xs font-semibold text-white"
          style={{ backgroundColor: color }}>
          {project.categoryName ?? "General"}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3.5">
        <h3 className="text-sm font-bold text-foreground leading-snug">{project.name}</h3>

        {/* Status + region row */}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          <span className={`flex items-center gap-1.5`}>
            <span className={`h-2 w-2 rounded-full ${STATUS_DOT[status] ?? "bg-slate-400"}`} />
            {STATUS_LABEL[status] ?? project.status}
          </span>
          {project.regionName && (
            <span className="text-muted-foreground/60">{project.regionName}</span>
          )}
          {project.completionYear && (
            <span className="text-muted-foreground/60">Est. {project.completionYear}</span>
          )}
        </div>

        {/* Progress */}
        <ProgressBar pct={pct} status={status} />

        {/* Short description */}
        {project.shortDescription && (
          <p className="text-xs text-muted-foreground leading-relaxed">{project.shortDescription}</p>
        )}

        {/* Investment */}
        {project.investmentAmount && (
          <div className="bg-muted/50 rounded-lg px-3 py-2.5">
            <div className="text-[10px] uppercase tracking-wider text-muted-foreground mb-0.5">Investment</div>
            <div className="text-sm font-semibold text-foreground">{project.investmentAmount}</div>
          </div>
        )}

      </div>

      {/* CTA */}
      <div className="shrink-0 p-3 border-t border-border/60">
        <Link href={`/projects/${project.id}`}>
          <button className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-semibold text-white transition-opacity hover:opacity-90"
            style={{ backgroundColor: color }}>
            View Project Profile <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </Link>
      </div>
    </motion.div>
  );
}

/* ─── Filters panel ───────────────────────────────────────────────────────── */
function FiltersBar({
  categories, regions,
  selectedCategory, setSelectedCategory,
  selectedStatus, setSelectedStatus,
  selectedRegion, setSelectedRegion,
}: {
  categories: string[]; regions: string[];
  selectedCategory: string | null; setSelectedCategory: (v: string | null) => void;
  selectedStatus: string | null; setSelectedStatus: (v: string | null) => void;
  selectedRegion: string | null; setSelectedRegion: (v: string | null) => void;
}) {
  return (
    <div style={{ position: "absolute", top: 48, left: 0, right: 0, zIndex: 1490 }}
      className="flex flex-wrap items-center gap-x-3 gap-y-1.5 px-3 py-2 border-b border-border/40 bg-background/95 backdrop-blur">

      {/* Category chips */}
      <div className="flex items-center gap-1 flex-wrap">
        {categories.map(cat => {
          const active = selectedCategory === cat;
          return (
            <button key={cat} onClick={() => setSelectedCategory(active ? null : cat)}
              className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium border transition-all ${active ? "text-white border-transparent" : "bg-background border-border/60 text-foreground/70 hover:border-border"}`}
              style={active ? { backgroundColor: categoryColor(cat) } : {}}>
              <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: categoryColor(cat) }} />
              {cat}
            </button>
          );
        })}
        {selectedCategory && (
          <button onClick={() => setSelectedCategory(null)} className="text-[11px] text-muted-foreground hover:text-foreground flex items-center gap-0.5">
            <X className="h-3 w-3" />
          </button>
        )}
      </div>

      <div className="h-4 w-px bg-border/60 hidden sm:block" />

      {/* Status pills */}
      <div className="flex items-center gap-1">
        {(["completed", "ongoing", "planned"] as const).map(s => (
          <button key={s} onClick={() => setSelectedStatus(selectedStatus === s ? null : s)}
            className={`px-2 py-0.5 rounded-full text-[11px] font-medium border transition-all ${selectedStatus === s ? "bg-foreground text-background border-transparent" : "bg-background border-border/60 text-foreground/60 hover:border-border"}`}>
            {STATUS_LABEL[s]}
          </button>
        ))}
      </div>

      <div className="h-4 w-px bg-border/60 hidden sm:block" />

      {/* Region dropdown */}
      <div className="relative">
        <select
          value={selectedRegion ?? ""}
          onChange={e => setSelectedRegion(e.target.value || null)}
          className="h-7 text-[11px] border border-border/60 rounded-lg bg-background px-2 pr-6 appearance-none text-foreground/70 focus:outline-none focus:border-border"
        >
          <option value="">All Regions</option>
          {regions.map(r => <option key={r} value={r}>{r}</option>)}
        </select>
        <ChevronRight className="pointer-events-none absolute right-1.5 top-1/2 -translate-y-1/2 h-3 w-3 text-muted-foreground rotate-90" />
      </div>
    </div>
  );
}

/* ─── Main page ───────────────────────────────────────────────────────────── */
export default function MapPage() {
  const { data: allProjects = [], isLoading } = useListProjects({});
  const { data: regionsData = [] } = useListRegions({});
  const { data: categoriesData = [] } = useListCategories({});

  const [sidebarOpen, setSidebarOpen] = useState(() => typeof window !== "undefined" && window.innerWidth >= 768);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedStatus, setSelectedStatus] = useState<string | null>(null);
  const [selectedRegion, setSelectedRegion] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [flyTarget, setFlyTarget] = useState<{ lat: number; lng: number; zoom: number } | null>(null);
  const [nearMe, setNearMe] = useState<{ lat: number; lng: number } | null>(null);
  const [nearMeRadius, setNearMeRadius] = useState(30);
  const [nearMeLoading, setNearMeLoading] = useState(false);
  const [mapReady, setMapReady] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => { setMapReady(true); }, []);

  /* Derived filter lists */
  const categories = Array.from(new Set(allProjects.map(p => p.categoryName).filter(Boolean))) as string[];
  const regions = Array.from(new Set(allProjects.map(p => p.regionName).filter(Boolean))).sort() as string[];

  /* Filter logic */
  const filtered = allProjects.filter(p => {
    if (selectedCategory && p.categoryName !== selectedCategory) return false;
    if (selectedStatus && p.status !== selectedStatus) return false;
    if (selectedRegion && p.regionName !== selectedRegion) return false;
    if (searchQuery.trim().length >= 2) {
      const q = searchQuery.toLowerCase();
      if (!p.name.toLowerCase().includes(q) && !(p.regionName ?? "").toLowerCase().includes(q)) return false;
    }
    if (nearMe) {
      if (haversineKm(nearMe.lat, nearMe.lng, p.latitude, p.longitude) > nearMeRadius) return false;
    }
    return true;
  });

  const activeFilterCount = [selectedCategory, selectedStatus, selectedRegion, searchQuery.trim() ? "search" : null, nearMe ? "near" : null].filter(Boolean).length;

  const handleSelectProject = useCallback((p: Project) => {
    setSelectedProject(p);
    setFlyTarget({ lat: p.latitude, lng: p.longitude, zoom: 10 });
  }, []);

  const clearFilters = () => {
    setSelectedCategory(null);
    setSelectedStatus(null);
    setSelectedRegion(null);
    setSearchQuery("");
    setNearMe(null);
  };

  const activateNearMe = () => {
    if (nearMe) { setNearMe(null); return; }
    setNearMeLoading(true);
    navigator.geolocation.getCurrentPosition(
      pos => { setNearMe({ lat: pos.coords.latitude, lng: pos.coords.longitude }); setNearMeLoading(false); },
      () => { setNearMe({ lat: 9.005401, lng: 38.763611 }); setNearMeLoading(false); }
    );
  };

  const mapCenter: [number, number] = nearMe ? [nearMe.lat, nearMe.lng] : [9.145, 40.489];
  const mapZoom = nearMe ? 10 : 6;

  return (
    <div style={{ position: "fixed", top: "3.5rem", left: 0, right: 0, bottom: 0, display: "flex", flexDirection: "row" }}>

      {/* ── Left Sidebar ─────────────────────────────────────────────── */}
      <AnimatePresence initial={false}>
        {sidebarOpen && (
          <motion.div
            key="sidebar"
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 300, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 32 }}
            style={{ zIndex: 1700, flexShrink: 0, overflow: "hidden" }}
            className="flex flex-col bg-background border-r border-border h-full"
          >
            {/* Sidebar header */}
            <div className="px-4 py-3 border-b border-border/60 flex items-center justify-between shrink-0">
              <div>
                <p className="text-xs font-bold text-foreground uppercase tracking-wide">Development Atlas</p>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  {isLoading ? "Loading…" : `${filtered.length} of ${allProjects.length} projects`}
                </p>
              </div>
              {activeFilterCount > 0 && (
                <button onClick={clearFilters} className="text-[10px] text-orange-600 hover:text-orange-700 font-medium flex items-center gap-1">
                  <X className="h-3 w-3" />Clear
                </button>
              )}
            </div>

            {/* Search */}
            <div className="px-3 py-2.5 border-b border-border/40 shrink-0">
              <div className="flex items-center gap-2 h-8 px-2.5 rounded-lg border border-border/60 bg-muted/30 text-xs">
                <Search className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                <input
                  ref={searchRef}
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="Search projects or regions…"
                  className="flex-1 bg-transparent outline-none text-foreground placeholder:text-muted-foreground/50 text-xs min-w-0"
                />
                {searchQuery && (
                  <button onClick={() => setSearchQuery("")}><X className="h-3 w-3 text-muted-foreground hover:text-foreground" /></button>
                )}
              </div>
            </div>

            {/* Stats strip */}
            <div className="grid grid-cols-3 border-b border-border/40 shrink-0">
              {[
                { label: "Completed", count: filtered.filter(p => p.status === "completed").length, dot: "bg-emerald-500" },
                { label: "Ongoing", count: filtered.filter(p => p.status === "ongoing").length, dot: "bg-blue-500" },
                { label: "Planned", count: filtered.filter(p => p.status === "planned").length, dot: "bg-slate-400" },
              ].map(s => (
                <button key={s.label} onClick={() => setSelectedStatus(selectedStatus === s.label.toLowerCase() ? null : s.label.toLowerCase())}
                  className={`flex flex-col items-center py-2.5 text-center transition-colors hover:bg-muted/30 border-r last:border-r-0 border-border/30 ${selectedStatus === s.label.toLowerCase() ? "bg-muted/40" : ""}`}>
                  <span className="text-sm font-bold text-foreground tabular-nums">{s.count}</span>
                  <span className="flex items-center gap-1 text-[10px] text-muted-foreground mt-0.5">
                    <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} />{s.label}
                  </span>
                </button>
              ))}
            </div>

            {/* Region filter */}
            <div className="px-3 py-2 border-b border-border/40 shrink-0">
              <div className="relative">
                <select value={selectedRegion ?? ""} onChange={e => setSelectedRegion(e.target.value || null)}
                  className="w-full h-7 text-[11px] border border-border/60 rounded-lg bg-background px-2 pr-6 appearance-none text-foreground/70 focus:outline-none focus:border-border focus:ring-1 focus:ring-orange-300">
                  <option value="">All Regions ({allProjects.length})</option>
                  {regions.map(r => (
                    <option key={r} value={r}>{r} ({allProjects.filter(p => p.regionName === r).length})</option>
                  ))}
                </select>
                <ChevronRight className="pointer-events-none absolute right-1.5 top-1/2 -translate-y-1/2 h-3 w-3 text-muted-foreground rotate-90" />
              </div>
            </div>

            {/* Project list */}
            <div className="flex-1 overflow-y-auto">
              {isLoading ? (
                <div className="space-y-0">
                  {Array.from({ length: 8 }).map((_, i) => (
                    <div key={i} className="h-16 border-b border-border/20 px-4 py-3 animate-pulse">
                      <div className="h-3 w-3/4 bg-muted rounded mb-2" />
                      <div className="h-2 w-1/2 bg-muted rounded" />
                    </div>
                  ))}
                </div>
              ) : filtered.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-40 text-center px-6">
                  <MapIcon className="h-8 w-8 text-muted-foreground/20 mb-2" />
                  <p className="text-xs text-muted-foreground">No projects match the current filters.</p>
                  <button onClick={clearFilters} className="mt-2 text-xs text-orange-600 hover:underline">Clear filters</button>
                </div>
              ) : (
                filtered.map(p => (
                  <SidebarCard key={p.id} project={p} selected={selectedProject?.id === p.id} onFocus={() => handleSelectProject(p)} />
                ))
              )}
            </div>

            {/* Near me */}
            <div className="shrink-0 border-t border-border/60 px-3 py-2.5">
              <button onClick={activateNearMe} disabled={nearMeLoading}
                className={`w-full flex items-center justify-center gap-2 h-8 rounded-lg text-xs font-medium border transition-colors ${nearMe ? "bg-orange-500 text-white border-orange-500" : "border-border/60 text-foreground/70 hover:border-border hover:bg-muted/30"}`}>
                <Navigation className="h-3.5 w-3.5" />
                {nearMe ? `Within ${nearMeRadius} km` : nearMeLoading ? "Locating…" : "Show Projects Near Me"}
              </button>
              {nearMe && (
                <div className="mt-1.5 flex justify-center gap-2">
                  {[10, 20, 30, 50, 100].map(r => (
                    <button key={r} onClick={() => setNearMeRadius(r)}
                      className={`text-[10px] px-1.5 py-0.5 rounded border transition-colors ${nearMeRadius === r ? "border-orange-400 text-orange-600 bg-orange-50" : "border-border/40 text-muted-foreground hover:border-border"}`}>
                      {r}km
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* GIS future layer strip */}
            <div className="shrink-0 border-t border-border/40 px-3 py-2">
              <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground/60">
                <Layers className="h-3 w-3" />
                <span className="font-medium uppercase tracking-wide">GIS Data Layers</span>
              </div>
              <div className="flex flex-wrap gap-1 mt-1.5">
                {["Road Corridors", "Railways", "Industrial Parks", "Airports", "Hospitals", "Schools"].map(l => (
                  <span key={l} className="text-[9px] px-1.5 py-0.5 rounded border border-dashed border-border/40 text-muted-foreground/50 bg-muted/20 cursor-not-allowed">{l}</span>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Map area ──────────────────────────────────────────────────── */}
      <div className="relative flex-1 h-full overflow-hidden">

        {/* Top toolbar */}
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, zIndex: 1500 }}
          className="flex items-center gap-2 px-3 py-2 border-b border-border/50 bg-background/96 backdrop-blur">

          {/* Sidebar toggle */}
          <button onClick={() => setSidebarOpen(o => !o)}
            className={`h-8 w-8 flex items-center justify-center rounded-lg border transition-colors shrink-0 ${sidebarOpen ? "bg-foreground text-background border-transparent" : "border-border/60 text-foreground/70 hover:bg-muted"}`}>
            <PanelLeft className="h-4 w-4" />
          </button>

          {/* Page heading + intro (crawlable, compact for the map UI) */}
          <div className="hidden lg:flex flex-col justify-center leading-tight shrink-0 pr-2 border-r border-border/40 mr-1">
            <h1 className="text-xs font-bold text-foreground whitespace-nowrap">Ethiopia Development Map</h1>
            <p className="text-[10px] text-muted-foreground whitespace-nowrap">
              Explore &amp; discover projects by region
            </p>
          </div>
          <h1 className="sr-only lg:hidden">Ethiopia Development Map</h1>
          <p className="sr-only">
            Browse an interactive map of development, tourism, and investment projects across Ethiopia's regions.
            Filter by category, status, or region, and open any project link to view its full profile, including
            progress, funding, and nearby heritage and tourism sites.
          </p>

          {/* Category chips */}
          <FiltersBar
            categories={categories} regions={regions}
            selectedCategory={selectedCategory} setSelectedCategory={setSelectedCategory}
            selectedStatus={selectedStatus} setSelectedStatus={setSelectedStatus}
            selectedRegion={selectedRegion} setSelectedRegion={setSelectedRegion}
          />

          <div className="ml-auto flex items-center gap-2 shrink-0">
            {activeFilterCount > 0 && (
              <button onClick={clearFilters}
                className="flex items-center gap-1 h-7 px-2.5 rounded-lg border border-orange-300 bg-orange-50 text-orange-700 text-[11px] font-medium transition-colors hover:bg-orange-100">
                <X className="h-3 w-3" />
                Clear ({activeFilterCount})
              </button>
            )}
            <span className="text-[11px] text-muted-foreground tabular-nums">
              {isLoading ? "Loading…" : `${filtered.length} project${filtered.length !== 1 ? "s" : ""}`}
            </span>
          </div>
        </div>

        {/* Filter bar */}
        <div style={{ position: "absolute", top: 44, left: 0, right: 0, zIndex: 1490 }}
          className="flex flex-wrap items-center gap-x-3 gap-y-1.5 px-3 py-1.5 border-b border-border/40 bg-background/90 backdrop-blur">
          <div className="flex items-center gap-1 flex-wrap">
            {categories.map(cat => {
              const active = selectedCategory === cat;
              return (
                <button key={cat} onClick={() => setSelectedCategory(active ? null : cat)}
                  className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium border transition-all ${active ? "text-white border-transparent" : "bg-background border-border/60 text-foreground/70 hover:border-border"}`}
                  style={active ? { backgroundColor: categoryColor(cat) } : {}}>
                  <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: categoryColor(cat) }} />
                  {cat}
                </button>
              );
            })}
          </div>
          <div className="h-4 w-px bg-border/60 hidden sm:block" />
          <div className="flex items-center gap-1">
            {(["completed", "ongoing", "planned"] as const).map(s => (
              <button key={s} onClick={() => setSelectedStatus(selectedStatus === s ? null : s)}
                className={`px-2 py-0.5 rounded-full text-[11px] font-medium border transition-all ${selectedStatus === s ? "bg-foreground text-background border-transparent" : "bg-background border-border/60 text-foreground/60 hover:border-border"}`}>
                {STATUS_LABEL[s]}
              </button>
            ))}
          </div>
          <div className="h-4 w-px bg-border/60 hidden sm:block" />
          <div className="relative">
            <select value={selectedRegion ?? ""} onChange={e => setSelectedRegion(e.target.value || null)}
              className="h-7 text-[11px] border border-border/60 rounded-lg bg-background px-2 pr-5 appearance-none text-foreground/70 focus:outline-none">
              <option value="">All Regions</option>
              {regions.map(r => <option key={r} value={r}>{r}</option>)}
            </select>
            <ChevronRight className="pointer-events-none absolute right-1.5 top-1/2 -translate-y-1/2 h-3 w-3 text-muted-foreground rotate-90" />
          </div>
        </div>

        {/* Leaflet map */}
        {mapReady && (
          <MapContainer center={mapCenter} zoom={mapZoom}
            style={{ position: "absolute", inset: 0 }}
            zoomControl={false}>
            <MapFly target={flyTarget} />
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {nearMe && (
              <Circle center={[nearMe.lat, nearMe.lng]} radius={nearMeRadius * 1000}
                pathOptions={{ color: "#e8650a", fillColor: "#e8650a", fillOpacity: 0.05, weight: 1.5 }} />
            )}
            {filtered.map(project => {
              const color = categoryColor(project.categoryName);
              const isSelected = selectedProject?.id === project.id;
              return (
                <CircleMarker key={project.id}
                  center={[project.latitude, project.longitude]}
                  radius={isSelected ? 12 : 8}
                  pathOptions={{
                    fillColor: color,
                    color: isSelected ? "#fff" : color,
                    fillOpacity: isSelected ? 1 : 0.8,
                    weight: isSelected ? 3 : 1.2,
                  }}
                  eventHandlers={{ click: () => handleSelectProject(project) }}>
                  <Tooltip direction="top" offset={[0, -8]} opacity={0.97}
                    className="leaflet-tooltip-custom">
                    <div className="text-[11px] font-semibold leading-snug max-w-[180px]">{project.name}</div>
                    <div className="flex items-center gap-1.5 mt-0.5 text-[10px] text-muted-foreground">
                      <span className={`h-1.5 w-1.5 rounded-full ${STATUS_DOT[project.status ?? "planned"] ?? "bg-slate-400"}`} />
                      {STATUS_LABEL[project.status ?? "planned"]}
                      {project.regionName && <><span className="opacity-40">·</span>{project.regionName}</>}
                    </div>
                  </Tooltip>
                </CircleMarker>
              );
            })}
          </MapContainer>
        )}

        {/* Legend (bottom-left) — hidden on mobile, visible sm+ */}
        <div style={{ position: "absolute", bottom: 20, left: 12, zIndex: 1500 }}
          className="hidden sm:block bg-background/96 border border-border/60 rounded-xl p-3 shadow-sm backdrop-blur-sm">
          <div className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-2">Categories</div>
          <div className="space-y-1.5">
            {Object.entries(CATEGORY_COLORS).map(([name, color]) => (
              <button key={name} onClick={() => setSelectedCategory(selectedCategory === name ? null : name)}
                className={`flex items-center gap-2 w-full text-left transition-opacity ${selectedCategory && selectedCategory !== name ? "opacity-40" : "opacity-100"}`}>
                <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ backgroundColor: color }} />
                <span className="text-[11px] text-foreground/80">{name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Project detail panel */}
        <AnimatePresence>
          {selectedProject && (
            <DetailPanel project={selectedProject} onClose={() => setSelectedProject(null)} />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
