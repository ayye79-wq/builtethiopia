import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  TrendingUp, Users, Building2, Sparkles, MapPin, ArrowRight,
  Loader2, ChevronRight, Star, Lightbulb, BarChart3,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

type Mode = "investor" | "diaspora" | "government";

interface Opportunity {
  location: string;
  score: number;
  title: string;
  reason: string;
  tags: string[];
  category: string;
}

interface AnalysisResult {
  headline: string;
  topOpportunities: Opportunity[];
  analysis: string;
  callToAction: string;
}

/* ─── Persona definitions ──────────────────────────────────────────────── */
const MODES: {
  id: Mode;
  icon: typeof TrendingUp;
  emoji: string;
  label: string;
  description: string;
  color: string;
  activeColor: string;
  activeBg: string;
  activeBorder: string;
}[] = [
  {
    id: "investor",
    icon: TrendingUp,
    emoji: "📈",
    label: "Investor",
    description: "Find sectors and locations with the strongest growth potential for capital deployment.",
    color: "text-muted-foreground",
    activeColor: "text-primary",
    activeBg: "bg-primary/5",
    activeBorder: "border-primary/40",
  },
  {
    id: "diaspora",
    icon: Users,
    emoji: "🌍",
    label: "Diaspora",
    description: "Discover opportunities connected to your home region to contribute or invest remotely.",
    color: "text-muted-foreground",
    activeColor: "text-emerald-700",
    activeBg: "bg-emerald-500/5",
    activeBorder: "border-emerald-500/40",
  },
  {
    id: "government",
    icon: Building2,
    emoji: "🏛",
    label: "Government",
    description: "Identify strategic development gaps and infrastructure priorities across regions.",
    color: "text-muted-foreground",
    activeColor: "text-blue-700",
    activeBg: "bg-blue-500/5",
    activeBorder: "border-blue-500/40",
  },
];

const REGIONS = [
  "All Regions", "Addis Ababa", "Amhara", "Oromia", "Tigray",
  "SNNPR", "Afar", "Somali", "Dire Dawa", "Harari",
];

const EXAMPLE_QUERIES: Record<Mode, string[]> = {
  investor: [
    "I have $500,000. Where should I invest in Ethiopian tourism?",
    "Best opportunities for boutique hotel development in heritage cities",
    "Where is eco-tourism infrastructure most underdeveloped?",
  ],
  diaspora: [
    "I'm from Gondar. What can I contribute or invest in?",
    "Technology and startup opportunities in Addis Ababa",
    "Agricultural investment opportunities near my home region of Sidama",
  ],
  government: [
    "Which UNESCO heritage sites have poor tourism infrastructure?",
    "Regions with industrial parks but low connectivity to ports",
    "Where is the gap between corridor development and hotel capacity?",
  ],
};

/* ─── Sample output shown before first real analysis ───────────────────── */
const SAMPLE_RESULT: AnalysisResult = {
  headline: "Bahir Dar presents the strongest boutique hospitality opportunity in Ethiopia's heritage corridor — high heritage density, active airport, and a critical shortage of quality accommodation.",
  topOpportunities: [
    {
      location: "Bahir Dar, Amhara",
      score: 91,
      title: "Boutique Hotel Development",
      reason: "Lake Tana, the Blue Nile Falls, and 7 island monasteries draw 180,000+ visitors annually — yet fewer than 400 quality hotel beds exist. Demand is structurally undersupplied.",
      tags: ["Tourism", "Heritage Corridor", "Airport Access"],
      category: "Hospitality",
    },
    {
      location: "Lalibela, Amhara",
      score: 87,
      title: "Heritage Eco-Lodge",
      reason: "New all-weather road completed 2023. UNESCO site with 60% tourism growth since 2018. No international-standard eco-lodge within 15km of the churches.",
      tags: ["UNESCO Site", "Eco-Tourism", "Road Access"],
      category: "Heritage",
    },
    {
      location: "Hawassa, SNNPR",
      score: 83,
      title: "Conference & Business Hotel",
      reason: "Hawassa Industrial Park hosts 30,000+ workers from 30+ countries. Business travel demand is unmet. Proximity to airport and expressway makes logistics straightforward.",
      tags: ["Industrial Park", "Business Travel", "Lake Hawassa"],
      category: "Hospitality",
    },
  ],
  analysis: "Ethiopia's tourism infrastructure gap is structural, not cyclical. The country recorded 1.1M international arrivals in 2019 but has fewer than 12,000 internationally certified hotel rooms — a ratio far below peer economies like Kenya or Tanzania.\n\nThe most attractive entry points share three traits: an active regional airport, a UNESCO or heritage anchor within 30km, and a major infrastructure project completed in the last 5 years that has reduced access friction.\n\nBahir Dar, Lalibela, and Axum all meet these criteria. The $500,000 budget is sufficient for a 12–20 room boutique property in Bahir Dar or a 6–10 room eco-lodge in Lalibela under local partnership structures.",
  callToAction: "Contact the Ethiopian Investment Commission (EIC) to access the Tourism Investment Guide and regional land-lease terms for hotel development — initial consultations are free for qualifying foreign investors.",
};

/* ─── Score ring ───────────────────────────────────────────────────────── */
function ScoreRing({ score, size = 72 }: { score: number; size?: number }) {
  const radius = (size - 12) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  const color = score >= 85 ? "#e8650a" : score >= 70 ? "#2d8a4e" : "#3b82f6";

  return (
    <div className="relative flex items-center justify-center shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="currentColor" strokeWidth={5} className="text-muted/40" />
        <motion.circle
          cx={size / 2} cy={size / 2} r={radius} fill="none"
          stroke={color} strokeWidth={5} strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1, ease: "easeOut", delay: 0.2 }}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="text-sm font-bold tabular-nums leading-none" style={{ color }}>{score}</span>
        <span className="text-[9px] text-muted-foreground leading-none mt-0.5">/100</span>
      </div>
    </div>
  );
}

/* ─── Opportunity card ─────────────────────────────────────────────────── */
function OpportunityCard({ opp, index, isSample }: { opp: Opportunity; index: number; isSample?: boolean }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className={`bg-card border rounded-xl p-5 hover:shadow-md transition-shadow duration-200 ${isSample ? "border-border/40" : "border-border/60"}`}
    >
      <div className="flex items-start justify-between gap-4 mb-3">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-1.5">
            <MapPin className="h-3 w-3 shrink-0" />
            <span className="truncate">{opp.location}</span>
          </div>
          <h3 className="text-sm font-semibold text-foreground leading-tight">{opp.title}</h3>
        </div>
        <ScoreRing score={opp.score} />
      </div>
      <p className="text-xs text-muted-foreground leading-relaxed mb-3">{opp.reason}</p>
      <div className="flex flex-wrap gap-1.5">
        {opp.tags?.slice(0, 3).map((tag) => (
          <Badge key={tag} variant="outline" className="text-xs px-2 py-0.5 border-border/60 font-normal">{tag}</Badge>
        ))}
        {opp.category && (
          <Badge className="text-xs px-2 py-0.5 bg-primary/10 text-primary border-0 font-normal">{opp.category}</Badge>
        )}
      </div>
    </motion.div>
  );
}

/* ─── Result panel ─────────────────────────────────────────────────────── */
function ResultPanel({ result, isSample, onReset }: { result: AnalysisResult; isSample: boolean; onReset?: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-5"
    >
      {/* Sample label */}
      {isSample && (
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Lightbulb className="h-3.5 w-3.5" />
          <span>Example analysis — run your own question above to get a live result</span>
        </div>
      )}

      {/* Headline */}
      <div className={`flex items-start gap-3 rounded-xl px-5 py-4 border ${isSample ? "bg-muted/30 border-border/40" : "bg-primary/5 border-primary/15"}`}>
        <Star className={`h-4 w-4 mt-0.5 shrink-0 ${isSample ? "text-muted-foreground" : "text-primary"}`} />
        <p className="text-sm font-medium text-foreground leading-relaxed">{result.headline}</p>
      </div>

      {/* Opportunity cards */}
      {result.topOpportunities?.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-3">
            <BarChart3 className="h-3.5 w-3.5 text-muted-foreground" />
            <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Top Opportunities</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {result.topOpportunities.map((opp, i) => (
              <OpportunityCard key={i} opp={opp} index={i} isSample={isSample} />
            ))}
          </div>
        </div>
      )}

      {/* Strategic Analysis */}
      {result.analysis && (
        <div className="bg-card border border-border/60 rounded-xl p-6">
          <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-4">Strategic Analysis</h2>
          <div className="space-y-3">
            {result.analysis.split("\n\n").map((para, i) => (
              <p key={i} className="text-sm text-foreground/85 leading-relaxed">{para}</p>
            ))}
          </div>
        </div>
      )}

      {/* Call to action */}
      {result.callToAction && (
        <div className="flex items-start gap-3 bg-emerald-500/5 border border-emerald-500/20 rounded-xl px-5 py-4">
          <ChevronRight className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
          <div>
            <span className="text-xs font-semibold text-emerald-700 uppercase tracking-wide block mb-0.5">Next Step</span>
            <p className="text-sm text-foreground">{result.callToAction}</p>
          </div>
        </div>
      )}

      {/* Reset (only for live results) */}
      {!isSample && onReset && (
        <div className="text-center pt-2">
          <button
            onClick={onReset}
            className="text-xs text-muted-foreground hover:text-foreground transition-colors inline-flex items-center gap-1"
          >
            <ArrowRight className="h-3 w-3 rotate-180" /> Start new analysis
          </button>
        </div>
      )}
    </motion.div>
  );
}

/* ─── Page ─────────────────────────────────────────────────────────────── */
export default function OpportunityPage() {
  const [mode, setMode] = useState<Mode>("investor");
  const [query, setQuery] = useState("");
  const [budget, setBudget] = useState("");
  const [region, setRegion] = useState("All Regions");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function analyze() {
    if (!query.trim()) return;
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const resp = await fetch("/api/opportunity/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode,
          query: query.trim(),
          budget: budget || undefined,
          region: region !== "All Regions" ? region : undefined,
        }),
      });
      if (!resp.ok) throw new Error("Analysis failed");
      const data = await resp.json() as { result: AnalysisResult };
      setResult(data.result);
    } catch {
      setError("Analysis failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const showSample = !loading && !result;

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-10 max-w-5xl">

        {/* ── Header ─────────────────────────────────────────────────────── */}
        <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} className="mb-10 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-primary/10 border border-primary/20 rounded-full text-xs font-medium text-primary mb-5">
            <Sparkles className="h-3.5 w-3.5" />
            AI-Powered · Live Project Data
          </div>
          {/* Title: reduced from text-5xl to text-3xl/text-4xl — feels analytical, not marketing */}
          <h1 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-3">
            Opportunity Engine
          </h1>
          <p className="text-muted-foreground text-base md:text-lg max-w-xl mx-auto leading-relaxed">
            Not just what Ethiopia has built — but{" "}
            <span className="text-foreground font-semibold">where it should build next.</span>
          </p>
        </motion.div>

        {/* ── Persona cards ───────────────────────────────────────────────── */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          {MODES.map((m, i) => {
            const active = mode === m.id;
            return (
              <motion.button
                key={m.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }}
                onClick={() => { setMode(m.id); setResult(null); setError(null); }}
                className={`text-left rounded-2xl border-2 p-5 transition-all duration-200 ${
                  active ? `${m.activeBg} ${m.activeBorder} shadow-sm` : "border-border/40 bg-card hover:border-border"
                }`}
              >
                <div className="text-2xl mb-3">{m.emoji}</div>
                <div className={`text-base font-semibold mb-1.5 ${active ? m.activeColor : "text-foreground"}`}>
                  {m.label}
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">{m.description}</p>
                {active && (
                  <motion.div
                    layoutId="mode-indicator"
                    className="mt-3 h-0.5 w-10 bg-current rounded-full opacity-40"
                  />
                )}
              </motion.button>
            );
          })}
        </div>

        {/* ── Query form ──────────────────────────────────────────────────── */}
        <motion.div
          key={mode}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-card border border-border/60 rounded-2xl p-6 mb-8 shadow-sm"
        >
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-foreground mb-2 block">Your question</label>
              <Textarea
                placeholder={EXAMPLE_QUERIES[mode][0]}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="resize-none min-h-[96px] text-sm leading-relaxed"
                onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) analyze(); }}
              />
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              {mode === "investor" && (
                <div className="flex-1">
                  <label className="text-sm text-muted-foreground mb-1.5 block">Budget (optional)</label>
                  <Input
                    placeholder="e.g. $500,000 or 10M ETB"
                    value={budget}
                    onChange={(e) => setBudget(e.target.value)}
                    className="text-sm h-10"
                  />
                </div>
              )}
              <div className="flex-1">
                <label className="text-sm text-muted-foreground mb-1.5 block">Focus region</label>
                <Select value={region} onValueChange={setRegion}>
                  <SelectTrigger className="h-10 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {REGIONS.map((r) => (
                      <SelectItem key={r} value={r} className="text-sm">{r}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-end">
                <Button
                  onClick={analyze}
                  disabled={loading || !query.trim()}
                  className="h-10 px-7 gap-2 text-sm font-medium"
                >
                  {loading ? (
                    <><Loader2 className="h-4 w-4 animate-spin" /> Analyzing…</>
                  ) : (
                    <><Sparkles className="h-4 w-4" /> Run Analysis</>
                  )}
                </Button>
              </div>
            </div>

            {/* Example chips */}
            <div className="flex flex-wrap gap-2 pt-0.5">
              <span className="text-sm text-muted-foreground self-center">Try:</span>
              {EXAMPLE_QUERIES[mode].map((ex) => (
                <button
                  key={ex}
                  onClick={() => setQuery(ex)}
                  className="text-xs px-3 py-1.5 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white transition-colors border border-slate-700"
                >
                  {ex}
                </button>
              ))}
            </div>
          </div>
        </motion.div>

        {/* ── Error ───────────────────────────────────────────────────────── */}
        {error && (
          <div className="bg-destructive/10 border border-destructive/20 text-destructive rounded-xl px-4 py-3 text-sm mb-6">
            {error}
          </div>
        )}

        {/* ── Loading ──────────────────────────────────────────────────────── */}
        {loading && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-16">
            <div className="inline-flex flex-col items-center gap-4">
              <div className="relative">
                <div className="h-16 w-16 rounded-full border-2 border-primary/20 flex items-center justify-center">
                  <Sparkles className="h-7 w-7 text-primary animate-pulse" />
                </div>
                <motion.div
                  className="absolute inset-0 rounded-full border-2 border-primary/40 border-t-primary"
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">Analyzing Ethiopia's opportunity landscape…</p>
                <p className="text-xs text-muted-foreground mt-1">Scanning 113 projects across 13 regions</p>
              </div>
            </div>
          </motion.div>
        )}

        {/* ── Live result ──────────────────────────────────────────────────── */}
        <AnimatePresence>
          {result && !loading && (
            <ResultPanel result={result} isSample={false} onReset={() => { setResult(null); setQuery(""); }} />
          )}
        </AnimatePresence>

        {/* ── Sample output (shown before first real analysis) ─────────────── */}
        {showSample && (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
            <div className="flex items-center gap-3 mb-5">
              <div className="h-px flex-1 bg-border/50" />
              <span className="text-xs text-muted-foreground font-medium uppercase tracking-wider px-2">Example Output</span>
              <div className="h-px flex-1 bg-border/50" />
            </div>
            <ResultPanel result={SAMPLE_RESULT} isSample={true} />
          </motion.div>
        )}

      </div>
    </div>
  );
}
