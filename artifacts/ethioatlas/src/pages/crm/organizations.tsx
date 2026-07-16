import { useMemo, useState } from "react";
import { Link } from "wouter";
import { Building2, ChevronRight, Plus, Search } from "lucide-react";
import {
  useListCrmOrganizations,
  useCreateCrmOrganization,
  getListCrmOrganizationsQueryKey,
  CollaborationStatus,
  type CrmOrganizationInputType,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import CrmLayout, { RequireEditor } from "@/components/crm/CrmLayout";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";

const STATUS_LABELS: Record<string, string> = {
  not_contacted: "Not contacted",
  initial_contact: "Initial contact",
  awaiting_response: "Awaiting response",
  responded: "Responded",
  meeting_scheduled: "Meeting scheduled",
  active_collaboration: "Active collaboration",
  dormant: "Dormant",
  closed: "Closed",
};

const STATUS_COLORS: Record<string, string> = {
  not_contacted: "bg-gray-50 text-gray-700 border-gray-200",
  initial_contact: "bg-blue-50 text-blue-700 border-blue-200",
  awaiting_response: "bg-amber-50 text-amber-700 border-amber-200",
  responded: "bg-cyan-50 text-cyan-700 border-cyan-200",
  meeting_scheduled: "bg-purple-50 text-purple-700 border-purple-200",
  active_collaboration: "bg-emerald-50 text-emerald-700 border-emerald-200",
  dormant: "bg-orange-50 text-orange-700 border-orange-200",
  closed: "bg-red-50 text-red-700 border-red-200",
};

const TYPE_OPTIONS: { value: CrmOrganizationInputType; label: string }[] = [
  { value: "ministry", label: "Ministry" },
  { value: "agency", label: "Government Agency" },
  { value: "enterprise", label: "Public Enterprise" },
  { value: "regional", label: "Regional Government" },
  { value: "city", label: "City Administration" },
  { value: "university", label: "University" },
  { value: "other", label: "Other" },
];

function CreateOrgDialog() {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [type, setType] = useState<CrmOrganizationInputType>("ministry");
  const [description, setDescription] = useState("");
  const create = useCreateCrmOrganization();
  const queryClient = useQueryClient();

  const handleSubmit = () => {
    if (!name.trim() || !description.trim()) {
      toast({ variant: "destructive", title: "Name and description are required" });
      return;
    }
    create.mutate(
      { data: { name: name.trim(), type, description: description.trim() } },
      {
        onSuccess: () => {
          toast({ title: "Organization created" });
          setOpen(false);
          setName("");
          setDescription("");
          setType("ministry");
          queryClient.invalidateQueries({ queryKey: getListCrmOrganizationsQueryKey() });
        },
        onError: () => {
          toast({ variant: "destructive", title: "Failed to create organization" });
        },
      },
    );
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" className="gap-1.5">
          <Plus className="h-4 w-4" />
          New organization
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New organization</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="org-name">Name</Label>
            <Input id="org-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ministry of Innovation and Technology" />
          </div>
          <div className="space-y-1.5">
            <Label>Type</Label>
            <Select value={type} onValueChange={(v) => setType(v as CrmOrganizationInputType)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {TYPE_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="org-desc">Description</Label>
            <Textarea
              id="org-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short description of the organization"
              rows={3}
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={create.isPending}>
            {create.isPending ? "Creating…" : "Create"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function CrmOrganizationsPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("");

  const { data: organizations = [], isLoading } = useListCrmOrganizations(
    {
      search: search || undefined,
      collaborationStatus: (statusFilter || undefined) as CollaborationStatus | undefined,
    },
    { query: { staleTime: 15_000 } as any },
  );

  const sorted = useMemo(
    () => [...organizations].sort((a, b) => a.name.localeCompare(b.name)),
    [organizations],
  );

  return (
    <CrmLayout>
      <div className="flex items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-serif font-bold text-foreground">Organizations</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Manage partner relationships, contacts, and collaboration status.
          </p>
        </div>
        <RequireEditor>
          <CreateOrgDialog />
        </RequireEditor>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search organizations…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={statusFilter || "all"} onValueChange={(v) => setStatusFilter(v === "all" ? "" : v)}>
          <SelectTrigger className="w-full sm:w-56">
            <SelectValue placeholder="All statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            {Object.entries(STATUS_LABELS).map(([value, label]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="text-sm text-muted-foreground py-12 text-center">Loading organizations…</div>
      ) : sorted.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border p-12 text-center text-sm text-muted-foreground">
          No organizations found.
        </div>
      ) : (
        <div className="rounded-lg border border-border bg-background overflow-hidden divide-y divide-border">
          {sorted.map((org) => (
            <Link
              key={org.id}
              href={`/admin/organizations/${org.id}`}
              className="flex items-center gap-4 px-4 py-3.5 hover:bg-muted/50 transition-colors"
            >
              <div className="h-9 w-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                <Building2 className="h-4.5 w-4.5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="font-medium text-foreground truncate">{org.name}</p>
                  {!org.isPublic && (
                    <Badge variant="outline" className="text-[10px]">
                      Private
                    </Badge>
                  )}
                </div>
                <p className="text-xs text-muted-foreground truncate">
                  {org.contactCount ?? 0} contact{org.contactCount === 1 ? "" : "s"} ·{" "}
                  {org.regionName ?? "No region"}
                </p>
              </div>
              <Badge variant="outline" className={`text-xs shrink-0 ${STATUS_COLORS[org.collaborationStatus]}`}>
                {STATUS_LABELS[org.collaborationStatus]}
              </Badge>
              <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
            </Link>
          ))}
        </div>
      )}
    </CrmLayout>
  );
}
