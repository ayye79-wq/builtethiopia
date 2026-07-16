import { motion } from "framer-motion";
import { Link } from "wouter";
import { ChevronRight, Mail, Building2, MapPin, BarChart2, Globe, Shield, Users } from "lucide-react";

const WHAT_WE_COVER = [
  "Roads, highways, bridges, and transport corridors",
  "Urban development, city planning, and housing projects",
  "Hospitals, schools, and public infrastructure",
  "Industrial parks, economic zones, and manufacturing",
  "Energy, water, and utility infrastructure",
  "Ethiopian heritage sites and cultural preservation",
  "Tourism assets and national park development",
  "Investment opportunities and economic intelligence",
  "Government institutions and public enterprises",
  "Railway, airport, and logistics infrastructure",
];

const PLATFORM_MODULES = [
  {
    icon: Building2,
    name: "Projects Database",
    desc: "Structured records of Ethiopia's national development projects across all sectors and regions, each with location data, investment figures, status, milestones, and source documentation.",
  },
  {
    icon: Users,
    name: "Organization Directory",
    desc: "Verified directory of Ethiopian government ministries, agencies, public enterprises, and institutions, linked to their associated projects and development statistics.",
  },
  {
    icon: MapPin,
    name: "Interactive Development Map",
    desc: "Geospatial visualization of all documented projects across Ethiopia's 13 regions, filterable by category, status, and region.",
  },
  {
    icon: BarChart2,
    name: "National Dashboard",
    desc: "Real-time statistics derived from the project database — total investment, project counts, completion rates, and sector breakdowns.",
  },
  {
    icon: Globe,
    name: "Development Timelines",
    desc: "Historical milestone records for each project — from announcement through planning, construction, completion, and operational milestones.",
  },
  {
    icon: Shield,
    name: "Editorial Review",
    desc: "All published information is reviewed against official sources. Submissions from institutions enter a multi-stage editorial pipeline before publication.",
  },
];

const LEADERSHIP = [
  {
    name: "Kalid Kayo",
    title: "Founder & Publisher",
    initials: "KK",
    bio: "Founder of BuiltEthiopia and responsible for the platform's vision, editorial direction, product development, research strategy, and long-term growth. Leads the development of BuiltEthiopia as Ethiopia's premier digital archive for infrastructure, urban development, investment, and public projects.",
  },
  {
    name: "Yared K. Senbeto",
    title: "Strategic Advisor",
    sub: "Government Relations & Institutional Partnerships",
    initials: "YS",
    bio: "Provides strategic guidance on institutional engagement and supports collaboration with government agencies, public institutions, and development organizations. Advises on strengthening relationships that improve the accuracy, accessibility, and public value of development information.",
  },
];

const STATS = [
  { label: "Documented Projects", value: "100+" },
  { label: "Development Categories", value: "9" },
  { label: "Regions Covered", value: "13" },
  { label: "Organizations", value: "14+" },
];

export default function MediaKitPage() {
  return (
    <div className="min-h-screen bg-background">

      {/* Hero */}
      <div className="bg-slate-900 text-white">
        <div className="container max-w-5xl mx-auto px-6 pt-12 pb-14">
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
            <div className="text-[11px] uppercase tracking-widest font-medium text-orange-400 mb-4">
              BuiltEthiopia · Media Resources
            </div>
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-serif font-bold text-white leading-tight mb-4">
              Media Kit
            </h1>
            <p className="text-slate-300 text-base md:text-lg leading-relaxed max-w-2xl">
              Everything journalists, researchers, broadcasters, and development professionals
              need to understand and cover BuiltEthiopia.
            </p>
          </motion.div>
        </div>
      </div>

      {/* Stats strip */}
      <div className="border-b border-border bg-card">
        <div className="container max-w-5xl mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-border">
            {STATS.map((s) => (
              <div key={s.label} className="py-5 px-4 first:pl-0">
                <p className="text-2xl font-bold text-orange-600">{s.value}</p>
                <p className="text-[11px] text-muted-foreground uppercase tracking-widest font-medium mt-0.5">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="container max-w-5xl mx-auto px-6 py-14 space-y-16">

        {/* Mission */}
        <motion.section initial={{ opacity: 0, y: 8 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <div className="flex items-center gap-3 mb-2">
            <span className="w-1 h-5 bg-orange-500 rounded-full shrink-0" />
            <h2 className="text-[11px] font-semibold text-muted-foreground uppercase tracking-widest">01 · Mission</h2>
          </div>
          <div className="pl-4 max-w-3xl">
            <h3 className="text-xl md:text-2xl font-serif font-bold text-foreground mb-4">What is BuiltEthiopia?</h3>
            <div className="space-y-4 text-muted-foreground text-sm md:text-base leading-relaxed">
              <p>
                BuiltEthiopia is Ethiopia's AI-powered national development intelligence platform — a digital atlas
                that documents the country's infrastructure, urban development, industrial growth, heritage preservation,
                and investment activity.
              </p>
              <p>
                The platform maintains a structured, searchable, and publicly accessible record of Ethiopia's
                development trajectory, organized by project, organization, region, and sector. Every record is
                sourced from official government publications, credible reporting, and verified institutional data.
              </p>
            </div>
          </div>
        </motion.section>

        {/* Vision */}
        <motion.section initial={{ opacity: 0, y: 8 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <div className="flex items-center gap-3 mb-2">
            <span className="w-1 h-5 bg-orange-500 rounded-full shrink-0" />
            <h2 className="text-[11px] font-semibold text-muted-foreground uppercase tracking-widest">02 · Vision</h2>
          </div>
          <div className="pl-4 max-w-3xl">
            <h3 className="text-xl md:text-2xl font-serif font-bold text-foreground mb-4">Long-Term Vision</h3>
            <div className="rounded-2xl border border-border/60 bg-slate-50/50 p-6 text-sm md:text-base text-muted-foreground leading-relaxed space-y-3">
              <p>
                BuiltEthiopia is designed to grow over decades — a platform that serves today's citizens and
                institutions as well as future historians, researchers, planners, and decision-makers who will
                rely on what is documented now.
              </p>
              <p className="text-foreground font-medium">
                The goal is a platform that Ethiopia — and the world — can rely on as the authoritative,
                independent record of the country's development.
              </p>
            </div>
          </div>
        </motion.section>

        {/* What we cover */}
        <motion.section initial={{ opacity: 0, y: 8 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <div className="flex items-center gap-3 mb-2">
            <span className="w-1 h-5 bg-orange-500 rounded-full shrink-0" />
            <h2 className="text-[11px] font-semibold text-muted-foreground uppercase tracking-widest">03 · Coverage</h2>
          </div>
          <div className="pl-4">
            <h3 className="text-xl md:text-2xl font-serif font-bold text-foreground mb-5">What We Cover</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-w-2xl">
              {WHAT_WE_COVER.map((item) => (
                <div key={item} className="flex items-start gap-2.5 text-sm text-muted-foreground">
                  <ChevronRight className="h-4 w-4 text-orange-500 shrink-0 mt-0.5" />
                  {item}
                </div>
              ))}
            </div>
          </div>
        </motion.section>

        {/* Platform modules */}
        <motion.section initial={{ opacity: 0, y: 8 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <div className="flex items-center gap-3 mb-2">
            <span className="w-1 h-5 bg-orange-500 rounded-full shrink-0" />
            <h2 className="text-[11px] font-semibold text-muted-foreground uppercase tracking-widest">04 · Platform</h2>
          </div>
          <div className="pl-4">
            <h3 className="text-xl md:text-2xl font-serif font-bold text-foreground mb-5">Platform Modules</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {PLATFORM_MODULES.map((mod) => {
                const Icon = mod.icon;
                return (
                  <div key={mod.name} className="bg-card border border-border/60 rounded-xl p-5">
                    <div className="flex items-center gap-2.5 mb-3">
                      <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                        <Icon className="h-4 w-4 text-primary" />
                      </div>
                      <h4 className="text-sm font-semibold text-foreground">{mod.name}</h4>
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">{mod.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </motion.section>

        {/* Editorial standards */}
        <motion.section initial={{ opacity: 0, y: 8 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <div className="flex items-center gap-3 mb-2">
            <span className="w-1 h-5 bg-orange-500 rounded-full shrink-0" />
            <h2 className="text-[11px] font-semibold text-muted-foreground uppercase tracking-widest">05 · Editorial Standards</h2>
          </div>
          <div className="pl-4 max-w-3xl">
            <h3 className="text-xl md:text-2xl font-serif font-bold text-foreground mb-4">Editorial Standards</h3>
            <div className="space-y-3 text-sm md:text-base text-muted-foreground leading-relaxed">
              <p>
                All information published on BuiltEthiopia is sourced from verifiable official or credible public
                sources. BuiltEthiopia operates independently of government, commercial, and political influence.
              </p>
              <p>
                Submissions from institutions enter a structured editorial pipeline: Submitted → Under Review →
                Approved → Published. Errors are corrected transparently and dated. Our full editorial and
                corrections policies are published on the platform.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 mt-5">
              <Link href="/editorial-policy" className="inline-flex items-center gap-1.5 text-sm font-medium text-orange-600 hover:text-orange-700 transition-colors">
                Editorial Policy <ChevronRight className="h-3.5 w-3.5" />
              </Link>
              <Link href="/corrections-policy" className="inline-flex items-center gap-1.5 text-sm font-medium text-orange-600 hover:text-orange-700 transition-colors">
                Corrections Policy <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </motion.section>

        {/* Leadership */}
        <motion.section initial={{ opacity: 0, y: 8 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <div className="flex items-center gap-3 mb-2">
            <span className="w-1 h-5 bg-orange-500 rounded-full shrink-0" />
            <h2 className="text-[11px] font-semibold text-muted-foreground uppercase tracking-widest">06 · Leadership</h2>
          </div>
          <div className="pl-4">
            <h3 className="text-xl md:text-2xl font-serif font-bold text-foreground mb-5">Leadership</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {LEADERSHIP.map((person) => (
                <div key={person.name} className="bg-card border border-border/60 rounded-2xl p-6">
                  <div className="flex items-start gap-4 mb-4">
                    <div className="w-12 h-12 rounded-full bg-slate-100 border border-border/60 flex items-center justify-center shrink-0">
                      <span className="text-sm font-semibold text-slate-500">{person.initials}</span>
                    </div>
                    <div>
                      <h4 className="font-serif font-bold text-foreground">{person.name}</h4>
                      <p className="text-sm font-semibold text-orange-600">{person.title}</p>
                      {"sub" in person && person.sub && (
                        <p className="text-xs text-muted-foreground mt-0.5">{person.sub}</p>
                      )}
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed">{person.bio}</p>
                </div>
              ))}
            </div>
          </div>
        </motion.section>

        {/* Contact */}
        <section className="rounded-2xl bg-gradient-to-br from-slate-950 via-slate-900 to-zinc-900 px-8 py-10 text-white">
          <h3 className="text-lg font-serif font-bold mb-2">Media Contact</h3>
          <p className="text-slate-300 text-sm leading-relaxed mb-5 max-w-md">
            For interview requests, research enquiries, platform data, and press resources, contact our media team.
          </p>
          <div className="flex flex-wrap gap-3">
            <a href="mailto:media@builtethiopia.com" className="inline-flex items-center gap-2 text-sm font-medium px-5 py-2.5 rounded-full bg-orange-500 text-white hover:bg-orange-400 transition-colors">
              <Mail className="h-4 w-4" /> media@builtethiopia.com
            </a>
            <Link href="/press-kit" className="inline-flex items-center gap-2 text-sm font-medium px-5 py-2.5 rounded-full border border-white/20 text-white hover:bg-white/10 transition-colors">
              Press Kit <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
        </section>

      </div>
    </div>
  );
}
