---
name: react-pdf Vite Buffer polyfill
description: @react-pdf/renderer v4 requires Node's Buffer global which is unavailable in browsers; three-part fix for Vite projects.
---

## The rule
Any Vite project using `@react-pdf/renderer` v4+ will throw `Buffer is not defined` at runtime unless a polyfill is applied.

**Why:** react-pdf uses Node.js `Buffer` internally (font encoding, image processing). Vite doesn't polyfill Node globals by default.

**How to apply:**

1. Install the polyfill:
   ```
   pnpm --filter @workspace/<pkg> add buffer
   ```

2. In `vite.config.ts`, add:
   ```ts
   define: { global: 'globalThis' },
   resolve: {
     alias: {
       buffer: 'buffer/',
       // ...other aliases
     }
   }
   ```

3. At the very top of `src/main.tsx` (before other imports):
   ```ts
   import { Buffer } from 'buffer';
   (window as typeof window & { Buffer: typeof Buffer }).Buffer = Buffer;
   ```

All three parts are required — missing any one of them still causes the error.
