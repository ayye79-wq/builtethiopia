import { useUser } from "@clerk/react";
import { useGetCrmMe } from "@workspace/api-client-react";

export function useCrmAuth() {
  const { isSignedIn, isLoaded: isClerkLoaded } = useUser();

  const { data: crmUser, isLoading: isCrmLoading, isError, error } = useGetCrmMe({
    query: {
      enabled: Boolean(isSignedIn),
      retry: false,
      staleTime: 30_000,
    } as any,
  });

  return {
    isClerkLoaded,
    isSignedIn: Boolean(isSignedIn),
    crmUser,
    isLoading: !isClerkLoaded || (Boolean(isSignedIn) && isCrmLoading),
    isError,
    error,
    isAdmin: crmUser?.role === "admin",
    isEditor: crmUser?.role === "editor" || crmUser?.role === "admin",
  };
}
