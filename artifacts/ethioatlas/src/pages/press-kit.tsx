import { motion } from "framer-motion";
import { Link } from "wouter";
import { Mail, Image, FileText, ChevronRight, Download } from "lucide-react";

const BRAND_COLORS = [
  { name: "Primary Orange", hex: "#E8651A", className: "bg-orange-500" },
  { name: "Dark Navy", hex: "#0F172A", className: "bg-slate-900" },
  { name: "White", hex: "#FFFFFF", className: "bg-white border border-border" },
  { name: "Slate", hex: "#475569", className: "bg-slate-500" },
];

const SCREENSHOTS = [
  { label: "Home", desc: "Hero section with full-screen dark background, serif headline, and CTA buttons" },
  { label: "Projects Database", desc: "Filterable grid of development projects with category chips and status badges" },
  { label: "Interactive Map", desc: "Color-coded project map with regional filter and marker popups" },
  { label: "National Dashboard", desc: "Dark institutional stats dashboard with investment totals and project counts" },
  { label: "Project Profile", desc: "Individual project page with before/after image slider and development timeline" },
  { label: "Organization Directory", desc: "Directory of Ethiopian government institutions linked to project records" },
];

export default function PressKitPage() {
  return (
    <div className="min-h-screen bg-background">

      {/* Hero */}
      <div className="bg-slate-900 text-white">
        <div className="container max-w-5xl mx-auto px-6 pt-12 pb-14">
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
            <div className="text-[11px] uppercase tracking-widest font-medium text-orange-400 mb-4">
              BuiltEthiopia · Press Resources
            </div>
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-serif font-bold text-white leading-tight mb-4">
              Press Kit
            </h1>
            <p className="text-slate-300 text-base md:text-lg leading-relaxed max-w-2xl">
              Brand assets, founder biography, platform overview, and media contact
              information for journalists and media organisations.
            </p>
            <div className="mt-6">
              <a
                href="mailto:hello@builtethiopia.com"
                className="inline-flex items-center gap-2 text-sm font-medium px-5 py-2.5 rounded-full bg-orange-500 text-white hover:bg-orange-400 transition-colors"
              >
                <Mail className="h-4 w-4" />
                hello@builtethiopia.com
              </a>
            </div>
          </motion.div>
        </div>
      </div>

      <div className="container max-w-5xl mx-auto px-6 py-14 space-y-16">

        {/* Platform overview */}
        <motion.section initial={{ opacity: 0, y: 8 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <div className="flex items-center gap-3 mb-2">
            <span className="w-1 h-5 bg-orange-500 rounded-full shrink-0" />
            <h2 className="text-[11px] font-semibold text-muted-foreground uppercase tracking-widest">01 · Overview</h2>
          </div>
          <div className="pl-4 max-w-3xl">
            <h3 className="text-xl md:text-2xl font-serif font-bold text-foreground mb-4">Platform Overview</h3>
            <div className="space-y-4 text-sm md:text-base text-muted-foreground leading-relaxed">
              <p>
                <strong className="text-foreground">BuiltEthiopia</strong> is Ethiopia's AI-powered national
                development intelligence platform — a digital atlas that documents the country's infrastructure
                projects, urban development, industrial growth, heritage sites, and investment activity.
              </p>
              <p>
                The platform combines a structured project database, interactive geospatial map, organizational
                directory, development timelines, and a national dashboard into a single institutional-grade
                resource accessible to citizens, government, investors, and the international community.
              </p>
              <p>
                Launched to address the lack of a comprehensive, publicly accessible record of Ethiopia's
                development, BuiltEthiopia applies editorial standards drawn from journalism and institutional
                publishing — every record is sourced, reviewed, and maintained as a living document.
              </p>
            </div>
          </div>
        </motion.section>

        {/* Founder bio */}
        <motion.section initial={{ opacity: 0, y: 8 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <div className="flex items-center gap-3 mb-2">
            <span className="w-1 h-5 bg-orange-500 rounded-full shrink-0" />
            <h2 className="text-[11px] font-semibold text-muted-foreground uppercase tracking-widest">02 · Founder</h2>
          </div>
          <div className="pl-4">
            <h3 className="text-xl md:text-2xl font-serif font-bold text-foreground mb-5">Founder Biography</h3>
            <div className="bg-card border border-border/60 rounded-2xl p-8 max-w-3xl">
              <div className="flex items-start gap-5 mb-5">
                <div className="w-16 h-16 rounded-full bg-slate-100 border border-border/60 flex items-center justify-center shrink-0">
                  <span className="text-lg font-semibold text-slate-500">KK</span>
                </div>
                <div>
                  <h4 className="text-xl font-serif font-bold text-foreground mb-0.5">Kalid Kayo</h4>
                  <p className="text-sm font-semibold text-orange-600">Founder & Publisher, BuiltEthiopia</p>
                </div>
              </div>
              <div className="space-y-3 text-sm md:text-base text-muted-foreground leading-relaxed">
                <p>
                  Kalid Kayo is the founder and publisher of BuiltEthiopia, responsible for the platform's vision,
                  editorial direction, product development, research strategy, and long-term growth.
                </p>
                <p>
                  Kayo leads the development of BuiltEthiopia as Ethiopia's premier digital archive for
                  infrastructure, urban development, investment, and public projects — a platform designed to
                  serve citizens, government institutions, investors, and the international community for decades.
                </p>
              </div>
              <div className="mt-5 pt-4 border-t border-border/40">
                <a
                  href="mailto:hello@builtethiopia.com"
                  className="text-sm text-orange-600 hover:text-orange-700 transition-colors font-medium"
                >
                  Request interview or additional biography → hello@builtethiopia.com
                </a>
              </div>
            </div>
          </div>
        </motion.section>

        {/* Brand assets */}
        <motion.section initial={{ opacity: 0, y: 8 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <div className="flex items-center gap-3 mb-2">
            <span className="w-1 h-5 bg-orange-500 rounded-full shrink-0" />
            <h2 className="text-[11px] font-semibold text-muted-foreground uppercase tracking-widest">03 · Brand Assets</h2>
          </div>
          <div className="pl-4">
            <h3 className="text-xl md:text-2xl font-serif font-bold text-foreground mb-5">Logo & Brand</h3>

            {/* Wordmark */}
            <div className="bg-card border border-border/60 rounded-2xl overflow-hidden mb-5 max-w-3xl">
              <div className="p-8 flex items-center justify-center bg-white border-b border-border/60 min-h-[120px]">
                <span className="font-serif font-bold text-4xl tracking-tight" style={{ color: "#E8651A" }}>
                  BuiltEthiopia
                </span>
              </div>
              <div className="p-8 flex items-center justify-center bg-slate-900 min-h-[120px]">
                <span className="font-serif font-bold text-4xl tracking-tight" style={{ color: "#E8651A" }}>
                  BuiltEthiopia
                </span>
              </div>
              <div className="px-6 py-4 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-foreground">BuiltEthiopia Wordmark</p>
                  <p className="text-xs text-muted-foreground">Serif — shown on white and dark backgrounds</p>
                </div>
                <span className="text-[10px] font-medium text-slate-400 bg-slate-100 border border-border/50 px-2.5 py-1 rounded-full">
                  SVG/PNG available on request
                </span>
              </div>
            </div>

            {/* Brand colors */}
            <div className="max-w-3xl">
              <p className="text-sm font-semibold text-foreground mb-3">Brand Colours</p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {BRAND_COLORS.map((c) => (
                  <div key={c.name} className="rounded-xl overflow-hidden border border-border/60">
                    <div className={`h-16 ${c.className}`} />
                    <div className="p-3">
                      <p className="text-xs font-semibold text-foreground">{c.name}</p>
                      <p className="text-[10px] text-muted-foreground font-mono mt-0.5">{c.hex}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-5 p-4 rounded-xl bg-amber-50 border border-amber-100 text-sm text-amber-800 max-w-3xl">
              <strong>Usage guidelines:</strong> Use the BuiltEthiopia wordmark in orange on dark backgrounds or on white. Do not alter the typography or colours. For print-ready assets, contact hello@builtethiopia.com.
            </div>
          </div>
        </motion.section>

        {/* Screenshots */}
        <motion.section initial={{ opacity: 0, y: 8 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <div className="flex items-center gap-3 mb-2">
            <span className="w-1 h-5 bg-orange-500 rounded-full shrink-0" />
            <h2 className="text-[11px] font-semibold text-muted-foreground uppercase tracking-widest">04 · Screenshots</h2>
          </div>
          <div className="pl-4">
            <h3 className="text-xl md:text-2xl font-serif font-bold text-foreground mb-2">Platform Screenshots</h3>
            <p className="text-sm text-muted-foreground mb-5 max-w-2xl">
              High-resolution screenshots available on request. Contact{" "}
              <a href="mailto:hello@builtethiopia.com" className="text-orange-600 hover:underline">hello@builtethiopia.com</a>.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {SCREENSHOTS.map((s) => (
                <div key={s.label} className="bg-card border border-border/60 rounded-xl overflow-hidden">
                  <div className="h-32 bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center">
                    <div className="text-center">
                      <Image className="h-8 w-8 text-slate-300 mx-auto mb-2" />
                      <span className="text-xs text-slate-400 font-medium">{s.label}</span>
                    </div>
                  </div>
                  <div className="p-4">
                    <p className="text-xs font-semibold text-foreground mb-1">{s.label}</p>
                    <p className="text-xs text-muted-foreground leading-relaxed">{s.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.section>

        {/* Downloadable kit */}
        <motion.section initial={{ opacity: 0, y: 8 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <div className="flex items-center gap-3 mb-2">
            <span className="w-1 h-5 bg-orange-500 rounded-full shrink-0" />
            <h2 className="text-[11px] font-semibold text-muted-foreground uppercase tracking-widest">05 · Downloads</h2>
          </div>
          <div className="pl-4">
            <h3 className="text-xl md:text-2xl font-serif font-bold text-foreground mb-5">Downloadable Assets</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-2xl">
              {["Media Kit PDF", "Logo Package (SVG/PNG)", "Platform Fact Sheet"].map((asset) => (
                <div key={asset} className="bg-card border border-border/60 rounded-xl p-5 opacity-70">
                  <div className="flex items-center gap-2.5 mb-3">
                    <FileText className="h-5 w-5 text-muted-foreground/50" />
                    <span className="text-sm font-medium text-foreground">{asset}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                    <Download className="h-3.5 w-3.5" />
                    <span>Request via email</span>
                  </div>
                  <span className="inline-block mt-2 text-[10px] font-medium text-slate-400 bg-slate-100 border border-border/50 px-2 py-0.5 rounded-full">
                    Coming soon
                  </span>
                </div>
              ))}
            </div>
          </div>
        </motion.section>

        {/* Media contact */}
        <section className="rounded-2xl bg-gradient-to-br from-slate-950 via-slate-900 to-zinc-900 px-8 py-10 text-white">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div>
              <h3 className="text-lg font-serif font-bold mb-2">Media Contact</h3>
              <p className="text-slate-300 text-sm leading-relaxed max-w-md">
                For all press and media enquiries, including interview requests, high-resolution assets,
                and additional information about the platform.
              </p>
            </div>
            <div className="flex flex-col gap-2 shrink-0">
              <a
                href="mailto:hello@builtethiopia.com"
                className="inline-flex items-center gap-2 text-sm font-medium px-5 py-2.5 rounded-full bg-orange-500 text-white hover:bg-orange-400 transition-colors"
              >
                <Mail className="h-4 w-4" />
                hello@builtethiopia.com
              </a>
              <Link
                href="/media-kit"
                className="inline-flex items-center justify-center gap-1.5 text-sm text-slate-300 hover:text-white transition-colors"
              >
                Full Media Kit <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </section>

      </div>
    </div>
  );
}
