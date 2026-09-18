import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  useGetPlatformStats,
  useGetFeaturedProjects,
} from "@workspace/api-client-react";
import { motion } from "framer-motion";
import {
  Map,
  ArrowRight,
  Search,
  Building2,
  Landmark,
  TreePine,
  TrendingUp,
  Route,
  Sparkles,
  BarChart3,
  BriefcaseBusiness,
} from "lucide-react";
import { ActivityFeedList } from "@/components/ActivityFeedList";

const GOV = "https://corridorandriverside.gov.et";

export default function Home() {
  const { data: stats } = useGetPlatformStats();
  const { data: featuredProjects } = useGetFeaturedProjects();
  const [query, setQuery] = useState("");
  const [, navigate] = useLocation();

  function handleAiSearch(q?: string) {
    const text = q ?? query;
    if (!text.trim()) return navigate("/chat");
    navigate(`/chat?q=${encodeURIComponent(text.trim())}`);
  }

  return (
    <div className="flex flex-col min-h-screen overflow-x-hidden">
      {/* ── Hero — Addis Ababa skyline ───────────────────────── */}
      <section className="relative min-h-[92vh] w-full flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img
            src={`${GOV}/images/CorridorImages/Img4.jpg`}
            alt="Addis Ababa corridor development"
            className="w-full h-full object-cover object-center scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-black/60 to-black/40" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/30 via-transparent to-black/30" />
        </div>

        <div className="container relative z-10 mx-auto px-4 text-center max-w-4xl">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: "easeOut" }}
          >
            <Badge
              variant="outline"
              className="mb-6 px-4 py-1.5 text-sm font-medium border-white/30 bg-black/30 backdrop-blur text-white/90 whitespace-normal text-center max-w-[85vw] leading-snug"
            >
              Ethiopia's Independent Development, Investment &amp; Destination
              Intelligence Platform
            </Badge>

            <h1 className="text-5xl md:text-7xl font-serif font-bold tracking-tight text-white drop-shadow-2xl mb-4 leading-tight">
              A Nation <span className="text-primary">Rising</span>
            </h1>
            <p className="text-base md:text-lg text-white/70 font-medium tracking-widest uppercase mb-6 drop-shadow">
              Ethiopia · Africa's Most Ambitious National Transformation
            </p>

            <p className="text-lg md:text-xl text-white/85 drop-shadow-md mb-6 max-w-2xl mx-auto font-light">
              Explore Ethiopia's transformation, screen opportunities, and move
              from trusted information to informed action.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 mb-10 text-white/80">
              {[
                {
                  value:
                    stats?.totalProjects != null
                      ? `${stats.totalProjects}+`
                      : "113+",
                  label: "Verified Projects",
                },
                {
                  value:
                    stats?.totalRegions != null
                      ? String(stats.totalRegions)
                      : "13",
                  label: "Regions",
                },
                { value: "Growing", label: "National Database" },
                { value: "AI", label: "Powered Search" },
              ].map(({ value, label }) => (
                <div key={label} className="flex items-center gap-1.5 text-sm">
                  <span className="font-bold text-primary">{value}</span>
                  <span className="text-white/60">{label}</span>
                </div>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-6">
              <Link href="/explore">
                <Button
                  size="lg"
                  className="w-full sm:w-auto h-12 px-8 text-base font-medium rounded-full bg-primary hover:bg-primary/90 text-primary-foreground border-none shadow-lg"
                >
                  Explore Projects <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link href="/map">
                <Button
                  size="lg"
                  variant="outline"
                  className="w-full sm:w-auto h-12 px-8 text-base font-medium rounded-full bg-white/10 hover:bg-white/20 text-white border-white/25 backdrop-blur"
                >
                  Interactive Map <Map className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link href="/intelligence">
                <Button
                  size="lg"
                  variant="outline"
                  className="w-full sm:w-auto h-12 px-8 text-base font-medium rounded-full bg-white/10 hover:bg-white/20 text-white border-white/25 backdrop-blur"
                >
                  Professional Intelligence{" "}
                  <BarChart3 className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </div>

            <div className="flex justify-center mb-10">
              <Link href="/organizations">
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-white/70 hover:text-white hover:bg-white/10 rounded-full"
                >
                  Browse Organizations{" "}
                  <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                </Button>
              </Link>
            </div>

            {/* Fantoli AI Search Box */}
            <div className="max-w-2xl mx-auto">
              <div className="flex items-center justify-center gap-2 mb-3">
                <Sparkles className="h-4 w-4 text-primary" />
                <span className="text-sm font-semibold tracking-wide text-white/80">
                  Ask <span className="text-primary">Fantoli</span> — Ethiopia's
                  AI Guide
                </span>
              </div>
              <div className="relative flex items-center bg-background/85 backdrop-blur border border-primary/30 rounded-2xl shadow-2xl px-4 py-3 gap-3">
                <span className="text-xs font-bold text-primary shrink-0 tracking-wide hidden sm:block">
                  FANTOLI
                </span>
                <div className="w-px h-4 bg-border/60 shrink-0 hidden sm:block" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleAiSearch()}
                  placeholder="Search projects, cities, heritage sites, investments..."
                  className="flex-1 bg-transparent text-foreground placeholder:text-muted-foreground text-sm outline-none"
                />
                <Button
                  size="sm"
                  onClick={() => handleAiSearch()}
                  className="rounded-xl shrink-0"
                >
                  <Search className="h-4 w-4" />
                </Button>
              </div>
              <div className="flex flex-wrap justify-center gap-2 mt-3">
                {[
                  "Corridor projects in Addis Ababa",
                  "Investment opportunities in Oromia",
                  "UNESCO heritage sites in Ethiopia",
                ].map((q) => (
                  <button
                    key={q}
                    onClick={() => handleAiSearch(q)}
                    className="text-sm font-medium text-white bg-black/55 hover:bg-black/70 backdrop-blur border border-white/20 rounded-full px-4 py-1.5 transition-colors"
                  >
                    "{q}"
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        </div>

        {/* Scroll hint */}
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10"
        >
          <div className="w-6 h-10 rounded-full border-2 border-white/30 flex items-start justify-center pt-2">
            <div className="w-1.5 h-2.5 bg-white/50 rounded-full" />
          </div>
        </motion.div>
      </section>

      {/* ── Three connected platform layers ─────────────────── */}
      <section className="py-16 bg-slate-950 text-white border-y border-white/10">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mb-10">
            <Badge className="mb-4 bg-primary/15 text-primary border border-primary/25">
              One platform · Three connected layers
            </Badge>
            <h2 className="text-3xl md:text-4xl font-serif font-bold mb-3">
              From public discovery to decisions on the ground
            </h2>
            <p className="text-slate-300 leading-relaxed">
              BuiltEthiopia keeps the national atlas open to everyone, adds
              decision-grade intelligence for professional users, and connects
              qualified enquiries to advisory and field support.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-5">
            {[
              {
                n: "01",
                icon: Map,
                title: "Public discovery",
                text: "Projects, heritage, tourism assets, investment opportunities, maps, documents, and AI-assisted exploration.",
                href: "/explore",
                cta: "Explore the atlas",
              },
              {
                n: "02",
                icon: BarChart3,
                title: "Professional intelligence",
                text: "Verified profiles, status tracking, relationships, source documents, advanced filters, dashboards, reports, and alerts.",
                href: "/intelligence",
                cta: "View intelligence products",
              },
              {
                n: "03",
                icon: BriefcaseBusiness,
                title: "Commercial services",
                text: "Investor briefings, site visits, partner introductions, field data collection, business travel, and destination services.",
                href: "/services",
                cta: "Plan the next step",
              },
            ].map(({ n, icon: Icon, title, text, href, cta }) => (
              <Link
                key={title}
                href={href}
                className="group rounded-2xl border border-white/10 bg-white/[0.04] p-6 hover:bg-white/[0.07] hover:border-primary/40 transition-colors"
              >
                <div className="flex items-center justify-between mb-8">
                  <span className="text-xs tracking-widest text-slate-500">
                    {n}
                  </span>
                  <Icon className="h-5 w-5 text-primary" />
                </div>
                <h3 className="font-serif text-xl font-bold mb-3">{title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed min-h-20">
                  {text}
                </p>
                <span className="inline-flex items-center gap-2 mt-5 text-sm font-medium text-primary">
                  {cta}
                  <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── Addis Ababa Transformation Photo Showcase ────────── */}
      <section className="py-0 bg-black overflow-hidden">
        <div className="container mx-auto px-4 py-14">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-10"
          >
            <span className="text-xs font-semibold uppercase tracking-widest text-primary/80">
              Addis Ababa
            </span>
            <h2 className="text-3xl md:text-5xl font-serif font-bold text-white mt-2 mb-3">
              A Capital Reborn
            </h2>
            <p className="text-white/50 max-w-xl mx-auto text-sm md:text-base">
              From narrow roads to sweeping boulevards — Addis Ababa's corridor
              development is transforming one of Africa's oldest capitals into a
              21st-century metropolis.
            </p>
          </motion.div>

          {/* Photo mosaic — desktop grid, mobile stack */}
          <div className="hidden md:grid grid-cols-12 grid-rows-2 gap-2 h-[600px]">
            {/* Large left feature */}
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7 }}
              className="col-span-7 row-span-2 relative rounded-2xl overflow-hidden group"
            >
              <img
                src={`${GOV}/images/CorridorImages/Img1.jpg`}
                alt="Addis Ababa corridor at night"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
              <div className="absolute bottom-5 left-5">
                <span className="text-white font-serif font-bold text-lg drop-shadow">
                  Addis Ababa Corridor Development
                </span>
                <p className="text-white/70 text-xs mt-1">
                  1,200 km · Official Govt. Photography
                </p>
              </div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="col-span-5 row-span-1 relative rounded-2xl overflow-hidden group"
            >
              <img
                src={`${GOV}/images/CorridorImages/Img9.jpg`}
                alt="Addis Ababa new boulevards"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
            </motion.div>
            <motion.div className="col-span-2 row-span-1 relative rounded-2xl overflow-hidden group">
              <img
                src={`${GOV}/images/CorridorImages/Img13.jpg`}
                alt="Modern Addis Ababa"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
            </motion.div>
            <motion.div className="col-span-2 row-span-1 relative rounded-2xl overflow-hidden group">
              <img
                src={`${GOV}/images/IM5.jpg`}
                alt="Sheger River Park"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
            </motion.div>
            <motion.div className="col-span-1 row-span-1 relative rounded-2xl overflow-hidden group">
              <img
                src={`${GOV}/images/CorridorImages/Img22.jpg`}
                alt="Addis Ababa new infrastructure"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
            </motion.div>
          </div>

          {/* Mobile: 2-photo stack */}
          <div className="md:hidden flex flex-col gap-2">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="relative rounded-2xl overflow-hidden h-56"
            >
              <img
                src={`${GOV}/images/CorridorImages/Img1.jpg`}
                alt="Addis Ababa corridor development"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
              <div className="absolute bottom-4 left-4">
                <span className="text-white font-serif font-bold text-base drop-shadow">
                  Addis Ababa Corridor Development
                </span>
                <p className="text-white/70 text-xs mt-0.5">
                  1,200 km · Official Govt. Photography
                </p>
              </div>
            </motion.div>
            <div className="grid grid-cols-2 gap-2">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.1 }}
                className="relative rounded-2xl overflow-hidden h-36"
              >
                <img
                  src={`${GOV}/images/CorridorImages/Img9.jpg`}
                  alt="New boulevards"
                  className="w-full h-full object-cover"
                />
              </motion.div>
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2 }}
                className="relative rounded-2xl overflow-hidden h-36"
              >
                <img
                  src={`${GOV}/images/IM5.jpg`}
                  alt="Sheger River Park"
                  className="w-full h-full object-cover"
                />
              </motion.div>
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3 }}
            className="flex justify-center mt-8"
          >
            <Link href="/explore?category=corridor-development">
              <Button className="rounded-full h-11 px-7 bg-primary hover:bg-primary/90 text-primary-foreground">
                Explore All Addis Ababa Projects{" "}
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* ── Transformation Stats ─────────────────────────────── */}
      <section className="py-10 bg-muted/30 border-y border-border/50">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-6"
          >
            <span className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
              Built Ethiopia · Since 2018
            </span>
          </motion.div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {[
              {
                value:
                  stats?.totalProjects != null
                    ? String(stats.totalProjects)
                    : "113+",
                label: "Projects Documented",
                color: "text-primary",
              },
              {
                value:
                  stats?.completedProjects != null
                    ? String(stats.completedProjects)
                    : "47",
                label: "Projects Completed",
                color: "text-emerald-500",
              },
              {
                value:
                  stats?.totalRegions != null
                    ? String(stats.totalRegions)
                    : "13",
                label: "Regions Covered",
                color: "text-primary",
              },
              {
                value: "5,150",
                label: "MW Clean Energy",
                color: "text-emerald-500",
              },
              {
                value: "1,200+",
                label: "km of Corridors",
                color: "text-primary",
              },
              {
                value: "3,500+",
                label: "Years of History",
                color: "text-blue-500",
              },
            ].map(({ value, label, color }, i) => (
              <motion.div
                key={label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.07, duration: 0.5 }}
                className="flex flex-col items-center text-center p-5 bg-background rounded-2xl shadow-sm border border-border/40"
              >
                <div
                  className={`text-3xl md:text-4xl font-bold font-serif mb-1.5 tracking-tight ${color}`}
                >
                  {value}
                </div>
                <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider leading-tight">
                  {label}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── National Transformation Pillars ──────────────────── */}
      <section className="py-14">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-8"
          >
            <Badge
              variant="outline"
              className="mb-4 px-3 py-1 text-xs border-primary/20 text-primary"
            >
              Platform Pillars
            </Badge>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground">
              National Transformation Highlights
            </h2>
            <p className="text-muted-foreground mt-3 max-w-xl mx-auto">
              Six pillars shaping how Ethiopia builds, preserves, and grows.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {PILLARS.map((pillar, i) => (
              <motion.div
                key={pillar.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08, duration: 0.5 }}
              >
                <Link href={pillar.href}>
                  <div className="group relative h-56 rounded-2xl overflow-hidden border border-border/40 cursor-pointer shadow-sm hover:shadow-lg transition-shadow duration-300">
                    <img
                      src={pillar.image}
                      alt={pillar.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                    <div className="absolute bottom-0 left-0 right-0 p-5">
                      <div className="flex items-center gap-2 mb-1">
                        <pillar.Icon className="h-4 w-4 text-primary" />
                        <span className="text-xs text-primary font-medium uppercase tracking-wider">
                          {pillar.tag}
                        </span>
                      </div>
                      <h3 className="text-white font-serif font-bold text-lg leading-tight">
                        {pillar.title}
                      </h3>
                      <p className="text-white/70 text-xs mt-1 line-clamp-2">
                        {pillar.description}
                      </p>
                    </div>
                    <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                      <div className="bg-primary rounded-full p-1.5">
                        <ArrowRight className="h-3 w-3 text-primary-foreground" />
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Featured Projects ─────────────────────────────────── */}
      {featuredProjects && featuredProjects.length > 0 && (
        <section className="py-14 bg-muted/20 border-t border-border/50">
          <div className="container mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="flex items-end justify-between mb-10"
            >
              <div>
                <Badge
                  variant="outline"
                  className="mb-3 px-3 py-1 text-xs border-primary/20 text-primary"
                >
                  Featured
                </Badge>
                <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground">
                  Landmark Projects
                </h2>
              </div>
              <Link href="/explore">
                <Button variant="ghost" className="gap-1 text-sm">
                  View all <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredProjects.slice(0, 3).map((project, i) => (
                <motion.div
                  key={project.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                >
                  <Link href={`/projects/${project.id}`}>
                    <div className="group rounded-2xl overflow-hidden border border-border/40 bg-background shadow-sm hover:shadow-md transition-shadow cursor-pointer">
                      <div className="h-48 overflow-hidden relative">
                        <img
                          src={
                            project.imageUrl ||
                            "/images/investment-placeholder.webp"
                          }
                          srcSet={
                            !project.imageUrl
                              ? "/images/investment-placeholder-sm.webp 400w, /images/investment-placeholder.webp 800w"
                              : undefined
                          }
                          sizes={
                            !project.imageUrl
                              ? "(max-width: 768px) 100vw, 33vw"
                              : undefined
                          }
                          alt={project.name}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src =
                              "/images/investment-placeholder.webp";
                          }}
                        />
                        <div className="absolute top-3 right-3">
                          <Badge className="capitalize bg-background/80 backdrop-blur text-foreground text-xs">
                            {project.status}
                          </Badge>
                        </div>
                      </div>
                      <div className="p-5">
                        <div className="flex gap-2 mb-2">
                          <Badge
                            variant="outline"
                            className="text-xs text-primary border-primary/20"
                          >
                            {project.categoryName}
                          </Badge>
                          <span className="text-xs text-muted-foreground">
                            {project.regionName}
                          </span>
                        </div>
                        <h3 className="font-serif font-bold text-base leading-snug line-clamp-2 group-hover:text-primary transition-colors">
                          {project.name}
                        </h3>
                        <p className="text-muted-foreground text-xs mt-2 line-clamp-2">
                          {project.shortDescription}
                        </p>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── Latest Updates ────────────────────────────────────── */}
      <section className="py-14 border-t border-border/50">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="flex items-end justify-between mb-8"
          >
            <div>
              <Badge
                variant="outline"
                className="mb-3 px-3 py-1 text-xs border-primary/20 text-primary"
              >
                Live
              </Badge>
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground">
                Latest Updates
              </h2>
              <p className="text-sm text-muted-foreground mt-2">
                The newest verified activity across BuiltEthiopia.
              </p>
            </div>
          </motion.div>

          <ActivityFeedList limit={9} grid />
        </div>
      </section>

      {/* ── Sheger Riverside Feature ──────────────────────────── */}
      <section className="relative overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-2 min-h-[440px]">
          <div className="relative">
            <img
              src={`${GOV}/images/IM2.jpg`}
              alt="Sheger Riverside Park"
              className="w-full h-full object-cover min-h-[300px]"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-transparent to-background/90 hidden md:block" />
          </div>
          <div className="flex flex-col justify-center px-8 md:px-12 py-16 bg-background">
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7 }}
            >
              <Badge
                variant="outline"
                className="mb-4 px-3 py-1 text-xs border-primary/20 text-primary"
              >
                Urban Renewal
              </Badge>
              <h2 className="text-3xl md:text-4xl font-serif font-bold mb-4 leading-tight">
                Sheger River Park —<br />
                <span className="text-primary">
                  Africa's Most Celebrated
                </span>{" "}
                Urban Renewal
              </h2>
              <p className="text-muted-foreground mb-6 leading-relaxed">
                A 45 km riverside park stretching through the heart of Addis
                Ababa. Once a flood-prone wasteland, the Sheger River corridor
                is now a world-class green spine of trails, gardens, public art,
                and cultural pavilions.
              </p>
              <div className="grid grid-cols-3 gap-4 mb-8">
                {[
                  { v: "45 km", l: "Riverside Park" },
                  { v: "4M+", l: "Residents Served" },
                  { v: "2022", l: "Phase I Opened" },
                ].map(({ v, l }) => (
                  <div
                    key={l}
                    className="text-center p-3 rounded-xl bg-muted/40 border border-border/30"
                  >
                    <div className="text-xl font-bold font-serif text-primary">
                      {v}
                    </div>
                    <div className="text-xs text-muted-foreground mt-0.5">
                      {l}
                    </div>
                  </div>
                ))}
              </div>
              <Link href="/projects/2">
                <Button className="rounded-full h-11 px-7">
                  Explore Sheger River <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </motion.div>
          </div>
        </div>
      </section>
    </div>
  );
}

const PILLARS = [
  {
    title: "Corridor Development",
    tag: "Infrastructure",
    description:
      "Major urban and inter-city corridors transforming Ethiopia's connectivity and urban landscape.",
    href: "/explore?category=corridor-development",
    image: `${GOV}/images/CorridorImages/Img6.jpg`,
    Icon: Route,
  },
  {
    title: "Sheger Riverside",
    tag: "Urban Renewal",
    description:
      "The 45km riverside park that became Africa's most celebrated urban renewal project.",
    href: "/projects/2",
    image: `${GOV}/images/IM4.jpg`,
    Icon: TreePine,
  },
  {
    title: "Heritage Restoration",
    tag: "Heritage & Culture",
    description:
      "Preserving Ethiopia's UNESCO World Heritage Sites, ancient churches, obelisks, and walled cities.",
    href: "/heritage",
    image:
      "https://images.pexels.com/photos/3601425/pexels-photo-3601425.jpeg?auto=compress&cs=tinysrgb&w=1200",
    Icon: Landmark,
  },
  {
    title: "Tourism Development",
    tag: "Tourism",
    description:
      "Eco-lodges, national parks, and tourism corridors connecting Ethiopia's natural wonders.",
    href: "/tourism",
    image:
      "https://images.pexels.com/photos/631317/pexels-photo-631317.jpeg?auto=compress&cs=tinysrgb&w=1200",
    Icon: TreePine,
  },
  {
    title: "Industrial Parks",
    tag: "Investment",
    description:
      "World-class industrial parks driving manufacturing, exports, and job creation across Ethiopia.",
    href: "/investment",
    image:
      "https://images.unsplash.com/photo-1486325212027-8081e485255e?w=800&q=80",
    Icon: Building2,
  },
  {
    title: "Investment Zones",
    tag: "Opportunity",
    description:
      "Special economic zones and priority investment corridors open to global partners.",
    href: "/investment",
    image: `${GOV}/images/CorridorImages/Img19.jpg`,
    Icon: TrendingUp,
  },
];
