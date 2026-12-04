"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Sparkles, X, Send } from "lucide-react";

type ChatMessage = { role: "user" | "assistant"; content: string };

const STARTERS = [
  "Summarize overdue invoices",
  "Draft payment reminder email",
  "Revenue breakdown",
];

export default function AiAssistantWidget({
  orgSlug,
  orgName,
}: {
  orgSlug: string;
  orgName: string;
}) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content: `Hi! I'm InvoiceFlow AI for ${orgName}. Ask me about revenue, overdue invoices, or draft a reminder.`,
    },
  ]);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, loading, open]);

  async function send(text: string) {
    const content = text.trim();
    if (!content || loading) return;
    const next: ChatMessage[] = [...messages, { role: "user", content }];
    setMessages(next);
    setInput("");
    setLoading(true);
    try {
      const res = await fetch(`/api/${encodeURIComponent(orgSlug)}/ai-chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next }),
      });
      const data = (await res.json()) as { reply?: string };
      setMessages([
        ...next,
        { role: "assistant", content: data.reply ?? "Something went wrong." },
      ]);
    } catch {
      setMessages([...next, { role: "assistant", content: "Network error. Please try again." }]);
    } finally {
      setLoading(false);
    }
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    void send(input);
  }

  return (
    <>
      <AnimatePresence>
        {open ? (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.96 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="fixed bottom-20 right-6 z-50 flex h-[32rem] w-80 flex-col overflow-hidden rounded-2xl border border-white/10 bg-slate-900/75 shadow-2xl backdrop-blur-xl sm:w-96"
            role="dialog"
            aria-label="InvoiceFlow AI"
          >
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-500 text-white">
                  <Sparkles className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-slate-100">InvoiceFlow AI</p>
                  <p className="flex items-center gap-1 text-xs text-slate-400">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    Workspace Copilot
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-md p-1.5 text-slate-300 hover:bg-white/10"
                aria-label="Close assistant"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-3">
              {messages.map((message, idx) => (
                <div
                  key={idx}
                  className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-3 py-2 text-sm ${
                      message.role === "user"
                        ? "bg-indigo-500 text-white"
                        : "bg-white/5 text-slate-100"
                    }`}
                  >
                    {message.content}
                  </div>
                </div>
              ))}
              {loading ? (
                <div className="flex justify-start">
                  <div className="flex items-center gap-1 rounded-2xl bg-white/5 px-3 py-2.5">
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-400 [animation-delay:-0.2s]" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-400 [animation-delay:-0.1s]" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-400" />
                  </div>
                </div>
              ) : null}
            </div>

            {messages.length <= 1 ? (
              <div className="flex flex-wrap gap-2 border-t border-white/10 px-4 py-2">
                {STARTERS.map((starter) => (
                  <button
                    key={starter}
                    type="button"
                    onClick={() => void send(starter)}
                    className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-200 transition hover:border-indigo-400/60 hover:text-white"
                  >
                    {starter}
                  </button>
                ))}
              </div>
            ) : null}

            <form
              onSubmit={onSubmit}
              className="flex items-center gap-2 border-t border-white/10 p-3"
            >
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={`Ask about ${orgName}...`}
                className="h-10 flex-1 rounded-lg border border-white/10 bg-white/5 px-3 text-sm text-slate-100 placeholder:text-slate-400 focus:border-indigo-400 focus:outline-none"
                aria-label="Message InvoiceFlow AI"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-500 text-white transition hover:bg-indigo-400 disabled:opacity-50"
                aria-label="Send message"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <motion.button
        type="button"
        onClick={() => setOpen((v) => !v)}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-full bg-gradient-to-br from-indigo-500/90 via-violet-600/90 to-fuchsia-600/80 backdrop-blur-xl border border-white/25 shadow-[0_0_25px_rgba(99,102,241,0.55)] px-3 py-2 text-white transition"
        aria-label={open ? "Close InvoiceFlow AI" : "Open InvoiceFlow AI"}
      >
        {open ? <X className="h-5 w-5" /> : <AiAssistantAvatar className="h-5 w-5" />}
        <span className="text-sm font-semibold">{open ? "Close" : "Ask AI"}</span>
      </motion.button>
    </>
  );
}

function AiAssistantAvatar({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="InvoiceFlow AI assistant"
    >
      <defs>
        <linearGradient id="eyeGlow" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#22D3EE" />
          <stop offset="100%" stopColor="#818CF8" />
        </linearGradient>
      </defs>

      {/* Antenna / crown accent */}
      <path
        d="M12 3c-0.3 0-0.55 0.2-0.65 0.5L11 4l-0.35 0.5c-0.1 0.3 0.35 0.5 0.65 0.5h1c0.3 0 0.55-0.2 0.65-0.5l0.35-0.5c0.1-0.3-0.35-0.5-0.65-0.5H12z"
        stroke="#818CF8"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />

      {/* Left audio pod */}
      <circle cx="8.5" cy="6.5" r="1.4" fill="#CBD5E1" stroke="#475569" strokeWidth="1" />
      <circle cx="8.5" cy="6.5" r="0.5" fill="#475569" />
      {/* Right audio pod */}
      <circle cx="15.5" cy="6.5" r="1.4" fill="#CBD5E1" stroke="#475569" strokeWidth="1" />
      <circle cx="15.5" cy="6.5" r="0.5" fill="#475569" />

      {/* Head silhouette */}
      <path
        d="M12 7.5c-1.6 0-3 0.8-3 2.5v2c0 1.1 0.9 2 2 2h2c1.1 0 2-0.9 2-2v-2c0-1.7-1.4-2.5-3-2.5z"
        fill="#E2E8F0"
        stroke="#475569"
        strokeWidth="1"
      />

      {/* Eyes with lashes */}
      <path d="M9.5 6c-0.25 0-0.45 0.2-0.5 0.45L9 6.45c-0.05 0.25 0.2 0.45 0.45 0.45h0.1c0.25 0 0.45-0.2 0.5-0.45L10 5.55c0.05-0.25-0.2-0.45-0.5-0.45z" fill="#22D3EE" />
      <path d="M9.5 6c-0.25 0-0.45 0.2-0.5 0.45L9 6.45c-0.05 0.25 0.2 0.45 0.45 0.45h0.1c0.25 0 0.45-0.2 0.5-0.45L10 5.55c0.05-0.25-0.2-0.45-0.5-0.45z" stroke="#0F172A" strokeWidth="1" strokeLinecap="round" fill="none" />
      <circle cx="9.5" cy="5.95" r="0.18" fill="#0F172A" />
      <path d="M14.5 6c0.25 0 0.45 0.2 0.5 0.45L15 6.45c0.05 0.25-0.2 0.45-0.45 0.45h-0.1c-0.25 0-0.45-0.2-0.5-0.45L14 5.55c-0.05-0.25 0.2-0.45 0.5-0.45z" fill="#22D3EE" />
      <path d="M14.5 6c0.25 0 0.45 0.2 0.5 0.45L15 6.45c0.05 0.25-0.2 0.45-0.45 0.45h-0.1c-0.25 0-0.45-0.2-0.5-0.45L14 5.55c-0.05-0.25 0.2-0.45 0.5-0.45z" stroke="#0F172A" strokeWidth="1" strokeLinecap="round" fill="none" />
      <circle cx="14.5" cy="5.95" r="0.18" fill="#0F172A" />
      <path d="M8.7 5.6c0.15-0.3 0.5-0.5 0.8-0.5s0.65 0.2 0.8 0.5" stroke="#0F172A" strokeWidth="1" strokeLinecap="round" fill="none" />
      <path d="M14.5 5.6c-0.15-0.3-0.5-0.5-0.8-0.5s-0.65 0.2-0.8 0.5" stroke="#0F172A" strokeWidth="1" strokeLinecap="round" fill="none" />

      {/* Smile */}
      <path d="M11.5 9c-0.3 0-0.6 0.2-0.8 0.5-0.1 0.15-0.1 0.35-0.1 0.5 0 0.4 0.5 0.8 1 0.8s1-0.4 1-0.8c0-0.15 0-0.35-0.1-0.5-0.2-0.3-0.5-0.5-0.8-0.5z" fill="#0F172A" />
    </svg>
  );
}