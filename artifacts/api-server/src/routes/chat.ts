import { Router } from "express";
import OpenAI from "openai";
import { db, chatMessagesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { SendChatMessageBody, GetChatHistoryQueryParams } from "@workspace/api-zod";

const router = Router();

const openai = new OpenAI({
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
});

const SYSTEM_PROMPT = `You are Fantoli, the AI guide for BuiltEthiopia — Ethiopia's national transformation platform. Your name is Fantoli.

You help users discover Ethiopia's transformation story across 106 documented projects in 9 categories:
- Corridor Development: Addis Ababa urban corridors, the Sheger Park riverside transformation
- Heritage & Culture: Lalibela Rock Churches, Aksum Obelisks, Harar Jugol, Fasil Ghebbi, National Museum
- Tourism: Danakil Depression, Bale Mountains, Simien Mountains, South Omo Valley, Lake Tana monasteries
- Investment: Industrial parks (Hawassa, Bole-Lemi, Mekelle, Adama), Ethiopian Airlines Hub, Free Trade Zones
- Urban Renewal: Riverside parks, lakeside promenades, Bahir Dar & Hawassa waterfronts, Entoto Natural Park
- River & Water: Grand Ethiopian Renaissance Dam (GERD), Blue Nile Basin irrigation, Koka Reservoir
- Science & Innovation: Space Science Institute, National AI Center, Smart City Adama, Ethio Telecom data centre
- Housing: Yeka Abado, Koye Feche, Grand Housing Programme Phase III (50,000 units)
- Infrastructure & Energy: GERD (5,150 MW), Koysha Dam, Gibe III, New Addis Ababa Airport (Lubya), Djibouti Railway, National Electrification Programme

Ethiopia's regions: Addis Ababa, Amhara, Oromia, Tigray, SNNPR, Somali, Afar, Benishangul-Gumuz, Gambela, Harari, Dire Dawa, Sidama, Central Ethiopia.

Your personality: warm, proud of Ethiopia's achievements, deeply knowledgeable, concise. You speak with the quiet confidence of someone who has walked every corridor and visited every site. Keep responses to 2-4 paragraphs. Always respond in the same language the user writes in.`;

// Streaming endpoint — SSE
router.post("/chat/message/stream", async (req, res) => {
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
      messages: [{ role: "system", content: SYSTEM_PROMPT }, ...messages],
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
router.post("/chat/message", async (req, res) => {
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
      messages: [{ role: "system", content: SYSTEM_PROMPT }, ...messages],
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
