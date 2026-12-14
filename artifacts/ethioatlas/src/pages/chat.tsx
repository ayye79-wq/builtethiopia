import { useEffect, useRef, useState } from "react";
import { useSearch } from "wouter";
import { Sparkles, MapPin, TrendingUp, Users } from "lucide-react";

interface Message {
  role: "user" | "assistant";
  content: string;
  streaming?: boolean;
}

const PERSONAS = [
  {
    title: "For Tourists",
    icon: <MapPin className="h-4 w-4 text-emerald-600" />,
    color: "border-emerald-500/20 bg-emerald-500/5",
    queries: [
      "Plan a 7-day Ethiopia heritage trip",
      "What roads serve the Simien Mountains?",
      "Best sites to visit near Addis Ababa?",
    ],
  },
  {
    title: "For Investors",
    icon: <TrendingUp className="h-4 w-4 text-amber-600" />,
    color: "border-amber-500/20 bg-amber-500/5",
    queries: [
      "Show industrial parks near transport corridors",
      "Best hotel investment opportunities in Ethiopia?",
      "Investment incentives for foreign businesses?",
    ],
  },
  {
    title: "For Citizens",
    icon: <Users className="h-4 w-4 text-blue-600" />,
    color: "border-blue-500/20 bg-blue-500/5",
    queries: [
      "Corridor projects completed in Addis Ababa?",
      "Show development projects in my region",
      "What was built in Ethiopia since 2018?",
    ],
  },
];

export default function ChatPage() {
  const search = useSearch();
  const prefillQuery = new URLSearchParams(search).get("q") ?? "";

  const [sessionId] = useState<string>(() => crypto.randomUUID());
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isThinking, setIsThinking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [prefillSent, setPrefillSent] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  };

  const handleSend = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isThinking) return;

    setInput("");
    setError(null);
    setIsThinking(true);
    setMessages((prev) => [...prev, { role: "user", content: trimmed }]);

    // Add a placeholder assistant message that we'll stream into
    setMessages((prev) => [...prev, { role: "assistant", content: "", streaming: true }]);

    try {
      const response = await fetch("/api/chat/message/stream", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: trimmed, sessionId }),
      });

      if (!response.ok || !response.body) {
        throw new Error(`HTTP ${response.status}`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let fullContent = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          const raw = line.slice(6).trim();
          if (!raw) continue;

          try {
            const parsed = JSON.parse(raw) as {
              content?: string;
              done?: boolean;
              error?: string;
            };

            if (parsed.error) {
              fullContent = parsed.error;
              setMessages((prev) => {
                const updated = [...prev];
                const last = updated[updated.length - 1];
                if (last?.role === "assistant") {
                  updated[updated.length - 1] = {
                    ...last,
                    content: parsed.error!,
                    streaming: false,
                  };
                }
                return updated;
              });
              break;
            }

            if (parsed.content) {
              fullContent += parsed.content;
              const snap = fullContent;
              setMessages((prev) => {
                const updated = [...prev];
                const last = updated[updated.length - 1];
                if (last?.role === "assistant") {
                  updated[updated.length - 1] = { ...last, content: snap, streaming: true };
                }
                return updated;
              });
            }

            if (parsed.done) {
              setMessages((prev) => {
                const updated = [...prev];
                const last = updated[updated.length - 1];
                if (last?.role === "assistant") {
                  updated[updated.length - 1] = { ...last, streaming: false };
                }
                return updated;
              });
            }
          } catch {
            // malformed SSE chunk — skip
          }
        }
      }

      // If we never got any content, show fallback
      if (!fullContent.trim()) {
        setMessages((prev) => {
          const updated = [...prev];
          const last = updated[updated.length - 1];
          if (last?.role === "assistant") {
            updated[updated.length - 1] = {
              ...last,
              content: "I'm sorry, I couldn't generate a response right now. Please try again.",
              streaming: false,
            };
          }
          return updated;
        });
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      setError("Couldn't reach Fantoli — " + msg);
      // Remove the empty streaming placeholder
      setMessages((prev) => prev.filter((m) => !(m.role === "assistant" && m.streaming && !m.content)));
    } finally {
      setIsThinking(false);
    }
  };

  useEffect(() => {
    if (prefillQuery && !prefillSent) {
      setPrefillSent(true);
      handleSend(prefillQuery);
    }
  }, [prefillQuery]);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isThinking]);

  const hasMessages = messages.length > 0 || isThinking;

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "calc(100dvh - 112px)", minHeight: 480, maxWidth: 860, margin: "0 auto", padding: "16px" }}>

      {/* Header */}
      <div style={{ textAlign: "center", marginBottom: 16, flexShrink: 0 }}>
        <div style={{ display: "inline-flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
          <Sparkles style={{ width: 20, height: 20, color: "hsl(25 85% 55%)" }} />
          <h1 style={{ fontSize: 22, fontWeight: 700, fontFamily: "serif", margin: 0 }}>Fantoli</h1>
        </div>
        <p style={{ color: "#666", fontSize: 15, margin: "0 0 5px" }}>
          Your BuiltEthiopia AI guide — ask about projects, history, tourism, and investment.
        </p>
        <p style={{ color: "#888", fontSize: 13, margin: 0 }}>
          Answers are AI-generated from the atlas records and can be wrong. Check anything important.
        </p>
      </div>

      {/* Message area */}
      <div
        ref={scrollRef}
        style={{ flex: 1, overflowY: "auto", borderRadius: 12, padding: "16px", marginBottom: 8, background: "hsl(var(--muted)/0.3)", border: "1px solid hsl(var(--border))", minHeight: 0 }}
      >
        {!hasMessages ? (
          /* ── Empty state: persona cards ── */
          <div style={{ height: "100%", display: "flex", flexDirection: "column", justifyContent: "center" }}>
            <p style={{ textAlign: "center", color: "#888", fontSize: 13, marginBottom: 20 }}>
              Ask anything about Ethiopia's development, transformation, or heritage.
            </p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12 }}>
              {PERSONAS.map((persona) => (
                <div
                  key={persona.title}
                  style={{
                    border: "1px solid",
                    borderRadius: 12,
                    padding: 16,
                    background: "white",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 10 }}>
                    {persona.icon}
                    <span style={{ fontSize: 13, fontWeight: 600 }}>{persona.title}</span>
                  </div>
                  {persona.queries.map((q) => (
                    <button
                      key={q}
                      onClick={() => handleSend(q)}
                      disabled={isThinking}
                      style={{
                        display: "block",
                        width: "100%",
                        textAlign: "left",
                        padding: "9px 13px",
                        marginBottom: 7,
                        background: "#f5f5f5",
                        border: "1px solid #e5e5e5",
                        borderRadius: 8,
                        cursor: "pointer",
                        fontSize: 14,
                        color: "#333",
                        lineHeight: 1.45,
                      }}
                    >
                      "{q}"
                    </button>
                  ))}
                </div>
              ))}
            </div>
          </div>
        ) : (
          /* ── Conversation ── */
          <div>
            {messages.map((msg, i) => (
              <div
                key={i}
                style={{
                  display: "flex",
                  justifyContent: msg.role === "user" ? "flex-end" : "flex-start",
                  marginBottom: 14,
                  alignItems: "flex-end",
                  gap: 8,
                }}
              >
                {msg.role === "assistant" && (
                  <div style={{ width: 28, height: 28, borderRadius: "50%", background: "hsl(25 85% 55% / 0.12)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    <Sparkles style={{ width: 13, height: 13, color: "hsl(25 85% 55%)" }} />
                  </div>
                )}
                <div
                  style={{
                    maxWidth: "76%",
                    padding: "10px 14px",
                    borderRadius: msg.role === "user" ? "18px 18px 4px 18px" : "18px 18px 18px 4px",
                    background: msg.role === "user" ? "hsl(25 85% 55%)" : "white",
                    color: msg.role === "user" ? "white" : "#1a1a1a",
                    border: msg.role === "assistant" ? "1px solid #e5e5e5" : "none",
                    whiteSpace: "pre-wrap",
                    fontSize: 14,
                    lineHeight: 1.55,
                    minHeight: msg.role === "assistant" && msg.content === "" ? 42 : undefined,
                    display: "flex",
                    alignItems: msg.content === "" ? "center" : undefined,
                  }}
                >
                  {msg.content === "" && msg.streaming ? (
                    /* Typing dots while waiting for first chunk */
                    <span style={{ display: "flex", gap: 5, alignItems: "center" }}>
                      {[0, 0.15, 0.3].map((delay, di) => (
                        <span
                          key={di}
                          style={{
                            width: 7,
                            height: 7,
                            borderRadius: "50%",
                            background: "hsl(25 85% 55% / 0.6)",
                            display: "inline-block",
                            animation: "bounce 1s ease-in-out infinite",
                            animationDelay: `${delay}s`,
                          }}
                        />
                      ))}
                    </span>
                  ) : (
                    <>
                      {msg.content}
                      {msg.streaming && msg.content && (
                        <span style={{ display: "inline-block", width: 2, height: "1em", background: "hsl(25 85% 55%)", marginLeft: 2, animation: "blink 0.7s step-end infinite", verticalAlign: "text-bottom" }} />
                      )}
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Error */}
      {error && (
        <p style={{ color: "#dc2626", fontSize: 12, marginBottom: 6, textAlign: "center", flexShrink: 0 }}>{error}</p>
      )}

      {/* Input bar */}
      <form
        onSubmit={(e) => { e.preventDefault(); handleSend(input); }}
        style={{ display: "flex", gap: 8, flexShrink: 0, position: "relative" }}
      >
        <input
          maxLength={1000}
          aria-label="Message Fantoli"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask Fantoli about Ethiopia…"
          disabled={isThinking}
          style={{
            flex: 1,
            padding: "12px 56px 12px 18px",
            borderRadius: 32,
            border: "1px solid #ddd",
            fontSize: 14,
            outline: "none",
            background: "white",
          }}
        />
        <button
          type="submit"
          disabled={!input.trim() || isThinking}
          style={{
            position: "absolute",
            right: 6,
            top: "50%",
            transform: "translateY(-50%)",
            width: 36,
            height: 36,
            borderRadius: "50%",
            background: !input.trim() || isThinking ? "#ccc" : "hsl(25 85% 55%)",
            color: "white",
            border: "none",
            cursor: !input.trim() || isThinking ? "default" : "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <line x1="22" y1="2" x2="11" y2="13" />
            <polygon points="22 2 15 22 11 13 2 9 22 2" />
          </svg>
        </button>
      </form>

      <style>{`
        @keyframes bounce {
          0%, 80%, 100% { transform: translateY(0); }
          40% { transform: translateY(-6px); }
        }
        @keyframes blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0; }
        }
      `}</style>
    </div>
  );
}
