import { useState } from "react";
import { Factory, Landmark, Mountain, Route, TreePine, Waves, Building2 } from "lucide-react";

interface ProjectImageSource {
  slug?: string | null;
  name: string;
  categoryName?: string | null;
  imageUrl?: string | null;
  imageAltText?: string | null;
}

/**
 * Photos that replace the hotlinked URL in the database. Paths are relative to
 * public/images; full URLs are used as they are.
 * `null` means the stored photo shows something else, so use the category tile.
 */
const OVERRIDES: Record<string, string | null> = {
  "addis-ababa-corridor-development": "projects/addis-corridor.webp",
  "sheger-river-restoration": "projects/sheger-riverside.webp",
  // Stored URL is dead. Pexels licence.
  "lalibela-rock-hewn-churches":
    "https://images.pexels.com/photos/7438884/pexels-photo-7438884.jpeg?auto=compress&cs=tinysrgb&w=1280",
  "harar-jugol-walled-city": "projects/harar-jugol.webp",
  // Stored photo is of Hawassa Industrial Park, a different project.
  "bole-lemi-industrial-park": null,
};

const CATEGORY_TILES: Array<[RegExp, React.ElementType, string]> = [
  [/heritage/i, Landmark, "from-amber-800 to-stone-900"],
  [/investment|industr/i, Factory, "from-blue-900 to-slate-950"],
  [/tourism/i, Mountain, "from-emerald-800 to-slate-950"],
  [/river|water/i, Waves, "from-cyan-800 to-slate-950"],
  [/urban/i, TreePine, "from-rose-900 to-slate-950"],
  [/corridor/i, Route, "from-orange-800 to-stone-900"],
];

export function projectImageUrl(project: ProjectImageSource): string | null {
  const override = OVERRIDES[project.slug ?? ""];
  if (override === null) return null;
  if (override?.startsWith("https://")) return override;
  if (override) return `${import.meta.env.BASE_URL}images/${override}`;
  return project.imageUrl || null;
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
