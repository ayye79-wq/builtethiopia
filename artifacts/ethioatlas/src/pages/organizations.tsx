import { useState, useMemo } from "react";
import { Link } from "wouter";
import { Search, Building2, ChevronRight, Globe, MapPin } from "lucide-react";
import { useListOrganizations } from "@workspace/api-client-react";

const TYPE_LABELS: Record<string, string> = {
  ministry: "Ministry",
  agency: "Government Agency",
  enterprise: "Public Enterprise",
  regional: "Regional Government",
  city: "City Administration",
  university: "University",
  other: "Institution",
};

const TYPE_COLORS: Record<string, string> = {
  ministry: "bg-blue-50 text-blue-700 border-blue-200",
  agency: "bg-slate-50 text-slate-700 border-slate-200",
  enterprise: "bg-emerald-50 text-emerald-700 border-emerald-200",
  regional: "bg-amber-50 text-amber-700 border-amber-200",
  city: "bg-orange-50 text-orange-700 border-orange-200",
  university: "bg-purple-50 text-purple-700 border-purple-200",
  other: "bg-gray-50 text-gray-700 border-gray-200",
};

const FILTER_TYPES = [
  { value: "", label: "All" },
  { value: "ministry", label: "Ministries" },
  { value: "agency", label: "Agencies" },
  { value: "enterprise", label: "Public Enterprises" },
  { value: "city", label: "City Administrations" },
  { value: "regional", label: "Regional Governments" },
  { value: "university", label: "Universities" },
];

export default function OrganizationsPage() {
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("");

  const { data: organizations = [], isLoading } = useListOrganizations(undefined, {
    query: { staleTime: 60_000 } as any,
  });

  const filtered = useMemo(() => {
    return organizations.filter((org) => {
      const matchSearch = !search || org.name.toLowerCase().includes(search.toLowerCase());
      const matchType = !typeFilter || org.type === typeFilter;
      return matchSearch && matchType;
    });
  }, [organizations, search, typeFilter]);

  return (
    <div className="min-h-screen bg-background">

      {/* ── Hero band ─────────────────────────────────────────────────── */}
      <div className="bg-slate-900 text-white">
        <div className="container max-w-6xl mx-auto px-6 py-12 md:py-16">
          <div className="flex items-center gap-2 text-slate-400 text-xs font-medium uppercase tracking-widest mb-5">
            <span className="w-5 h-px bg-slate-500" />
            Public Institutions
          </div>
          <h1 className="text-3xl md:text-4xl font-serif font-bold text-white leading-tight mb-4">
            Organization Directory
          </h1>
          <p className="text-slate-300 text-sm md:text-base leading-relaxed max-w-2xl">
            Ethiopian government ministries, agencies, public enterprises, and institutions
            involved in national development, infrastructure, and investment.
          </p>
        </div>
      </div>

      {/* ── Stats strip ───────────────────────────────────────────────── */}
      <div className="border-b border-border bg-muted/30">
        <div className="container max-w-6xl mx-auto px-6 py-4 flex flex-wrap gap-x-8 gap-y-2 text-xs text-muted-foreground">
          <span>{organizations.length} institutions documented</span>
          <span>·</span>
          <span>Ministries · Agencies · Public Enterprises</span>
          <span>·</span>
          <span>Updated regularly</span>
        </div>
      </div>

      <div className="container max-w-6xl mx-auto px-6 py-10">

        {/* ── Search + filter ───────────────────────────────────────────── */}
        <div className="flex flex-col sm:flex-row gap-3 mb-8">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/60" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search organizations…"
              className="w-full pl-9 pr-4 py-2.5 text-sm rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-orange-500/30 focus:border-orange-400 transition-colors"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {FILTER_TYPES.map((f) => (
              <button
                key={f.value}
                onClick={() => setTypeFilter(f.value)}
                className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                  typeFilter === f.value
                    ? "bg-slate-900 text-white border-slate-900"
                    : "bg-background text-muted-foreground border-border hover:border-foreground/30"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* ── Grid ─────────────────────────────────────────────────────── */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 9 }).map((_, i) => (
              <div key={i} className="h-48 rounded-xl bg-muted animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 text-muted-foreground">
            <Building2 className="h-10 w-10 mx-auto mb-3 opacity-30" />
            <p className="text-sm">No organizations match your search.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((org) => (
              <Link
                key={org.slug}
                href={`/organizations/${org.slug}`}
                className="group bg-card border border-border/60 hover:border-border rounded-xl p-5 transition-all duration-200 flex flex-col"
              >
                {/* Logo placeholder + type badge */}
                <div className="flex items-start justify-between mb-4">
                  <div className="w-11 h-11 rounded-lg bg-slate-100 border border-border/50 flex items-center justify-center shrink-0">
                    <Building2 className="h-5 w-5 text-slate-400" />
                  </div>
                  <span className={`text-[10px] font-semibold uppercase tracking-wider border px-2 py-0.5 rounded-full ${TYPE_COLORS[org.type] ?? TYPE_COLORS.other}`}>
                    {TYPE_LABELS[org.type] ?? "Institution"}
                  </span>
                </div>

                {/* Name */}
                <h3 className="text-sm font-semibold text-foreground leading-snug mb-2 group-hover:text-orange-700 transition-colors">
                  {org.name}
                </h3>

                {/* Description */}
                <p className="text-xs text-muted-foreground leading-relaxed line-clamp-3 flex-1 mb-4">
                  {org.description}
                </p>

                {/* Footer */}
                <div className="flex items-center justify-between pt-3 border-t border-border/40">
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    {org.headquarters && (
                      <>
                        <MapPin className="h-3 w-3" />
                        <span>{org.headquarters}</span>
                      </>
                    )}
                  </div>
                  <div className="flex items-center gap-1 text-xs text-orange-600 font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                    View profile
                    <ChevronRight className="h-3 w-3" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}
