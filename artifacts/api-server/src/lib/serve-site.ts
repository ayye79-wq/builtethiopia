import { existsSync } from "node:fs";
import path from "node:path";
import express, { type Express } from "express";
import { logger } from "./logger";

/** The built website, relative to the bundled server in artifacts/api-server/dist. */
const SITE_DIR = path.resolve(import.meta.dirname, "../../ethioatlas/dist/public");

/**
 * Serve the website from the same process as the API, for hosts that run a
 * single service. Does nothing unless SERVE_SITE is "true": on Replit the
 * platform serves the website itself.
 */
export function serveSite(app: Express): void {
  if (process.env.SERVE_SITE !== "true") return;

  const indexFile = path.join(SITE_DIR, "index.html");
  if (!existsSync(indexFile)) {
    throw new Error(`SERVE_SITE is on but the website has not been built: ${indexFile} is missing`);
  }

  // Vite puts a content hash in these names, so they never change.
  app.use("/assets", express.static(path.join(SITE_DIR, "assets"), { immutable: true, maxAge: "1y", fallthrough: false }));
  app.use("/images", express.static(path.join(SITE_DIR, "images"), { maxAge: "7d" }));
  app.use(express.static(SITE_DIR, { index: false, maxAge: "1h" }));

  // Page addresses are handled in the browser, so they all get index.html.
  // Anything with a file extension that got this far does not exist.
  app.get(/^\/(?!api(?:\/|$)).*/, (req, res, next) => {
    if (path.extname(req.path)) return next();
    res.setHeader("Cache-Control", "no-cache");
    res.sendFile(indexFile);
  });

  logger.info({ dir: SITE_DIR }, "Serving website");
}
