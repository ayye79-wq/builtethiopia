import { Link } from "wouter";
import { motion } from "framer-motion";
import {
  ShieldCheck, FileSearch, GitBranch, Users, Scale, RefreshCw,
  AlertTriangle, Mail, ChevronRight,
} from "lucide-react";

interface PolicySection {
  id: string;
  label: string;
  icon: React.ElementType;
  title: string;
  body: string[];
}

const SECTIONS: PolicySection[] = [
  {
    id: "mission",
    label: "01 · Mission",
    icon: ShieldCheck,
    title: "Editorial Mission",
    body: [
      "BuiltEthiopia exists to build a permanent, accurate, and publicly accessible record of Ethiopia's national development — infrastructure, heritage, investment, and institutional activity.",
      "Every editorial decision is guided by a single standard: is this accurate, sourced, and of public value? We do not publish promotional content, unverified claims, or politically motivated narratives. Our obligation is to the historical record.",
    ],
  },
  {
    id: "sources",
    label: "02 · Sources",
    icon: FileSearch,
    title: "Sources & Verification",
    body: [
      "All project data published on BuiltEthiopia must be sourced from verifiable official or credible public sources. Accepted source types include official government press releases and publications, federal and regional ministry announcements, construction completion notices, project inauguration records, credible news reporting with named officials, published research, and on-the-ground documentation.",
      "We do not publish data based solely on social media posts, anonymous reports, or unattributed claims. When the primary source is indirect, we note the provenance clearly and flag any uncertainty in the record.",
    ],
  },
  {
    id: "review",
    label: "03 · Review",
    icon: GitBranch,
    title: "Editorial Review Process",
    body: [
      "Project updates submitted through the public portal enter an editorial review pipeline before any information is published. The review process applies the following stages:",
    ],
  },
  {
    id: "accuracy",
    label: "04 · Accuracy",
    icon: Scale,
    title: "Accuracy & Corrections",
    body: [
      "BuiltEthiopia is committed to correcting errors promptly and transparently. When an error in a published record is identified — whether by our editorial team, a government partner, or a member of the public — we will review the claim, correct the record if warranted, and note the correction date.",
      "We do not silently alter published records. Substantive corrections are flagged so that readers and researchers relying on our data can identify what changed and when.",
      "To report an inaccuracy, contact our editorial team at info@builtethiopia.com with the project name, the specific claim in question, and any supporting evidence.",
    ],
  },
  {
    id: "independence",
    label: "05 · Independence",
    icon: Users,
    title: "Editorial Independence",
    body: [
      "BuiltEthiopia's editorial decisions are made independently of government, commercial, or political influence. Government partnerships, institutional relationships, and data-sharing arrangements do not grant any party editorial control over how their projects or activities are described.",
      "Organizations that submit data through our portal understand that information is published at the editorial team's discretion. Submission does not guarantee publication. We may edit for accuracy, clarity, and completeness. We will always maintain the integrity of the factual record.",
    ],
  },
  {
    id: "updates",
    label: "06 · Updates",
    icon: RefreshCw,
    title: "Living Records & Updates",
    body: [
      "Development projects are living entities. BuiltEthiopia treats project records as living documents that evolve as projects progress — from announcement through completion and beyond.",
      "When new milestones are reached, investment figures confirmed, or completion documented, we update records with sourced information and preserve the historical timeline. This is not a news publication — it is a permanent archive. Older information is not deleted; it is contextualized within the project's full history.",
    ],
  },
  {
    id: "complaints",
    label: "07 · Complaints",
    icon: AlertTriangle,
    title: "Complaints & Disputes",
    body: [
      "Government institutions, organizations, or individuals who believe a published record is materially inaccurate may submit a formal editorial complaint. Complaints should include the specific claim disputed, the correct information with supporting evidence, and contact details for follow-up.",
      "We will acknowledge all formal complaints within five business days and publish a response or correction within 30 days where warranted. We will not alter records based on political pressure, institutional preference, or commercially motivated objections without independent verification of factual error.",
    ],
  },
];

const REVIEW_STAGES = [
  { status: "Submitted",           desc: "Update received from public portal. No information is live yet." },
  { status: "Under Review",        desc: "Editorial team is verifying sources, cross-checking project data." },
  { status: "Needs Clarification", desc: "Submitter contacted for additional sourcing or detail." },
  { status: "Approved",            desc: "Information verified and cleared for publication." },
  { status: "Published",           desc: "Record live on BuiltEthiopia. Submitter notified." },
  { status: "Archived",            desc: "Superseded or withdrawn record retained for historical reference." },
];

export default function EditorialPolicyPage() {
  return (
    <div className="min-h-screen bg-background">

      {/* Hero */}
      <div className="bg-slate-900 text-white border-b border-slate-800">
        <div className="container max-w-4xl mx-auto px-6 pt-12 pb-14">
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
            <div className="text-[11px] uppercase tracking-widest font-medium text-orange-400 mb-4">
              BuiltEthiopia · Editorial Standards
            </div>
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-serif font-bold text-white leading-tight mb-4">
              Editorial Policy
            </h1>
            <p className="text-slate-300 text-base md:text-lg leading-relaxed max-w-2xl">
              How BuiltEthiopia sources, verifies, reviews, and publishes information about
              Ethiopia's national development.
            </p>
          </motion.div>
        </div>
      </div>

      {/* Quick nav */}
      <div className="sticky top-14 z-30 bg-background/95 backdrop-blur border-b border-border/50">
        <div className="container max-w-4xl mx-auto px-6">
          <div className="flex items-center gap-5 overflow-x-auto py-3 scrollbar-none text-xs font-medium text-muted-foreground">
            {SECTIONS.map(s => (
              <a
                key={s.id}
                href={`#${s.id}`}
                className="whitespace-nowrap hover:text-foreground transition-colors shrink-0"
              >
                {s.label}
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container max-w-4xl mx-auto px-6 py-14 space-y-16">

        {SECTIONS.map((section, idx) => {
          const Icon = section.icon;
          return (
            <motion.section
              key={section.id}
              id={section.id}
              initial={{ opacity: 0, y: 8 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.3 }}
            >
              <div className="flex items-center gap-3 mb-2">
                <span className="w-1 h-5 bg-orange-500 rounded-full shrink-0" />
                <h2 className="text-[11px] font-semibold text-muted-foreground uppercase tracking-widest">
                  {section.label}
                </h2>
              </div>
              <div className="pl-4">
                <div className="flex items-start gap-3 mb-4">
                  <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                    <Icon className="h-4.5 w-4.5 text-primary" />
                  </div>
                  <h3 className="text-xl md:text-2xl font-serif font-bold text-foreground leading-tight pt-1">
                    {section.title}
                  </h3>
                </div>

                <div className="space-y-4 text-muted-foreground text-sm md:text-base leading-relaxed max-w-2xl">
                  {section.body.map((para, i) => (
                    <p key={i}>{para}</p>
                  ))}
                </div>

                {/* Review stages table — only for the review section */}
                {section.id === "review" && (
                  <div className="mt-6 rounded-2xl border border-border overflow-hidden">
                    <div className="bg-muted/30 px-5 py-3 text-[11px] uppercase tracking-widest font-semibold text-muted-foreground">
                      Review Pipeline
                    </div>
                    <div className="divide-y divide-border/60">
                      {REVIEW_STAGES.map((stage, i) => (
                        <div key={stage.status} className="flex items-start gap-4 px-5 py-4">
                          <div className="flex items-center gap-2 shrink-0 w-44">
                            <span className={`w-2 h-2 rounded-full shrink-0 ${
                              i === 0 ? "bg-blue-400" :
                              i === 1 ? "bg-amber-400" :
                              i === 2 ? "bg-orange-400" :
                              i === 3 ? "bg-emerald-400" :
                              i === 4 ? "bg-green-500" :
                                        "bg-slate-400"
                            }`} />
                            <span className="text-xs font-semibold text-foreground">{stage.status}</span>
                          </div>
                          <p className="text-xs text-muted-foreground leading-relaxed">{stage.desc}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </motion.section>
          );
        })}

        {/* Contact CTA */}
        <section className="rounded-2xl bg-gradient-to-br from-slate-950 via-slate-900 to-zinc-900 px-8 py-10 text-white">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div>
              <h3 className="text-lg font-serif font-bold mb-2">Editorial Contact</h3>
              <p className="text-slate-300 text-sm leading-relaxed max-w-md">
                For corrections, complaints, data partnerships, or editorial enquiries,
                contact the BuiltEthiopia editorial team.
              </p>
            </div>
            <div className="flex flex-col gap-2 shrink-0">
              <a
                href="mailto:info@builtethiopia.com"
                className="inline-flex items-center gap-2 text-sm font-medium px-5 py-2.5 rounded-full bg-orange-500 text-white hover:bg-orange-400 transition-colors"
              >
                <Mail className="h-4 w-4" />
                info@builtethiopia.com
              </a>
              <Link
                href="/submit"
                className="inline-flex items-center justify-center gap-1.5 text-sm text-slate-300 hover:text-white transition-colors"
              >
                Submit a project update <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </section>

        {/* Related links */}
        <section className="pt-4 border-t border-border/60">
          <p className="text-xs text-muted-foreground mb-4 uppercase tracking-widest font-medium">Related</p>
          <div className="flex flex-wrap gap-3">
            {[
              { href: "/corrections-policy", label: "Corrections Policy" },
              { href: "/about", label: "About BuiltEthiopia" },
              { href: "/submit", label: "Submit Project Update" },
            ].map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className="inline-flex items-center gap-1.5 text-sm px-4 py-2 rounded-full border border-border bg-muted/30 hover:bg-muted transition-colors text-foreground/80"
              >
                {label} <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            ))}
          </div>
        </section>

      </div>
    </div>
  );
}
