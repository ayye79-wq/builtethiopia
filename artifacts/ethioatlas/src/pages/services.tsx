import { Link } from "wouter";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BriefcaseBusiness,
  Building2,
  ClipboardCheck,
  Compass,
  Handshake,
  MapPin,
  Plane,
  Search,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const SERVICES = [
  {
    icon: Search,
    title: "Investor intelligence",
    text: "Opportunity screening, market and competitor scans, project pipelines, and source-document packages.",
  },
  {
    icon: ClipboardCheck,
    title: "Project briefings",
    text: "Decision-ready profiles covering location, status, infrastructure context, institutions, and verified source material.",
  },
  {
    icon: Handshake,
    title: "Partner introductions",
    text: "Structured stakeholder mapping and introductions to relevant institutions, local partners, and professional services.",
  },
  {
    icon: MapPin,
    title: "Investor site visits",
    text: "Field visits designed around a specific project, destination, asset cluster, or investment thesis.",
  },
  {
    icon: Compass,
    title: "Field data collection",
    text: "On-the-ground observations, destination reviews, project documentation, and assignment-specific research support.",
  },
  {
    icon: Plane,
    title: "Business travel & MICE",
    text: "Travel, accommodation, local transport, meetings, conferences, and field logistics coordinated through Epic.",
  },
];

const JOURNEY = [
  "Discover a destination or opportunity",
  "Screen projects, infrastructure, institutions, and sources",
  "Request an investment briefing",
  "Plan meetings and a site visit",
  "Continue with evidence and local support",
];

export default function ServicesPage() {
  return (
    <div className="min-h-screen bg-background">
      <section className="relative overflow-hidden bg-slate-950 text-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(234,88,12,.2),transparent_38%)]" />
        <div className="container relative mx-auto px-4 py-20 max-w-6xl">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-4xl"
          >
            <Badge className="mb-5 bg-primary/15 text-primary border border-primary/25">
              Commercial services layer
            </Badge>
            <h1 className="text-4xl md:text-6xl font-serif font-bold leading-tight mb-6">
              Move from understanding Ethiopia to visiting, investing, and doing
              business.
            </h1>
            <p className="text-lg text-slate-300 max-w-3xl leading-relaxed mb-8">
              BuiltEthiopia provides the independent information layer. Epic
              Travel Agency serves as the preferred field and travel partner for
              relevant enquiries.
            </p>
            <div className="flex flex-wrap gap-3">
              <a href="mailto:hello@builtethiopia.com?subject=Advisory%20or%20Site%20Visit%20Enquiry">
                <Button size="lg" className="rounded-full">
                  Discuss an assignment <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </a>
              <Link href="/intelligence">
                <Button
                  size="lg"
                  variant="outline"
                  className="rounded-full bg-transparent text-white border-white/25 hover:bg-white/10 hover:text-white"
                >
                  View intelligence products
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="container mx-auto px-4 py-16 max-w-6xl">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <BriefcaseBusiness className="h-6 w-6 text-primary mx-auto mb-4" />
          <h2 className="text-3xl font-serif font-bold mb-3">
            Advisory and execution support
          </h2>
          <p className="text-muted-foreground">
            Services are scoped around the question, evidence required,
            locations involved, and the practical next step.
          </p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {SERVICES.map(({ icon: Icon, title, text }, i) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              className="rounded-2xl border border-border/60 bg-card p-6"
            >
              <Icon className="h-5 w-5 text-primary mb-5" />
              <h3 className="font-semibold text-lg mb-2">{title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {text}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="bg-muted/30 border-y border-border/50">
        <div className="container mx-auto px-4 py-16 max-w-5xl">
          <div className="mb-10">
            <span className="text-xs uppercase tracking-widest text-primary font-semibold">
              Demonstration journey
            </span>
            <h2 className="text-3xl font-serif font-bold mt-3">
              From opportunity discovery to a site visit
            </h2>
          </div>
          <div className="grid md:grid-cols-5 gap-3">
            {JOURNEY.map((step, i) => (
              <div
                key={step}
                className="relative rounded-xl bg-background border border-border/50 p-5"
              >
                <span className="text-xs font-bold text-primary">0{i + 1}</span>
                <p className="text-sm font-medium mt-5 leading-snug">{step}</p>
                {i < JOURNEY.length - 1 && (
                  <ArrowRight className="hidden md:block absolute -right-2.5 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground z-10" />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 py-16 max-w-5xl">
        <div className="grid md:grid-cols-2 gap-5">
          <div className="rounded-2xl border border-border/60 p-7">
            <Building2 className="h-5 w-5 text-primary mb-4" />
            <h3 className="font-serif font-bold text-xl mb-3">BuiltEthiopia</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Maintains the independent intelligence platform, verification
              standards, structured data, research products, and editorial
              control.
            </p>
          </div>
          <div className="rounded-2xl border border-border/60 p-7">
            <Users className="h-5 w-5 text-primary mb-4" />
            <h3 className="font-serif font-bold text-xl mb-3">
              Epic Travel Agency
            </h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Converts relevant enquiries into travel, meetings, site
              inspections, destination familiarization, business support, and
              field logistics. Epic does not own or control BuiltEthiopia's
              information layer.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
