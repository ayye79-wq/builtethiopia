import { motion } from "framer-motion";
import { Link } from "wouter";
import { AlertTriangle, CheckCircle2, Clock, Mail, ChevronRight, FileSearch } from "lucide-react";

const SECTIONS = [
  {
    id: "commitment",
    label: "01 · Commitment",
    icon: CheckCircle2,
    title: "Our Commitment to Accuracy",
    body: [
      "BuiltEthiopia is committed to maintaining accurate, reliable records of Ethiopia's national development. Errors are an inevitable part of building a large-scale documentation platform — what matters is how quickly and transparently they are corrected.",
      "We treat every correction as an opportunity to improve the reliability of the record. We will not suppress or silently alter published information. All significant corrections are noted, dated, and reflected in the project or organization record.",
    ],
  },
  {
    id: "types",
    label: "02 · Types",
    icon: FileSearch,
    title: "Types of Corrections",
    body: [
      "We distinguish between three categories of correction:",
    ],
    list: [
      {
        term: "Minor Corrections",
        desc: "Spelling, grammar, formatting, or typographic errors that do not affect the factual content of a record. These are corrected without a public note.",
      },
      {
        term: "Factual Corrections",
        desc: "Errors in data, dates, figures, status, or named entities that affect the substance of a published record. These are corrected with a visible correction note and the date of change.",
      },
      {
        term: "Record Withdrawals",
        desc: "Where a published record is found to be substantially inaccurate and cannot be corrected without materially changing the record, we may withdraw it. Withdrawn records are archived for internal reference with a note explaining the withdrawal.",
      },
    ],
  },
  {
    id: "process",
    label: "03 · Process",
    icon: Clock,
    title: "Correction Process",
    body: [
      "All correction requests are handled through our editorial channel. We commit to the following response times:",
    ],
    steps: [
      { label: "Acknowledgement", time: "Within 5 business days", desc: "We confirm receipt of your correction request." },
      { label: "Review", time: "Within 10 business days", desc: "Our editorial team reviews the evidence provided." },
      { label: "Decision", time: "Within 20 business days", desc: "We publish a correction, explain why no correction is warranted, or request further information." },
      { label: "Complex Cases", time: "30+ business days", desc: "For disputes involving competing official sources, we may consult additional expertise before deciding." },
    ],
  },
  {
    id: "submitting",
    label: "04 · Submitting",
    icon: Mail,
    title: "How to Submit a Correction",
    body: [
      "To request a correction, email our editorial team at editor@builtethiopia.com. Please include the following in your message:",
    ],
    checklist: [
      "The name of the project or organization where the error appears",
      "The specific claim or data point you believe is incorrect",
      "What you believe the correct information to be",
      "The source(s) that support the correct information",
      "Your contact details for follow-up",
    ],
  },
  {
    id: "disputes",
    label: "05 · Disputes",
    icon: AlertTriangle,
    title: "Disputed Corrections",
    body: [
      "Where a correction request is disputed — meaning the original source and the correction source provide conflicting information — BuiltEthiopia will note the dispute within the record rather than arbitrarily selecting one account over the other. The record will state that the information is disputed, include references to both sources, and be updated when the matter is resolved.",
      "BuiltEthiopia does not alter records based on political preference, commercial interest, or institutional pressure. Our sole standard for corrections is verifiable accuracy.",
    ],
  },
];

export default function CorrectionsPage() {
  return (
    <div className="min-h-screen bg-background">

      {/* Hero */}
      <div className="bg-slate-900 text-white">
        <div className="container max-w-4xl mx-auto px-6 pt-12 pb-14">
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
            <div className="text-[11px] uppercase tracking-widest font-medium text-orange-400 mb-4">
              BuiltEthiopia · Editorial Standards
            </div>
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-serif font-bold text-white leading-tight mb-4">
              Corrections Policy
            </h1>
            <p className="text-slate-300 text-base md:text-lg leading-relaxed max-w-2xl">
              How BuiltEthiopia identifies, reviews, and corrects errors in published records.
            </p>
          </motion.div>
        </div>
      </div>

      {/* Quick nav */}
      <div className="sticky top-14 z-30 bg-background/95 backdrop-blur border-b border-border/50">
        <div className="container max-w-4xl mx-auto px-6">
          <div className="flex items-center gap-5 overflow-x-auto py-3 text-xs font-medium text-muted-foreground">
            {SECTIONS.map(s => (
              <a key={s.id} href={`#${s.id}`} className="whitespace-nowrap hover:text-foreground transition-colors shrink-0">
                {s.label}
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container max-w-4xl mx-auto px-6 py-14 space-y-16">

        {SECTIONS.map((section) => {
          const Icon = section.icon;
          return (
            <motion.section
              key={section.id}
              id={section.id}
              initial={{ opacity: 0, y: 8 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.3 }}
            >
              <div className="flex items-center gap-3 mb-2">
                <span className="w-1 h-5 bg-orange-500 rounded-full shrink-0" />
                <h2 className="text-[11px] font-semibold text-muted-foreground uppercase tracking-widest">{section.label}</h2>
              </div>
              <div className="pl-4">
                <div className="flex items-start gap-3 mb-4">
                  <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                    <Icon className="h-4.5 w-4.5 text-primary" />
                  </div>
                  <h3 className="text-xl md:text-2xl font-serif font-bold text-foreground leading-tight pt-1">{section.title}</h3>
                </div>

                <div className="space-y-4 text-muted-foreground text-sm md:text-base leading-relaxed max-w-2xl mb-6">
                  {section.body.map((para, i) => <p key={i}>{para}</p>)}
                </div>

                {"list" in section && section.list && (
                  <div className="space-y-3 max-w-2xl">
                    {section.list.map((item) => (
                      <div key={item.term} className="bg-card border border-border/60 rounded-xl p-4">
                        <p className="text-sm font-semibold text-foreground mb-1">{item.term}</p>
                        <p className="text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
                      </div>
                    ))}
                  </div>
                )}

                {"steps" in section && section.steps && (
                  <div className="rounded-2xl border border-border overflow-hidden max-w-2xl">
                    <div className="divide-y divide-border/60">
                      {section.steps.map((step, i) => (
                        <div key={step.label} className="flex items-start gap-4 px-5 py-4">
                          <div className="w-6 h-6 rounded-full bg-orange-100 flex items-center justify-center shrink-0 mt-0.5">
                            <span className="text-[10px] font-bold text-orange-600">{i + 1}</span>
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center justify-between gap-3 mb-0.5">
                              <span className="text-sm font-semibold text-foreground">{step.label}</span>
                              <span className="text-[10px] font-medium text-orange-600 bg-orange-50 border border-orange-100 px-2 py-0.5 rounded-full whitespace-nowrap">{step.time}</span>
                            </div>
                            <p className="text-xs text-muted-foreground leading-relaxed">{step.desc}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {"checklist" in section && section.checklist && (
                  <ul className="space-y-2.5 max-w-2xl">
                    {section.checklist.map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-sm text-muted-foreground">
                        <CheckCircle2 className="h-4 w-4 text-orange-500 shrink-0 mt-0.5" />
                        {item}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </motion.section>
          );
        })}

        {/* Contact CTA */}
        <section className="rounded-2xl bg-gradient-to-br from-slate-950 via-slate-900 to-zinc-900 px-8 py-10 text-white">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div>
              <h3 className="text-lg font-serif font-bold mb-2">Submit a Correction</h3>
              <p className="text-slate-300 text-sm leading-relaxed max-w-md">
                Found an error in a published record? Contact our editorial team with the details and supporting evidence.
              </p>
            </div>
            <a
              href="mailto:editor@builtethiopia.com"
              className="inline-flex items-center gap-2 text-sm font-medium px-5 py-2.5 rounded-full bg-orange-500 text-white hover:bg-orange-400 transition-colors whitespace-nowrap shrink-0"
            >
              <Mail className="h-4 w-4" />
              editor@builtethiopia.com
            </a>
          </div>
        </section>

        {/* Related */}
        <section className="pt-4 border-t border-border/60">
          <p className="text-xs text-muted-foreground mb-4 uppercase tracking-widest font-medium">Related</p>
          <div className="flex flex-wrap gap-3">
            {[
              { href: "/editorial-policy", label: "Editorial Policy" },
              { href: "/contact", label: "Contact" },
              { href: "/submit", label: "Submit Project Update" },
            ].map(({ href, label }) => (
              <Link key={href} href={href} className="inline-flex items-center gap-1.5 text-sm px-4 py-2 rounded-full border border-border bg-muted/30 hover:bg-muted transition-colors text-foreground/80">
                {label} <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
