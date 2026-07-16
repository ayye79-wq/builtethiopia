import { useParams, Link } from "wouter";
import { useGetDocument } from "@workspace/api-client-react";
import { motion } from "framer-motion";
import {
  ArrowLeft, Download, ExternalLink, Building2, Globe,
  CalendarDays, FileType2, FileText, Hash, Languages,
  Weight, ShieldCheck,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { VerificationPanel, VerificationPill, type VerificationLevel } from "@/components/ui/verification-badge";
import { DOC_CATEGORY_META } from "./documents";

const FILE_TYPE_COLOR: Record<string, string> = {
  pdf:  "bg-red-500/10 text-red-700 border-red-500/25",
  docx: "bg-blue-500/10 text-blue-700 border-blue-500/25",
  xlsx: "bg-emerald-500/10 text-emerald-700 border-emerald-500/25",
  pptx: "bg-orange-500/10 text-orange-700 border-orange-500/25",
  csv:  "bg-teal-500/10 text-teal-700 border-teal-500/25",
};

function fileTypeColor(ft: string | null | undefined) {
  if (!ft) return "bg-muted text-muted-foreground border-border";
  return FILE_TYPE_COLOR[ft.toLowerCase()] ?? "bg-muted text-muted-foreground border-border";
}

function MetaRow({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3 py-3 border-b border-border last:border-0">
      <div className="h-8 w-8 rounded-lg bg-muted flex items-center justify-center shrink-0">
        <span className="text-muted-foreground">{icon}</span>
      </div>
      <div className="flex flex-col">
        <span className="text-xs text-muted-foreground uppercase tracking-wide font-medium">{label}</span>
        <span className="text-sm text-foreground mt-0.5">{children}</span>
      </div>
    </div>
  );
}

export default function DocumentDetailPage() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);

  const { data: doc, isLoading, isError } = useGetDocument(id, {
    query: { enabled: !isNaN(id) },
  } as any);

  if (isLoading) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <Skeleton className="h-4 w-32 mb-8" />
        <Skeleton className="h-8 w-2/3 mb-3" />
        <Skeleton className="h-4 w-full mb-2" />
        <Skeleton className="h-4 w-3/4" />
      </div>
    );
  }

  if (isError || !doc) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-16 text-center">
        <FileText className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
        <h2 className="text-xl font-semibold mb-2">Document not found</h2>
        <p className="text-muted-foreground mb-6">This document may have been moved or removed.</p>
        <Link href="/documents">
          <span className="text-primary hover:text-primary/80 text-sm">← Back to Document Library</span>
        </Link>
      </div>
    );
  }

  const meta = DOC_CATEGORY_META[doc.category] ?? DOC_CATEGORY_META.other;

  let relatedProjectIds: number[] = [];
  try {
    if (doc.relatedProjectIds) {
      relatedProjectIds = JSON.parse(doc.relatedProjectIds);
    }
  } catch {}

  return (
    <div className="min-h-screen bg-background">
      {/* Back */}
      <div className="border-b border-border bg-card">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <Link href="/documents">
            <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
              <ArrowLeft className="h-4 w-4" /> Document Library
            </span>
          </Link>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10"
      >
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* Main content */}
          <div className="lg:col-span-2 flex flex-col gap-8">
            {/* Header */}
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-4">
                <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-medium ${meta.color}`}>
                  {meta.icon}
                  {meta.label}
                </span>
                {doc.fileType && (
                  <span className={`inline-flex items-center px-2.5 py-1 rounded-full border text-xs font-mono uppercase font-semibold ${fileTypeColor(doc.fileType)}`}>
                    {doc.fileType}
                  </span>
                )}
                <VerificationPill level={(doc.verificationLevel ?? "research") as VerificationLevel} />
              </div>

              <h1 className="text-3xl font-bold text-foreground leading-snug mb-2">
                {doc.title}
              </h1>

              {doc.documentId && (
                <p className="text-sm text-muted-foreground font-mono flex items-center gap-1.5">
                  <Hash className="h-3.5 w-3.5" /> {doc.documentId}
                </p>
              )}
            </div>

            {/* Description */}
            {doc.description && (
              <div>
                <h2 className="text-lg font-semibold mb-3">About this Document</h2>
                <p className="text-muted-foreground leading-relaxed">{doc.description}</p>
              </div>
            )}

            {/* Download / Source actions */}
            <div className="flex flex-wrap gap-3">
              {doc.fileUrl && (
                <a
                  href={doc.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors"
                >
                  <Download className="h-4 w-4" />
                  Download {doc.fileType ? doc.fileType.toUpperCase() : "File"}
                  {doc.fileSize && <span className="opacity-70 text-xs">({doc.fileSize})</span>}
                </a>
              )}
              {doc.sourceUrl && (
                <a
                  href={doc.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-border text-sm font-medium hover:border-primary/40 transition-colors"
                >
                  <ExternalLink className="h-4 w-4" />
                  View Source
                </a>
              )}
            </div>

            {/* Source & Verification */}
            <div>
              <h2 className="text-lg font-semibold mb-3 flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-primary" /> Source & Verification
              </h2>
              <VerificationPanel info={{
                verificationLevel: (doc.verificationLevel ?? "research") as VerificationLevel,
                verifiedAt: doc.verifiedAt,
                sourceOrganization: doc.organizationName ?? undefined,
                reviewedBy: doc.reviewedBy,
                updatedAt: doc.updatedAt,
                createdAt: doc.createdAt,
              }} />
            </div>

            {/* Related projects */}
            {relatedProjectIds.length > 0 && (
              <div>
                <h2 className="text-lg font-semibold mb-3">Related Projects</h2>
                <div className="flex flex-wrap gap-2">
                  {relatedProjectIds.map(pid => (
                    <Link key={pid} href={`/projects/${pid}`}>
                      <Badge variant="outline" className="hover:border-primary/40 cursor-pointer transition-colors">
                        Project #{pid}
                      </Badge>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar metadata */}
          <div className="lg:col-span-1">
            <div className="sticky top-6 rounded-xl border border-border bg-card p-5">
              <h3 className="text-sm font-semibold text-foreground uppercase tracking-wide mb-2">
                Document Details
              </h3>
              <div className="divide-y divide-border">
                {doc.organizationName && (
                  <MetaRow icon={<Building2 className="h-4 w-4" />} label="Organization">
                    {doc.organizationSlug ? (
                      <Link href={`/organizations/${doc.organizationSlug}`}>
                        <span className="text-primary hover:text-primary/80 transition-colors">{doc.organizationName}</span>
                      </Link>
                    ) : doc.organizationName}
                  </MetaRow>
                )}
                {doc.regionName && (
                  <MetaRow icon={<Globe className="h-4 w-4" />} label="Region">
                    {doc.regionName}
                  </MetaRow>
                )}
                {doc.publicationDate && (
                  <MetaRow icon={<CalendarDays className="h-4 w-4" />} label="Publication Date">
                    {new Date(doc.publicationDate).toLocaleDateString("en-GB", {
                      year: "numeric", month: "long", day: "numeric",
                    })}
                  </MetaRow>
                )}
                {doc.language && (
                  <MetaRow icon={<Languages className="h-4 w-4" />} label="Language">
                    {doc.language === "en" ? "English" :
                     doc.language === "am" ? "Amharic (አማርኛ)" :
                     doc.language === "om" ? "Oromiffa" :
                     doc.language === "ti" ? "Tigrinya" :
                     doc.language.toUpperCase()}
                  </MetaRow>
                )}
                {doc.fileType && (
                  <MetaRow icon={<FileType2 className="h-4 w-4" />} label="File Type">
                    <span className="uppercase font-mono">{doc.fileType}</span>
                  </MetaRow>
                )}
                {doc.fileSize && (
                  <MetaRow icon={<Weight className="h-4 w-4" />} label="File Size">
                    {doc.fileSize}
                  </MetaRow>
                )}
                {doc.documentId && (
                  <MetaRow icon={<Hash className="h-4 w-4" />} label="Document ID">
                    <span className="font-mono text-xs">{doc.documentId}</span>
                  </MetaRow>
                )}
                <MetaRow icon={<CalendarDays className="h-4 w-4" />} label="Added to Library">
                  {new Date(doc.createdAt).toLocaleDateString("en-GB", {
                    year: "numeric", month: "short", day: "numeric",
                  })}
                </MetaRow>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
