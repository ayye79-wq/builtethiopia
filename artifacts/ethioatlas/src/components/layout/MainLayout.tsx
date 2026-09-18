import { ReactNode, useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Menu, X, ChevronDown, ArrowUp } from "lucide-react";

const PAGE_TITLES: Record<string, string> = {
  "/": "BuiltEthiopia — Ethiopia's Digital Atlas of Development & Heritage",
  "/explore": "Projects — BuiltEthiopia",
  "/map": "Interactive Map — BuiltEthiopia",
  "/dashboard": "National Dashboard — BuiltEthiopia",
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
  "/government": "Government Partnership — BuiltEthiopia",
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

const PRIMARY_NAV = [
  { href: "/explore", label: "Projects" },
  { href: "/intelligence", label: "Intelligence" },
  { href: "/organizations", label: "Organizations" },
  { href: "/map", label: "Map" },
  { href: "/dashboard", label: "Dashboard" },
  { href: "/about", label: "About" },
];

const MORE_NAV = [
  { href: "/media", label: "Media Centre" },
  { href: "/documents", label: "Document Library" },
  { href: "/heritage", label: "Heritage Sites" },
  { href: "/tourism", label: "Tourism" },
  { href: "/investment", label: "Investment" },
  { href: "/opportunity", label: "Opportunities" },
  { href: "/services", label: "Services" },
  { href: "/chat", label: "Fantoli AI" },
];

const FOOTER_PLATFORM = [
  { href: "/explore", label: "Projects Database" },
  { href: "/documents", label: "Document Library" },
  { href: "/organizations", label: "Organizations" },
  { href: "/map", label: "Interactive Map" },
  { href: "/dashboard", label: "National Dashboard" },
  { href: "/heritage", label: "Heritage Sites" },
  { href: "/tourism", label: "Tourism" },
  { href: "/intelligence", label: "Professional Intelligence" },
  { href: "/services", label: "Advisory & Field Services" },
];

const FOOTER_INSTITUTIONAL = [
  { href: "/institutional-profile", label: "Institutional Profile" },
  { href: "/government", label: "Government Partnership" },
  { href: "/submit", label: "Share Information" },
  { href: "/editorial-policy", label: "Editorial Policy" },
  { href: "/corrections-policy", label: "Corrections Policy" },
  { href: "/contact", label: "Contact" },
];

const FOOTER_PRESS = [
  { href: "/about", label: "About BuiltEthiopia" },
  { href: "/media", label: "Media Centre" },
  { href: "/annual-report", label: "Annual Report" },
  { href: "/media-kit", label: "Media Kit" },
  { href: "/press-kit", label: "Press Kit" },
  { href: "/chat", label: "Fantoli AI" },
];

export default function MainLayout({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
    setMoreOpen(false);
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
      <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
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

              {/* More dropdown */}
              <div className="relative">
                <button
                  onClick={() => setMoreOpen((v) => !v)}
                  className="flex items-center gap-1 text-foreground/60 hover:text-foreground/80 transition-colors"
                >
                  More{" "}
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform ${moreOpen ? "rotate-180" : ""}`}
                  />
                </button>
                {moreOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-10"
                      onClick={() => setMoreOpen(false)}
                    />
                    <div className="absolute top-full left-0 mt-2 w-48 rounded-xl border border-border bg-background shadow-lg z-20 overflow-hidden">
                      {MORE_NAV.map(({ href, label }) => (
                        <Link
                          key={href}
                          href={href}
                          className={`block px-4 py-2.5 text-sm transition-colors hover:bg-muted ${
                            isActive(href)
                              ? "text-primary font-medium"
                              : "text-foreground/70"
                          }`}
                        >
                          {label}
                        </Link>
                      ))}
                    </div>
                  </>
                )}
              </div>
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

            <div className="mt-4 mb-2 px-4 text-[10px] uppercase tracking-widest text-muted-foreground font-medium">
              More
            </div>
            {MORE_NAV.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                  isActive(href)
                    ? "bg-primary/10 text-primary"
                    : "text-foreground/60 hover:bg-muted"
                }`}
              >
                {label}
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
            Ethiopia's Digital Atlas of Development &amp; Heritage
          </div>
        </div>
      )}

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
            {/* Brand */}
            <div className="col-span-2 md:col-span-1">
              <Link
                href="/"
                className="font-serif font-bold text-xl text-white tracking-tight block mb-3"
              >
                BuiltEthiopia
              </Link>
              <p className="text-sm text-slate-400 leading-relaxed mb-4 max-w-xs">
                Ethiopia's national development intelligence platform — the
                authoritative digital atlas of infrastructure, heritage, and
                opportunity.
              </p>
              <a
                href="mailto:info@builtethiopia.com"
                className="inline-flex items-center gap-1.5 text-sm text-orange-400 hover:text-orange-300 transition-colors font-medium"
              >
                info@builtethiopia.com
              </a>
            </div>

            {/* Platform */}
            <div>
              <h4 className="text-[11px] uppercase tracking-widest font-semibold text-slate-500 mb-4">
                Platform
              </h4>
              <ul className="space-y-2.5">
                {FOOTER_PLATFORM.map(({ href, label }) => (
                  <li key={href}>
                    <Link
                      href={href}
                      className="text-sm text-slate-400 hover:text-white transition-colors"
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Institutional */}
            <div>
              <h4 className="text-[11px] uppercase tracking-widest font-semibold text-slate-500 mb-4">
                Institutional
              </h4>
              <ul className="space-y-2.5">
                {FOOTER_INSTITUTIONAL.map(({ href, label }) => (
                  <li key={href}>
                    <Link
                      href={href}
                      className="text-sm text-slate-400 hover:text-white transition-colors"
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Press & Media */}
            <div>
              <h4 className="text-[11px] uppercase tracking-widest font-semibold text-slate-500 mb-4">
                Press & Media
              </h4>
              <ul className="space-y-2.5">
                {FOOTER_PRESS.map(({ href, label }) => (
                  <li key={href}>
                    <Link
                      href={href}
                      className="text-sm text-slate-400 hover:text-white transition-colors"
                    >
                      {label}
                    </Link>
                  </li>
                ))}
                <li>
                  <a
                    href="mailto:media@builtethiopia.com"
                    className="text-sm text-slate-400 hover:text-white transition-colors"
                  >
                    media@builtethiopia.com
                  </a>
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom bar */}
          <div className="mt-10 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600">
            <p>
              © {new Date().getFullYear()} BuiltEthiopia · Ethiopia's Digital
              Atlas of Development, Heritage &amp; Opportunity
            </p>
            <div className="flex items-center gap-5">
              <Link
                href="/about"
                className="hover:text-slate-400 transition-colors"
              >
                About
              </Link>
              <Link
                href="/editorial-policy"
                className="hover:text-slate-400 transition-colors"
              >
                Editorial Policy
              </Link>
              <Link
                href="/government"
                className="hover:text-slate-400 transition-colors"
              >
                Government Partnership
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
