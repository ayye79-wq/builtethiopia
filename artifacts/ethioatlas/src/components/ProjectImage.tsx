import { useState } from "react";
import { Factory, Landmark, Mountain, Route, TreePine, Waves, Building2, Zap } from "lucide-react";

interface ProjectImageSource {
  name: string;
  categoryName?: string | null;
  imageUrl?: string | null;
  imageAltText?: string | null;
}

const CATEGORY_TILES: Array<[RegExp, React.ElementType, string]> = [
  [/heritage/i, Landmark, "from-amber-800 to-stone-900"],
  [/investment|industr/i, Factory, "from-blue-900 to-slate-950"],
  [/tourism/i, Mountain, "from-emerald-800 to-slate-950"],
  [/river|water/i, Waves, "from-cyan-800 to-slate-950"],
  [/urban/i, TreePine, "from-rose-900 to-slate-950"],
  [/energy/i, Zap, "from-purple-900 to-slate-950"],
  [/corridor/i, Route, "from-orange-800 to-stone-900"],
];

/** Site photos are stored as "/images/…" and served from wherever the app is mounted. */
export function projectImageUrl(project: { imageUrl?: string | null }): string | null {
  const url = project.imageUrl;
  if (url?.startsWith("/")) return `${import.meta.env.BASE_URL}${url.slice(1)}`;
  return url || null;
}

/** Project photo that falls back to a category tile, never to an unrelated stock photo. */
export function ProjectImage({
  project,
  className = "",
}: {
  project: ProjectImageSource;
  className?: string;
}) {
  const url = projectImageUrl(project);
  const [failedUrl, setFailedUrl] = useState<string | null>(null);

  if (url && url !== failedUrl) {
    return (
      <img
        src={url}
        alt={project.imageAltText ?? project.name}
        loading="lazy"
        decoding="async"
        className={`w-full h-full object-cover ${className}`}
        onError={() => setFailedUrl(url)}
      />
    );
  }

  const [, Icon, gradient] = CATEGORY_TILES.find(([re]) => re.test(project.categoryName ?? "")) ?? [
    null,
    Building2,
    "from-slate-700 to-slate-950",
  ];
  return (
    <div
      role="img"
      aria-label={`${project.name} (no photo yet)`}
      className={`w-full h-full flex items-center justify-center bg-gradient-to-br ${gradient}`}
    >
      <Icon className="h-12 w-12 text-white/30" />
    </div>
  );
}
