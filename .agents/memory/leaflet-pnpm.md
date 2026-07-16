---
name: Leaflet in pnpm monorepo (Vite 7)
description: How to get leaflet and react-leaflet working in the ethioatlas Vite artifact
---

## The rule
`leaflet` and `react-leaflet` must be **explicitly installed** with `pnpm --filter @workspace/ethioatlas add leaflet react-leaflet`. Simply listing them in `package.json` without running install leaves them absent from the pnpm store.

**Why:** pnpm workspace hoisting doesn't guarantee the packages are available to Vite's resolver unless they're linked into the local or root node_modules via an explicit install.

## CSS import
Do NOT `import "leaflet/dist/leaflet.css"` from a `.tsx` file — Vite 7 fails to resolve it from package paths in CSS context. Instead, put it in `src/index.css`:
```css
@import "leaflet/dist/leaflet.css";
```
Place it BEFORE `@import "tailwindcss"` so Tailwind doesn't purge Leaflet classes.

## Container layout for reliable tile rendering
Use `position: fixed; top: <nav-height>; left: 0; right: 0; bottom: 0` on the outer wrapper div, with `MapContainer` filling 100% height/width as a direct child. Overlay toolbar/legend with `position: absolute; z-index: 1500+`. Avoid flex layouts for the map container — Leaflet reads container size at mount and flex children may not have computed their final size yet.

**How to apply:** Any page that uses react-leaflet should follow this layout pattern.
