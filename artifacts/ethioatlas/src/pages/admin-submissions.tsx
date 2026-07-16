import { useState, useEffect, useCallback } from "react";
import {
  Shield, RefreshCw, ChevronDown, ChevronRight,
  ExternalLink, Mail, Phone, MapPin, Calendar,
  CheckCircle2, XCircle, Clock, AlertCircle, Eye, FileText,
} from "lucide-react";

const STATUS_CONFIG = {
  new:                 { label: "Submitted",           className: "bg-blue-50 text-blue-700 border-blue-200",     dot: "bg-blue-500" },
  under_review:        { label: "Under Review",        className: "bg-amber-50 text-amber-700 border-amber-200",  dot: "bg-amber-500" },
  needs_clarification: { label: "Needs Clarification", className: "bg-orange-50 text-orange-700 border-orange-200", dot: "bg-orange-500" },
  approved:            { label: "Approved",            className: "bg-emerald-50 text-emerald-700 border-emerald-200", dot: "bg-emerald-500" },
  rejected:            { label: "Rejected",            className: "bg-red-50 text-red-700 border-red-200",        dot: "bg-red-500" },
  published:           { label: "Published",           className: "bg-slate-900 text-slate-100 border-slate-700", dot: "bg-green-400" },
  archived:            { label: "Archived",            className: "bg-slate-50 text-slate-500 border-slate-200",  dot: "bg-slate-400" },
} as const;

const ALL_STATUSES = Object.keys(STATUS_CONFIG) as Array<keyof typeof STATUS_CONFIG>;

type Submission = {
  id: number; orgName: string; contactPerson: string; officialTitle: string;
  email: string; phone: string | null; institutionType: string;
  projectName: string; projectCategory: string; region: string; city: string | null;
  projectStatus: string; shortDescription: string; fullDetails: string;
  sourceType: string; sourceLink: string | null; documentLink: string | null;
  photoLinks: string | null; permissionConfirmed: boolean; accuracyConfirmed: boolean;
  reviewStatus: keyof typeof STATUS_CONFIG | string; adminNotes: string | null;
  createdAt: string; updatedAt: string;
};

type KnownStatus = keyof typeof STATUS_CONFIG;
const isKnownStatus = (s: string): s is KnownStatus => s in STATUS_CONFIG;

function StatusBadge({ status }: { status: string }) {
  const cfg = isKnownStatus(status)
    ? STATUS_CONFIG[status]
    : { label: status, className: "bg-slate-50 text-slate-600 border-slate-200", dot: "bg-slate-400" };
  return (
    <span className={`inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider border px-2.5 py-1 rounded-full ${cfg.className}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
      {cfg.label}
    </span>
  );
}

function SubmissionRow({ sub, onSelect }: { sub: Submission; onSelect: (s: Submission) => void }) {
  const date = new Date(sub.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  return (
    <tr
      className="border-b border-border/40 hover:bg-muted/30 cursor-pointer transition-colors"
      onClick={() => onSelect(sub)}
    >
      <td className="py-3.5 px-4 text-xs text-muted-foreground font-mono">#{sub.id}</td>
      <td className="py-3.5 px-4">
        <p className="text-sm font-semibold text-foreground truncate max-w-[220px]">{sub.projectName}</p>
        <p className="text-xs text-muted-foreground">{sub.orgName}</p>
      </td>
      <td className="py-3.5 px-4 text-xs text-muted-foreground hidden md:table-cell">{sub.projectCategory}</td>
      <td className="py-3.5 px-4 text-xs text-muted-foreground hidden lg:table-cell">{sub.region}</td>
      <td className="py-3.5 px-4"><StatusBadge status={sub.reviewStatus} /></td>
      <td className="py-3.5 px-4 text-xs text-muted-foreground hidden sm:table-cell">{date}</td>
      <td className="py-3.5 px-4">
        <ChevronRight className="h-4 w-4 text-muted-foreground/40" />
      </td>
    </tr>
  );
}

function SubmissionDetail({ sub, token, onUpdate, onClose }: {
  sub: Submission; token: string;
  onUpdate: (updated: Submission) => void;
  onClose: () => void;
}) {
  const [status, setStatus] = useState<KnownStatus>(
    isKnownStatus(sub.reviewStatus) ? sub.reviewStatus : "new"
  );
  const [notes, setNotes] = useState(sub.adminNotes ?? "");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const save = async () => {
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/submissions/${sub.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ reviewStatus: status, adminNotes: notes }),
      });
      if (res.ok) {
        const updated = await res.json();
        onUpdate(updated);
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
      }
    } finally { setSaving(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-end">
      <div className="absolute inset-0 bg-black/20 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-background border-l border-border w-full max-w-2xl h-full overflow-y-auto shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 bg-background border-b border-border px-6 py-4 flex items-center justify-between z-10">
          <div>
            <p className="text-xs text-muted-foreground">Submission #{sub.id}</p>
            <h2 className="text-base font-semibold text-foreground truncate">{sub.projectName}</h2>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-muted transition-colors text-muted-foreground">
            <XCircle className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">

          {/* Status control */}
          <div className="bg-muted/30 border border-border/60 rounded-xl p-4 space-y-3">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Review Status</p>
            <div className="flex flex-wrap gap-2">
              {ALL_STATUSES.map(s => {
                const cfg = STATUS_CONFIG[s];
                return (
                  <button key={s} onClick={() => setStatus(s)}
                    className={`text-[10px] font-semibold uppercase tracking-wider border px-3 py-1.5 rounded-full transition-all ${status === s ? cfg.className + " ring-2 ring-offset-1 ring-orange-400" : "bg-background text-muted-foreground border-border hover:border-foreground/30"}`}
                  >{cfg.label}</button>
                );
              })}
            </div>
            <div>
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-1.5">Admin Notes</label>
              <textarea
                value={notes}
                onChange={e => setNotes(e.target.value)}
                rows={3}
                placeholder="Internal notes visible only to editorial team…"
                className="w-full px-3 py-2.5 text-sm rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-orange-500/30 focus:border-orange-400 resize-none"
              />
            </div>
            <button onClick={save} disabled={saving}
              className="inline-flex items-center gap-2 bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white font-semibold px-5 py-2 rounded-lg text-sm transition-colors"
            >
              {saving ? <span className="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin" /> : saved ? <CheckCircle2 className="h-3.5 w-3.5" /> : null}
              {saved ? "Saved" : saving ? "Saving…" : "Save Changes"}
            </button>
          </div>

          {/* Contact */}
          <Section title="Contact Information">
            <Row label="Organization" value={sub.orgName} />
            <Row label="Institution Type" value={sub.institutionType} />
            <Row label="Contact Person" value={sub.contactPerson} />
            <Row label="Title" value={sub.officialTitle} />
            <Row label="Email" value={<a href={`mailto:${sub.email}`} className="text-orange-600 hover:underline flex items-center gap-1"><Mail className="h-3 w-3" />{sub.email}</a>} />
            {sub.phone && <Row label="Phone" value={<span className="flex items-center gap-1"><Phone className="h-3 w-3" />{sub.phone}</span>} />}
          </Section>

          {/* Project */}
          <Section title="Project Details">
            <Row label="Project Name" value={sub.projectName} bold />
            <Row label="Category" value={sub.projectCategory} />
            <Row label="Status" value={sub.projectStatus} />
            <Row label="Region" value={<span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{sub.region}{sub.city ? ` · ${sub.city}` : ""}</span>} />
            <Row label="Short Description" value={sub.shortDescription} />
            <Row label="Full Details" value={<pre className="whitespace-pre-wrap text-sm text-foreground/80 font-sans leading-relaxed">{sub.fullDetails}</pre>} fullWidth />
          </Section>

          {/* Sources */}
          <Section title="Sources & Documentation">
            <Row label="Source Type" value={sub.sourceType} />
            {sub.sourceLink && <Row label="Source Link" value={<a href={sub.sourceLink} target="_blank" rel="noopener noreferrer" className="text-orange-600 hover:underline flex items-center gap-1"><ExternalLink className="h-3 w-3" />Open link</a>} />}
            {sub.documentLink && <Row label="Document" value={<a href={sub.documentLink} target="_blank" rel="noopener noreferrer" className="text-orange-600 hover:underline flex items-center gap-1"><FileText className="h-3 w-3" />Open document</a>} />}
            {sub.photoLinks && <Row label="Photo Links" value={<span className="text-xs text-muted-foreground break-all">{sub.photoLinks}</span>} />}
          </Section>

          {/* Confirmations */}
          <Section title="Confirmations">
            <Row label="Permission" value={
              sub.permissionConfirmed
                ? <span className="flex items-center gap-1 text-emerald-600"><CheckCircle2 className="h-3.5 w-3.5" />Confirmed</span>
                : <span className="flex items-center gap-1 text-red-600"><XCircle className="h-3.5 w-3.5" />Not confirmed</span>
            } />
            <Row label="Accuracy" value={
              sub.accuracyConfirmed
                ? <span className="flex items-center gap-1 text-emerald-600"><CheckCircle2 className="h-3.5 w-3.5" />Confirmed</span>
                : <span className="flex items-center gap-1 text-red-600"><XCircle className="h-3.5 w-3.5" />Not confirmed</span>
            } />
          </Section>

          {/* Meta */}
          <div className="text-xs text-muted-foreground space-y-1 pb-4">
            <p className="flex items-center gap-1.5"><Calendar className="h-3 w-3" />Submitted: {new Date(sub.createdAt).toLocaleString()}</p>
            <p className="flex items-center gap-1.5"><Clock className="h-3 w-3" />Updated: {new Date(sub.updatedAt).toLocaleString()}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3 pb-2 border-b border-border/40">{title}</p>
      <div className="space-y-2.5">{children}</div>
    </div>
  );
}

function Row({ label, value, bold, fullWidth }: { label: string; value: React.ReactNode; bold?: boolean; fullWidth?: boolean }) {
  if (fullWidth) return (
    <div>
      <p className="text-xs text-muted-foreground mb-1">{label}</p>
      <div>{value}</div>
    </div>
  );
  return (
    <div className="flex gap-3 text-sm">
      <span className="text-muted-foreground w-28 shrink-0 text-xs pt-0.5">{label}</span>
      <span className={bold ? "font-semibold text-foreground" : "text-foreground/90"}>{value}</span>
    </div>
  );
}

const STATUS_TABS = [{ value: "", label: "All" }, ...ALL_STATUSES.map(s => ({ value: s, label: STATUS_CONFIG[s].label }))];

export default function AdminSubmissionsPage() {
  const [token, setToken] = useState(() => localStorage.getItem("admin_token") ?? "");
  const [tokenInput, setTokenInput] = useState("");
  const [authed, setAuthed] = useState(false);
  const [authError, setAuthError] = useState("");
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(false);
  const [statusFilter, setStatusFilter] = useState("");
  const [selected, setSelected] = useState<Submission | null>(null);

  const fetchSubmissions = useCallback(async (t: string, status: string) => {
    setLoading(true);
    try {
      const url = status ? `/api/admin/submissions?status=${status}` : "/api/admin/submissions";
      const res = await fetch(url, { headers: { Authorization: `Bearer ${t}` } });
      if (res.status === 401) { setAuthed(false); setAuthError("Invalid token. Please try again."); return; }
      const data = await res.json();
      setSubmissions(data);
      setAuthed(true);
    } finally { setLoading(false); }
  }, []);

  useEffect(() => {
    if (token) fetchSubmissions(token, statusFilter);
  }, [token, statusFilter, fetchSubmissions]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const t = tokenInput.trim();
    localStorage.setItem("admin_token", t);
    setToken(t);
    await fetchSubmissions(t, statusFilter);
  };

  const handleUpdate = (updated: Submission) => {
    setSubmissions(ss => ss.map(s => s.id === updated.id ? updated : s));
    setSelected(updated);
  };

  const counts = ALL_STATUSES.reduce((acc, s) => {
    acc[s] = submissions.filter(sub => sub.reviewStatus === s).length;
    return acc;
  }, {} as Record<string, number>);

  if (!authed) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-6">
        <div className="w-full max-w-sm">
          <div className="flex items-center gap-3 mb-8 justify-center">
            <div className="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center">
              <Shield className="h-5 w-5 text-white" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">BuiltEthiopia</p>
              <h1 className="text-base font-semibold text-foreground">Editorial Admin</h1>
            </div>
          </div>
          <form onSubmit={handleLogin} className="bg-card border border-border/60 rounded-2xl p-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Admin Access Token</label>
              <input
                type="password"
                value={tokenInput}
                onChange={e => setTokenInput(e.target.value)}
                placeholder="Enter access token…"
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-orange-500/30 focus:border-orange-400"
              />
              {authError && <p className="text-xs text-red-600 mt-2 flex items-center gap-1"><AlertCircle className="h-3 w-3" />{authError}</p>}
            </div>
            <button type="submit" className="w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold py-2.5 rounded-lg text-sm transition-colors flex items-center justify-center gap-2">
              <Eye className="h-4 w-4" />
              Access Submissions
            </button>
          </form>
        </div>
      </div>
    );
  }

  const filtered = statusFilter ? submissions.filter(s => s.reviewStatus === statusFilter) : submissions;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-slate-900 text-white sticky top-14 z-30">
        <div className="container max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Shield className="h-4 w-4 text-orange-400" />
            <span className="text-sm font-semibold">Submission Review Dashboard</span>
            <span className="text-slate-400 text-xs">· {submissions.length} total</span>
          </div>
          <button onClick={() => fetchSubmissions(token, statusFilter)}
            className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors">
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </button>
        </div>
      </div>

      {/* Stats row */}
      <div className="border-b border-border bg-card">
        <div className="container max-w-7xl mx-auto px-6">
          <div className="flex overflow-x-auto gap-0">
            {ALL_STATUSES.map(s => {
              const cfg = STATUS_CONFIG[s];
              return (
                <button key={s} onClick={() => setStatusFilter(statusFilter === s ? "" : s)}
                  className={`flex flex-col items-center gap-1 px-5 py-4 border-b-2 transition-colors shrink-0 ${statusFilter === s ? "border-orange-500" : "border-transparent hover:bg-muted/30"}`}
                >
                  <span className={`text-lg font-bold ${statusFilter === s ? "text-orange-600" : "text-foreground"}`}>{counts[s]}</span>
                  <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-wide whitespace-nowrap">{cfg.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="container max-w-7xl mx-auto px-6 py-8">
        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-16 rounded-xl bg-muted animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 text-muted-foreground">
            <FileText className="h-10 w-10 mx-auto mb-3 opacity-30" />
            <p className="text-sm">No submissions {statusFilter ? `with status "${STATUS_CONFIG[statusFilter as keyof typeof STATUS_CONFIG]?.label}"` : "yet"}.</p>
          </div>
        ) : (
          <div className="bg-card border border-border/60 rounded-xl overflow-hidden">
            <table className="w-full">
              <thead className="border-b border-border/60 bg-muted/20">
                <tr>
                  <th className="text-left py-3 px-4 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">ID</th>
                  <th className="text-left py-3 px-4 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Project / Organization</th>
                  <th className="text-left py-3 px-4 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider hidden md:table-cell">Category</th>
                  <th className="text-left py-3 px-4 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider hidden lg:table-cell">Region</th>
                  <th className="text-left py-3 px-4 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Status</th>
                  <th className="text-left py-3 px-4 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider hidden sm:table-cell">Submitted</th>
                  <th className="py-3 px-4" />
                </tr>
              </thead>
              <tbody>
                {filtered.map(sub => (
                  <SubmissionRow key={sub.id} sub={sub} onSelect={setSelected} />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selected && (
        <SubmissionDetail
          sub={selected}
          token={token}
          onUpdate={handleUpdate}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  );
}
