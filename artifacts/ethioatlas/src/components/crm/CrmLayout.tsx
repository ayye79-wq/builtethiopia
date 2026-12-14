import { ReactNode, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { useClerk, useUser } from "@clerk/react";
import { Building2, Users, LogOut, ShieldCheck, Loader2, Radio } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useCrmAuth } from "@/hooks/use-crm-auth";

const ROLE_LABEL: Record<string, string> = {
  admin: "Admin",
  editor: "Editor",
  viewer: "Viewer",
  pending: "Pending",
};

const ROLE_COLOR: Record<string, string> = {
  admin: "bg-primary text-primary-foreground border-transparent",
  editor: "bg-blue-50 text-blue-700 border-blue-200",
  viewer: "bg-gray-50 text-gray-700 border-gray-200",
  pending: "bg-amber-50 text-amber-800 border-amber-200",
};

function CrmGate({ children }: { children: ReactNode }) {
  const [, setLocation] = useLocation();
  const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");
  const { isClerkLoaded, isSignedIn, isLoading, isError, crmUser } = useCrmAuth();
  const { signOut } = useClerk();

  useEffect(() => {
    if (isClerkLoaded && !isSignedIn) {
      setLocation(`${basePath}/sign-in`, { replace: true });
    }
  }, [isClerkLoaded, isSignedIn, basePath, setLocation]);

  if (!isClerkLoaded || isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  if (!isSignedIn) {
    return null;
  }

  if (isError) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 text-center px-4">
        <p className="text-lg font-semibold text-foreground">Couldn't load your CRM account</p>
        <p className="text-sm text-muted-foreground max-w-sm">
          Something went wrong verifying access. Try refreshing, or contact an administrator.
        </p>
      </div>
    );
  }

  if (crmUser?.role === "pending") {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 text-center px-4">
        <p className="text-lg font-semibold text-foreground">Your account is waiting for approval</p>
        <p className="text-sm text-muted-foreground max-w-sm">
          This area is for the BuiltEthiopia team. An administrator needs to approve your account
          before you can use it.
        </p>
        <Button variant="outline" size="sm" onClick={() => signOut()}>
          Sign out
        </Button>
      </div>
    );
  }

  return <>{children}</>;
}

export default function CrmLayout({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const { user } = useUser();
  const { signOut } = useClerk();
  const { crmUser, isAdmin } = useCrmAuth();

  const navItems = [
    { href: "/admin/organizations", label: "Organizations", icon: Building2, show: true },
    { href: "/admin/activity-feed", label: "Latest Updates", icon: Radio, show: true },
    { href: "/admin/users", label: "Team Access", icon: Users, show: isAdmin },
  ];

  const isActive = (href: string) => location === href || location.startsWith(`${href}/`);

  return (
    <CrmGate>
      <div className="min-h-[calc(100vh-3.5rem)] flex flex-col md:flex-row bg-muted/20">
        <aside className="md:w-60 shrink-0 border-b md:border-b-0 md:border-r border-border bg-background">
          <div className="p-4 border-b border-border">
            <div className="flex items-center gap-2 text-sm font-serif font-semibold text-foreground">
              <ShieldCheck className="h-4 w-4 text-primary" />
              Collaboration CRM
            </div>
            <p className="text-xs text-muted-foreground mt-0.5 truncate">
              {user?.primaryEmailAddress?.emailAddress ?? crmUser?.email}
            </p>
            {crmUser && (
              <Badge variant="outline" className={`mt-2 text-[10px] ${ROLE_COLOR[crmUser.role]}`}>
                {ROLE_LABEL[crmUser.role]}
              </Badge>
            )}
          </div>
          <nav className="p-2 flex md:flex-col gap-1 overflow-x-auto">
            {navItems
              .filter((item) => item.show)
              .map(({ href, label, icon: Icon }) => (
                <Link
                  key={href}
                  href={href}
                  className={`flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
                    isActive(href)
                      ? "bg-primary/10 text-primary"
                      : "text-foreground/70 hover:bg-muted hover:text-foreground"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </Link>
              ))}
          </nav>
          <div className="p-2 mt-auto hidden md:block">
            <Button
              variant="ghost"
              size="sm"
              className="w-full justify-start gap-2 text-muted-foreground"
              onClick={() => signOut()}
            >
              <LogOut className="h-4 w-4" />
              Sign out
            </Button>
          </div>
        </aside>
        <main className="flex-1 min-w-0 p-4 md:p-8">{children}</main>
      </div>
    </CrmGate>
  );
}

export function RequireEditor({ children }: { children: ReactNode }) {
  const { isEditor } = useCrmAuth();
  if (!isEditor) {
    return (
      <div className="rounded-lg border border-dashed border-border bg-muted/30 p-4 text-sm text-muted-foreground">
        You have view-only access. Ask an admin to grant Editor access to make changes.
      </div>
    );
  }
  return <>{children}</>;
}
