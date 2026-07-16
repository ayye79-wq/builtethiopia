import { useState, useMemo } from "react";
import { Link } from "wouter";
import { useListPressReleases, useListMediaItems } from "@workspace/api-client-react";
import type { PressRelease, MediaItem } from "@workspace/api-client-react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Newspaper, ImageIcon, Video, Package, Phone, ArrowRight,
  Download, ExternalLink, Calendar, Building2, Globe, Tag,
  Play, Camera, CheckCircle2, Mail, MapPin, Shield,
  ChevronRight, FileText, Palette,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { VerificationPill, type VerificationLevel } from "@/components/ui/verification-badge";

/* ── Tab config ──────────────────────────────────────────────── */
const TABS = [
  { id: "press",   label: "Press Releases",  icon: Newspaper },
  { id: "gallery", label: "Photo Gallery",   icon: Camera },
  { id: "videos",  label: "Video Library",   icon: Video },
  { id: "brand",   label: "Brand Assets",    icon: Palette },
  { id: "kit",     label: "Press Resources", icon: Package },
] as const;
type TabId = (typeof TABS)[number]["id"];

/* ── Gallery categories ──────────────────────────────────────── */
const GALLERY_CAT_LABELS: Record<string, string> = {
  infrastructure: "Infrastructure", roads: "Roads", railways: "Railways",
  airports: "Airports", housing: "Housing", hospitals: "Hospitals",
  schools: "Schools", energy: "Energy", industrial_parks: "Industrial Parks",
  parks: "Parks", government_buildings: "Govt. Buildings", tourism: "Tourism", other: "Other",
};
const GALLERY_CATS = ["all", ...Object.keys(GALLERY_CAT_LABELS)];

/* ── Usage rights label ──────────────────────────────────────── */
function rightsLabel(r: string) {
  const map: Record<string, string> = {
    all_rights_reserved: "All Rights Reserved",
    press_use: "Press Use Permitted",
    creative_commons: "Creative Commons",
    public_domain: "Public Domain",
  };
  return map[r] ?? r;
}

/* ── Skeletons ───────────────────────────────────────────────── */
function PRSkeleton() {
  return (
    <div className="border border-border rounded-xl p-5 flex flex-col gap-3">
      <Skeleton className="h-3 w-32" />
      <Skeleton className="h-5 w-3/4" />
      <Skeleton className="h-3 w-full" />
      <Skeleton className="h-3 w-2/3" />
    </div>
  );
}
function GallerySkeleton() {
  return <Skeleton className="aspect-video rounded-xl w-full" />;
}

/* ── Press release card ──────────────────────────────────────── */
function PRCard({ pr }: { pr: PressRelease }) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      className="group border border-border rounded-xl p-5 bg-card hover:border-primary/30 hover:shadow-sm transition-all flex flex-col gap-3"
    >
      <div className="flex items-center gap-2 flex-wrap">
        <VerificationPill level={(pr.verificationLevel ?? "verified") as VerificationLevel} />
        {pr.featured && (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-primary/10 border border-primary/25 text-xs font-medium text-primary">
            Featured
          </span>
        )}
        <span className="text-xs text-muted-foreground ml-auto flex items-center gap-1">
          <Calendar className="h-3 w-3" />
          {pr.publicationDate ? new Date(pr.publicationDate).toLocaleDateString("en-GB", { year: "numeric", month: "short", day: "numeric" }) : ""}
        </span>
      </div>

      <h3 className="font-semibold text-foreground leading-snug group-hover:text-primary transition-colors line-clamp-2">
        {pr.title}
      </h3>

      {pr.summary && (
        <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">{pr.summary}</p>
      )}

      <div className="flex flex-col gap-1 text-xs text-muted-foreground mt-1">
        {pr.organizationName && (
          <span className="flex items-center gap-1.5"><Building2 className="h-3 w-3" />{pr.organizationName}</span>
        )}
        {(pr.regionName || pr.relatedProjectName) && (
          <div className="flex items-center gap-3">
            {pr.regionName && <span className="flex items-center gap-1"><Globe className="h-3 w-3" />{pr.regionName}</span>}
            {pr.relatedProjectName && <span className="flex items-center gap-1 text-primary/70"><Tag className="h-3 w-3" />{pr.relatedProjectName}</span>}
          </div>
        )}
      </div>

      <div className="flex items-center gap-3 pt-1">
        {pr.pdfUrl && (
          <a href={pr.pdfUrl} target="_blank" rel="noopener noreferrer"
            className="flex items-center gap-1 text-xs text-primary hover:text-primary/80 font-medium transition-colors">
            <Download className="h-3 w-3" /> Download PDF
          </a>
        )}
      </div>
    </motion.div>
  );
}

/* ── Gallery card ─────────────────────────────────────────────── */
function GalleryCard({ item }: { item: MediaItem }) {
  const hasImage = !!item.imageUrl || !!item.thumbnailUrl;
  const imgSrc = item.thumbnailUrl ?? item.imageUrl;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      className="group relative rounded-xl overflow-hidden border border-border bg-card hover:border-primary/30 hover:shadow-md transition-all"
    >
      {/* Image / placeholder */}
      <div className="aspect-video bg-muted relative overflow-hidden">
        {hasImage ? (
          <img src={imgSrc!} alt={item.caption ?? item.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-muted-foreground/30">
            <Camera className="h-10 w-10" />
            <span className="text-xs">No image</span>
          </div>
        )}
        {/* Category overlay */}
        <div className="absolute top-2 left-2">
          <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-black/60 backdrop-blur text-white text-xs font-medium">
            {GALLERY_CAT_LABELS[item.category] ?? item.category}
          </span>
        </div>
        <div className="absolute top-2 right-2">
          <VerificationPill level={(item.verificationLevel ?? "verified") as VerificationLevel} />
        </div>
      </div>

      {/* Meta */}
      <div className="p-3 flex flex-col gap-1.5">
        <p className="text-sm font-medium text-foreground line-clamp-1">{item.title}</p>
        {item.caption && (
          <p className="text-xs text-muted-foreground line-clamp-2">{item.caption}</p>
        )}
        <div className="flex items-center justify-between text-xs text-muted-foreground mt-0.5">
          <div className="flex items-center gap-2">
            {item.credit && <span className="flex items-center gap-1"><Camera className="h-3 w-3" />{item.credit}</span>}
            {item.dateTaken && <span>{item.dateTaken.slice(0, 4)}</span>}
          </div>
          <span className="text-[10px] uppercase tracking-wide opacity-60">{rightsLabel(item.usageRights)}</span>
        </div>
        {item.projectName && (
          <Link href={`/projects/${item.projectId}`}>
            <span className="text-xs text-primary hover:text-primary/80 transition-colors flex items-center gap-1">
              <ChevronRight className="h-3 w-3" />{item.projectName}
            </span>
          </Link>
        )}
      </div>
    </motion.div>
  );
}

/* ── Video card ───────────────────────────────────────────────── */
function VideoCard({ item }: { item: MediaItem }) {
  const [playing, setPlaying] = useState(false);

  const TYPE_LABELS: Record<string, string> = {
    video: "Video", drone_footage: "Drone Footage",
    ceremony: "Ceremony", interview: "Interview",
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      className="border border-border rounded-xl overflow-hidden bg-card hover:border-primary/30 hover:shadow-md transition-all"
    >
      {/* Video or thumbnail */}
      <div className="aspect-video bg-slate-900 relative">
        {playing && item.videoEmbedUrl ? (
          <iframe
            src={item.videoEmbedUrl}
            className="w-full h-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <div
            className="w-full h-full flex flex-col items-center justify-center gap-3 cursor-pointer relative"
            onClick={() => item.videoEmbedUrl && setPlaying(true)}
          >
            {item.thumbnailUrl && (
              <img src={item.thumbnailUrl} alt={item.title}
                className="absolute inset-0 w-full h-full object-cover opacity-50" />
            )}
            <div className="relative z-10 h-14 w-14 rounded-full bg-primary flex items-center justify-center shadow-lg hover:bg-primary/90 transition-colors">
              <Play className="h-6 w-6 text-white ml-1" fill="white" />
            </div>
            {item.videoEmbedUrl && (
              <span className="relative z-10 text-xs text-white/70">Click to play</span>
            )}
            {!item.videoEmbedUrl && item.videoUrl && (
              <a href={item.videoUrl} target="_blank" rel="noopener noreferrer"
                className="relative z-10 text-xs text-white/70 hover:text-white flex items-center gap-1 transition-colors">
                <ExternalLink className="h-3 w-3" /> Open video
              </a>
            )}
          </div>
        )}
        <div className="absolute top-2 left-2 z-20">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/60 backdrop-blur text-white text-xs font-medium">
            <Play className="h-2.5 w-2.5" fill="white" />
            {TYPE_LABELS[item.type] ?? item.type}
          </span>
        </div>
      </div>

      <div className="p-4 flex flex-col gap-2">
        <h3 className="font-medium text-foreground line-clamp-2">{item.title}</h3>
        {item.caption && <p className="text-xs text-muted-foreground line-clamp-2">{item.caption}</p>}
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          {item.organizationName && <span className="flex items-center gap-1"><Building2 className="h-3 w-3" />{item.organizationName}</span>}
          {item.regionName && <span className="flex items-center gap-1"><Globe className="h-3 w-3" />{item.regionName}</span>}
        </div>
        {item.projectName && (
          <Link href={`/projects/${item.projectId}`}>
            <span className="text-xs text-primary hover:text-primary/80 flex items-center gap-1 transition-colors">
              <ChevronRight className="h-3 w-3" />{item.projectName}
            </span>
          </Link>
        )}
      </div>
    </motion.div>
  );
}

/* ── Brand assets (static) ───────────────────────────────────── */
function BrandAssetsSection() {
  const BRAND_COLORS = [
    { name: "Primary Orange", hex: "#E07830", bg: "bg-[#E07830]", usage: "CTAs, highlights, logo mark" },
    { name: "Dark Navy", hex: "#0F172A", bg: "bg-slate-900", usage: "Page backgrounds, headers" },
    { name: "Foreground", hex: "#1E293B", bg: "bg-slate-800", usage: "Body text, cards" },
    { name: "Muted", hex: "#64748B", bg: "bg-slate-500", usage: "Secondary text, labels" },
    { name: "Border", hex: "#E2E8F0", bg: "bg-slate-200", usage: "Card borders, dividers" },
    { name: "White", hex: "#FFFFFF", bg: "bg-white border border-border", usage: "Light backgrounds" },
  ];

  return (
    <div className="space-y-10">
      <div>
        <h2 className="text-xl font-bold mb-1">Official Brand Colors</h2>
        <p className="text-sm text-muted-foreground mb-6">Use these colors consistently when representing BuiltEthiopia in media.</p>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {BRAND_COLORS.map(c => (
            <div key={c.hex} className="flex flex-col gap-2">
              <div className={`h-20 rounded-xl ${c.bg}`} />
              <div>
                <p className="text-sm font-medium">{c.name}</p>
                <p className="text-xs font-mono text-muted-foreground">{c.hex}</p>
                <p className="text-xs text-muted-foreground/70 mt-0.5">{c.usage}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h2 className="text-xl font-bold mb-1">Logo Usage Guidelines</h2>
        <p className="text-sm text-muted-foreground mb-6">Rules for correct and incorrect logo usage in media and publications.</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[
            { ok: true, title: "Use on dark backgrounds", desc: "The orange wordmark works on dark navy or black backgrounds." },
            { ok: true, title: "Use on white backgrounds", desc: "The full-colour logo is approved for use on white or light grey." },
            { ok: false, title: "Don't stretch or distort", desc: "Always maintain the original proportions of the logo." },
            { ok: false, title: "Don't alter colours", desc: "Do not recolour the logo outside approved brand palette." },
          ].map(g => (
            <div key={g.title} className={`border rounded-xl p-4 flex gap-3 ${g.ok ? "border-emerald-500/25 bg-emerald-500/5" : "border-red-500/25 bg-red-500/5"}`}>
              <div className={`mt-0.5 h-5 w-5 rounded-full flex items-center justify-center shrink-0 ${g.ok ? "bg-emerald-500/20 text-emerald-600" : "bg-red-500/20 text-red-600"}`}>
                {g.ok ? <CheckCircle2 className="h-3.5 w-3.5" /> : <span className="text-xs font-bold">✕</span>}
              </div>
              <div>
                <p className={`text-sm font-semibold ${g.ok ? "text-emerald-700" : "text-red-700"}`}>{g.title}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{g.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h2 className="text-xl font-bold mb-1">Typography</h2>
        <p className="text-sm text-muted-foreground mb-6">BuiltEthiopia uses a modern serif + sans-serif type system.</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="border border-border rounded-xl p-5">
            <p className="text-xs uppercase tracking-widest text-muted-foreground mb-3">Display / Headlines</p>
            <p className="text-4xl font-bold" style={{ fontFamily: "Georgia, serif" }}>Ethiopia Builds</p>
            <p className="text-sm text-muted-foreground mt-2">Serif — used for page titles and hero text</p>
          </div>
          <div className="border border-border rounded-xl p-5">
            <p className="text-xs uppercase tracking-widest text-muted-foreground mb-3">Body / UI</p>
            <p className="text-2xl font-medium">Ethiopia Builds</p>
            <p className="text-sm text-muted-foreground mt-2">Sans-serif — used for body copy, navigation, labels</p>
          </div>
        </div>
      </div>

      <div className="border border-primary/20 bg-primary/5 rounded-xl p-5">
        <p className="text-sm font-semibold text-primary mb-1">Media Usage Request</p>
        <p className="text-sm text-muted-foreground">For official logo files, high-resolution assets, or custom branding usage approvals, contact the media team.</p>
        <a href="mailto:media@builtethiopia.com" className="inline-flex items-center gap-1.5 text-sm text-primary hover:text-primary/80 font-medium mt-3 transition-colors">
          <Mail className="h-4 w-4" /> media@builtethiopia.com
        </a>
      </div>
    </div>
  );
}

/* ── Press resources (static) ────────────────────────────────── */
function PressResourcesSection() {
  const RESOURCES = [
    { icon: FileText, label: "Platform Overview", desc: "One-page summary of BuiltEthiopia's scope, data, and mission.", href: "/about" },
    { icon: FileText, label: "Media Kit", desc: "Full editorial guidelines, statistics, platform modules, and contact information.", href: "/media-kit" },
    { icon: FileText, label: "Press Kit", desc: "Assets for publication including biography, screenshots, and usage rights.", href: "/press-kit" },
    { icon: FileText, label: "Annual Report", desc: "Annual summary of platform growth, data highlights, and development impact.", href: "/annual-report" },
    { icon: ImageIcon, label: "Photo Gallery", desc: "Browse and download official photographs for media use.", action: "gallery" },
    { icon: Video, label: "Video Library", desc: "Official video content including drone footage and ceremony coverage.", action: "videos" },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-xl font-bold mb-1">Downloadable Press Package</h2>
        <p className="text-sm text-muted-foreground mb-6">Official resources for journalists, researchers, and development partners.</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {RESOURCES.map(r => (
            <div key={r.label} className="border border-border rounded-xl p-5 hover:border-primary/30 hover:shadow-sm transition-all flex flex-col gap-3">
              <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center">
                <r.icon className="h-4 w-4 text-primary" />
              </div>
              <div>
                <p className="font-semibold text-sm">{r.label}</p>
                <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{r.desc}</p>
              </div>
              {r.href && (
                <Link href={r.href}>
                  <span className="text-xs text-primary hover:text-primary/80 flex items-center gap-1 font-medium transition-colors mt-auto">
                    View <ArrowRight className="h-3 w-3" />
                  </span>
                </Link>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="bg-slate-900 text-white rounded-2xl p-8">
        <p className="text-xs uppercase tracking-widest text-primary mb-3">Accreditation</p>
        <h3 className="text-2xl font-bold mb-2">Press Accreditation</h3>
        <p className="text-slate-400 mb-6 max-w-xl">Journalists and researchers can apply for accredited media access to BuiltEthiopia's full data archive, embargo releases, and briefing sessions.</p>
        <a href="mailto:media@builtethiopia.com"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary text-white text-sm font-medium hover:bg-primary/90 transition-colors">
          <Mail className="h-4 w-4" /> Apply for Accreditation
        </a>
      </div>
    </div>
  );
}

/* ── Media contacts (static) ─────────────────────────────────── */
function ContactsBar() {
  const CONTACTS = [
    { role: "Government Relations", email: "government@builtethiopia.com", icon: Shield },
    { role: "Editorial",            email: "editor@builtethiopia.com",     icon: FileText },
    { role: "Media",                email: "media@builtethiopia.com",      icon: Newspaper },
    { role: "General",              email: "info@builtethiopia.com",       icon: Mail },
  ];
  return (
    <div className="border-t border-border bg-muted/30 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
          <Phone className="h-4 w-4 text-primary" /> Media Contacts
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {CONTACTS.map(c => (
            <div key={c.email} className="bg-card border border-border rounded-xl p-4 flex flex-col gap-2">
              <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
                <c.icon className="h-4 w-4 text-primary" />
              </div>
              <p className="text-xs uppercase tracking-wide text-muted-foreground font-medium">{c.role}</p>
              <a href={`mailto:${c.email}`}
                className="text-sm text-primary hover:text-primary/80 font-medium transition-colors break-all">
                {c.email}
              </a>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ── Main page ───────────────────────────────────────────────── */
export default function MediaPage() {
  const [activeTab, setActiveTab] = useState<TabId>("press");
  const [galleryCategory, setGalleryCategory] = useState("all");

  const { data: pressReleases, isLoading: prLoading } = useListPressReleases({});
  const { data: allMedia, isLoading: mediaLoading } = useListMediaItems({});

  const photos = useMemo(() => allMedia?.filter(m => m.type === "photo") ?? [], [allMedia]);
  const videos = useMemo(() => allMedia?.filter(m => m.type !== "photo") ?? [], [allMedia]);

  const filteredPhotos = useMemo(() => {
    if (galleryCategory === "all") return photos;
    return photos.filter(p => p.category === galleryCategory);
  }, [photos, galleryCategory]);

  const totalItems = (pressReleases?.length ?? 0) + (allMedia?.length ?? 0);

  return (
    <div className="min-h-screen bg-background">
      {/* Hero */}
      <div className="bg-slate-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="flex items-center gap-2 text-primary text-sm font-semibold uppercase tracking-widest mb-4">
            <span className="w-6 h-0.5 bg-primary inline-block" />
            INSTITUTIONAL MEDIA RESOURCE
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold mb-3">Media Centre</h1>
          <p className="text-slate-400 text-lg max-w-2xl mb-10">
            Official press releases, photographs, video library, and brand assets for journalists, researchers, and development partners.
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { label: "Press Releases", value: prLoading ? "—" : String(pressReleases?.length ?? 0) },
              { label: "Photos",         value: mediaLoading ? "—" : String(photos.length) },
              { label: "Videos",         value: mediaLoading ? "—" : String(videos.length) },
              { label: "Media Assets",   value: "24+" },
            ].map(s => (
              <div key={s.label} className="bg-white/5 border border-white/10 rounded-xl px-4 py-4">
                <div className="text-2xl font-bold text-primary">{s.value}</div>
                <div className="text-xs text-slate-400 uppercase tracking-wide mt-1">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tab bar */}
      <div className="sticky top-0 z-10 bg-background/95 backdrop-blur border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex gap-0 overflow-x-auto">
            {TABS.map(tab => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-5 py-4 text-sm font-medium whitespace-nowrap border-b-2 transition-all ${
                    active
                      ? "border-primary text-primary"
                      : "border-transparent text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <tab.icon className="h-4 w-4" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Tab content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <AnimatePresence mode="wait">
          {/* ── Press Releases ── */}
          {activeTab === "press" && (
            <motion.div key="press" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-bold">Press Releases</h2>
                  <p className="text-sm text-muted-foreground mt-1">
                    Official releases from BuiltEthiopia and verified institutions.
                  </p>
                </div>
                <Badge variant="outline">{pressReleases?.length ?? "—"} releases</Badge>
              </div>

              {prLoading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {Array.from({ length: 6 }).map((_, i) => <PRSkeleton key={i} />)}
                </div>
              ) : !pressReleases?.length ? (
                <div className="text-center py-24">
                  <Newspaper className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
                  <p className="text-lg font-medium text-muted-foreground">No press releases yet</p>
                  <p className="text-sm text-muted-foreground/70 mt-1">Official press releases will appear here as they are published.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {pressReleases.map(pr => <PRCard key={pr.id} pr={pr} />)}
                </div>
              )}
            </motion.div>
          )}

          {/* ── Photo Gallery ── */}
          {activeTab === "gallery" && (
            <motion.div key="gallery" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-2xl font-bold">Photo Gallery</h2>
                  <p className="text-sm text-muted-foreground mt-1">Official project photographs with usage rights and metadata.</p>
                </div>
                <Badge variant="outline">{photos.length} photos</Badge>
              </div>

              {/* Category filter */}
              <div className="flex gap-2 flex-wrap mb-7">
                {GALLERY_CATS.filter(c => c === "all" || photos.some(p => p.category === c)).map(c => (
                  <button
                    key={c}
                    onClick={() => setGalleryCategory(c)}
                    className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-all ${
                      galleryCategory === c
                        ? "bg-slate-900 text-white border-slate-900"
                        : "bg-card text-muted-foreground border-border hover:border-primary/40"
                    }`}
                  >
                    {c === "all" ? "All" : (GALLERY_CAT_LABELS[c] ?? c)}
                  </button>
                ))}
              </div>

              {mediaLoading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {Array.from({ length: 6 }).map((_, i) => <GallerySkeleton key={i} />)}
                </div>
              ) : !filteredPhotos.length ? (
                <div className="text-center py-24">
                  <Camera className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
                  <p className="text-lg font-medium text-muted-foreground">No photographs yet</p>
                  <p className="text-sm text-muted-foreground/70 mt-1">
                    {photos.length > 0 ? "No photos in this category." : "Official project photographs will appear here."}
                  </p>
                </div>
              ) : (
                <AnimatePresence mode="popLayout">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    {filteredPhotos.map(item => <GalleryCard key={item.id} item={item} />)}
                  </div>
                </AnimatePresence>
              )}
            </motion.div>
          )}

          {/* ── Video Library ── */}
          {activeTab === "videos" && (
            <motion.div key="videos" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-bold">Video Library</h2>
                  <p className="text-sm text-muted-foreground mt-1">Official footage including drone coverage, ceremonies, and progress updates.</p>
                </div>
                <Badge variant="outline">{videos.length} videos</Badge>
              </div>

              {mediaLoading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {Array.from({ length: 3 }).map((_, i) => <GallerySkeleton key={i} />)}
                </div>
              ) : !videos.length ? (
                <div className="text-center py-24">
                  <Video className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
                  <p className="text-lg font-medium text-muted-foreground">No videos yet</p>
                  <p className="text-sm text-muted-foreground/70 mt-1">Official video content will appear here as it is published.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {videos.map(v => <VideoCard key={v.id} item={v} />)}
                </div>
              )}
            </motion.div>
          )}

          {/* ── Brand Assets ── */}
          {activeTab === "brand" && (
            <motion.div key="brand" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <BrandAssetsSection />
            </motion.div>
          )}

          {/* ── Press Resources ── */}
          {activeTab === "kit" && (
            <motion.div key="kit" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <PressResourcesSection />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Contacts */}
      <ContactsBar />
    </div>
  );
}
