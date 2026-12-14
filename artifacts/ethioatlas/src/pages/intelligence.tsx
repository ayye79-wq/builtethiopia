import { Link } from "wouter";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BarChart3,
  Bell,
  Building2,
  Database,
  Download,
  FileCheck2,
  Filter,
  GitBranch,
  Map,
  ShieldCheck,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const CAPABILITIES = [
  {
    icon: FileCheck2,
    title: "Verified profiles",
    text: "Structured project and asset records with status, responsible institutions, dates, investment context, and traceable sources.",
  },
  {
    icon: GitBranch,
    title: "Relationship mapping",
    text: "See the organizations, infrastructure, destinations, and nearby projects that shape an opportunity.",
  },
  {
    icon: Filter,
    title: "Advanced screening",
    text: "Narrow the national database by region, sector, status, investment context, and development stage.",
  },
  {
    icon: BarChart3,
    title: "Regional and sector dashboards",
    text: "Turn individual records into patterns, comparisons, gaps, and decision-ready views.",
  },
  {
    icon: Download,
    title: "Reports and data",
    text: "Request curated briefing packs, source-document packages, comparisons, and downloadable data.",
  },
  {
    icon: Bell,
    title: "Change monitoring",
    text: "Planned alerts will flag material changes to projects, institutions, and investment opportunities.",
  },
];

const USERS = [
  [
    "Investors & developers",
    "Opportunity screening, market context, project pipelines, and site-visit preparation.",
  ],
  [
    "Development partners",
    "Geographic analysis, project inventories, implementation tracking, and investment-gap mapping.",
  ],
  [
    "Government institutions",
    "Project-monitoring views, institutional profiles, structured submissions, and custom reporting.",
  ],
  [
    "Professional firms",
    "Sector intelligence, institutional directories, market-entry research, and partnership signals.",
  ],
  [
    "Researchers",
    "Source-linked records, historical changes, datasets, and transparent methodology.",
  ],
];

export default function IntelligencePage() {
  return (
    <div className="min-h-screen bg-background">
      <section className="bg-slate-950 text-white">
        <div className="container mx-auto px-4 py-20 max-w-6xl">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-4xl"
          >
            <Badge className="mb-5 bg-primary/15 text-primary border border-primary/25">
              Professional intelligence layer
            </Badge>
            <h1 className="text-4xl md:text-6xl font-serif font-bold leading-tight mb-6">
              Understand what is being built, where, by whom, and at what stage.
            </h1>
            <p className="text-lg text-slate-300 max-w-3xl leading-relaxed mb-8">
              BuiltEthiopia turns scattered public information into structured,
              source-linked development and investment intelligence for people
              making real decisions.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/opportunity">
                <Button size="lg" className="rounded-full">
                  Screen opportunities <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <a href="mailto:hello@builtethiopia.com?subject=Professional%20Intelligence%20Enquiry">
                <Button
                  size="lg"
                  variant="outline"
                  className="rounded-full bg-transparent text-white border-white/25 hover:bg-white/10 hover:text-white"
                >
                  Request a briefing
                </Button>
              </a>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="container mx-auto px-4 py-16 max-w-6xl">
        <div className="grid lg:grid-cols-[0.8fr_1.2fr] gap-12 items-start">
          <div>
            <span className="text-xs uppercase tracking-widest text-primary font-semibold">
              Decision support
            </span>
            <h2 className="text-3xl font-serif font-bold mt-3 mb-4">
              More than a directory
            </h2>
            <p className="text-muted-foreground leading-relaxed">
              A directory tells you what exists. Development intelligence
              connects projects to geography, infrastructure, institutions,
              documents, implementation status, and practical next steps.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            {CAPABILITIES.map(({ icon: Icon, title, text }, i) => (
              <motion.div
                key={title}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                className="rounded-2xl border border-border/60 bg-card p-5"
              >
                <Icon className="h-5 w-5 text-primary mb-4" />
                <h3 className="font-semibold mb-2">{title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {text}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-muted/30 border-y border-border/50">
        <div className="container mx-auto px-4 py-16 max-w-6xl">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <Map className="h-6 w-6 text-primary mx-auto mb-4" />
            <h2 className="text-3xl font-serif font-bold mb-3">
              Built for five decision-making groups
            </h2>
            <p className="text-muted-foreground">
              The public atlas stays open. Professional products are shaped
              around the decisions these users need to make.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-3">
            {USERS.map(([title, text]) => (
              <div
                key={title}
                className="rounded-xl bg-background border border-border/50 p-5"
              >
                <Building2 className="h-4 w-4 text-primary mb-4" />
                <h3 className="font-semibold text-sm mb-2">{title}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 py-16 max-w-5xl">
        <div className="rounded-3xl bg-gradient-to-br from-slate-950 to-slate-900 text-white p-8 md:p-12 flex flex-col md:flex-row gap-8 md:items-center md:justify-between">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 text-emerald-400 text-xs uppercase tracking-widest font-semibold mb-3">
              <ShieldCheck className="h-4 w-4" />
              Independent information layer
            </div>
            <h2 className="text-2xl md:text-3xl font-serif font-bold mb-3">
              Evidence first. Editorial control stays with BuiltEthiopia.
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              BuiltEthiopia develops records through independent research,
              direct source relationships, and selective evidence-sharing.
              Outside parties cannot create, manage, or publish records; every
              claim remains subject to source review, verification, editorial
              approval, and periodic re-verification.
            </p>
          </div>
          <Link href="/editorial-policy">
            <Button
              variant="outline"
              className="rounded-full bg-transparent text-white border-white/25 hover:bg-white/10 hover:text-white shrink-0"
            >
              Review methodology
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
