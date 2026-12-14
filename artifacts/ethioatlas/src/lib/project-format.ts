/** Heritage sites carry an origin year, sometimes BCE (stored as a negative number). */
export function formatYear(year: number): string {
  if (year < 0) return `${-year} BCE`;
  if (year < 1000) return `${year} CE`;
  return String(year);
}

export function isHeritage(project: { categoryName?: string | null }): boolean {
  return /heritage/i.test(project.categoryName ?? "");
}

export function yearLabel(project: { categoryName?: string | null; status?: string | null }): string {
  if (isHeritage(project)) return "Dates from";
  return project.status === "completed" ? "Completed" : "Target year";
}

/**
 * Amounts are stored as free text, e.g. "$35 billion ETB", which puts a dollar
 * sign on birr. Show the currency once, in front.
 */
export function formatInvestment(raw: string): string {
  const match = raw.trim().match(/^\$?\s*(.+?)\s+(ETB|USD)$/i);
  if (!match) return raw;
  return match[2].toUpperCase() === "ETB" ? `ETB ${match[1]}` : `US$${match[1]}`;
}

/** "Completed" makes no sense for a 12th-century church. */
export function statusLabel(project: { categoryName?: string | null; status: string }): string {
  if (isHeritage(project)) return "Heritage site";
  if (project.status === "completed") return "Completed";
  if (project.status === "planned" || project.status === "planning") return "Planned";
  return "In progress";
}
