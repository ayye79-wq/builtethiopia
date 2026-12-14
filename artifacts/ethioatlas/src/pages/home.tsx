import { Link } from "wouter";
import {
  useGetPlatformStats,
  useGetFeaturedProjects,
  useGetStatsByRegion,
  useListCategories,
} from "@workspace/api-client-react";
import { ArrowRight, Landmark, Map, Mountain, Route, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ProjectImage } from "@/components/ProjectImage";
import { statusLabel } from "@/lib/project-format";

const CORRIDOR_PHOTOS = `${import.meta.env.BASE_URL}images/home`;
const PHOTO_CREDIT = "Photos: Addis Ababa Corridor & Riverside Project (corridorandriverside.gov.et)";

const hideBrokenImage = (e: React.SyntheticEvent<HTMLImageElement>) => {
  e.currentTarget.style.visibility = "hidden";
};

export default function Home() {
  const { data: stats } = useGetPlatformStats();
  const { data: byRegion } = useGetStatsByRegion();
  const { data: categories } = useListCategories();
  const { data: featured, isLoading, isError } = useGetFeaturedProjects();

  const regionsCovered = Array.isArray(byRegion)
    ? byRegion.filter((r) => r.projectCount > 0).length
    : undefined;
  const featuredProjects = Array.isArray(featured) ? featured.slice(0, 3) : [];

  const figures = [
    { value: stats?.totalProjects, label: "projects and sites" },
    { value: regionsCovered, label: "regions" },
    { value: Array.isArray(categories) ? categories.length : undefined, label: "categories" },
  ].filter((f) => f.value != null);

  return (
    <div className="flex flex-col overflow-x-hidden">
      {/* ── Hero ─────────────────────────────────────────────── */}
      <section className="relative min-h-[78vh] flex items-end overflow-hidden bg-slate-950">
        <img
          src={`${CORRIDOR_PHOTOS}/corridor-hero.webp`}
          alt="Addis Ababa at night, seen from above"
          fetchPriority="high"
          onError={hideBrokenImage}
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-slate-950/20" />

        <div className="container relative z-10 mx-auto px-4 md:px-8 pt-28 pb-14 md:pb-20">
          <div className="max-w-3xl">
            <h1 className="text-5xl md:text-7xl font-serif font-bold tracking-tight text-white leading-[1.05] mb-5">
              A nation <span className="text-primary">rising</span>
            </h1>
            <p className="text-lg md:text-xl text-white/85 leading-relaxed mb-8 max-w-2xl">
              An independent atlas of what Ethiopia is building and preserving,
              from Addis Ababa's new corridors to the churches of Lalibela.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 mb-10">
              <Button asChild size="lg" className="h-12 px-8 text-base rounded-full">
                <Link href="/explore">
                  Explore projects <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="h-12 px-8 text-base rounded-full bg-white/10 hover:bg-white/20 text-white hover:text-white border-white/30 backdrop-blur"
              >
                <Link href="/map">
                  Open the map <Map className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
            {/* Every figure here is computed from the database. */}
            <dl className="flex flex-wrap gap-x-10 gap-y-4 min-h-14">
              {figures.map(({ value, label }) => (
                <div key={label} className="flex flex-col-reverse">
                  <dt className="text-sm text-white/65">{label}</dt>
                  <dd className="text-3xl font-serif font-bold text-white tabular-nums">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* ── Featured projects ────────────────────────────────── */}
      <section className="py-16 md:py-20">
        <div className="container mx-auto px-4 md:px-8">
          <div className="flex items-end justify-between gap-4 mb-8">
            <h2 className="text-3xl md:text-4xl font-serif font-bold">Start with these</h2>
            <Link
              href="/explore"
              className="inline-flex items-center gap-1.5 py-2 text-sm font-medium text-primary hover:underline shrink-0"
            >
              All projects <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {isError || (!isLoading && featuredProjects.length === 0) ? (
            <p className="rounded-2xl border border-border bg-muted/30 p-8 text-center text-muted-foreground">
              Projects can't be loaded right now. Please try again in a few minutes.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {isLoading
                ? [1, 2, 3].map((i) => <Skeleton key={i} className="h-80 rounded-2xl" />)
                : featuredProjects.map((project) => (
                    <Link
                      key={project.id}
                      href={`/projects/${project.id}`}
                      className="group rounded-2xl overflow-hidden border border-border/50 bg-card hover:shadow-md transition-shadow"
                    >
                      <div className="h-52 overflow-hidden relative">
                        <ProjectImage
                          project={project}
                          className="group-hover:scale-105 transition-transform duration-500"
                        />
                        <Badge className="absolute top-3 right-3 bg-background/90 text-foreground hover:bg-background/90">
                          {statusLabel(project)}
                        </Badge>
                      </div>
                      <div className="p-5">
                        <p className="text-xs text-muted-foreground mb-1.5">
                          {[project.categoryName, project.regionName].filter(Boolean).join(" · ")}
                        </p>
                        <h3 className="font-serif font-bold text-lg leading-snug group-hover:text-primary transition-colors">
                          {project.name}
                        </h3>
                        <p className="text-muted-foreground text-sm mt-2 line-clamp-2">
                          {project.shortDescription}
                        </p>
                      </div>
                    </Link>
                  ))}
            </div>
          )}
        </div>
      </section>

      {/* ── Addis Ababa photo feature ────────────────────────── */}
      <section className="bg-slate-950 text-white py-16 md:py-20">
        <div className="container mx-auto px-4 md:px-8">
          <div className="grid md:grid-cols-2 gap-4 md:gap-12 md:items-end mb-8">
            <h2 className="text-3xl md:text-5xl font-serif font-bold leading-tight">
              Addis Ababa is changing fast
            </h2>
            <p className="text-slate-300 leading-relaxed">
              Wider streets, cycle lanes and riverside parks are remaking the
              capital.
            </p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 md:grid-rows-2 gap-2 md:h-[520px]">
            {[
              { src: "corridor-1.webp", alt: "Traffic passing a landscaped roundabout lined with African flags in Addis Ababa", cls: "col-span-2 md:row-span-2 h-60 md:h-auto" },
              { src: "corridor-2.webp", alt: "African flags along a rebuilt road in Addis Ababa", cls: "col-span-2 h-40 md:h-auto" },
              { src: "corridor-3.webp", alt: "Rebuilt junction in Addis Ababa at night, from above", cls: "h-36 md:h-auto" },
              { src: "corridor-4.webp", alt: "New road with cycle lanes and walkways, from above", cls: "h-36 md:h-auto" },
            ].map(({ src, alt, cls }) => (
              <div key={src} className={`rounded-xl overflow-hidden bg-slate-900 ${cls}`}>
                <img
                  src={`${CORRIDOR_PHOTOS}/${src}`}
                  alt={alt}
                  loading="lazy"
                  onError={hideBrokenImage}
                  className="w-full h-full object-cover"
                />
              </div>
            ))}
          </div>
          <p className="text-xs text-slate-400 mt-3">{PHOTO_CREDIT}</p>
        </div>
      </section>

      {/* ── Ways in ──────────────────────────────────────────── */}
      <section className="py-16 md:py-20">
        <div className="container mx-auto px-4 md:px-8">
          <h2 className="text-3xl md:text-4xl font-serif font-bold mb-8">Browse by interest</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { href: "/explore?category=corridor-development", icon: Route, title: "Streets and transport", text: "Corridors, light rail and public space." },
              { href: "/heritage", icon: Landmark, title: "Heritage", text: "Lalibela, Aksum, Harar and the National Museum." },
              { href: "/tourism", icon: Mountain, title: "Landscapes", text: "The Simien Mountains and the Rift Valley lakes." },
              { href: "/chat", icon: Sparkles, title: "Ask Fantoli", text: "An AI guide that answers from the atlas records." },
            ].map(({ href, icon: Icon, title, text }) => (
              <Link
                key={title}
                href={href}
                className="group rounded-2xl border border-border/60 bg-card p-6 hover:border-primary/50 transition-colors"
              >
                <Icon className="h-6 w-6 text-primary mb-5" />
                <h3 className="font-serif font-bold text-lg mb-1 group-hover:text-primary transition-colors">
                  {title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{text}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
