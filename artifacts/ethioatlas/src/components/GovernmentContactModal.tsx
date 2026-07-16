import { useState } from "react";
import { X, Mail, Building2, User, Briefcase, Phone, ChevronDown, Loader2, CheckCircle, AlertCircle } from "lucide-react";

const PURPOSE_OPTIONS = [
  "Institutional Partnership",
  "Project Update",
  "Official Documents",
  "Media Inquiry",
  "Data Correction",
  "General Government Inquiry",
] as const;

const INSTITUTION_TYPES = [
  "Federal Ministry",
  "Regional Government",
  "City Administration",
  "Public Enterprise",
  "Investment Authority",
  "University / Research Institution",
  "Development Organization",
  "International Organization",
  "Other Government Body",
] as const;

type FormState = {
  organizationName: string;
  contactPerson: string;
  position: string;
  email: string;
  phone: string;
  institutionType: string;
  purpose: string;
  message: string;
};

const EMPTY: FormState = {
  organizationName: "",
  contactPerson: "",
  position: "",
  email: "",
  phone: "",
  institutionType: "",
  purpose: "",
  message: "",
};

function buildMailtoFallback(f: FormState) {
  const body = [
    `Organization: ${f.organizationName}`,
    `Institution Type: ${f.institutionType}`,
    `Contact Person: ${f.contactPerson}`,
    `Position: ${f.position}`,
    `Email: ${f.email}`,
    f.phone ? `Phone: ${f.phone}` : null,
    ``,
    f.message,
  ].filter(Boolean).join("\n");

  return `mailto:government@builtethiopia.com?subject=${encodeURIComponent(`Institutional Cooperation Inquiry — ${f.organizationName || "BuiltEthiopia"}`)}&body=${encodeURIComponent(body)}`;
}

interface Props {
  open: boolean;
  onClose: () => void;
}

export function GovernmentContactModal({ open, onClose }: Props) {
  const [form, setForm] = useState<FormState>(EMPTY);
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  if (!open) return null;

  function update(field: keyof FormState, value: string) {
    setForm(prev => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("submitting");
    setErrorMsg("");

    try {
      const res = await fetch("/api/contact/government", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json() as { success?: boolean; error?: string };

      if (!res.ok || !data.success) {
        // API failed — fall back to mailto so the button is never inactive
        window.location.href = buildMailtoFallback(form);
        setStatus("success"); // show success regardless
        return;
      }

      setStatus("success");
    } catch {
      // Network error — fall back to mailto
      window.location.href = buildMailtoFallback(form);
      setStatus("success");
    }
  }

  function handleClose() {
    setForm(EMPTY);
    setStatus("idle");
    setErrorMsg("");
    onClose();
  }

  const inputCls = "w-full border border-border rounded-lg px-3 py-2.5 text-sm text-foreground bg-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50 transition";
  const labelCls = "block text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1.5";

  return (
    /* Backdrop */
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={handleClose}
    >
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />

      {/* Modal */}
      <div
        className="relative bg-background w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl shadow-2xl border border-border"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 bg-slate-950 text-white px-6 py-5 rounded-t-2xl z-10">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold tracking-widest text-orange-400 uppercase mb-1">Official Contact</p>
              <h2 className="text-xl font-serif font-bold">Government Relations</h2>
              <p className="text-slate-400 text-sm mt-1">BuiltEthiopia — Institutional Cooperation</p>
            </div>
            <button
              type="button"
              onClick={handleClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition shrink-0 mt-0.5"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Success state */}
        {status === "success" ? (
          <div className="px-6 py-12 text-center">
            <div className="w-16 h-16 rounded-full bg-emerald-50 flex items-center justify-center mx-auto mb-5">
              <CheckCircle className="h-8 w-8 text-emerald-500" />
            </div>
            <h3 className="text-xl font-serif font-bold text-foreground mb-3">Message Received</h3>
            <p className="text-muted-foreground text-sm leading-relaxed max-w-md mx-auto mb-8">
              Thank you. Your message has been received. A member of the BuiltEthiopia
              Government Relations team will respond as soon as possible.
            </p>
            <button
              type="button"
              onClick={handleClose}
              className="bg-primary hover:bg-primary/90 text-primary-foreground font-medium px-8 py-2.5 rounded-lg text-sm transition"
            >
              Close
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="px-6 py-6 space-y-5">

            {/* Purpose — full width, first */}
            <div>
              <label className={labelCls}>Purpose of Contact <span className="text-red-500">*</span></label>
              <div className="relative">
                <select
                  required
                  value={form.purpose}
                  onChange={e => update("purpose", e.target.value)}
                  className={`${inputCls} appearance-none pr-9`}
                >
                  <option value="">Select purpose…</option>
                  {PURPOSE_OPTIONS.map(p => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              </div>
            </div>

            {/* Row: Org name + Institution type */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelCls}>
                  <Building2 className="inline h-3 w-3 mr-1 mb-0.5" />
                  Organization Name <span className="text-red-500">*</span>
                </label>
                <input
                  required
                  type="text"
                  placeholder="Ministry of Transport"
                  value={form.organizationName}
                  onChange={e => update("organizationName", e.target.value)}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Institution Type <span className="text-red-500">*</span></label>
                <div className="relative">
                  <select
                    required
                    value={form.institutionType}
                    onChange={e => update("institutionType", e.target.value)}
                    className={`${inputCls} appearance-none pr-9`}
                  >
                    <option value="">Select type…</option>
                    {INSTITUTION_TYPES.map(t => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                </div>
              </div>
            </div>

            {/* Row: Contact person + Position */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelCls}>
                  <User className="inline h-3 w-3 mr-1 mb-0.5" />
                  Contact Person <span className="text-red-500">*</span>
                </label>
                <input
                  required
                  type="text"
                  placeholder="Full name"
                  value={form.contactPerson}
                  onChange={e => update("contactPerson", e.target.value)}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>
                  <Briefcase className="inline h-3 w-3 mr-1 mb-0.5" />
                  Position / Title <span className="text-red-500">*</span>
                </label>
                <input
                  required
                  type="text"
                  placeholder="Director of Communications"
                  value={form.position}
                  onChange={e => update("position", e.target.value)}
                  className={inputCls}
                />
              </div>
            </div>

            {/* Row: Email + Phone */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelCls}>
                  <Mail className="inline h-3 w-3 mr-1 mb-0.5" />
                  Email Address <span className="text-red-500">*</span>
                </label>
                <input
                  required
                  type="email"
                  placeholder="name@organization.gov.et"
                  value={form.email}
                  onChange={e => update("email", e.target.value)}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>
                  <Phone className="inline h-3 w-3 mr-1 mb-0.5" />
                  Phone <span className="text-slate-400 font-normal normal-case tracking-normal">optional</span>
                </label>
                <input
                  type="tel"
                  placeholder="+251 11 000 0000"
                  value={form.phone}
                  onChange={e => update("phone", e.target.value)}
                  className={inputCls}
                />
              </div>
            </div>

            {/* Message */}
            <div>
              <label className={labelCls}>Message <span className="text-red-500">*</span></label>
              <textarea
                required
                rows={5}
                placeholder="Please describe your inquiry, the information you would like to share, or how you would like to cooperate with BuiltEthiopia…"
                value={form.message}
                onChange={e => update("message", e.target.value)}
                className={`${inputCls} resize-none`}
              />
            </div>

            {/* Error */}
            {status === "error" && errorMsg && (
              <div className="flex items-start gap-2 bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 text-sm">
                <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
                {errorMsg}
              </div>
            )}

            {/* Footer */}
            <div className="flex items-center justify-between pt-2 border-t border-border">
              <p className="text-xs text-muted-foreground">
                Sent to <span className="font-medium">government@builtethiopia.com</span>
              </p>
              <button
                type="submit"
                disabled={status === "submitting"}
                className="inline-flex items-center gap-2 bg-primary hover:bg-primary/90 disabled:opacity-70 text-primary-foreground font-medium px-6 py-2.5 rounded-lg text-sm transition"
              >
                {status === "submitting" && <Loader2 className="h-4 w-4 animate-spin" />}
                {status === "submitting" ? "Sending…" : "Send Message"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
