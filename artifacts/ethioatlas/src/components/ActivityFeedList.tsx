import { Link } from "wouter";
import { useListPublicActivityFeed, type ActivityFeedItem } from "@workspace/api-client-react";
import { Badge } from "@/components/ui/badge";
import {
  Building2, CheckCircle2, DollarSign, Hammer, Satellite, Sparkles, Newspaper,
} from "lucide-react";

const TYPE_META: Record<ActivityFeedItem["type"], { label: string; icon: React.ElementType; color: string }> = {
  new_project: { label: "New Project", icon: Sparkles, color: "bg-primary/10 text-primary" },
  org_verified: { label: "Organization Verified", icon: Building2, color: "bg-blue-50 text-blue-700" },
  construction_update: { label: "Construction Update", icon: Hammer, color: "bg-amber-50 text-amber-700" },
  investment_announced: { label: "Investment Announced", icon: DollarSign, color: "bg-emerald-50 text-emerald-700" },
  satellite_update: { label: "Satellite Update", icon: Satellite, color: "bg-indigo-50 text-indigo-700" },
  project_completed: { label: "Project Completed", icon: CheckCircle2, color: "bg-green-50 text-green-700" },
  other: { label: "Update", icon: Newspaper, color: "bg-gray-50 text-gray-700" },
};

function timeAgo(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const minutes = Math.floor(diffMs / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months}mo ago`;
  return new Date(iso).toLocaleDateString();
}

function relatedHref(item: ActivityFeedItem): string | null {
  if (item.relatedProjectId) return `/projects/${item.relatedProjectId}`;
  if (item.relatedOrganizationSlug) return `/organizations/${item.relatedOrganizationSlug}`;
  return null;
}

export function ActivityFeedItemRow({ item, dark }: { item: ActivityFeedItem; dark?: boolean }) {
  const meta = TYPE_META[item.type] ?? TYPE_META.other;
  const Icon = meta.icon;
  const href = relatedHref(item);
  const relatedName = item.relatedProjectName ?? item.relatedOrganizationName;

  const content = (
    <div className={`flex gap-3 p-4 rounded-xl border transition-colors ${
      dark
        ? "border-white/10 bg-white/5 hover:bg-white/10"
        : "border-border/50 bg-background hover:bg-muted/40"
    }`}
    >
      <div className={`h-9 w-9 shrink-0 rounded-lg flex items-center justify-center ${dark ? "bg-white/10 text-white" : meta.color}`}>
        <Icon className="h-4 w-4" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2 flex-wrap">
          <Badge variant="outline" className={`text-[10px] px-1.5 py-0 ${dark ? "border-white/20 text-white/70" : ""}`}>
            {meta.label}
          </Badge>
          <span className={`text-[11px] ${dark ? "text-white/40" : "text-muted-foreground"}`}>{timeAgo(item.createdAt)}</span>
        </div>
        <h4 className={`text-sm font-semibold mt-1 leading-snug ${dark ? "text-white" : "text-foreground"}`}>{item.title}</h4>
        <p className={`text-xs mt-1 line-clamp-2 ${dark ? "text-white/60" : "text-muted-foreground"}`}>{item.description}</p>
        {relatedName && (
          <p className={`text-[11px] mt-1.5 font-medium ${dark ? "text-primary" : "text-primary"}`}>{relatedName}</p>
        )}
      </div>
    </div>
  );

  if (href) {
    return <Link href={href}>{content}</Link>;
  }
  return content;
}

export function ActivityFeedList({ limit = 8, dark, grid }: { limit?: number; dark?: boolean; grid?: boolean }) {
  const { data: items, isLoading } = useListPublicActivityFeed({ limit });

  if (isLoading) {
    return (
      <div className={grid ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3" : "space-y-2"}>
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className={`h-20 rounded-xl animate-pulse ${dark ? "bg-white/5" : "bg-muted/40"}`} />
        ))}
      </div>
    );
  }

  if (!items || items.length === 0) {
    return (
      <p className={`text-sm ${dark ? "text-white/50" : "text-muted-foreground"}`}>
        No updates yet — check back soon.
      </p>
    );
  }

  return (
    <div className={grid ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3" : "space-y-2.5"}>
      {items.map((item) => (
        <ActivityFeedItemRow key={item.id} item={item} dark={dark} />
      ))}
    </div>
  );
}
