import { motion } from "framer-motion";
import { Mail, ExternalLink, ChevronRight } from "lucide-react";
import { Link } from "wouter";

const CHANNELS = [
  {
    id: "advisory",
    label: "Intelligence & Advisory",
    email: "info@builtethiopia.com",
    description:
      "For investors, developers, donors, consultants, and institutions seeking opportunity screening, briefing packs, research, site visits, or field support.",
    audience: [
      "Investor Briefings",
      "Site Visits",
      "Research & Data",
      "Custom Research",
    ],
    accent: "bg-amber-500",
    ring: "ring-amber-200",
  },
  {
    id: "government",
    label: "Government Relations",
    email: "government@builtethiopia.com",
    description:
      "For institutions seeking a selective research, evidence-sharing, or factual-clarification relationship with BuiltEthiopia.",
    audience: [
      "Federal Ministries",
      "Regional Governments",
      "City Administrations",
      "Public Enterprises",
      "Development Agencies",
    ],
    accent: "bg-orange-500",
    ring: "ring-orange-200",
  },
  {
    id: "editorial",
    label: "Editorial",
    email: "editor@builtethiopia.com",
    description:
      "For corrections to published records, sourcing questions, editorial complaints, and requests for updates to project or organization information. Please include the project name and specific claim in your message.",
    audience: [
      "Corrections & Disputes",
      "Source Queries",
      "Editorial Complaints",
      "Project Record Updates",
    ],
    accent: "bg-blue-600",
    ring: "ring-blue-200",
  },
  {
    id: "media",
    label: "Media",
    email: "media@builtethiopia.com",
    description:
      "For journalists, broadcasters, researchers, and documentary producers seeking background information, interview requests, platform data, or access to our media kit and press resources.",
    audience: [
      "Journalists & Broadcasters",
      "Academic Researchers",
      "Documentary Producers",
      "Interview Requests",
      "Press Enquiries",
    ],
    accent: "bg-slate-700",
    ring: "ring-slate-200",
  },
  {
    id: "general",
    label: "General Information",
    email: "info@builtethiopia.com",
    description:
      "For general questions about the platform, partnership enquiries not covered by the government relations channel, technical feedback, or any other matters not listed above.",
    audience: [
      "General Questions",
      "Technical Feedback",
      "Partnership Enquiries",
      "All Other Matters",
    ],
    accent: "bg-emerald-600",
    ring: "ring-emerald-200",
  },
];

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero */}
      <div className="bg-slate-900 text-white">
        <div className="container max-w-4xl mx-auto px-6 pt-12 pb-14">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="text-[11px] uppercase tracking-widest font-medium text-orange-400 mb-4">
              BuiltEthiopia · Contact
            </div>
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-serif font-bold text-white leading-tight mb-4">
              Contact Us
            </h1>
            <p className="text-slate-300 text-base md:text-lg leading-relaxed max-w-2xl">
              BuiltEthiopia maintains separate contact channels for government
              relations, editorial matters, media enquiries, and general
              information. Please use the most relevant channel for a timely
              response.
            </p>
          </motion.div>
        </div>
      </div>

      {/* Stats strip */}
      <div className="border-b border-border bg-muted/20">
        <div className="container max-w-4xl mx-auto px-6">
          <div className="flex flex-wrap items-center gap-x-8 gap-y-2 py-4 text-xs text-muted-foreground">
            <span>Response time: 2–5 business days</span>
            <span>·</span>
            <span>Government enquiries prioritized</span>
            <span>·</span>
            <span>All submissions treated in confidence</span>
          </div>
        </div>
      </div>

      {/* Channels */}
      <div className="container max-w-4xl mx-auto px-6 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {CHANNELS.map((ch, i) => (
            <motion.div
              key={ch.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07 }}
              className="bg-card border border-border/60 rounded-2xl overflow-hidden hover:border-border transition-all duration-200"
            >
              <div className={`h-1.5 ${ch.accent}`} />
              <div className="p-7">
                <div className="mb-4">
                  <p className="text-[11px] uppercase tracking-widest font-semibold text-muted-foreground mb-1">
                    {ch.label}
                  </p>
                  <a
                    href={`mailto:${ch.email}`}
                    className="inline-flex items-center gap-1.5 text-base font-semibold text-foreground hover:text-orange-600 transition-colors"
                  >
                    {ch.email}
                    <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                  </a>
                </div>

                <p className="text-sm text-muted-foreground leading-relaxed mb-5">
                  {ch.description}
                </p>

                <div className="flex flex-wrap gap-1.5">
                  {ch.audience.map((tag) => (
                    <span
                      key={tag}
                      className="text-[10px] font-medium text-muted-foreground bg-muted/60 border border-border/50 px-2.5 py-1 rounded-full"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="mt-5 pt-4 border-t border-border/40">
                  <a
                    href={`mailto:${ch.email}`}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-orange-600 hover:text-orange-700 transition-colors"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    Send email
                  </a>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Submit a project update CTA */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="mt-10 rounded-2xl bg-gradient-to-br from-slate-950 via-slate-900 to-zinc-900 px-8 py-10 text-white"
        >
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div>
              <h3 className="text-lg font-serif font-bold mb-2">
                Have evidence or a correction to share?
              </h3>
              <p className="text-slate-300 text-sm leading-relaxed max-w-md">
                Researchers, institutions, professionals, and members of the
                public can privately share source material or request a factual
                correction. BuiltEthiopia independently decides what enters the
                public record.
              </p>
            </div>
            <div className="flex flex-col gap-2 shrink-0">
              <Link
                href="/submit"
                className="inline-flex items-center gap-2 text-sm font-medium px-5 py-2.5 rounded-full bg-orange-500 text-white hover:bg-orange-400 transition-colors whitespace-nowrap"
              >
                Share Information
              </Link>
              <Link
                href="/government"
                className="inline-flex items-center justify-center gap-1.5 text-sm text-slate-300 hover:text-white transition-colors whitespace-nowrap"
              >
                Government Partnership <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </motion.div>

        {/* Related links */}
        <div className="mt-10 pt-6 border-t border-border/60">
          <p className="text-xs text-muted-foreground mb-4 uppercase tracking-widest font-medium">
            Related
          </p>
          <div className="flex flex-wrap gap-3">
            {[
              { href: "/editorial-policy", label: "Editorial Policy" },
              { href: "/corrections-policy", label: "Corrections Policy" },
              { href: "/press-kit", label: "Press Kit" },
              { href: "/media-kit", label: "Media Kit" },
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
        </div>
      </div>
    </div>
  );
}
