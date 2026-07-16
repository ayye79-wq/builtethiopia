import { Link } from "wouter";
import { Map, ArrowLeft, Search, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

const QUICK_LINKS = [
  { href: "/explore",    label: "Project Explorer" },
  { href: "/map",        label: "Interactive Map" },
  { href: "/heritage",   label: "Heritage Sites" },
  { href: "/investment", label: "Investment Portal" },
  { href: "/chat",       label: "Ask Fantoli AI" },
  { href: "/documents",  label: "Document Library" },
];

export default function NotFound() {
  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center px-4 text-center">
      <div className="mb-6 flex items-center justify-center h-20 w-20 rounded-full bg-primary/10 border border-primary/20">
        <Map className="h-9 w-9 text-primary" />
      </div>

      <p className="text-sm font-semibold uppercase tracking-widest text-primary mb-3">404 · Page Not Found</p>
      <h1 className="text-4xl md:text-5xl font-serif font-bold text-foreground mb-4">
        Off the Atlas
      </h1>
      <p className="text-muted-foreground max-w-sm mb-8 leading-relaxed">
        This page doesn't exist in our records. Try navigating to one of Ethiopia's documented destinations below.
      </p>

      <div className="flex flex-col sm:flex-row gap-3 mb-12">
        <Link href="/">
          <Button className="rounded-full h-11 px-6 gap-2">
            <ArrowLeft className="h-4 w-4" /> Back to Home
          </Button>
        </Link>
        <Link href="/chat">
          <Button variant="outline" className="rounded-full h-11 px-6 gap-2">
            <Sparkles className="h-4 w-4 text-primary" /> Ask Fantoli
          </Button>
        </Link>
      </div>

      <div className="border border-border rounded-2xl p-6 max-w-md w-full bg-muted/20">
        <p className="text-xs uppercase tracking-widest text-muted-foreground font-medium mb-4">Quick Navigation</p>
        <div className="grid grid-cols-2 gap-2">
          {QUICK_LINKS.map(({ href, label }) => (
            <Link key={href} href={href}>
              <span className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-muted-foreground hover:text-foreground hover:bg-background border border-transparent hover:border-border transition-all">
                <Search className="h-3 w-3 shrink-0" />{label}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
