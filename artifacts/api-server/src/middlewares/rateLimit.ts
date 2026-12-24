import type { NextFunction, Request, Response } from "express";

// Render's proxies change from request to request, so req.ip can't tell visitors
// apart there. Name the header the host itself sets with the visitor's address.
// Only set this where the host overwrites whatever the visitor sends.
const clientIpHeader = process.env.CLIENT_IP_HEADER;

function visitorKey(req: Request): string {
  return (clientIpHeader && req.get(clientIpHeader)) || req.ip || "unknown";
}

interface Bucket {
  count: number;
  resetAt: number;
}

/**
 * Small fixed-window limiter keyed by client IP. State is per process, so with
 * several instances the effective limit is (max x instances) — good enough to
 * stop runaway AI bills and form spam, not a substitute for an edge limiter.
 */
export function rateLimit({ windowMs, max }: { windowMs: number; max: number }) {
  const buckets = new Map<string, Bucket>();

  return (req: Request, res: Response, next: NextFunction): void => {
    const now = Date.now();

    if (buckets.size > 10_000) {
      for (const [key, bucket] of buckets) {
        if (bucket.resetAt <= now) buckets.delete(key);
      }
    }

    const key = visitorKey(req);
    let bucket = buckets.get(key);
    if (!bucket || bucket.resetAt <= now) {
      bucket = { count: 0, resetAt: now + windowMs };
      buckets.set(key, bucket);
    }
    bucket.count += 1;

    if (bucket.count > max) {
      res.setHeader("Retry-After", String(Math.ceil((bucket.resetAt - now) / 1000)));
      res.status(429).json({ error: "Too many requests. Please try again shortly." });
      return;
    }
    next();
  };
}

/** Paid AI endpoints: a burst limit plus a daily cap. */
export const aiRateLimit = [
  rateLimit({ windowMs: 60_000, max: 10 }),
  rateLimit({ windowMs: 24 * 60 * 60_000, max: 50 }),
];

/** Public forms that write to the database or send email. */
export const formRateLimit = rateLimit({ windowMs: 10 * 60_000, max: 5 });

export const MAX_PROMPT_LENGTH = 1000;
