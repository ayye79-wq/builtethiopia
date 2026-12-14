import { ShieldCheck, CheckCircle2, Users, BookOpen, Archive, ExternalLink, Calendar, User } from "lucide-react";

/* ─── Types ──────────────────────────────────────────────────────────────── */
export type VerificationLevel = "official" | "verified" | "community" | "research" | "archived";

export interface VerificationInfo {
  verificationLevel?: VerificationLevel | null;
  verifiedAt?: string | null;
  sourceOrganization?: string | null;
  sourceLinks?: string | null;
  reviewedBy?: string | null;
  updatedAt?: string | null;
  createdAt?: string;
}

/* ─── Config ─────────────────────────────────────────────────────────────── */
export const VERIFICATION_CONFIG: Record<VerificationLevel, {
  label: string;
  shortLabel: string;
  description: string;
  dotClass: string;
  pillClass: string;
  textClass: string;
  borderClass: string;
  bgClass: string;
  icon: React.ElementType;
}> = {
  official: {
    label: "Official Source",
    shortLabel: "Official",
    description: "Information provided directly by a government institution or public enterprise.",
    dotClass: "bg-emerald-500",
    pillClass: "bg-emerald-50 border-emerald-200",
    textClass: "text-emerald-700",
    borderClass: "border-emerald-200",
    bgClass: "bg-emerald-50",
    icon: ShieldCheck,
  },
  verified: {
    label: "Verified",
    shortLabel: "Verified",
    description: "Information independently confirmed through multiple reliable public sources.",
    dotClass: "bg-blue-500",
    pillClass: "bg-blue-50 border-blue-200",
    textClass: "text-blue-700",
    borderClass: "border-blue-200",
    bgClass: "bg-blue-50",
    icon: CheckCircle2,
  },
  community: {
    label: "Community Verified",
    shortLabel: "Community",
    description: "Information supported by credible community evidence, awaiting official confirmation.",
    dotClass: "bg-amber-400",
    pillClass: "bg-amber-50 border-amber-200",
    textClass: "text-amber-700",
    borderClass: "border-amber-200",
    bgClass: "bg-amber-50",
    icon: Users,
  },
  research: {
    label: "Not yet verified",
    shortLabel: "Unverified",
    description: "Compiled from the sources listed below where available. Not independently checked.",
    dotClass: "bg-slate-400",
    pillClass: "bg-slate-50 border-slate-200",
    textClass: "text-slate-600",
    borderClass: "border-slate-200",
    bgClass: "bg-slate-50",
    icon: BookOpen,
  },
  archived: {
    label: "Archived",
    shortLabel: "Archived",
    description: "Historical information preserved for reference. May not reflect current status.",
    dotClass: "bg-rose-400",
    pillClass: "bg-rose-50 border-rose-200",
    textClass: "text-rose-700",
    borderClass: "border-rose-200",
    bgClass: "bg-rose-50",
    icon: Archive,
  },
};

function fmtDate(iso?: string | null) {
  if (!iso) return null;
  try {
    return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  } catch {
    return null;
  }
}

interface SourceLink { title: string; url: string }

/** Accepts a JSON array of URLs or { title, url } objects, or a comma/newline separated list. */
function parseLinks(raw?: string | null): SourceLink[] {
  if (!raw) return [];
  let items: unknown[];
  try {
    const parsed: unknown = JSON.parse(raw);
    items = Array.isArray(parsed) ? parsed : [parsed];
  } catch {
    items = raw.split(/[,\n]/).map(s => s.trim());
  }
  return items
    .map((item) => {
      if (typeof item === "string") return { title: item, url: item };
      const { title, url } = (item ?? {}) as Partial<SourceLink>;
      return { title: title || url || "", url: url ?? "" };
    })
    .filter(({ url }) => /^https?:\/\//i.test(url));
}

/* ─── Compact pill (for project cards, list views) ───────────────────────── */
export function VerificationPill({ level }: { level?: VerificationLevel | null }) {
  const cfg = VERIFICATION_CONFIG[level ?? "research"] ?? VERIFICATION_CONFIG.research;
  const Icon = cfg.icon;
  return (
    <span className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full border ${cfg.pillClass} ${cfg.textClass}`}>
      <Icon className="h-2.5 w-2.5 shrink-0" />
      {cfg.shortLabel}
    </span>
  );
}

/* ─── Dot-only (very compact, for badges on cards) ──────────────────────── */
export function VerificationDot({ level }: { level?: VerificationLevel | null }) {
  const cfg = VERIFICATION_CONFIG[level ?? "research"] ?? VERIFICATION_CONFIG.research;
  return (
    <span
      className={`inline-block h-2 w-2 rounded-full shrink-0 ${cfg.dotClass}`}
      title={cfg.label}
    />
  );
}

/* ─── Full panel (for project detail page) ───────────────────────────────── */
export function VerificationPanel({ info }: { info: VerificationInfo }) {
  const level = (info.verificationLevel ?? "research") as VerificationLevel;
  const cfg = VERIFICATION_CONFIG[level] ?? VERIFICATION_CONFIG.research;
  const Icon = cfg.icon;
  const links = parseLinks(info.sourceLinks);
  const verifiedDate = fmtDate(info.verifiedAt);
  const updatedDate = fmtDate(info.updatedAt);
  const createdDate = fmtDate(info.createdAt);

  return (
    <div className={`rounded-xl border ${cfg.borderClass} ${cfg.bgClass} p-5`}>
      {/* Header row */}
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="flex items-center gap-2">
          <div className={`h-8 w-8 rounded-lg flex items-center justify-center ${cfg.pillClass} border ${cfg.borderClass}`}>
            <Icon className={`h-4 w-4 ${cfg.textClass}`} />
          </div>
          <div>
            <p className={`text-sm font-bold ${cfg.textClass}`}>{cfg.label}</p>
            <p className="text-[11px] text-muted-foreground">Verification status</p>
          </div>
        </div>
        <span className={`text-[10px] font-semibold uppercase tracking-widest px-2 py-1 rounded-md border ${cfg.pillClass} ${cfg.textClass} ${cfg.borderClass}`}>
          {cfg.shortLabel}
        </span>
      </div>

      <p className="text-xs text-muted-foreground leading-relaxed mb-4">{cfg.description}</p>

      {/* Metadata grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
        {info.sourceOrganization && (
          <div className="flex items-start gap-2">
            <ShieldCheck className="h-3.5 w-3.5 text-muted-foreground shrink-0 mt-0.5" />
            <div>
              <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-medium">Source</p>
              <p className="text-xs font-medium text-foreground">{info.sourceOrganization}</p>
            </div>
          </div>
        )}
        {info.reviewedBy && (
          <div className="flex items-start gap-2">
            <User className="h-3.5 w-3.5 text-muted-foreground shrink-0 mt-0.5" />
            <div>
              <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-medium">Reviewed by</p>
              <p className="text-xs font-medium text-foreground">{info.reviewedBy}</p>
            </div>
          </div>
        )}
        {verifiedDate && (
          <div className="flex items-start gap-2">
            <Calendar className="h-3.5 w-3.5 text-muted-foreground shrink-0 mt-0.5" />
            <div>
              <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-medium">Last verified</p>
              <p className="text-xs font-medium text-foreground">{verifiedDate}</p>
            </div>
          </div>
        )}
        {(updatedDate || createdDate) && (
          <div className="flex items-start gap-2">
            <Calendar className="h-3.5 w-3.5 text-muted-foreground shrink-0 mt-0.5" />
            <div>
              <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-medium">
                {updatedDate ? "Last updated" : "Record created"}
              </p>
              <p className="text-xs font-medium text-foreground">{updatedDate ?? createdDate}</p>
            </div>
          </div>
        )}
      </div>

      {/* Source links */}
      {links.length > 0 && (
        <div>
          <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-medium mb-1.5">Source links</p>
          <div className="flex flex-col gap-1">
            {links.map(({ title, url }, i) => (
              <a
                key={i}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex items-start gap-1.5 text-xs ${cfg.textClass} hover:underline font-medium`}
              >
                <ExternalLink className="h-3 w-3 shrink-0 mt-0.5" />
                <span>{title}</span>
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ─── Organization verification badge ───────────────────────────────────── */
export type OrgVerificationStatus = "unverified" | "verified" | "official_contact" | "official_partner";

const ORG_VERIFICATION_CONFIG: Record<OrgVerificationStatus, {
  label: string;
  icon: React.ElementType;
  pillClass: string;
  textClass: string;
}> = {
  unverified:       { label: "Unverified",         icon: BookOpen,    pillClass: "bg-slate-50 border-slate-200",    textClass: "text-slate-500" },
  verified:         { label: "Verified",            icon: CheckCircle2, pillClass: "bg-blue-50 border-blue-200",    textClass: "text-blue-700" },
  official_contact: { label: "Official Contact",    icon: ShieldCheck, pillClass: "bg-amber-50 border-amber-200",   textClass: "text-amber-700" },
  official_partner: { label: "Official Partner",    icon: ShieldCheck, pillClass: "bg-emerald-50 border-emerald-200", textClass: "text-emerald-700" },
};

export function OrgVerificationBadge({ status }: { status?: OrgVerificationStatus | null }) {
  const cfg = ORG_VERIFICATION_CONFIG[status ?? "unverified"] ?? ORG_VERIFICATION_CONFIG.unverified;
  const Icon = cfg.icon;
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full border ${cfg.pillClass} ${cfg.textClass}`}>
      <Icon className="h-3 w-3 shrink-0" />
      {cfg.label}
    </span>
  );
}
