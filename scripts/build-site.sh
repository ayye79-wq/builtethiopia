#!/usr/bin/env bash
# Builds the website and the server for a host that runs them as one service.
set -euo pipefail
cd "$(dirname "$0")/.."

# Pinned: other pnpm versions treat this workspace's install settings differently.
npx --yes pnpm@10.34.10 install --frozen-lockfile --prod=false

# The website needs the public login key while it is being built.
export VITE_CLERK_PUBLISHABLE_KEY="${VITE_CLERK_PUBLISHABLE_KEY:-${CLERK_PUBLISHABLE_KEY:-}}"

(
  cd artifacts/ethioatlas
  # Stops Git Bash on Windows rewriting "/" to its install folder.
  export MSYS2_ENV_CONV_EXCL=BASE_PATH
  export PORT=22023 BASE_PATH=/ NODE_ENV=production
  ./node_modules/.bin/tsx scripts/generate-sitemap.ts
  ./node_modules/.bin/vite build --config vite.config.ts
)
(cd artifacts/api-server && NODE_ENV=production node ./build.mjs)
