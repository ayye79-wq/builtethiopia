import type { NextFunction, Request, Response } from "express";
import OpenAI from "openai";

// Replit supplies the AI_INTEGRATIONS_* pair. Elsewhere, set OPENAI_API_KEY.
const replitKey = process.env.AI_INTEGRATIONS_OPENAI_API_KEY;
const apiKey = replitKey || process.env.OPENAI_API_KEY;

export const openai = new OpenAI({
  // The client refuses to start without a key; requireAi stops it being used.
  apiKey: apiKey || "not-configured",
  ...(replitKey ? { baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL } : {}),
});

/** Without a key the rest of the site still runs; only the AI routes turn callers away. */
export function requireAi(_req: Request, res: Response, next: NextFunction): void {
  if (!apiKey) {
    res.status(503).json({ error: "The AI guide is not available right now." });
    return;
  }
  next();
}
