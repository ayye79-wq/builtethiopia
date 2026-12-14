import { useQueryClient } from "@tanstack/react-query";
import { Users as UsersIcon } from "lucide-react";
import { useListCrmUsers, useUpdateCrmUserRole, CrmRole, type CrmUser } from "@workspace/api-client-react";
import CrmLayout from "@/components/crm/CrmLayout";
import { useCrmAuth } from "@/hooks/use-crm-auth";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

const ROLE_LABELS: Record<string, string> = {
  admin: "Admin",
  editor: "Editor",
  viewer: "Viewer",
  pending: "Pending",
};

const ROLE_DESCRIPTIONS: Record<string, string> = {
  admin: "Full access — manage organizations, contacts, and team roles",
  editor: "Can create/edit organizations, contacts, and activity",
  viewer: "Can view the CRM and add notes",
  pending: "New sign-ups — no access until you choose a role",
};

function UserRow({ user, currentUserId }: { user: CrmUser; currentUserId?: number }) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const updateRole = useUpdateCrmUserRole();
  const isSelf = user.id === currentUserId;

  const handleChange = (role: string) => {
    updateRole.mutate(
      { id: user.id, data: { role: role as CrmRole } },
      {
        onSuccess: () => {
          toast({ title: `${user.name ?? user.email} is now ${ROLE_LABELS[role]}` });
          queryClient.invalidateQueries({ queryKey: ["/api/crm/users"] });
        },
        onError: () => toast({ variant: "destructive", title: "Failed to update role" }),
      },
    );
  };

  return (
    <div className="flex items-center justify-between gap-4 py-3.5 px-4">
      <div className="min-w-0">
        <p className="font-medium text-foreground truncate">
          {user.name ?? user.email}
          {isSelf && <span className="text-xs text-muted-foreground font-normal"> (you)</span>}
        </p>
        <p className="text-xs text-muted-foreground truncate">{user.email}</p>
      </div>
      <div className="flex items-center gap-3 shrink-0">
        <Badge variant="outline" className="text-[10px] hidden sm:inline-flex">
          {user.lastActiveAt ? `Active ${new Date(user.lastActiveAt).toLocaleDateString()}` : "Never active"}
        </Badge>
        <Select value={user.role} onValueChange={handleChange} disabled={isSelf || updateRole.isPending}>
          <SelectTrigger className="w-32">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(ROLE_LABELS).map(([value, label]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}

export default function CrmUsersPage() {
  const { isAdmin, crmUser, isLoading } = useCrmAuth();
  const { data: users = [], isLoading: usersLoading } = useListCrmUsers({
    query: { enabled: isAdmin } as any,
  });

  if (isLoading) {
    return (
      <CrmLayout>
        <div className="text-sm text-muted-foreground py-12 text-center">Loading…</div>
      </CrmLayout>
    );
  }

  if (!isAdmin) {
    return (
      <CrmLayout>
        <div className="rounded-lg border border-dashed border-border bg-muted/30 p-8 text-center text-sm text-muted-foreground">
          Only Admins can manage team access.
        </div>
      </CrmLayout>
    );
  }

  return (
    <CrmLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-serif font-bold text-foreground flex items-center gap-2">
          <UsersIcon className="h-5 w-5 text-primary" />
          Team access
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Manage who can access the collaboration CRM and what they can do.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        {Object.entries(ROLE_DESCRIPTIONS).map(([role, desc]) => (
          <div key={role} className="rounded-lg border border-border bg-background p-4">
            <p className="text-sm font-semibold text-foreground mb-1">{ROLE_LABELS[role]}</p>
            <p className="text-xs text-muted-foreground">{desc}</p>
          </div>
        ))}
      </div>

      {usersLoading ? (
        <div className="text-sm text-muted-foreground py-8 text-center">Loading users…</div>
      ) : (
        <div className="rounded-lg border border-border bg-background divide-y divide-border overflow-hidden">
          {users.map((user) => (
            <UserRow key={user.id} user={user} currentUserId={crmUser?.id} />
          ))}
        </div>
      )}
    </CrmLayout>
  );
}
