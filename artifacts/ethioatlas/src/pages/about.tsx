import { Linkedin, Mail, Globe, ChevronRight } from "lucide-react";
import { Link } from "wouter";

interface TeamMember {
  name: string;
  title: string;
  specialization?: string;
  bio: string[];
  role: "leadership" | "advisor";
  initials: string;
}

const TEAM: TeamMember[] = [
  {
    name: "Kalid Kayo",
    title: "Founder & Publisher",
    role: "leadership",
    initials: "KK",
    bio: [
      "Founder of BuiltEthiopia and responsible for the platform's vision, editorial direction, product development, research strategy, and long-term growth.",
      "Leads the development of BuiltEthiopia as Ethiopia's premier digital archive for infrastructure, urban development, investment, and public projects.",
    ],
  },
  {
    name: "Yared K. Senbeto",
    title: "Strategic Advisor",
    specialization: "Government Relations & Institutional Partnerships",
    role: "advisor",
    initials: "YS",
    bio: [
      "Provides strategic guidance on institutional engagement and supports collaboration with government agencies, public institutions, development organizations, and strategic partners.",
      "Advises on strengthening relationships that improve the accuracy, accessibility, and public value of development information.",
    ],
  },
];

const FUTURE_ROLES = [
  "Editor-in-Chief",
  "Managing Editor",
  "Research & Data Lead",
  "GIS & Mapping Advisor",
  "Photography & Media Lead",
  "Regional Correspondents",
  "Technology Advisor",
];

const WHAT_WE_COVER = [
  "Roads, bridges, and transport infrastructure",
  "Housing, urban development, and city planning",
  "Hospitals, schools, and public services",
  "Industrial parks and economic zones",
  "Energy, water, and utility projects",
  "Historical heritage and cultural sites",
  "Tourism assets and natural landmarks",
  "Investment opportunities and economic data",
  "Government institutions and public enterprises",
];

function SectionHeader({ label, title }: { label: string; title: string }) {
  return (
    <div className="mb-6">
      <div className="flex items-center gap-3 mb-2">
        <span className="w-1 h-5 bg-orange-500 rounded-full shrink-0" />
        <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">{label}</h2>
      </div>
      <h3 className="text-xl md:text-2xl font-serif font-bold text-foreground pl-4">{title}</h3>
    </div>
  );
}

function ProfileCard({ member }: { member: TeamMember }) {
  return (
    <div className="bg-card border border-border/60 rounded-2xl overflow-hidden hover:border-border transition-all duration-200">
      <div className="p-7">
        <div className="flex items-start gap-5 mb-5">
          <div className="w-16 h-16 rounded-full bg-slate-100 border border-border/60 flex items-center justify-center shrink-0">
            <span className="text-lg font-semibold text-slate-500 tracking-tight select-none">
              {member.initials}
            </span>
          </div>
          <div className="pt-1 flex-1 min-w-0">
            <h4 className="text-lg font-serif font-bold text-foreground leading-tight mb-0.5">
              {member.name}
            </h4>
            <p className="text-sm font-semibold text-orange-600">{member.title}</p>
            {member.specialization && (
              <p className="text-xs text-muted-foreground mt-0.5">{member.specialization}</p>
            )}
          </div>
        </div>
        <div className="space-y-3 mb-6">
          {member.bio.map((para, i) => (
            <p key={i} className="text-sm text-muted-foreground leading-relaxed">{para}</p>
          ))}
        </div>
        <div className="flex items-center justify-between pt-4 border-t border-border/60">
          <span className="text-[11px] font-medium uppercase tracking-widest text-muted-foreground/60">
            {member.role === "leadership" ? "Leadership" : "Advisory Board"}
          </span>
          <button
            disabled
            title="LinkedIn"
            className="p-1.5 rounded-md text-muted-foreground/30 cursor-not-allowed"
            aria-label="LinkedIn profile"
          >
            <Linkedin className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AboutPage() {
  const leadership = TEAM.filter((m) => m.role === "leadership");
  const advisors = TEAM.filter((m) => m.role === "advisor");

  return (
    <div className="min-h-screen bg-background">

      {/* ── Hero band ─────────────────────────────────────────────────── */}
      <div className="bg-slate-900 text-white">
        <div className="container max-w-5xl mx-auto px-6 py-16 md:py-20">
          <div className="flex items-center gap-2 text-slate-400 text-xs font-medium uppercase tracking-widest mb-6">
            <span className="w-5 h-px bg-slate-500" />
            The Platform
          </div>
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-serif font-bold text-white leading-tight mb-5 max-w-3xl">
            About BuiltEthiopia
          </h1>
          <p className="text-slate-300 text-base md:text-lg leading-relaxed max-w-2xl">
            Ethiopia's independent digital atlas — documenting infrastructure,
            development, heritage, and opportunity for citizens, institutions, investors,
            and the international community.
          </p>
          <p className="text-slate-400 text-sm md:text-base leading-relaxed max-w-2xl mt-4">
            BuiltEthiopia is a digital knowledge platform that documents Ethiopia's infrastructure,
            development, institutions, heritage, investment opportunities, and transformation through
            maps, verified data, and AI.
          </p>
        </div>
      </div>

      {/* ── Divider strip ─────────────────────────────────────────────── */}
      <div className="border-b border-border bg-muted/30">
        <div className="container max-w-5xl mx-auto px-6 py-4 flex flex-wrap gap-x-8 gap-y-2 text-xs text-muted-foreground">
          <span>Independent editorial platform</span>
          <span>·</span>
          <span>Ethiopia's national development archive</span>
          <span>·</span>
          <span>Open to institutional cooperation</span>
        </div>
      </div>

      <div className="container max-w-5xl mx-auto px-6 py-14 space-y-16">

        {/* ── 1. Our Mission ────────────────────────────────────────────── */}
        <section>
          <SectionHeader label="01 · Mission" title="Our Mission" />
          <div className="pl-4 space-y-3 text-muted-foreground text-sm md:text-base leading-relaxed max-w-2xl">
            <p>
              BuiltEthiopia's mission is to build and maintain a permanent, accurate, and
              publicly accessible record of Ethiopia's infrastructure, urban development,
              investment activity, and cultural heritage.
            </p>
            <p>
              We exist to ensure that the story of what is being built in Ethiopia —
              across all regions, sectors, and scales — is documented, searchable, and
              available to anyone who needs it.
            </p>
          </div>
        </section>

        {/* ── 2. Our Vision ────────────────────────────────────────────── */}
        <section>
          <SectionHeader label="02 · Vision" title="Our Vision" />
          <div className="pl-4 space-y-3 text-muted-foreground text-sm md:text-base leading-relaxed max-w-2xl">
            <p>
              We envision BuiltEthiopia as the definitive national knowledge base for
              Ethiopia's development — a resource that government institutions, researchers,
              investors, journalists, and citizens rely on as the most complete and
              trustworthy record of what is being built in the country.
            </p>
            <p>
              Over time, the platform will expand to cover every region, every sector,
              and every scale of development — from national megaprojects to community
              infrastructure — creating an unbroken archive of Ethiopia's transformation.
            </p>
          </div>
        </section>

        {/* ── 3. Why BuiltEthiopia Exists ──────────────────────────────── */}
        <section>
          <SectionHeader label="03 · Purpose" title="Why BuiltEthiopia Exists" />
          <div className="pl-4 space-y-3 text-muted-foreground text-sm md:text-base leading-relaxed max-w-2xl">
            <p>
              Ethiopia is one of the fastest-developing nations in Africa. Roads, housing
              projects, hospitals, industrial parks, and public institutions are being built
              at scale — but there has been no central, independent, and publicly accessible
              platform to document, organize, and present this activity.
            </p>
            <p>
              BuiltEthiopia was created to fill that gap. Our platform ensures that
              Ethiopia's development is visible — to its own citizens, to international
              investors and development partners, to researchers and historians, and to
              future generations who will inherit what is being built today.
            </p>
            <p>
              We operate with full editorial independence. We are not a government
              communications platform. We are not a promotional tool. We are a record — built
              to be accurate, lasting, and useful to everyone.
            </p>
          </div>
        </section>

        {/* ── 4. What We Cover ─────────────────────────────────────────── */}
        <section>
          <SectionHeader label="04 · Coverage" title="What We Cover" />
          <p className="text-muted-foreground text-sm md:text-base leading-relaxed mb-7 pl-4 max-w-2xl">
            BuiltEthiopia documents development across all major sectors of Ethiopian
            public and economic life.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pl-4">
            {WHAT_WE_COVER.map((item) => (
              <div key={item} className="flex items-center gap-3 py-3 px-4 rounded-lg border border-border/60 bg-card hover:border-border transition-colors">
                <ChevronRight className="h-3.5 w-3.5 text-orange-500 shrink-0" />
                <span className="text-sm text-foreground/90">{item}</span>
              </div>
            ))}
          </div>
        </section>

        {/* ── 5. Leadership & Advisors ─────────────────────────────────── */}
        <section>
          <SectionHeader label="05 · Team" title="Leadership & Advisors" />

          <p className="text-muted-foreground text-sm leading-relaxed mb-6 pl-4 max-w-2xl">
            BuiltEthiopia is being built as a long-term institutional platform. The people
            behind it are committed to accuracy, independence, and the public interest.
          </p>

          <div className="pl-4 space-y-8">
            {/* Leadership */}
            <div>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-4">Founding Team</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {leadership.map((m) => <ProfileCard key={m.name} member={m} />)}
              </div>
            </div>

            {/* Advisors */}
            <div>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-4">Advisory Board</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {advisors.map((m) => <ProfileCard key={m.name} member={m} />)}
              </div>
            </div>

            {/* Future roles */}
            <div className="rounded-2xl border border-border/60 bg-slate-50/50 p-6">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-3">Growing Team · Planned Roles</p>
              <div className="flex flex-wrap gap-2">
                {FUTURE_ROLES.map((role) => (
                  <span key={role} className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 bg-white border border-border/50 px-3 py-1.5 rounded-full">
                    <span className="w-1 h-1 rounded-full bg-slate-300" />
                    {role}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ── 6. Editorial Philosophy ───────────────────────────────────── */}
        <section>
          <SectionHeader label="06 · Editorial" title="Editorial Philosophy" />
          <div className="pl-4 space-y-4 text-muted-foreground text-sm md:text-base leading-relaxed max-w-2xl">
            <p>
              BuiltEthiopia maintains full editorial independence. Our content is not
              sponsored, commissioned, or controlled by any government institution, political
              party, donor, or commercial partner.
            </p>
            <p>
              We verify claims before publication. We clearly identify sources. We welcome
              official corrections and updates, and we process them transparently. When
              information changes, we update the record — and we note that we have done so.
            </p>
            <p>
              We believe that public infrastructure is a matter of public record. Every
              project documented on BuiltEthiopia represents public investment, public land,
              and public benefit — and citizens have a right to accurate, accessible
              information about it.
            </p>
            <p>
              Our editorial standards are modelled on those of established institutional
              knowledge platforms. We do not publish rumour, speculation, or unverified claims.
              We present what can be documented, and we are honest about the limits of what
              we know.
            </p>
          </div>
        </section>

        {/* ── 7. Institutional Partnerships ────────────────────────────── */}
        <section>
          <SectionHeader label="07 · Partnerships" title="Institutional Partnerships" />
          <div className="pl-4 space-y-4 text-muted-foreground text-sm md:text-base leading-relaxed max-w-2xl mb-8">
            <p>
              BuiltEthiopia works with government institutions, public enterprises,
              development organizations, universities, and other bodies that produce
              publicly shareable information about Ethiopia's development.
            </p>
            <p>
              Partnerships are editorial in nature — institutional partners share official,
              publicly available information that improves the accuracy and completeness
              of the national development record. BuiltEthiopia retains full editorial
              control over how that information is presented.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pl-4">
            {[
              { label: "Government Partnership", href: "/government", icon: Globe, desc: "Formal cooperation with ministries, agencies & public institutions", internal: true },
              { label: "Editorial Submissions", href: "mailto:editor@builtethiopia.com", icon: Mail, desc: "Submit project information, updates, or corrections", internal: false },
            ].map((c) => (
              c.internal
                ? <Link key={c.label} href={c.href as string} className="group bg-card border border-border/60 hover:border-orange-200 hover:bg-orange-50/30 rounded-xl p-5 transition-all duration-200 block">
                    <div className="flex items-start justify-between mb-3">
                      <span className="text-xs font-semibold text-orange-600 uppercase tracking-wider">{c.label}</span>
                      <c.icon className="h-4 w-4 text-muted-foreground/40 group-hover:text-orange-500 transition-colors" />
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">{c.desc}</p>
                  </Link>
                : <a key={c.label} href={c.href} className="group bg-card border border-border/60 hover:border-orange-200 hover:bg-orange-50/30 rounded-xl p-5 transition-all duration-200 block">
                    <div className="flex items-start justify-between mb-3">
                      <span className="text-xs font-semibold text-orange-600 uppercase tracking-wider">{c.label}</span>
                      <c.icon className="h-4 w-4 text-muted-foreground/40 group-hover:text-orange-500 transition-colors" />
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">{c.desc}</p>
                  </a>
            ))}
          </div>
        </section>

        {/* ── 8. Long-Term Vision ───────────────────────────────────────── */}
        <section>
          <SectionHeader label="08 · Future" title="Long-Term Vision" />
          <div className="rounded-2xl border border-border/60 bg-slate-50/50 p-8">
            <div className="space-y-4 text-muted-foreground text-sm md:text-base leading-relaxed max-w-2xl">
              <p>
                BuiltEthiopia is designed to grow over decades. Our long-term vision is a
                platform that serves not only today's citizens and institutions, but future
                historians, researchers, planners, and decision-makers who will rely on what
                is documented now.
              </p>
              <p>
                We are building toward complete national coverage — every region, every
                sector, every scale of development. We are building toward a verified,
                institutionally supported archive in which every project is documented with
                accurate data, official sources, imagery, and historical context.
              </p>
              <p>
                We are also building toward deeper institutional integration — a dedicated
                submission portal for government institutions, a verified organization
                directory, real-time data feeds, and structured partnerships with Ethiopia's
                universities and research institutions.
              </p>
              <p className="text-foreground font-medium">
                The goal is a platform that Ethiopia — and the world — can rely on as the
                authoritative, independent record of the country's development.
              </p>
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
          <a
            href="mailto:info@builtethiopia.com"
            className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            <Mail className="h-3.5 w-3.5" />
            info@builtethiopia.com
          </a>
        </div>
      </div>

    </div>
  );
}
