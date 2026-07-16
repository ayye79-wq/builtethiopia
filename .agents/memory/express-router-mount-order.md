---
name: Express router mount order with path-less middleware
description: A sub-router that calls router.use(authMiddleware) with no path prefix intercepts every request reaching it, so mount order among sibling routers matters.
---

If a router does `router.use(someAuthMiddleware)` without a path argument (applying to all its own routes), and that whole router is mounted at a broad prefix (e.g. `/api` or unprefixed) BEFORE another sibling router that should be public, Express will still route matching-prefix requests into the first-mounted router and its middleware will run — even if the second router's path doesn't logically belong there. This shows up as unexpected 401s on routes that look unrelated to the auth-protected router.

**Why:** Express matches routers in registration order for overlapping mount paths; a path-less `.use()` inside a router runs for anything that reaches that router, not just its own defined routes.

**How to apply:** When adding a new public route alongside an existing authenticated router (e.g. CRM admin routes with `requireCrmAuth` applied via `router.use()`), register the public router BEFORE the authenticated one in the route index, or scope the authenticated router's mount path more narrowly so it can't shadow the public route.
