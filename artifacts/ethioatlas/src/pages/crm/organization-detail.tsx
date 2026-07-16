import { useMemo, useState } from "react";
import { useParams, Link } from "wouter";
import {
  ArrowLeft,
  Building2,
  Mail,
  Phone,
  Smartphone,
  Linkedin,
  Plus,
  Trash2,
  Pencil,
  MessageSquare,
} from "lucide-react";
import {
  useGetCrmOrganization,
  useUpdateCrmOrganization,
  useCreateOrganizationContact,
  useUpdateOrganizationContact,
  useDeleteOrganizationContact,
  useListOrganizationActivity,
  useCreateOrganizationActivity,
  getGetCrmOrganizationQueryKey,
  getListCrmOrganizationsQueryKey,
  getListOrganizationActivityQueryKey,
  CollaborationStatus,
  type OrganizationContact,
  type OrganizationContactInput,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import CrmLayout, { RequireEditor } from "@/components/crm/CrmLayout";
import { useCrmAuth } from "@/hooks/use-crm-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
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

function ContactFormDialog({
  orgId,
  contact,
  trigger,
}: {
  orgId: number;
  contact?: OrganizationContact;
  trigger: React.ReactNode;
}) {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<OrganizationContactInput>({
    fullName: contact?.fullName ?? "",
    position: contact?.position ?? "",
    email: contact?.email ?? "",
    phone: contact?.phone ?? "",
    mobile: contact?.mobile ?? "",
    linkedin: contact?.linkedin ?? "",
    notes: contact?.notes ?? "",
  });
  const create = useCreateOrganizationContact();
  const update = useUpdateOrganizationContact();
  const queryClient = useQueryClient();

  const handleSubmit = () => {
    if (!form.fullName.trim()) {
      toast({ variant: "destructive", title: "Full name is required" });
      return;
    }
    const payload = { ...form };
    const onDone = () => {
      toast({ title: contact ? "Contact updated" : "Contact added" });
      setOpen(false);
      queryClient.invalidateQueries({ queryKey: getGetCrmOrganizationQueryKey(orgId) });
    };
    if (contact) {
      update.mutate(
        { id: orgId, contactId: contact.id, data: payload },
        { onSuccess: onDone, onError: () => toast({ variant: "destructive", title: "Failed to update contact" }) },
      );
    } else {
      create.mutate(
        { id: orgId, data: payload },
        { onSuccess: onDone, onError: () => toast({ variant: "destructive", title: "Failed to add contact" }) },
      );
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{contact ? "Edit contact" : "Add contact"}</DialogTitle>
        </DialogHeader>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5 col-span-2">
              <Label>Full name</Label>
              <Input value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label>Position</Label>
              <Input value={form.position ?? ""} onChange={(e) => setForm({ ...form, position: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label>Department</Label>
              <Input value={form.department ?? ""} onChange={(e) => setForm({ ...form, department: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label>Email</Label>
              <Input type="email" value={form.email ?? ""} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label>Phone</Label>
              <Input value={form.phone ?? ""} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label>Mobile</Label>
              <Input value={form.mobile ?? ""} onChange={(e) => setForm({ ...form, mobile: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label>LinkedIn</Label>
              <Input value={form.linkedin ?? ""} onChange={(e) => setForm({ ...form, linkedin: e.target.value })} />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Notes</Label>
            <Textarea rows={2} value={form.notes ?? ""} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={create.isPending || update.isPending}>
            {contact ? "Save" : "Add contact"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function CrmOrganizationDetailPage() {
  const params = useParams<{ id: string }>();
  const orgId = Number(params.id);
  const { toast } = useToast();
  const { isEditor } = useCrmAuth();
  const queryClient = useQueryClient();

  const { data: org, isLoading } = useGetCrmOrganization(orgId, { query: { enabled: !!orgId } as any });
  const { data: activity = [] } = useListOrganizationActivity(orgId, { query: { enabled: !!orgId } as any });
  const updateOrg = useUpdateCrmOrganization();
  const deleteContact = useDeleteOrganizationContact();
  const addActivity = useCreateOrganizationActivity();
  const [noteText, setNoteText] = useState("");

  const contacts = useMemo(() => org?.contacts ?? [], [org]);

  if (isLoading) {
    return (
      <CrmLayout>
        <div className="text-sm text-muted-foreground py-12 text-center">Loading organization…</div>
      </CrmLayout>
    );
  }

  if (!org) {
    return (
      <CrmLayout>
        <div className="text-sm text-muted-foreground py-12 text-center">Organization not found.</div>
      </CrmLayout>
    );
  }

  const handleStatusChange = (status: string) => {
    updateOrg.mutate(
      { id: orgId, data: { name: org.name, type: org.type, description: org.description, collaborationStatus: status as CollaborationStatus } },
      {
        onSuccess: () => {
          toast({ title: "Status updated" });
          queryClient.invalidateQueries({ queryKey: getGetCrmOrganizationQueryKey(orgId) });
          queryClient.invalidateQueries({ queryKey: getListCrmOrganizationsQueryKey() });
          queryClient.invalidateQueries({ queryKey: getListOrganizationActivityQueryKey(orgId) });
        },
        onError: () => toast({ variant: "destructive", title: "Failed to update status" }),
      },
    );
  };

  const handleAddNote = () => {
    if (!noteText.trim()) return;
    addActivity.mutate(
      { id: orgId, data: { type: "note", summary: noteText.trim() } },
      {
        onSuccess: () => {
          setNoteText("");
          queryClient.invalidateQueries({ queryKey: getListOrganizationActivityQueryKey(orgId) });
        },
        onError: () => toast({ variant: "destructive", title: "Failed to add note" }),
      },
    );
  };

  const handleDeleteContact = (contactId: number) => {
    deleteContact.mutate(
      { id: orgId, contactId },
      {
        onSuccess: () => {
          toast({ title: "Contact removed" });
          queryClient.invalidateQueries({ queryKey: getGetCrmOrganizationQueryKey(orgId) });
        },
        onError: () => toast({ variant: "destructive", title: "Failed to remove contact" }),
      },
    );
  };

  return (
    <CrmLayout>
      <Link href="/admin/organizations" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-4">
        <ArrowLeft className="h-4 w-4" />
        Back to organizations
      </Link>

      <div className="flex items-start justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="h-11 w-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <Building2 className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-serif font-bold text-foreground">{org.name}</h1>
            <p className="text-sm text-muted-foreground">
              {org.city ?? org.regionName ?? "No location"} · {org.contactCount ?? 0} contact
              {org.contactCount === 1 ? "" : "s"}
            </p>
          </div>
        </div>
        {isEditor ? (
          <Select value={org.collaborationStatus} onValueChange={handleStatusChange}>
            <SelectTrigger className="w-56">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(STATUS_LABELS).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        ) : (
          <Badge variant="outline">{STATUS_LABELS[org.collaborationStatus]}</Badge>
        )}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="rounded-lg border border-border bg-background p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-foreground">Contacts</h2>
              <RequireEditor>
                <ContactFormDialog
                  orgId={orgId}
                  trigger={
                    <Button size="sm" variant="outline" className="gap-1.5">
                      <Plus className="h-3.5 w-3.5" />
                      Add contact
                    </Button>
                  }
                />
              </RequireEditor>
            </div>
            {contacts.length === 0 ? (
              <p className="text-sm text-muted-foreground">No contacts yet.</p>
            ) : (
              <div className="divide-y divide-border">
                {contacts.map((contact) => (
                  <div key={contact.id} className="py-3 flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-medium text-foreground">{contact.fullName}</p>
                      {contact.position && (
                        <p className="text-xs text-muted-foreground">{contact.position}</p>
                      )}
                      <div className="flex flex-wrap gap-3 mt-1.5 text-xs text-muted-foreground">
                        {contact.email && (
                          <span className="flex items-center gap-1">
                            <Mail className="h-3 w-3" /> {contact.email}
                          </span>
                        )}
                        {contact.phone && (
                          <span className="flex items-center gap-1">
                            <Phone className="h-3 w-3" /> {contact.phone}
                          </span>
                        )}
                        {contact.mobile && (
                          <span className="flex items-center gap-1">
                            <Smartphone className="h-3 w-3" /> {contact.mobile}
                          </span>
                        )}
                        {contact.linkedin && (
                          <span className="flex items-center gap-1">
                            <Linkedin className="h-3 w-3" /> {contact.linkedin}
                          </span>
                        )}
                      </div>
                    </div>
                    <RequireEditor>
                      <div className="flex items-center gap-1 shrink-0">
                        <ContactFormDialog
                          orgId={orgId}
                          contact={contact}
                          trigger={
                            <Button size="icon" variant="ghost" className="h-7 w-7">
                              <Pencil className="h-3.5 w-3.5" />
                            </Button>
                          }
                        />
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-7 w-7 text-destructive"
                          onClick={() => handleDeleteContact(contact.id)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </RequireEditor>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-lg border border-border bg-background p-5">
            <h2 className="font-semibold text-foreground mb-3">About</h2>
            <p className="text-sm text-muted-foreground whitespace-pre-line">{org.description}</p>
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-lg border border-border bg-background p-5">
            <h2 className="font-semibold text-foreground mb-3 flex items-center gap-1.5">
              <MessageSquare className="h-4 w-4" />
              Activity & notes
            </h2>
            <RequireEditor>
              <div className="flex gap-2 mb-4">
                <Textarea
                  rows={2}
                  placeholder="Add a note…"
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  className="text-sm"
                />
              </div>
              <Button size="sm" className="mb-4 w-full" onClick={handleAddNote} disabled={addActivity.isPending || !noteText.trim()}>
                Add note
              </Button>
            </RequireEditor>
            <div className="space-y-3 max-h-[480px] overflow-y-auto">
              {activity.length === 0 ? (
                <p className="text-sm text-muted-foreground">No activity yet.</p>
              ) : (
                activity.map((entry) => (
                  <div key={entry.id} className="text-sm border-l-2 border-border pl-3">
                    <p className="text-foreground">{entry.summary}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {entry.actorName ?? "System"} · {new Date(entry.createdAt).toLocaleString()}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </CrmLayout>
  );
}
