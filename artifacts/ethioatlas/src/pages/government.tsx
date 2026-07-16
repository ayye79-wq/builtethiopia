import { useState } from "react";
import { Mail, FileText, Shield, Building2, ChevronRight, Clock, Upload, BarChart2, UserCircle, Bell } from "lucide-react";
import { GovernmentContactModal } from "@/components/GovernmentContactModal";

const INSTITUTION_TYPES = [
  "Federal Ministries",
  "Addis Ababa City Administration",
  "Regional Governments",
  "Public Enterprises",
  "City Administrations",
  "Infrastructure Agencies",
  "Investment Commissions",
  "Government Communication Offices",
  "Universities & Research Institutions",
  "Development Organizations",
];

const INFO_CATEGORIES = [
  {
    label: "Project Updates",
    items: [
      "Road construction updates",
      "Building completion notices",
      "Project phase milestones",
      "Inauguration announcements",
    ],
  },
  {
    label: "Official Documents",
    items: [
      "Press releases",
      "Project reports",
      "Statistical data",
      "Maps and GIS data",
    ],
  },
  {
    label: "Media",
    items: [
      "Official photographs",
      "Drone footage",
      "Before/after documentation",
      "Infographics and data visuals",
    ],
  },
];

const EDITORIAL_PRINCIPLES = [
  {
    icon: Shield,
    title: "Editorial Independence",
    body: "BuiltEthiopia does not accept payment for editorial placement. All published information is selected and edited independently.",
  },
  {
    icon: FileText,
    title: "Source Identification",
    body: "All institutional sources are credited and verified. Verification status is displayed on each project record.",
  },
  {
    icon: Building2,
    title: "Official Review",
    body: "Institutional submissions undergo editorial review before publication. We do not publish unverified or promotional content.",
  },
  {
    icon: Mail,
    title: "Correction Process",
    body: "Institutions may submit correction requests through a formal channel. All accepted corrections are documented publicly.",
  },
];

const CONTACTS = [
  {
    label: "Government Relations",
    email: "government@builtethiopia.com",
    description: "For institutional partnerships, official submissions, and cooperation enquiries.",
  },
  {
    label: "Editorial",
    email: "editor@builtethiopia.com",
    description: "For editorial queries, fact-checking requests, and correction submissions.",
  },
  {
    label: "Media",
    email: "media@builtethiopia.com",
    description: "For press requests, media resources, and photography licensing.",
  },
  {
    label: "General",
    email: "info@builtethiopia.com",
    description: "All other enquiries and public information requests.",
  },
];

const FUTURE_FEATURES = [
  { icon: Upload, label: "Online Project Submission", desc: "Submit project updates, documents, and media directly through a secure institutional portal." },
  { icon: FileText, label: "Document Upload", desc: "Upload official reports, photographs, maps, and drone footage linked to specific projects." },
  { icon: UserCircle, label: "Organization Profiles", desc: "Maintain a verified institutional profile with your mandate, active projects, and contact information." },
  { icon: BarChart2, label: "Project Statistics", desc: "Provide official figures — budgets, timelines, employment, beneficiaries — attached to project records." },
  { icon: Bell, label: "Correction Requests", desc: "Submit correction requests through a formal channel with tracking and resolution confirmation." },
  { icon: Clock, label: "Submission Tracking", desc: "Track the status of submitted updates from receipt through editorial review to publication." },
];

export default function GovernmentPage() {
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      <GovernmentContactModal open={modalOpen} onClose={() => setModalOpen(false)} />

      {/* ── Hero band ─────────────────────────────────────────────────── */}
      <div className="bg-slate-900 text-white">
        <div className="container max-w-5xl mx-auto px-6 py-16 md:py-20">
          <div className="flex items-center gap-2 text-slate-400 text-xs font-medium uppercase tracking-widest mb-6">
            <span className="w-5 h-px bg-slate-500" />
            Official Cooperation
          </div>
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-serif font-bold text-white leading-tight mb-5 max-w-3xl">
            Government &amp; Institutional<br className="hidden md:block" /> Partnership
          </h1>
          <p className="text-slate-300 text-base md:text-lg leading-relaxed max-w-2xl mb-8">
            BuiltEthiopia is Ethiopia's central platform for documenting infrastructure
            and development. We invite federal ministries, regional governments, public
            enterprises, and authorized institutions to collaborate by sharing official,
            publicly available information to improve the accuracy and completeness of
            the national development record.
          </p>
          <div className="flex flex-col items-start gap-5">
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white font-medium px-6 py-3 rounded-lg transition-colors text-sm"
            >
              <Mail className="h-4 w-4" />
              Contact Government Relations
            </button>
            <div className="flex flex-col gap-1.5">
              <a
                href="mailto:government@builtethiopia.com"
                className="inline-flex items-center gap-2 text-slate-300 hover:text-white transition-colors text-sm group"
              >
                <Mail className="h-4 w-4 text-orange-400 group-hover:text-orange-300 transition-colors shrink-0" />
                government@builtethiopia.com
              </a>
              <p className="text-slate-500 text-xs pl-6">
                Government inquiries are reviewed by our Government Relations team.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ── Divider strip ─────────────────────────────────────────────── */}
      <div className="border-b border-border bg-muted/30">
        <div className="container max-w-5xl mx-auto px-6 py-4 flex flex-wrap gap-x-8 gap-y-2 text-xs text-muted-foreground">
          <span>Established platform · 113 documented projects</span>
          <span>·</span>
          <span>10 development categories</span>
          <span>·</span>
          <span>13 regions covered</span>
          <span>·</span>
          <span>Editorial review on all submissions</span>
        </div>
      </div>

      <div className="container max-w-5xl mx-auto px-6 py-14 space-y-16">

        {/* ── Who we work with ──────────────────────────────────────────── */}
        <section>
          <div className="flex items-center gap-3 mb-2">
            <span className="w-1 h-5 bg-orange-500 rounded-full shrink-0" />
            <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">Eligible Institutions</h2>
          </div>
          <h3 className="text-xl md:text-2xl font-serif font-bold text-foreground mb-6 pl-4">
            Who we cooperate with
          </h3>
          <p className="text-muted-foreground text-sm md:text-base leading-relaxed mb-8 pl-4 max-w-2xl">
            BuiltEthiopia cooperates with any government body or authorized organization
            that produces publicly shareable information about Ethiopia's development.
            Cooperation is open to the following institutional categories:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pl-4">
            {INSTITUTION_TYPES.map((inst) => (
              <div key={inst} className="flex items-center gap-3 py-3 px-4 rounded-lg border border-border/60 bg-card hover:border-border transition-colors">
                <ChevronRight className="h-3.5 w-3.5 text-orange-500 shrink-0" />
                <span className="text-sm text-foreground/90">{inst}</span>
              </div>
            ))}
          </div>
        </section>

        {/* ── What information we accept ────────────────────────────────── */}
        <section>
          <div className="flex items-center gap-3 mb-2">
            <span className="w-1 h-5 bg-orange-500 rounded-full shrink-0" />
            <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">Accepted Submissions</h2>
          </div>
          <h3 className="text-xl md:text-2xl font-serif font-bold text-foreground mb-6 pl-4">
            Information we welcome
          </h3>
          <p className="text-muted-foreground text-sm md:text-base leading-relaxed mb-8 pl-4 max-w-2xl">
            We accept any publicly shareable, officially sourced information about
            Ethiopia's development projects, infrastructure, and institutional activity.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pl-4">
            {INFO_CATEGORIES.map((cat) => (
              <div key={cat.label} className="bg-card border border-border/60 rounded-xl p-5">
                <h4 className="text-sm font-semibold text-foreground mb-4 pb-3 border-b border-border/60">
                  {cat.label}
                </h4>
                <ul className="space-y-2.5">
                  {cat.items.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm text-muted-foreground">
                      <span className="w-1 h-1 rounded-full bg-orange-400 mt-2 shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* ── Editorial principles ──────────────────────────────────────── */}
        <section>
          <div className="flex items-center gap-3 mb-2">
            <span className="w-1 h-5 bg-orange-500 rounded-full shrink-0" />
            <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">Editorial Standards</h2>
          </div>
          <h3 className="text-xl md:text-2xl font-serif font-bold text-foreground mb-6 pl-4">
            How we handle submitted information
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pl-4">
            {EDITORIAL_PRINCIPLES.map((p) => {
              const Icon = p.icon;
              return (
                <div key={p.title} className="bg-card border border-border/60 rounded-xl p-6 flex gap-4">
                  <div className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center shrink-0 mt-0.5">
                    <Icon className="h-4.5 w-4.5 text-slate-600" size={18} />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-foreground mb-2">{p.title}</h4>
                    <p className="text-sm text-muted-foreground leading-relaxed">{p.body}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* ── Contact channels ───────────────────────────────────────────── */}
        <section>
          <div className="flex items-center gap-3 mb-2">
            <span className="w-1 h-5 bg-orange-500 rounded-full shrink-0" />
            <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">Contact</h2>
          </div>
          <h3 className="text-xl md:text-2xl font-serif font-bold text-foreground mb-3 pl-4">
            Dedicated communication channels
          </h3>
          <p className="text-muted-foreground text-sm md:text-base leading-relaxed mb-8 pl-4 max-w-2xl">
            BuiltEthiopia maintains separate channels for different categories of institutional
            communication. All channels are monitored by the editorial team.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pl-4">
            {CONTACTS.map((c) => (
              <div
                key={c.email}
                className="bg-card border border-border/60 rounded-xl p-5"
              >
                <div className="flex items-start justify-between mb-3">
                  <span className="text-xs font-semibold text-orange-600 uppercase tracking-wider">{c.label}</span>
                  <Mail className="h-4 w-4 text-muted-foreground/50 shrink-0" />
                </div>
                <div className="text-sm font-medium text-foreground mb-2">{c.email}</div>
                <p className="text-xs text-muted-foreground leading-relaxed">{c.description}</p>
              </div>
            ))}
          </div>

          {/* CTA to open the form */}
          <div className="mt-8 pl-4">
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white font-medium px-6 py-3 rounded-lg transition-colors text-sm"
            >
              <Mail className="h-4 w-4" />
              Send a Message to Government Relations
            </button>
          </div>
        </section>

        {/* ── Future capabilities ───────────────────────────────────────── */}
        <section>
          <div className="rounded-2xl border border-border/60 bg-slate-50/50 p-8">
            <div className="flex items-center gap-3 mb-2">
              <span className="w-1 h-5 bg-slate-400 rounded-full shrink-0" />
              <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">Platform Roadmap</h2>
            </div>
            <h3 className="text-xl md:text-2xl font-serif font-bold text-foreground mb-2">
              Institutional Submission Portal
            </h3>
            <p className="text-sm text-muted-foreground leading-relaxed mb-8 max-w-2xl">
              A dedicated institutional portal is under development. When launched, registered
              organizations will be able to submit and manage their own project information directly.
              The following capabilities are planned:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {FUTURE_FEATURES.map((f) => {
                const Icon = f.icon;
                return (
                  <div key={f.label} className="bg-white border border-border/40 rounded-xl p-4 opacity-70">
                    <div className="flex items-center gap-2.5 mb-2.5">
                      <Icon className="h-4 w-4 text-slate-400 shrink-0" />
                      <span className="text-xs font-semibold text-slate-500">{f.label}</span>
                      <span className="ml-auto text-[10px] font-medium text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded">Soon</span>
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">{f.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

      </div>

      {/* ── Footer band ───────────────────────────────────────────────── */}
      <div className="border-t border-border bg-muted/20">
        <div className="container max-w-5xl mx-auto px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-muted-foreground text-center sm:text-left">
            BuiltEthiopia — Ethiopia's Digital Atlas of Development, Heritage &amp; Opportunity
          </p>
          <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
            <Mail className="h-3.5 w-3.5" />
            government@builtethiopia.com
          </span>
        </div>
      </div>

    </div>
  );
}
