import { Router, type NextFunction, type Request, type Response } from "express";
import OpenAI from "openai";
import { db, chatMessagesTable, projectsTable, categoriesTable, regionsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { SendChatMessageBody, GetChatHistoryQueryParams } from "@workspace/api-zod";
import { withRecord } from "../data/project-records";
import { aiRateLimit, MAX_PROMPT_LENGTH } from "../middlewares/rateLimit";

const router = Router();

const openai = new OpenAI({
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
});

/** The guide may only describe what is actually in the database, so build its brief from there. */
async function buildSystemPrompt(): Promise<string> {
  const rows = await db
    .select({
      slug: projectsTable.slug,
      updatedAt: projectsTable.updatedAt,
      name: projectsTable.name,
      status: projectsTable.status,
      category: categoriesTable.name,
      regionName: regionsTable.name,
      completionYear: projectsTable.completionYear,
      investmentAmount: projectsTable.investmentAmount,
      shortDescription: projectsTable.shortDescription,
      description: projectsTable.description,
    })
    .from(projectsTable)
    .leftJoin(categoriesTable, eq(projectsTable.categoryId, categoriesTable.id))
    .leftJoin(regionsTable, eq(projectsTable.regionId, regionsTable.id));

  const projects = rows.map(withRecord);

  const records = projects
    .map((p) =>
      [p.name, p.category, p.regionName, p.status, p.completionYear, p.investmentAmount, p.shortDescription, p.description]
        .filter((v) => v !== null && v !== "")
        .join(" | "),
    )
    .join("\n");

  return `You are Fantoli, the AI guide for BuiltEthiopia, an independent atlas of development projects and heritage sites in Ethiopia. The site is a work in progress.

These are the ${projects.length} records currently in the atlas. They were compiled from government and UNESCO pages, linked on each project page, and have not been independently verified:
${records}

Rules:
- Use the records above for anything about the atlas. Never claim it holds projects that are not listed.
- You may add well-known general knowledge about Ethiopia, but say when you are going beyond the records.
- Never invent figures, dates or sources. If you don't know, say so.
- Where a project is publicly contested, for example over displacement or cost, say so neutrally.

Be warm and concise: 2-4 short paragraphs. Always respond in the same language the user writes in.`;
}

function rejectLongMessage(req: Request, res: Response, next: NextFunction): void {
  if (typeof req.body?.message === "string" && req.body.message.length > MAX_PROMPT_LENGTH) {
    res.status(400).json({ error: `Please keep messages under ${MAX_PROMPT_LENGTH} characters.` });
    return;
  }
  next();
}

// Streaming endpoint — SSE
router.post("/chat/message/stream", ...aiRateLimit, rejectLongMessage, async (req, res) => {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  const send = (data: object) => res.write(`data: ${JSON.stringify(data)}\n\n`);

  try {
    const body = SendChatMessageBody.parse(req.body);
    const { message, sessionId } = body;

    await db.insert(chatMessagesTable).values({ sessionId, role: "user", content: message });

    const history = await db
      .select()
      .from(chatMessagesTable)
      .where(eq(chatMessagesTable.sessionId, sessionId))
      .orderBy(chatMessagesTable.createdAt);

    const messages = history.slice(-8).map((m) => ({
      role: m.role as "user" | "assistant",
      content: m.content,
    }));

    let fullResponse = "";

    const stream = await openai.chat.completions.create({
      model: "gpt-5-mini",
      messages: [{ role: "system", content: await buildSystemPrompt() }, ...messages],
      max_completion_tokens: 8192,
      stream: true,
    });

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content;
      if (content) {
        fullResponse += content;
        send({ content });
      }
    }

    const assistantMessage = fullResponse.trim() || "I'm sorry, I couldn't generate a response right now. Please try again.";

    await db.insert(chatMessagesTable).values({ sessionId, role: "assistant", content: assistantMessage });

    send({ done: true, sessionId, relatedProjectIds: [] });
    res.end();
  } catch (err) {
    req.log.error(err);
    send({ error: "Fantoli is temporarily unavailable. Please try again." });
    res.end();
  }
});

// Legacy non-streaming endpoint (kept for backwards compatibility)
router.post("/chat/message", ...aiRateLimit, rejectLongMessage, async (req, res) => {
  try {
    const body = SendChatMessageBody.parse(req.body);
    const { message, sessionId } = body;

    await db.insert(chatMessagesTable).values({ sessionId, role: "user", content: message });

    const history = await db
      .select()
      .from(chatMessagesTable)
      .where(eq(chatMessagesTable.sessionId, sessionId))
      .orderBy(chatMessagesTable.createdAt);

    const messages = history.slice(-8).map((m) => ({
      role: m.role as "user" | "assistant",
      content: m.content,
    }));

    let fullResponse = "";
    const stream = await openai.chat.completions.create({
      model: "gpt-5-mini",
      messages: [{ role: "system", content: await buildSystemPrompt() }, ...messages],
      max_completion_tokens: 8192,
      stream: true,
    });

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content;
      if (content) fullResponse += content;
    }

    const assistantMessage = fullResponse.trim() || "I'm sorry, I couldn't generate a response right now. Please try again.";

    await db.insert(chatMessagesTable).values({ sessionId, role: "assistant", content: assistantMessage });

    res.json({ message: assistantMessage, sessionId, relatedProjectIds: [] });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/chat/history", async (req, res) => {
  try {
    const query = GetChatHistoryQueryParams.parse(req.query);
    const messages = await db
      .select()
      .from(chatMessagesTable)
      .where(eq(chatMessagesTable.sessionId, query.sessionId))
      .orderBy(chatMessagesTable.createdAt);

    res.json(messages.map((m) => ({ ...m, createdAt: m.createdAt.toISOString() })));
  } catch (err) {
    req.log.error(err);
    res.status(400).json({ error: "Bad request" });
  }
});

export default router;
