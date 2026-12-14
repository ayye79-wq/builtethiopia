import { useState } from "react";
import { Mail, FileText, Shield, Building2, ChevronRight, Clock, Upload, BarChart2, UserCircle, Bell } from "lucide-react";
import { useGetPlatformStats, useGetStatsByRegion } from "@workspace/api-client-react";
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
    body: "Project records link to their sources and show their verification status. Records are marked unverified until they have been independently checked.",
  },
  {
    icon: Building2,
    title: "Independent Review",
    body: "Information shared by institutions is treated as source material for independent review. Institutions cannot create, manage, or publish platform records.",
  },
  {
    icon: Mail,
    title: "Correction Process",
    body: "Email the project name, what needs correcting and a supporting source. Each request is checked against the evidence before a record changes.",
  },
];

const FUTURE_FEATURES = [
  { icon: Upload, label: "Private Evidence Sharing", desc: "Share public reports, photographs, maps, or other source material for independent review." },
  { icon: FileText, label: "Source Archive", desc: "Preserve verified public documents and link them to independently maintained records." },
  { icon: UserCircle, label: "Research Contacts", desc: "Maintain trusted contacts for factual clarification without granting publishing access." },
  { icon: BarChart2, label: "Independent Analysis", desc: "Compare public figures, timelines, implementation status, and historical changes." },
  { icon: Bell, label: "Correction Requests", desc: "Request factual corrections with supporting evidence and receive a documented response." },
  { icon: Clock, label: "Periodic Verification", desc: "Recheck important records through research, field contacts, and current public sources." },
];

export default function GovernmentPage() {
  const [modalOpen, setModalOpen] = useState(false);
  const { data: stats } = useGetPlatformStats();
  const { data: byRegion } = useGetStatsByRegion();

  const facts = [
    "Independent atlas · work in progress",
    stats && `${stats.totalProjects} projects and sites`,
    stats && `${stats.totalCategories} categories`,
    Array.isArray(byRegion) && `${byRegion.filter((r) => r.projectCount > 0).length} regions so far`,
  ].filter((f): f is string => !!f);

  return (
    <div className="min-h-screen bg-background">
      <GovernmentContactModal open={modalOpen} onClose={() => setModalOpen(false)} />

      {/* ── Hero band ─────────────────────────────────────────────────── */}
      <div className="bg-slate-900 text-white">
        <div className="container max-w-5xl mx-auto px-6 py-16 md:py-20">
          <div className="flex items-center gap-2 text-slate-400 text-xs font-medium uppercase tracking-widest mb-6">
            <span className="w-5 h-px bg-slate-500" />
            For Public Institutions
          </div>
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-serif font-bold text-white leading-tight mb-5 max-w-3xl">
            Help keep the<br className="hidden md:block" /> record accurate
          </h1>
          <p className="text-slate-300 text-base md:text-lg leading-relaxed max-w-2xl mb-8">
            BuiltEthiopia is an independent online atlas of Ethiopia's development projects
            and heritage sites. It is not affiliated with any government body. Ministries,
            regional governments, public enterprises and other institutions are welcome to
            correct a record, share public source material, or advise on permission to use
            official photographs.
          </p>
          <div className="flex flex-col items-start gap-5">
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white font-medium px-6 py-3 rounded-lg transition-colors text-sm"
            >
              <Mail className="h-4 w-4" />
              Send a message
            </button>
            <div className="flex flex-col gap-1.5">
              <a
                href="mailto:hello@builtethiopia.com"
                className="inline-flex items-center gap-2 text-slate-300 hover:text-white transition-colors text-sm group"
              >
                <Mail className="h-4 w-4 text-orange-400 group-hover:text-orange-300 transition-colors shrink-0" />
                hello@builtethiopia.com
              </a>
              <p className="text-slate-500 text-xs pl-6">
                Messages go to the founder, Kalid Kayo.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ── Divider strip ─────────────────────────────────────────────── */}
      <div className="border-b border-border bg-muted/30">
        <div className="container max-w-5xl mx-auto px-6 py-4 flex flex-wrap gap-x-8 gap-y-2 text-xs text-muted-foreground">
          {facts.map((fact) => (
            <span key={fact}>{fact}</span>
          ))}
        </div>
      </div>

      <div className="container max-w-5xl mx-auto px-6 py-14 space-y-16">

        {/* ── Who we work with ──────────────────────────────────────────── */}
        <section>
          <div className="flex items-center gap-3 mb-2">
            <span className="w-1 h-5 bg-orange-500 rounded-full shrink-0" />
            <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">Institutions</h2>
          </div>
          <h3 className="text-xl md:text-2xl font-serif font-bold text-foreground mb-6 pl-4">
            Who can contribute
          </h3>
          <p className="text-muted-foreground text-sm md:text-base leading-relaxed mb-8 pl-4 max-w-2xl">
            Any organization that holds public information about Ethiopia's development can
            share it or ask for a correction, including:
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
            <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">Research Sources</h2>
          </div>
          <h3 className="text-xl md:text-2xl font-serif font-bold text-foreground mb-6 pl-4">
            Information we welcome
          </h3>
          <p className="text-muted-foreground text-sm md:text-base leading-relaxed mb-8 pl-4 max-w-2xl">
            BuiltEthiopia selectively reviews publicly shareable source material about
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
            How we handle shared information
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
            One address for everything
          </h3>
          <p className="text-muted-foreground text-sm md:text-base leading-relaxed mb-8 pl-4 max-w-2xl">
            For corrections, source material, photo permissions, press questions and anything
            else, write to{" "}
            <a href="mailto:hello@builtethiopia.com" className="text-orange-600 font-medium hover:underline">
              hello@builtethiopia.com
            </a>
            .
          </p>

          {/* CTA to open the form */}
          <div className="pl-4">
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white font-medium px-6 py-3 rounded-lg transition-colors text-sm"
            >
              <Mail className="h-4 w-4" />
              Send a message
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
              Research &amp; Evidence Partnerships
            </h3>
            <p className="text-sm text-muted-foreground leading-relaxed mb-8 max-w-2xl">
              These features are planned and not available yet. BuiltEthiopia aims to build selective
              research relationships rather than an open institutional portal. Organizations may share evidence or clarify facts, while
              BuiltEthiopia retains full control over verification, editing, and publication.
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
            hello@builtethiopia.com
          </span>
        </div>
      </div>

    </div>
  );
}
