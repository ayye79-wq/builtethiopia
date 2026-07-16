import { useState } from "react";
import { Plus, Trash2, Pencil, Sparkles, Building2, Hammer, DollarSign, Satellite, CheckCircle2, Newspaper } from "lucide-react";
import {
  useListCrmActivityFeed,
  useCreateCrmActivityFeedItem,
  useUpdateCrmActivityFeedItem,
  useDeleteCrmActivityFeedItem,
  getListCrmActivityFeedQueryKey,
  useListProjects,
  useListCrmOrganizations,
  type ActivityFeedItemType,
  type ActivityFeedItem,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import CrmLayout, { RequireEditor } from "@/components/crm/CrmLayout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

const TYPE_OPTIONS: { value: ActivityFeedItemType; label: string; icon: React.ElementType }[] = [
  { value: "new_project", label: "New Project Added", icon: Sparkles },
  { value: "org_verified", label: "Organization Verified", icon: Building2 },
  { value: "construction_update", label: "Construction Update", icon: Hammer },
  { value: "investment_announced", label: "Investment Announced", icon: DollarSign },
  { value: "satellite_update", label: "Satellite Image Updated", icon: Satellite },
  { value: "project_completed", label: "Project Completed", icon: CheckCircle2 },
  { value: "other", label: "Other", icon: Newspaper },
];

const TYPE_LABEL = Object.fromEntries(TYPE_OPTIONS.map((t) => [t.value, t.label])) as Record<ActivityFeedItemType, string>;

const NONE = "__none__";

interface FormState {
  type: ActivityFeedItemType;
  title: string;
  description: string;
  relatedProjectId: string;
  relatedOrganizationId: string;
  isPublic: boolean;
}

const EMPTY_FORM: FormState = {
  type: "new_project",
  title: "",
  description: "",
  relatedProjectId: NONE,
  relatedOrganizationId: NONE,
  isPublic: true,
};

function ItemFormDialog({
  trigger, initial, onSubmit, isSubmitting, title,
}: {
  trigger: React.ReactNode;
  initial: FormState;
  onSubmit: (form: FormState) => void;
  isSubmitting: boolean;
  title: string;
}) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<FormState>(initial);
  const { data: projects = [] } = useListProjects({});
  const { data: organizations = [] } = useListCrmOrganizations({});
  const { toast } = useToast();

  const handleOpenChange = (next: boolean) => {
    if (next) setForm(initial);
    setOpen(next);
  };

  const handleSubmit = () => {
    if (!form.title.trim() || !form.description.trim()) {
      toast({ variant: "destructive", title: "Title and description are required" });
      return;
    }
    onSubmit(form);
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label>Update type</Label>
            <Select value={form.type} onValueChange={(v) => setForm((f) => ({ ...f, type: v as ActivityFeedItemType }))}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {TYPE_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="feed-title">Title</Label>
            <Input
              id="feed-title"
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              placeholder="e.g. Addis-Adama Expressway phase 2 opened"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="feed-desc">Short description</Label>
            <Textarea
              id="feed-desc"
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              rows={3}
              placeholder="One or two sentences describing the update"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Related project</Label>
              <Select value={form.relatedProjectId} onValueChange={(v) => setForm((f) => ({ ...f, relatedProjectId: v }))}>
                <SelectTrigger>
                  <SelectValue placeholder="None" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={NONE}>None</SelectItem>
                  {projects.map((p) => (
                    <SelectItem key={p.id} value={String(p.id)}>{p.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Related organization</Label>
              <Select value={form.relatedOrganizationId} onValueChange={(v) => setForm((f) => ({ ...f, relatedOrganizationId: v }))}>
                <SelectTrigger>
                  <SelectValue placeholder="None" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={NONE}>None</SelectItem>
                  {organizations.map((o) => (
                    <SelectItem key={o.id} value={String(o.id)}>{o.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="flex items-center justify-between rounded-lg border border-border p-3">
            <div>
              <p className="text-sm font-medium text-foreground">Public</p>
              <p className="text-xs text-muted-foreground">Visible on the homepage and dashboard feed.</p>
            </div>
            <Switch checked={form.isPublic} onCheckedChange={(v) => setForm((f) => ({ ...f, isPublic: v }))} />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
          <Button onClick={handleSubmit} disabled={isSubmitting}>
            {isSubmitting ? "Saving…" : "Save"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function toBody(form: FormState) {
  return {
    type: form.type,
    title: form.title.trim(),
    description: form.description.trim(),
    relatedProjectId: form.relatedProjectId === NONE ? null : Number(form.relatedProjectId),
    relatedOrganizationId: form.relatedOrganizationId === NONE ? null : Number(form.relatedOrganizationId),
    isPublic: form.isPublic,
  };
}

function ItemRow({ item }: { item: ActivityFeedItem }) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const update = useUpdateCrmActivityFeedItem();
  const del = useDeleteCrmActivityFeedItem();
  const Icon = TYPE_OPTIONS.find((t) => t.value === item.type)?.icon ?? Newspaper;

  const initial: FormState = {
    type: item.type,
    title: item.title,
    description: item.description,
    relatedProjectId: item.relatedProjectId ? String(item.relatedProjectId) : NONE,
    relatedOrganizationId: item.relatedOrganizationId ? String(item.relatedOrganizationId) : NONE,
    isPublic: item.isPublic,
  };

  const handleUpdate = (form: FormState) => {
    update.mutate(
      { id: item.id, data: toBody(form) },
      {
        onSuccess: () => {
          toast({ title: "Update saved" });
          queryClient.invalidateQueries({ queryKey: getListCrmActivityFeedQueryKey() });
        },
        onError: () => toast({ variant: "destructive", title: "Failed to save update" }),
      },
    );
  };

  const handleDelete = () => {
    if (!confirm("Delete this feed item? This cannot be undone.")) return;
    del.mutate(
      { id: item.id },
      {
        onSuccess: () => {
          toast({ title: "Feed item deleted" });
          queryClient.invalidateQueries({ queryKey: getListCrmActivityFeedQueryKey() });
        },
        onError: () => toast({ variant: "destructive", title: "Failed to delete" }),
      },
    );
  };

  return (
    <div className="flex items-start gap-4 px-4 py-3.5 hover:bg-muted/40 transition-colors">
      <div className="h-9 w-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0 mt-0.5">
        <Icon className="h-4.5 w-4.5" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2 flex-wrap">
          <p className="font-medium text-foreground truncate">{item.title}</p>
          <Badge variant="outline" className="text-[10px]">{TYPE_LABEL[item.type]}</Badge>
          {!item.isPublic && <Badge variant="outline" className="text-[10px]">Private</Badge>}
        </div>
        <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{item.description}</p>
        <p className="text-[11px] text-muted-foreground/70 mt-1">
          {new Date(item.createdAt).toLocaleString()}
          {(item.relatedProjectName || item.relatedOrganizationName) && (
            <> · {item.relatedProjectName ?? item.relatedOrganizationName}</>
          )}
        </p>
      </div>
      <RequireEditor>
        <div className="flex items-center gap-1 shrink-0">
          <ItemFormDialog
            trigger={<Button variant="ghost" size="icon" className="h-8 w-8"><Pencil className="h-4 w-4" /></Button>}
            initial={initial}
            onSubmit={handleUpdate}
            isSubmitting={update.isPending}
            title="Edit update"
          />
          <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={handleDelete} disabled={del.isPending}>
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </RequireEditor>
    </div>
  );
}

export default function CrmActivityFeedPage() {
  const { data: items = [], isLoading } = useListCrmActivityFeed();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const create = useCreateCrmActivityFeedItem();

  const handleCreate = (form: FormState) => {
    create.mutate(
      { data: toBody(form) },
      {
        onSuccess: () => {
          toast({ title: "Update published" });
          queryClient.invalidateQueries({ queryKey: getListCrmActivityFeedQueryKey() });
        },
        onError: () => toast({ variant: "destructive", title: "Failed to create update" }),
      },
    );
  };

  return (
    <CrmLayout>
      <div className="flex items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-serif font-bold text-foreground">Latest Updates</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Publish activity that shows on the public homepage and dashboard feed.
          </p>
        </div>
        <RequireEditor>
          <ItemFormDialog
            trigger={<Button size="sm" className="gap-1.5"><Plus className="h-4 w-4" />New update</Button>}
            initial={EMPTY_FORM}
            onSubmit={handleCreate}
            isSubmitting={create.isPending}
            title="New update"
          />
        </RequireEditor>
      </div>

      {isLoading ? (
        <div className="text-sm text-muted-foreground py-12 text-center">Loading updates…</div>
      ) : items.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border p-12 text-center text-sm text-muted-foreground">
          No updates yet. Create one to show it on the public feed.
        </div>
      ) : (
        <div className="rounded-lg border border-border bg-background overflow-hidden divide-y divide-border">
          {items.map((item) => (
            <ItemRow key={item.id} item={item} />
          ))}
        </div>
      )}
    </CrmLayout>
  );
}
