---
name: Orval-generated React Query key format
description: How Orval generates queryKeys for @tanstack/react-query hooks, and why hand-written invalidateQueries keys silently no-op if they don't match.
---

Orval's generated hooks (`lib/api-client-react/src/generated/api.ts`) build query keys as an array containing a single templated path string (plus optional params object), e.g.:

- `getGetCrmOrganizationQueryKey(id)` → `[`/api/crm/organizations/${id}`]`
- `getListCrmOrganizationsQueryKey(params?)` → `[`/api/crm/organizations`, ...(params ? [params] : [])]`
- `getListOrganizationActivityQueryKey(id)` → `[`/api/crm/organizations/${id}/activity`]`

This is NOT a path-segment array like `["/api/crm/organizations", id]`. React Query's `invalidateQueries` matches by array-prefix equality, so a hand-written key like `["/api/crm/organizations", orgId]` will never match the actual query key and the invalidation silently does nothing (no error, just stale UI).

**Why:** Discovered while building a CRM feature — after creating/updating a contact, the UI showed stale data ("No contacts yet.") even though the mutation succeeded, because `invalidateQueries({ queryKey: ["/api/crm/organizations", orgId] })` never matched the real key.

**How to apply:** Always import and call the generated `get<HookName>QueryKey(...)` helper (exported alongside each hook from `@workspace/api-client-react`) when invalidating — never hand-write the key array.
