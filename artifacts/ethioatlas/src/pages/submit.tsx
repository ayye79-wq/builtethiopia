import { useState } from "react";
import {
  Building2, User, Mail, Phone, Briefcase, MapPin, FileText,
  Link2, CheckSquare, Send, AlertCircle, ChevronDown,
} from "lucide-react";

const INSTITUTION_TYPES = [
  "Federal Ministry", "Government Agency", "Public Enterprise",
  "Regional Government", "City Administration", "University / Research Institution",
  "Development Organization", "International NGO", "Contractor / Consultant",
  "Other Authorized Organization",
];

const PROJECT_CATEGORIES = [
  "Roads & Highways", "Railways", "Airports", "Housing & Urban Development",
  "Hospitals & Health Facilities", "Schools & Education", "Parks & Recreation",
  "Water & Sanitation", "Energy & Electricity", "Industry & Manufacturing",
  "Tourism & Heritage", "Government Buildings", "Smart City", "Other",
];

const REGIONS = [
  "Addis Ababa", "Oromia", "Amhara", "Tigray", "SNNPR", "Somali",
  "Afar", "Benishangul-Gumuz", "Gambela", "Harari", "Dire Dawa",
  "Sidama", "South West Ethiopia", "Central Ethiopia",
];

const PROJECT_STATUSES = [
  "Proposed", "Planning", "Under Construction",
  "Near Completion", "Completed", "Suspended",
];

const SOURCE_TYPES = [
  "Official Government Press Release",
  "Ministry / Agency Announcement",
  "Public Enterprise Report",
  "Construction Site Update",
  "Academic / Research Publication",
  "News Agency Report",
  "BuiltEthiopia Research",
  "Other Official Source",
];

interface FormData {
  orgName: string;
  contactPerson: string;
  officialTitle: string;
  email: string;
  phone: string;
  institutionType: string;
  projectName: string;
  projectCategory: string;
  region: string;
  city: string;
  projectStatus: string;
  shortDescription: string;
  fullDetails: string;
  sourceType: string;
  sourceLink: string;
  documentLink: string;
  photoLinks: string;
  permissionConfirmed: boolean;
  accuracyConfirmed: boolean;
}

const EMPTY: FormData = {
  orgName: "", contactPerson: "", officialTitle: "", email: "", phone: "",
  institutionType: "", projectName: "", projectCategory: "", region: "",
  city: "", projectStatus: "", shortDescription: "", fullDetails: "",
  sourceType: "", sourceLink: "", documentLink: "", photoLinks: "",
  permissionConfirmed: false, accuracyConfirmed: false,
};

function Field({ label, required, hint, children }: { label: string; required?: boolean; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-foreground/80 uppercase tracking-wider mb-1.5">
        {label}
        {required && <span className="text-orange-500 ml-1">*</span>}
      </label>
      {hint && <p className="text-xs text-muted-foreground mb-2">{hint}</p>}
      {children}
    </div>
  );
}

const inputClass = "w-full px-3.5 py-2.5 text-sm rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-orange-500/30 focus:border-orange-400 transition-colors placeholder:text-muted-foreground/50";
const selectClass = inputClass + " appearance-none cursor-pointer";

function Select({ value, onChange, options, placeholder }: {
  value: string; onChange: (v: string) => void; options: string[]; placeholder: string;
}) {
  return (
    <div className="relative">
      <select value={value} onChange={e => onChange(e.target.value)} className={selectClass}>
        <option value="">{placeholder}</option>
        {options.map(o => <option key={o} value={o}>{o}</option>)}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/50" />
    </div>
  );
}

function SectionHeader({ num, title, subtitle }: { num: string; title: string; subtitle: string }) {
  return (
    <div className="flex gap-4 items-start pb-4 border-b border-border/50 mb-6">
      <span className="text-xs font-bold text-orange-500 bg-orange-50 border border-orange-200 rounded-full w-7 h-7 flex items-center justify-center shrink-0 mt-0.5">{num}</span>
      <div>
        <h3 className="text-base font-semibold text-foreground">{title}</h3>
        <p className="text-xs text-muted-foreground mt-0.5">{subtitle}</p>
      </div>
    </div>
  );
}

export default function SubmitPage() {
  const [form, setForm] = useState<FormData>(EMPTY);
  const [errors, setErrors] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const set = (field: keyof FormData) => (value: string | boolean) =>
    setForm(f => ({ ...f, [field]: value }));

  const validate = (): string[] => {
    const errs: string[] = [];
    if (!form.orgName.trim()) errs.push("Organization name is required.");
    if (!form.contactPerson.trim()) errs.push("Contact person is required.");
    if (!form.officialTitle.trim()) errs.push("Official title is required.");
    if (!form.email.trim() || !form.email.includes("@")) errs.push("Valid email address is required.");
    if (!form.institutionType) errs.push("Institution type is required.");
    if (!form.projectName.trim()) errs.push("Project name is required.");
    if (!form.projectCategory) errs.push("Project category is required.");
    if (!form.region) errs.push("Region is required.");
    if (!form.projectStatus) errs.push("Project status is required.");
    if (!form.shortDescription.trim()) errs.push("Short description is required.");
    if (!form.fullDetails.trim()) errs.push("Full update/details are required.");
    if (!form.sourceType) errs.push("Source type is required.");
    if (!form.permissionConfirmed) errs.push("You must confirm the information is publicly shareable.");
    if (!form.accuracyConfirmed) errs.push("You must confirm authorization and accuracy.");
    return errs;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    if (errs.length) { setErrors(errs); window.scrollTo({ top: 0, behavior: "smooth" }); return; }
    setErrors([]);
    setSubmitting(true);
    try {
      const res = await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        const data = await res.json();
        setErrors([data.error ?? "Submission failed. Please try again."]);
        setSubmitting(false);
        return;
      }
      setSubmitted(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setErrors(["Network error. Please check your connection and try again."]);
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-background">
        <div className="bg-slate-900 text-white">
          <div className="container max-w-3xl mx-auto px-6 py-16 md:py-20">
            <div className="flex items-center gap-2 text-slate-400 text-xs font-medium uppercase tracking-widest mb-6">
              <span className="w-5 h-px bg-slate-500" />
              Information Received
            </div>
            <h1 className="text-3xl md:text-4xl font-serif font-bold text-white mb-5">
              Thank you for sharing this information.
            </h1>
            <p className="text-slate-300 text-base md:text-lg leading-relaxed max-w-xl">
              Your material has been received for independent editorial review. Sharing
              information does not create a right to publication or control over a record.
              We will contact you at{" "}
              <span className="text-white font-medium">{form.email}</span> if we need
              additional information.
            </p>
          </div>
        </div>
        <div className="container max-w-3xl mx-auto px-6 py-12">
          <div className="bg-card border border-border/60 rounded-2xl p-8 space-y-4 text-sm text-muted-foreground leading-relaxed">
            <p><span className="font-semibold text-foreground">What happens next:</span> Our researchers evaluate the source, seek independent confirmation where needed, and decide whether the information supports a new record, an update, or a correction.</p>
            <p>BuiltEthiopia retains full editorial control. Source acknowledgement may be provided to <span className="font-medium text-foreground">{form.orgName}</span>, but contributors do not manage or publish platform records.</p>
            <p>For questions, contact <a href="mailto:editor@builtethiopia.com" className="text-orange-600 hover:underline">editor@builtethiopia.com</a>.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">

      {/* ── Hero band ─────────────────────────────────────────────────── */}
      <div className="bg-slate-900 text-white">
        <div className="container max-w-3xl mx-auto px-6 py-14 md:py-18">
          <div className="flex items-center gap-2 text-slate-400 text-xs font-medium uppercase tracking-widest mb-6">
            <span className="w-5 h-px bg-slate-500" />
            Research Leads &amp; Corrections
          </div>
          <h1 className="text-3xl md:text-4xl font-serif font-bold text-white leading-tight mb-4">
            Share Information or Request a Correction
          </h1>
          <p className="text-slate-300 text-sm md:text-base leading-relaxed max-w-2xl">
            Privately share a source, project lead, document, field observation, or factual
            correction with BuiltEthiopia's research team. This is not an institutional
            publishing portal, and no contributor receives control over platform records.
          </p>
        </div>
      </div>

      {/* ── Notice strip ──────────────────────────────────────────────── */}
      <div className="border-b border-border bg-amber-50/60">
        <div className="container max-w-3xl mx-auto px-6 py-3.5 flex items-start gap-3">
          <AlertCircle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
          <p className="text-xs text-amber-800 leading-relaxed">
            <span className="font-semibold">Independent verification required.</span>{" "}
            Information never publishes automatically. BuiltEthiopia determines whether and
            how evidence is used, based on verification and public value.
          </p>
        </div>
      </div>

      <div className="container max-w-3xl mx-auto px-6 py-10">

        {/* Error summary */}
        {errors.length > 0 && (
          <div className="mb-8 bg-red-50 border border-red-200 rounded-xl p-5">
            <p className="text-sm font-semibold text-red-800 mb-2">Please correct the following:</p>
            <ul className="space-y-1">
              {errors.map((e, i) => (
                <li key={i} className="text-xs text-red-700 flex items-start gap-2">
                  <span className="mt-0.5 shrink-0">•</span>{e}
                </li>
              ))}
            </ul>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-10">

          {/* ── Section 1: Contact ──────────────────────────────────────── */}
          <div className="bg-card border border-border/60 rounded-2xl p-6 md:p-8">
            <SectionHeader num="1" title="Source Contact" subtitle="Details of the person sharing this lead or correction." />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <Field label="Organization Name" required>
                <div className="relative">
                  <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/50" />
                  <input type="text" value={form.orgName} onChange={e => set("orgName")(e.target.value)} placeholder="Ministry of Urban & Infrastructure" className={inputClass + " pl-9"} />
                </div>
              </Field>
              <Field label="Institution Type" required>
                <Select value={form.institutionType} onChange={set("institutionType")} options={INSTITUTION_TYPES} placeholder="Select type…" />
              </Field>
              <Field label="Contact Person" required>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/50" />
                  <input type="text" value={form.contactPerson} onChange={e => set("contactPerson")(e.target.value)} placeholder="Full name" className={inputClass + " pl-9"} />
                </div>
              </Field>
              <Field label="Official Title" required>
                <input type="text" value={form.officialTitle} onChange={e => set("officialTitle")(e.target.value)} placeholder="Director of Communications" className={inputClass} />
              </Field>
              <Field label="Email Address" required>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/50" />
                  <input type="email" value={form.email} onChange={e => set("email")(e.target.value)} placeholder="contact@organization.gov.et" className={inputClass + " pl-9"} />
                </div>
              </Field>
              <Field label="Phone Number">
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/50" />
                  <input type="tel" value={form.phone} onChange={e => set("phone")(e.target.value)} placeholder="+251 9…" className={inputClass + " pl-9"} />
                </div>
              </Field>
            </div>
          </div>

          {/* ── Section 2: Project ──────────────────────────────────────── */}
          <div className="bg-card border border-border/60 rounded-2xl p-6 md:p-8">
            <SectionHeader num="2" title="Information to Review" subtitle="Describe the project, claim, update, or correction for independent research." />
            <div className="space-y-5">
              <Field label="Project Name" required>
                <div className="relative">
                  <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/50" />
                  <input type="text" value={form.projectName} onChange={e => set("projectName")(e.target.value)} placeholder="e.g. Addis Ababa Ring Road Phase 3" className={inputClass + " pl-9"} />
                </div>
              </Field>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <Field label="Category" required>
                  <Select value={form.projectCategory} onChange={set("projectCategory")} options={PROJECT_CATEGORIES} placeholder="Select…" />
                </Field>
                <Field label="Region" required>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/50" />
                    <Select value={form.region} onChange={set("region")} options={REGIONS} placeholder="Select…" />
                  </div>
                </Field>
                <Field label="Status" required>
                  <Select value={form.projectStatus} onChange={set("projectStatus")} options={PROJECT_STATUSES} placeholder="Select…" />
                </Field>
              </div>
              <Field label="City / Area">
                <input type="text" value={form.city} onChange={e => set("city")(e.target.value)} placeholder="Specific city, sub-city, or woreda" className={inputClass} />
              </Field>
              <Field label="Short Description" required hint="One or two sentences. Maximum 200 characters.">
                <textarea
                  value={form.shortDescription}
                  onChange={e => set("shortDescription")(e.target.value)}
                  rows={2}
                  maxLength={250}
                  placeholder="A brief, clear description of the project and its purpose."
                  className={inputClass + " resize-none"}
                />
                <p className="text-[11px] text-muted-foreground/60 mt-1 text-right">{form.shortDescription.length}/250</p>
              </Field>
              <Field label="Full Update / Details" required hint="Provide complete information: progress, milestones, timelines, budget figures, and any relevant context.">
                <textarea
                  value={form.fullDetails}
                  onChange={e => set("fullDetails")(e.target.value)}
                  rows={8}
                  placeholder="Include all relevant details about the project update, current status, recent milestones, investment amounts, implementing agencies, expected completion, and any other publicly available information."
                  className={inputClass + " resize-none"}
                />
              </Field>
            </div>
          </div>

          {/* ── Section 3: Sources ──────────────────────────────────────── */}
          <div className="bg-card border border-border/60 rounded-2xl p-6 md:p-8">
            <SectionHeader num="3" title="Sources & Documentation" subtitle="Provide links to official sources, documents, or photos." />
            <div className="space-y-5">
              <Field label="Source Type" required>
                <Select value={form.sourceType} onChange={set("sourceType")} options={SOURCE_TYPES} placeholder="Select source type…" />
              </Field>
              <Field label="Official Website / Source Link" hint="Link to the original press release, government announcement, or publication.">
                <div className="relative">
                  <Link2 className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/50" />
                  <input type="url" value={form.sourceLink} onChange={e => set("sourceLink")(e.target.value)} placeholder="https://www.ministry.gov.et/announcement/…" className={inputClass + " pl-9"} />
                </div>
              </Field>
              <Field label="Document / PDF Link" hint="If you have documents, upload them to Google Drive or a similar service and provide the shareable link here.">
                <div className="relative">
                  <FileText className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/50" />
                  <input type="url" value={form.documentLink} onChange={e => set("documentLink")(e.target.value)} placeholder="https://drive.google.com/…" className={inputClass + " pl-9"} />
                </div>
              </Field>
              <Field label="Photo Links" hint="Comma-separated links to official photographs (Google Drive, Wikimedia Commons, or similar). Do not submit copyrighted images without permission.">
                <textarea
                  value={form.photoLinks}
                  onChange={e => set("photoLinks")(e.target.value)}
                  rows={3}
                  placeholder="https://drive.google.com/photo1, https://commons.wikimedia.org/…"
                  className={inputClass + " resize-none"}
                />
              </Field>
              <div className="bg-slate-50 border border-border/40 rounded-lg p-4 text-xs text-muted-foreground leading-relaxed">
                <p>To send large files directly, email them to{" "}
                  <a href="mailto:editor@builtethiopia.com" className="text-orange-600 font-medium hover:underline">editor@builtethiopia.com</a>{" "}
                  with your project name in the subject line. Include the submission reference you receive after submitting this form.
                </p>
              </div>
            </div>
          </div>

          {/* ── Section 4: Confirmations ────────────────────────────────── */}
          <div className="bg-card border border-border/60 rounded-2xl p-6 md:p-8">
            <SectionHeader num="4" title="Confirmation & Authorization" subtitle="Both confirmations are required before submission." />
            <div className="space-y-4">
              <label className="flex items-start gap-3 cursor-pointer group">
                <div className={`w-5 h-5 rounded border-2 flex items-center justify-center shrink-0 mt-0.5 transition-colors ${form.permissionConfirmed ? "bg-orange-500 border-orange-500" : "border-border group-hover:border-orange-300"}`}>
                  {form.permissionConfirmed && <CheckSquare className="h-3.5 w-3.5 text-white" />}
                </div>
                <input type="checkbox" checked={form.permissionConfirmed} onChange={e => set("permissionConfirmed")(e.target.checked)} className="sr-only" />
                <span className="text-sm text-foreground/90 leading-relaxed">
                  <span className="font-semibold">I confirm</span> that the information submitted is publicly available or officially shareable, and that I have authorization to share it on behalf of the named organization.
                </span>
              </label>
              <label className="flex items-start gap-3 cursor-pointer group">
                <div className={`w-5 h-5 rounded border-2 flex items-center justify-center shrink-0 mt-0.5 transition-colors ${form.accuracyConfirmed ? "bg-orange-500 border-orange-500" : "border-border group-hover:border-orange-300"}`}>
                  {form.accuracyConfirmed && <CheckSquare className="h-3.5 w-3.5 text-white" />}
                </div>
                <input type="checkbox" checked={form.accuracyConfirmed} onChange={e => set("accuracyConfirmed")(e.target.checked)} className="sr-only" />
                <span className="text-sm text-foreground/90 leading-relaxed">
                  <span className="font-semibold">I confirm</span> that the information provided is accurate to the best of my knowledge, and I understand that BuiltEthiopia will independently verify claims before publication.
                </span>
              </label>
            </div>
          </div>

          {/* ── Submit ──────────────────────────────────────────────────── */}
          <div className="flex flex-col items-center gap-4 pb-6">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2.5 bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white font-semibold px-8 py-3.5 rounded-xl transition-colors text-sm"
            >
              {submitting ? (
                <span className="inline-block w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              {submitting ? "Submitting…" : "Submit for Editorial Review"}
            </button>
            <p className="text-xs text-muted-foreground text-center max-w-sm">
              By submitting, you agree that BuiltEthiopia may contact you for clarification
              and that your submission will be reviewed before any publication.
            </p>
          </div>

        </form>
      </div>
    </div>
  );
}
