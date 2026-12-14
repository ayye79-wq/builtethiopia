import { lazy, Suspense, useEffect, useRef } from "react";
import { Switch, Route, useLocation, Router as WouterRouter } from "wouter";
import {
  QueryClient,
  QueryClientProvider,
  useQueryClient,
} from "@tanstack/react-query";
import { ClerkProvider, SignIn, SignUp, useClerk } from "@clerk/react";
import { publishableKeyFromHost } from "@clerk/react/internal";
import { shadcn } from "@clerk/themes";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Loader2 } from "lucide-react";

import { ErrorBoundary } from "@/components/ErrorBoundary";
import MainLayout from "@/components/layout/MainLayout";
import Home from "@/pages/home";

const NotFound = lazy(() => import("@/pages/not-found"));
const MapPage = lazy(() => import("@/pages/map"));
const ExplorePage = lazy(() => import("@/pages/explore"));
const ProjectDetail = lazy(() => import("@/pages/project-detail"));
const ChatPage = lazy(() => import("@/pages/chat"));
const TourismPage = lazy(() => import("@/pages/tourism"));
const HeritagePage = lazy(() => import("@/pages/heritage"));
const InvestmentPage = lazy(() => import("@/pages/investment"));
const OpportunityPage = lazy(() => import("@/pages/opportunity"));
const GovernmentPage = lazy(() => import("@/pages/government"));
const AboutPage = lazy(() => import("@/pages/about"));
const OrganizationsPage = lazy(() => import("@/pages/organizations"));
const OrganizationDetailPage = lazy(
  () => import("@/pages/organization-detail"),
);
const SubmitPage = lazy(() => import("@/pages/submit"));
const AdminSubmissionsPage = lazy(() => import("@/pages/admin-submissions"));
const DashboardPage = lazy(() => import("@/pages/dashboard"));
const EditorialPolicyPage = lazy(() => import("@/pages/editorial-policy"));
const CorrectionsPage = lazy(() => import("@/pages/corrections-policy"));
const ContactPage = lazy(() => import("@/pages/contact"));
const MediaKitPage = lazy(() => import("@/pages/media-kit"));
const PressKitPage = lazy(() => import("@/pages/press-kit"));
const AnnualReportPage = lazy(() => import("@/pages/annual-report"));
const DocumentsPage = lazy(() => import("@/pages/documents"));
const DocumentDetailPage = lazy(() => import("@/pages/document-detail"));
const MediaPage = lazy(() => import("@/pages/media"));
const InstitutionalProfilePage = lazy(
  () => import("@/pages/institutional-profile"),
);
const IntelligencePage = lazy(() => import("@/pages/intelligence"));
const ServicesPage = lazy(() => import("@/pages/services"));

const CrmOrganizationsPage = lazy(() => import("@/pages/crm/organizations"));
const CrmOrganizationDetailPage = lazy(
  () => import("@/pages/crm/organization-detail"),
);
const CrmUsersPage = lazy(() => import("@/pages/crm/users"));
const CrmActivityFeedPage = lazy(() => import("@/pages/crm/activity-feed"));

const queryClient = new QueryClient();

// REQUIRED — copy verbatim. Resolves the key from window.location.hostname so the
// same build serves multiple Clerk custom domains. Do not inline the env var, leave
// publishableKey undefined, or replace publishableKeyFromHost with anything else.
const clerkPubKey = publishableKeyFromHost(
  window.location.hostname,
  import.meta.env.VITE_CLERK_PUBLISHABLE_KEY,
);

// REQUIRED — copy verbatim. Empty in dev (Clerk hits dev FAPI directly), auto-set
// in prod. Do NOT gate on import.meta.env.PROD / NODE_ENV — the empty dev value
// is intentional, and any branching breaks the prod proxy.
const clerkProxyUrl = import.meta.env.VITE_CLERK_PROXY_URL;

const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

// Clerk passes full paths to routerPush/routerReplace, but wouter's
// setLocation prepends the base — strip it to avoid doubling.
function stripBase(path: string): string {
  return basePath && path.startsWith(basePath)
    ? path.slice(basePath.length) || "/"
    : path;
}

const clerkAppearance = {
  theme: shadcn,
  cssLayerName: "clerk",
  options: {
    logoPlacement: "inside" as const,
    logoLinkUrl: basePath || "/",
    logoImageUrl: `${window.location.origin}${basePath}/logo.svg`,
  },
  variables: {
    colorPrimary: "#FF3C00",
    colorForeground: "#1c1917",
    colorMutedForeground: "#78716c",
    colorDanger: "#dc2626",
    colorBackground: "#ffffff",
    colorInput: "#f5f5f4",
    colorInputForeground: "#1c1917",
    colorNeutral: "#e7e5e4",
    fontFamily: "Outfit, sans-serif",
    borderRadius: "0.75rem",
  },
  elements: {
    rootBox: "w-full flex justify-center",
    cardBox:
      "bg-white rounded-2xl w-[440px] max-w-full overflow-hidden shadow-xl border border-border/40",
    card: "!shadow-none !border-0 !bg-transparent !rounded-none",
    footer: "!shadow-none !border-0 !bg-transparent !rounded-none",
    headerTitle: "font-serif text-foreground",
    headerSubtitle: "text-muted-foreground",
    socialButtonsBlockButtonText: "text-foreground font-medium",
    formFieldLabel: "text-foreground",
    footerActionLink: "text-primary font-medium hover:text-primary/80",
    footerActionText: "text-muted-foreground",
    dividerText: "text-muted-foreground",
    identityPreviewEditButton: "text-primary",
    formFieldSuccessText: "text-emerald-600",
    alertText: "text-foreground",
    logoBox: "mb-2",
    logoImage: "h-10 w-10 rounded-xl",
    socialButtonsBlockButton: "border border-border",
    formButtonPrimary: "bg-primary hover:bg-primary/90 text-white",
    formFieldInput: "border border-border bg-muted/40",
    footerAction: "text-sm",
    dividerLine: "bg-border",
    alert: "border border-border",
    otpCodeFieldInput: "border border-border",
    formFieldRow: "",
    main: "",
  },
};

function RouteFallback() {
  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <Loader2 className="h-6 w-6 animate-spin text-primary" />
    </div>
  );
}

function SignInPage() {
  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-background px-4">
      <SignIn
        routing="path"
        path={`${basePath}/sign-in`}
        signUpUrl={`${basePath}/sign-up`}
      />
    </div>
  );
}

function SignUpPage() {
  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-background px-4">
      <SignUp
        routing="path"
        path={`${basePath}/sign-up`}
        signInUrl={`${basePath}/sign-in`}
      />
    </div>
  );
}

function ClerkQueryClientCacheInvalidator() {
  const { addListener } = useClerk();
  const rqClient = useQueryClient();
  const prevUserIdRef = useRef<string | null | undefined>(undefined);

  useEffect(() => {
    const unsubscribe = addListener(({ user }) => {
      const userId = user?.id ?? null;
      if (
        prevUserIdRef.current !== undefined &&
        prevUserIdRef.current !== userId
      ) {
        rqClient.clear();
      }
      prevUserIdRef.current = userId;
    });
    return unsubscribe;
  }, [addListener, rqClient]);

  return null;
}

function Router() {
  return (
    <Suspense fallback={<RouteFallback />}>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/map" component={MapPage} />
        <Route path="/explore" component={ExplorePage} />
        <Route path="/projects/:id" component={ProjectDetail} />
        <Route path="/chat" component={ChatPage} />
        <Route path="/heritage" component={HeritagePage} />
        <Route path="/tourism" component={TourismPage} />
        <Route path="/investment" component={InvestmentPage} />
        <Route path="/opportunity" component={OpportunityPage} />
        <Route path="/organizations/:slug" component={OrganizationDetailPage} />
        <Route path="/organizations" component={OrganizationsPage} />
        <Route path="/dashboard" component={DashboardPage} />
        <Route path="/submit" component={SubmitPage} />
        <Route path="/admin/submissions" component={AdminSubmissionsPage} />
        <Route path="/admin/users" component={CrmUsersPage} />
        <Route path="/admin/activity-feed" component={CrmActivityFeedPage} />
        <Route
          path="/admin/organizations/:id"
          component={CrmOrganizationDetailPage}
        />
        <Route path="/admin/organizations" component={CrmOrganizationsPage} />
        <Route path="/admin" component={CrmOrganizationsPage} />
        <Route path="/government" component={GovernmentPage} />
        <Route path="/about" component={AboutPage} />
        <Route path="/editorial-policy" component={EditorialPolicyPage} />
        <Route path="/corrections-policy" component={CorrectionsPage} />
        <Route path="/contact" component={ContactPage} />
        <Route path="/media-kit" component={MediaKitPage} />
        <Route path="/press-kit" component={PressKitPage} />
        <Route path="/annual-report" component={AnnualReportPage} />
        <Route path="/documents/:id" component={DocumentDetailPage} />
        <Route path="/documents" component={DocumentsPage} />
        <Route path="/media" component={MediaPage} />
        <Route
          path="/institutional-profile"
          component={InstitutionalProfilePage}
        />
        <Route path="/intelligence" component={IntelligencePage} />
        <Route path="/services" component={ServicesPage} />
        <Route component={NotFound} />
      </Switch>
    </Suspense>
  );
}

const CLERK_PREFIXES = ["/sign-in", "/sign-up", "/admin"];

function AppRoutes() {
  const [location] = useLocation();
  const isAuthRoute =
    location.startsWith("/sign-in") || location.startsWith("/sign-up");

  if (isAuthRoute) {
    return (
      <Switch>
        <Route path="/sign-in/*?" component={SignInPage} />
        <Route path="/sign-up/*?" component={SignUpPage} />
      </Switch>
    );
  }

  return (
    <MainLayout>
      <ErrorBoundary resetKey={location}>
        <Router />
      </ErrorBoundary>
    </MainLayout>
  );
}

/**
 * Only the admin area needs sign-in, so public pages never load Clerk and keep
 * working when it is down or not configured.
 */
function AuthGate() {
  const [location] = useLocation();

  if (!CLERK_PREFIXES.some((prefix) => location.startsWith(prefix))) {
    return <AppRoutes />;
  }
  if (!clerkPubKey) {
    return (
      <p className="p-16 text-center text-muted-foreground">
        Sign-in isn't configured in this environment.
      </p>
    );
  }
  return <ClerkProviderWithRoutes />;
}

function ClerkProviderWithRoutes() {
  const [, setLocation] = useLocation();

  return (
    <ClerkProvider
      publishableKey={clerkPubKey}
      proxyUrl={clerkProxyUrl}
      appearance={clerkAppearance}
      signInUrl={`${basePath}/sign-in`}
      signUpUrl={`${basePath}/sign-up`}
      localization={{
        signIn: {
          start: {
            title: "Welcome back",
            subtitle: "Sign in to manage BuiltEthiopia's collaboration CRM",
          },
        },
        signUp: {
          start: {
            title: "Create your account",
            subtitle: "Join the BuiltEthiopia collaboration team",
          },
        },
      }}
      routerPush={(to) => setLocation(stripBase(to))}
      routerReplace={(to) => setLocation(stripBase(to), { replace: true })}
    >
      <ClerkQueryClientCacheInvalidator />
      <AppRoutes />
    </ClerkProvider>
  );
}

function App() {
  return (
    <WouterRouter base={basePath}>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <AuthGate />
          <Toaster />
        </TooltipProvider>
      </QueryClientProvider>
    </WouterRouter>
  );
}

export default App;
