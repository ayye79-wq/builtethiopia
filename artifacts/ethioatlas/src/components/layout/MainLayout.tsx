import { ReactNode, useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Menu, X, ArrowUp } from "lucide-react";

const PAGE_TITLES: Record<string, string> = {
  "/": "BuiltEthiopia — An atlas of what Ethiopia is building",
  "/explore": "Projects — BuiltEthiopia",
  "/map": "Interactive Map — BuiltEthiopia",
  "/dashboard": "Dashboard — BuiltEthiopia",
  "/about": "About — BuiltEthiopia",
  "/heritage": "Heritage Sites — BuiltEthiopia",
  "/tourism": "Tourism Explorer — BuiltEthiopia",
  "/investment": "Investment Portal — BuiltEthiopia",
  "/opportunity": "Opportunity Engine — BuiltEthiopia",
  "/organizations": "Organizations — BuiltEthiopia",
  "/chat": "Fantoli AI — BuiltEthiopia",
  "/documents": "Document Library — BuiltEthiopia",
  "/media": "Media Centre — BuiltEthiopia",
  "/submit": "Share Information — BuiltEthiopia",
  "/contact": "Contact — BuiltEthiopia",
  "/government": "For Public Institutions — BuiltEthiopia",
  "/annual-report": "Annual Development Report — BuiltEthiopia",
  "/media-kit": "Media Kit — BuiltEthiopia",
  "/press-kit": "Press Kit — BuiltEthiopia",
  "/editorial-policy": "Editorial Policy — BuiltEthiopia",
  "/corrections-policy": "Corrections Policy — BuiltEthiopia",
  "/projects": "Projects — BuiltEthiopia",
  "/admin/submissions": "Admin — BuiltEthiopia",
  "/admin/users": "Team Access — CRM — BuiltEthiopia",
  "/admin/organizations": "Organizations CRM — BuiltEthiopia",
  "/admin": "Collaboration CRM — BuiltEthiopia",
  "/institutional-profile": "Institutional Profile — BuiltEthiopia",
  "/intelligence": "Professional Intelligence — BuiltEthiopia",
  "/services": "Advisory & Field Services — BuiltEthiopia",
};

/**
 * Only finished pages are linked. Organizations, documents, media, services,
 * intelligence, the annual report and the press/media kits still resolve by URL,
 * but stay out of navigation until they have real content.
 */
const PRIMARY_NAV = [
  { href: "/explore", label: "Projects" },
  { href: "/map", label: "Map" },
  { href: "/heritage", label: "Heritage" },
  { href: "/tourism", label: "Tourism" },
  { href: "/chat", label: "Ask Fantoli" },
  { href: "/about", label: "About" },
];

const FOOTER_ATLAS = [
  ...PRIMARY_NAV.filter(({ href }) => href !== "/about"),
  { href: "/investment", label: "Investment" },
  { href: "/dashboard", label: "Dashboard" },
];

const FOOTER_ABOUT = [
  { href: "/about", label: "About" },
  { href: "/editorial-policy", label: "Editorial policy" },
  { href: "/corrections-policy", label: "Corrections" },
  { href: "/submit", label: "Share information" },
  { href: "/contact", label: "Contact" },
];

export default function MainLayout({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [location]);
  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  /* Page title — match exact, then prefix-match (e.g. /projects/123) */
  useEffect(() => {
    const exact = PAGE_TITLES[location];
    if (exact) {
      document.title = exact;
      return;
    }
    const prefix = Object.keys(PAGE_TITLES).find(
      (k) => k !== "/" && location.startsWith(k),
    );
    document.title = prefix ? PAGE_TITLES[prefix] : "BuiltEthiopia";
  }, [location]);

  /* Scroll-to-top visibility */
  useEffect(() => {
    const handler = () => setShowScrollTop(window.scrollY > 500);
    window.addEventListener("scroll", handler, { passive: true });
    return () => window.removeEventListener("scroll", handler);
  }, []);

  const isActive = (href: string) =>
    location === href || (href !== "/" && location.startsWith(href));

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      {/* ── Header ─────────────────────────────────────────────────────── */}
      <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur">
        <div className="container flex h-14 max-w-screen-2xl items-center px-4 md:px-8 mx-auto">
          {/* Desktop */}
          <div className="mr-4 hidden md:flex w-full items-center">
            <Link
              href="/"
              className="mr-8 flex items-center font-serif font-bold text-xl tracking-tight text-primary shrink-0"
            >
              BuiltEthiopia
            </Link>
            <nav className="flex items-center space-x-5 text-sm font-medium">
              {PRIMARY_NAV.map(({ href, label }) => (
                <Link
                  key={href}
                  href={href}
                  className={`transition-colors hover:text-foreground/80 ${
                    isActive(href)
                      ? "text-foreground font-semibold"
                      : "text-foreground/60"
                  }`}
                >
                  {label}
                </Link>
              ))}
            </nav>

            {/* CTA */}
            <div className="ml-auto">
              <Link
                href="/submit"
                className="inline-flex items-center text-xs font-medium px-3.5 py-1.5 rounded-full bg-primary text-white hover:bg-primary/90 transition-colors"
              >
                Share Information
              </Link>
            </div>
          </div>

          {/* Mobile */}
          <div className="flex md:hidden w-full items-center justify-between">
            <Link
              href="/"
              className="font-serif font-bold text-lg text-primary"
            >
              BuiltEthiopia
            </Link>
            <button
              onClick={() => setMenuOpen((v) => !v)}
              className="p-2 rounded-md text-foreground/70 hover:text-foreground hover:bg-muted transition-colors"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
            >
              {menuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden fixed inset-0 top-14 z-40 bg-background/98 backdrop-blur-sm flex flex-col">
          <nav className="flex flex-col px-6 pt-6 pb-4 gap-1 overflow-y-auto flex-1">
            {PRIMARY_NAV.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-3 px-4 py-3.5 rounded-xl text-base font-medium transition-colors ${
                  isActive(href)
                    ? "bg-primary/10 text-primary font-semibold"
                    : "text-foreground/80 hover:bg-muted"
                }`}
              >
                {label}
                {isActive(href) && (
                  <span className="ml-auto w-1.5 h-1.5 rounded-full bg-primary" />
                )}
              </Link>
            ))}

            <div className="mt-4 px-4">
              <Link
                href="/submit"
                className="block text-center text-sm font-medium px-4 py-3 rounded-xl bg-primary text-white hover:bg-primary/90 transition-colors"
              >
                Share Information
              </Link>
            </div>
          </nav>
          <div className="px-6 pb-8 text-center text-xs text-muted-foreground">
            An independent atlas of what Ethiopia is building
          </div>
        </div>
      )}

      <p className="bg-amber-50 border-b border-amber-200 text-amber-950 text-center text-[13px] leading-snug px-4 py-2">
        <strong className="font-semibold">Under construction.</strong> Records come
        from public reports and haven't been independently verified yet.{" "}
        <Link href="/corrections-policy" className="underline underline-offset-2 whitespace-nowrap">
          Spotted an error?
        </Link>
      </p>

      <main className="flex-1 w-full">{children}</main>

      {/* ── Scroll-to-top ───────────────────────────────────────────────── */}
      {showScrollTop && (
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label="Scroll to top"
          className="fixed bottom-6 right-6 z-50 h-10 w-10 rounded-full bg-primary text-white shadow-lg flex items-center justify-center hover:bg-primary/90 transition-all hover:scale-110 active:scale-95"
        >
          <ArrowUp className="h-4 w-4" />
        </button>
      )}

      {/* ── Footer ─────────────────────────────────────────────────────── */}
      <footer className="border-t border-border/40 bg-slate-950 text-slate-300">
        <div className="container max-w-screen-2xl mx-auto px-4 md:px-8 py-12">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-10">
            <div className="col-span-2">
              <Link
                href="/"
                className="font-serif font-bold text-xl text-white tracking-tight block mb-3"
              >
                BuiltEthiopia
              </Link>
              <p className="text-sm text-slate-400 leading-relaxed mb-4 max-w-sm">
                An independent atlas of what Ethiopia is building and
                preserving. Not affiliated with any government body.
              </p>
              <a
                href="mailto:hello@builtethiopia.com"
                className="text-sm text-orange-400 hover:text-orange-300 transition-colors font-medium"
              >
                hello@builtethiopia.com
              </a>
            </div>
            {[
              { title: "Atlas", links: FOOTER_ATLAS },
              { title: "About", links: FOOTER_ABOUT },
            ].map(({ title, links }) => (
              <nav key={title} aria-label={title}>
                <h2 className="text-sm font-semibold text-slate-200 mb-3">{title}</h2>
                <ul>
                  {links.map(({ href, label }) => (
                    <li key={href}>
                      <Link
                        href={href}
                        className="inline-block py-1.5 text-sm text-slate-400 hover:text-white transition-colors"
                      >
                        {label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>

          <p className="mt-10 pt-6 border-t border-slate-800 text-xs text-slate-400">
            © {new Date().getFullYear()} BuiltEthiopia
          </p>
        </div>
      </footer>
    </div>
  );
}
