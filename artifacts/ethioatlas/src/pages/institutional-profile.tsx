import { useState, type ComponentType } from "react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import {
  Download, Building2, Globe, Mail, FileText, ShieldCheck, BookOpen,
  Users, MapPin, BarChart3, Layers, Database, Award, ChevronRight,
  Loader2,
} from "lucide-react";

// Addis Ababa CBD skyline — Wikimedia Commons, CC BY-SA
const COVER_IMG = "/images/addis-aerial.webp";
const COVER_IMG_SM = "/images/addis-aerial-sm.webp";

type PdfModule = {
  PDFDownloadLink: ComponentType<any>;
  InstitutionalProfileDocument: ComponentType<any>;
};

function PdfDownloadButton({ variant = "hero" }: { variant?: "hero" | "cta" }) {
  const [pdf, setPdf] = useState<PdfModule | null>(null);
  const [preparing, setPreparing] = useState(false);

  async function handleClick() {
    if (pdf) return;
    setPreparing(true);
    const [renderer, doc] = await Promise.all([
      import("@react-pdf/renderer"),
      import("@/components/pdf/InstitutionalProfilePDF"),
    ]);
    setPdf({
      PDFDownloadLink: renderer.PDFDownloadLink,
      InstitutionalProfileDocument: doc.InstitutionalProfileDocument,
    });
    setPreparing(false);
  }

  const heroClass = "inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-primary hover:bg-primary/90 text-white font-semibold text-sm transition-all shadow-lg shadow-primary/25 disabled:opacity-70 disabled:cursor-wait";
  const ctaClass = "inline-flex items-center gap-2.5 px-6 py-3 rounded-xl bg-primary hover:bg-primary/90 text-white font-semibold text-sm transition-all disabled:opacity-70 disabled:cursor-wait";
  const className = variant === "hero" ? heroClass : ctaClass;

  if (!pdf) {
    return (
      <button onClick={handleClick} disabled={preparing} className={className}>
        {preparing
          ? <><Loader2 className="h-4 w-4 animate-spin" /> Preparing PDF…</>
          : <><Download className="h-4 w-4" /> Download Institutional Profile (PDF)</>
        }
      </button>
    );
  }

  const { PDFDownloadLink, InstitutionalProfileDocument } = pdf;

  return (
    <PDFDownloadLink
      document={<InstitutionalProfileDocument baseUrl={window.location.origin} />}
      fileName="BuiltEthiopia-Institutional-Profile-v1.0.pdf"
    >
      {({ loading }: { loading: boolean }) => (
        <button disabled={!!loading} className={className}>
          {loading
            ? <><Loader2 className="h-4 w-4 animate-spin" /> Preparing PDF…</>
            : <><Download className="h-4 w-4" /> Download Institutional Profile (PDF)</>
          }
        </button>
      )}
    </PDFDownloadLink>
  );
}

const PLATFORM_MODULES = [
  { icon: Database,    label: "National Projects Database",        desc: "113+ development projects documented across 13 regions" },
  { icon: Building2,  label: "Organization Directory",             desc: "Federal ministries, public enterprises, and institutions" },
  { icon: MapPin,     label: "Interactive Development Map",        desc: "Geo-coded project markers with category filtering" },
  { icon: BarChart3,  label: "National Development Dashboard",     desc: "Live statistics, completion rates, and regional breakdowns" },
  { icon: Layers,     label: "Development Timeline",               desc: "Chronological history of Ethiopia's transformation" },
  { icon: FileText,   label: "Document Library",                   desc: "Official plans, reports, and publications" },
  { icon: Globe,      label: "Media Centre",                       desc: "Press releases, photography, and video resources" },
  { icon: ShieldCheck,label: "Verification System",               desc: "Five-tier verification: Official, Verified, Community, Research, Archived" },
  { icon: Users,      label: "Government Partnership Portal",      desc: "Institutional submission and collaboration gateway" },
  { icon: Award,      label: "Annual Development Report",          desc: "Yearly synthesis of Ethiopia's documented progress" },
  { icon: BookOpen,   label: "Institutional Submission Portal",    desc: "Editorial pipeline for government-sourced information" },
  { icon: Globe,      label: "AI Development Assistant",          desc: "Conversational guide powered by the project database" },
];

const SECTORS = [
  "Roads and Transportation", "Railways", "Airports",
  "Housing Developments", "Hospitals and Healthcare", "Schools and Universities",
  "Parks and Public Spaces", "Energy and Utilities", "Industrial Parks",
  "Tourism Projects", "Government Buildings", "Smart City Initiatives",
  "Water and Sanitation", "Environmental Projects",
];

const PRINCIPLES = [
  { title: "Accuracy",      body: "Information is reviewed before publication whenever possible. Factual claims are supported by identifiable sources." },
  { title: "Verification",  body: "Sources are clearly identified and verification status is displayed on every project record. Each entry carries an explicit verification level." },
  { title: "Transparency",  body: "Corrections are welcomed and editorial changes are documented. Public correction and editorial policies are available at all times." },
  { title: "Independence",  body: "Editorial decisions remain independent while encouraging institutional collaboration. BuiltEthiopia does not accept payment for editorial placement." },
  { title: "Public Record", body: "The platform exists to preserve Ethiopia's development history in an organized and accessible format, serving the public interest." },
];

const TEAM = [
  {
    initials: "KK",
    name: "Kalid Kayo",
    title: "Founder & Publisher",
    spec: "",
    bio: "Founder of BuiltEthiopia and responsible for the platform's vision, editorial direction, product development, research strategy, and long-term growth. Leads the development of BuiltEthiopia as Ethiopia's premier digital archive for infrastructure, urban development, investment, and public projects.",
  },
  {
    initials: "YS",
    name: "Yared K. Senbeto",
    title: "Strategic Advisor",
    spec: "Government Relations & Institutional Partnerships",
    bio: "Provides strategic guidance on institutional engagement and supports collaboration with government agencies, public institutions, development organizations, and strategic partners. Advises on strengthening relationships that improve the accuracy, accessibility, and public value of development information.",
  },
];

const CONTACT = [
  { label: "Government Relations", value: "government@builtethiopia.com", sub: "Institutional partnerships & submissions" },
  { label: "Editorial",            value: "editor@builtethiopia.com",      sub: "Editorial queries & corrections" },
  { label: "Media",                value: "media@builtethiopia.com",        sub: "Press requests & media resources" },
  { label: "General Information",  value: "info@builtethiopia.com",         sub: "General inquiries" },
];

const PARTNERS = [
  "Federal Ministries", "Regional Governments", "City Administrations", "Public Enterprises",
  "Universities and Research Institutions", "Development Agencies", "Investment Authorities", "International Organizations",
];

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 mb-3">
      <span className="w-1 h-5 bg-primary rounded-full shrink-0" />
      <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground">{children}</span>
    </div>
  );
}

function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="text-2xl md:text-3xl font-serif font-bold text-foreground mb-6 pl-4">{children}</h2>
  );
}

export default function InstitutionalProfilePage() {
  return (
    <div className="min-h-screen bg-background">

      {/* ── Hero ─────────────────────────────────────────────────────── */}
      <div className="relative overflow-hidden bg-slate-950 text-white">
        <img
          src={COVER_IMG}
          srcSet={`${COVER_IMG_SM} 960w, ${COVER_IMG} 1920w`}
          sizes="100vw"
          alt="Ethiopia development infrastructure"
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover opacity-20"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950/80 via-slate-950/60 to-slate-950" />

        <div className="relative container max-w-4xl mx-auto px-4 py-20 md:py-28">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/20 border border-primary/30 text-primary text-[11px] font-semibold tracking-widest uppercase mb-6">
              <FileText className="h-3 w-3" /> Official Document
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-serif font-bold leading-tight mb-4">
              Institutional Profile
            </h1>
            <p className="text-lg text-slate-300 mb-3 max-w-xl leading-relaxed">
              BuiltEthiopia — Ethiopia's Digital Atlas of Development &amp; Heritage
            </p>
            <p className="text-sm text-slate-500 mb-10">Document Version 1.0 · June 2026</p>

            {/* Download button */}
            <PdfDownloadButton variant="hero" />

            <p className="text-xs text-slate-600 mt-3">
              Professional institutional document · 9 pages · Suitable for printing or official correspondence
            </p>
          </motion.div>
        </div>

        {/* Bottom fade */}
        <div className="h-12 bg-gradient-to-b from-transparent to-background relative z-10" />
      </div>

      {/* ── Prepared For ────────────────────────────────────────────── */}
      <div className="border-b border-border/40 bg-muted/30">
        <div className="container max-w-4xl mx-auto px-4 py-5">
          <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground text-center mb-3">
            Prepared For
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            {["Government Institutions","Public Enterprises","Development Partners",
              "Universities","Investors","Embassies","Media Organizations"].map(t => (
              <span key={t} className="text-xs px-3 py-1.5 rounded-full border border-border bg-background text-foreground/70 font-medium">
                {t}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="container max-w-4xl mx-auto px-4 py-16 space-y-20">

        {/* ── Introduction ────────────────────────────────────────────── */}
        <motion.section initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <SectionLabel>Introduction</SectionLabel>
          <SectionHeading>Documenting Ethiopia's Development</SectionHeading>
          <div className="pl-4 space-y-4 text-muted-foreground leading-relaxed">
            <p>
              BuiltEthiopia is an independent digital platform dedicated to documenting Ethiopia's
              infrastructure, public development, investment projects, urban transformation, and
              national progress. Our mission is to create a reliable, organized, and searchable
              public record of Ethiopia's development — preserving today's progress for future
              generations while improving public access to accurate information.
            </p>
            <p>
              Development information is often fragmented across press releases, government websites,
              news articles, and social media. BuiltEthiopia brings this information together into
              one structured platform, allowing users to explore projects, organizations, regions,
              timelines, and official documents in a single place.
            </p>
            <p>
              By preserving development information in an organized and searchable format,
              BuiltEthiopia contributes to transparency, historical documentation, research,
              investment awareness, and public engagement.
            </p>
          </div>
        </motion.section>

        {/* ── Mission & Vision ────────────────────────────────────────── */}
        <motion.section initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="rounded-2xl bg-slate-950 text-white p-8">
              <div className="w-8 h-1 bg-primary rounded mb-5" />
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-primary mb-3">Mission</p>
              <p className="font-serif text-xl font-bold leading-snug mb-4">Our Mission</p>
              <p className="text-slate-300 text-sm leading-relaxed">
                To organize Ethiopia's development information into one trusted digital platform
                that promotes transparency, accessibility, historical preservation, and public awareness.
              </p>
            </div>
            <div className="rounded-2xl border border-border bg-card p-8">
              <div className="w-8 h-1 bg-primary rounded mb-5" />
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-primary mb-3">Vision</p>
              <p className="font-serif text-xl font-bold leading-snug mb-4">Our Vision</p>
              <p className="text-muted-foreground text-sm leading-relaxed">
                To become Ethiopia's leading digital archive for infrastructure, investment, urban
                development, and public projects — connecting government institutions, development
                partners, researchers, investors, journalists, and citizens through reliable information.
              </p>
            </div>
          </div>
        </motion.section>

        {/* ── What We Cover ───────────────────────────────────────────── */}
        <motion.section initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <SectionLabel>Scope of Coverage</SectionLabel>
          <SectionHeading>What We Cover</SectionHeading>
          <div className="pl-4 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5">
            {SECTORS.map(s => (
              <div key={s} className="flex items-center gap-2 text-sm text-foreground/80 py-2 px-3 rounded-lg bg-muted/40 border border-border/40">
                <ChevronRight className="h-3.5 w-3.5 text-primary shrink-0" />
                {s}
              </div>
            ))}
          </div>
        </motion.section>

        {/* ── Platform Overview ────────────────────────────────────────── */}
        <motion.section initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <SectionLabel>Platform</SectionLabel>
          <SectionHeading>Core Platform Modules</SectionHeading>
          <p className="pl-4 text-muted-foreground mb-8 leading-relaxed">
            BuiltEthiopia has been designed as a long-term institutional platform rather than a
            traditional news website. Twelve integrated modules serve different user groups —
            government institutions, researchers, investors, journalists, and the general public.
          </p>
          <div className="grid md:grid-cols-2 gap-3 pl-4">
            {PLATFORM_MODULES.map(({ icon: Icon, label, desc }) => (
              <div key={label} className="flex items-start gap-4 p-4 rounded-xl border border-border/60 bg-card hover:border-primary/30 transition-colors">
                <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                  <Icon className="h-4.5 w-4.5 text-primary" style={{ width: "18px", height: "18px" }} />
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground mb-0.5">{label}</p>
                  <p className="text-xs text-muted-foreground leading-relaxed">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </motion.section>

        {/* ── Editorial Principles ─────────────────────────────────────── */}
        <motion.section initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <SectionLabel>Editorial Standards</SectionLabel>
          <SectionHeading>Editorial Principles</SectionHeading>
          <div className="pl-4 space-y-4">
            {PRINCIPLES.map(({ title, body }) => (
              <div key={title} className="flex gap-5 p-5 rounded-xl border border-border/60 bg-card">
                <div className="w-1 bg-primary rounded-full shrink-0" />
                <div>
                  <p className="font-semibold text-foreground mb-1.5">{title}</p>
                  <p className="text-sm text-muted-foreground leading-relaxed">{body}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="pl-4 mt-6 text-sm text-muted-foreground">
            Full policies available at{" "}
            <Link href="/editorial-policy" className="text-primary hover:underline">Editorial Policy</Link>
            {" "}and{" "}
            <Link href="/corrections-policy" className="text-primary hover:underline">Corrections Policy</Link>.
          </div>
        </motion.section>

        {/* ── Institutional Collaboration ──────────────────────────────── */}
        <motion.section initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <SectionLabel>Partnerships</SectionLabel>
          <SectionHeading>Institutional Collaboration</SectionHeading>
          <div className="pl-4 space-y-5 text-muted-foreground leading-relaxed mb-8">
            <p>
              BuiltEthiopia welcomes collaboration with government institutions, public enterprises,
              and development organizations. Institutional partners contribute to the accuracy,
              completeness, and authority of the platform's public record.
            </p>
            <p>
              Every submission undergoes editorial review before publication. BuiltEthiopia does not
              publish unverified or promotional content. Institutional collaboration is based on
              shared interest in accurate, accessible public information.
            </p>
          </div>

          <div className="pl-4 grid md:grid-cols-2 gap-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-4">Eligible Partners</p>
              <div className="space-y-2">
                {PARTNERS.map(p => (
                  <div key={p} className="flex items-center gap-2.5 text-sm text-foreground/80">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
                    {p}
                  </div>
                ))}
              </div>
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-4">What Institutions Can Share</p>
              <div className="space-y-2">
                {["Project Updates","Press Releases","Reports and Publications","Maps and GIS Data",
                  "Official Documents","Statistics and Data","Photographs","Public Announcements"].map(p => (
                  <div key={p} className="flex items-center gap-2.5 text-sm text-foreground/80">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
                    {p}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="pl-4 mt-8">
            <Link href="/government" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary text-white text-sm font-medium hover:bg-primary/90 transition-colors">
              <Building2 className="h-4 w-4" /> Visit Government Partnership Portal
            </Link>
          </div>
        </motion.section>

        {/* ── Leadership ───────────────────────────────────────────────── */}
        <motion.section initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <SectionLabel>Leadership</SectionLabel>
          <SectionHeading>Leadership &amp; Advisory</SectionHeading>
          <div className="pl-4 grid md:grid-cols-2 gap-5">
            {TEAM.map(m => (
              <div key={m.name} className="rounded-2xl border border-border bg-card p-7">
                <div className="flex items-start gap-4 mb-5">
                  <div className="w-14 h-14 rounded-full bg-slate-950 flex items-center justify-center shrink-0">
                    <span className="text-white font-bold text-lg">{m.initials}</span>
                  </div>
                  <div className="pt-0.5">
                    <p className="font-serif font-bold text-lg text-foreground leading-tight">{m.name}</p>
                    <p className="text-sm font-semibold text-primary mt-0.5">{m.title}</p>
                    {m.spec && <p className="text-xs text-muted-foreground mt-0.5">{m.spec}</p>}
                  </div>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">{m.bio}</p>
              </div>
            ))}
          </div>
        </motion.section>

        {/* ── Contact ──────────────────────────────────────────────────── */}
        <motion.section initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <SectionLabel>Contact</SectionLabel>
          <SectionHeading>Contact Information</SectionHeading>
          <div className="pl-4 grid sm:grid-cols-2 gap-4 mb-10">
            {CONTACT.map(c => (
              <a key={c.label} href={`mailto:${c.value}`}
                className="flex items-start gap-4 p-5 rounded-xl border border-border bg-card hover:border-primary/30 transition-colors group">
                <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 mt-0.5 group-hover:bg-primary/20 transition-colors">
                  <Mail className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1">{c.label}</p>
                  <p className="text-sm font-semibold text-primary">{c.value}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{c.sub}</p>
                </div>
              </a>
            ))}
          </div>

          {/* Invitation */}
          <div className="rounded-2xl bg-slate-950 text-white p-8">
            <div className="w-8 h-1 bg-primary rounded mb-5" />
            <h3 className="font-serif text-xl font-bold mb-4">An Invitation to Collaborate</h3>
            <p className="text-slate-300 text-sm leading-relaxed mb-4">
              BuiltEthiopia respectfully invites government institutions, public enterprises,
              universities, development partners, and other organizations to collaborate by sharing
              publicly available development information.
            </p>
            <p className="text-slate-400 text-sm leading-relaxed mb-6">
              Together, we can create a comprehensive and lasting digital record of Ethiopia's
              development — one that serves policymakers, researchers, investors, journalists,
              and citizens for generations to come.
            </p>
            <Link href="/government"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-white/20 text-white text-sm font-medium hover:bg-white/10 transition-colors">
              <Building2 className="h-4 w-4" /> Begin Institutional Collaboration
            </Link>
          </div>
        </motion.section>

        {/* ── Download CTA ─────────────────────────────────────────────── */}
        <motion.section initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <div className="rounded-2xl border border-primary/20 bg-primary/5 p-8 text-center">
            <FileText className="h-8 w-8 text-primary mx-auto mb-4" />
            <h3 className="font-serif text-xl font-bold text-foreground mb-2">Download the Institutional Profile</h3>
            <p className="text-muted-foreground text-sm mb-6 max-w-md mx-auto">
              Professional PDF document — 9 pages, suitable for printing or attaching to official
              correspondence with government, investment, and development partners.
            </p>
            <PdfDownloadButton variant="cta" />
          </div>
        </motion.section>

      </div>
    </div>
  );
}
