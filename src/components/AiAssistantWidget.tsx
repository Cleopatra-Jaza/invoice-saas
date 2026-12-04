"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X, Send } from "lucide-react";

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
                  <AiAssistantAvatar className="h-4 w-4" />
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

      <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
        <div className="relative group">
          <motion.button
            type="button"
            onClick={() => setOpen((v) => !v)}
            animate={{ y: [0, -4, 0] }}
            transition={{
              repeat: Infinity,
              ease: "easeInOut",
              duration: 3,
            }}
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.95 }}
            className="flex items-center justify-center w-16 h-16 rounded-full bg-slate-900/90 backdrop-blur-xl border ring-2 ring-indigo-400/70 shadow-[0_0_30px_rgba(139,92,246,0.65)] text-white transition relative"
            aria-label={open ? "Close InvoiceFlow AI" : "Open InvoiceFlow AI"}
          >
            {open ? <X className="h-7 w-7" /> : <AiAssistantAvatar className="w-14 h-14" />}
            <span className="absolute top-1 right-1 w-3.5 h-3.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.8)] animate-pulse" />
          </motion.button>
          {!open && (
            <motion.div
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 4 }}
              className="absolute bottom-[110%] right-1/2 -translate-x-1/2 mb-2 rounded-full border border-white/20 bg-white/5 px-3 py-1 text-xs font-medium text-slate-200 backdrop-blur-sm whitespace-nowrap"
            >
              Need help with invoices?
            </motion.div>
          )}
        </div>
      </div>
    </>
  );
}

function AiAssistantAvatar({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="InvoiceFlow AI assistant"
    >
      <defs>
        <linearGradient id="faceGrad" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#F8FAFC" />
          <stop offset="100%" stopColor="#E2E8F0" />
        </linearGradient>
        <linearGradient id="helmetGrad" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#6366F1" />
          <stop offset="100%" stopColor="#8B5CF6" />
        </linearGradient>
      </defs>

      {/* Helmet */}
      <path
        d="M10 14 Q 8 8 20 6 Q 28 4 32 6 Q 36 4 44 6 Q 56 8 L 56 24 Q 56 30 48 32 Q 40 32 32 30 Q 24 32 16 30 Q 8 24 Z"
        fill="url(#helmetGrad)"
      />

      {/* Forehead crystal */}
      <circle cx="32" cy="14" r="2" fill="#22D3EE" />
      <circle cx="32" cy="14" r="3" fill="#22D3EE" fillOpacity="0.4" />

      {/* Face plate */}
      <path
        d="M14 20 Q 8 16 8 26 L 8 34 Q 8 40 14 40 L 50 40 Q 56 40 56 34 L 56 26 Q 56 20 50 20 Z"
        fill="url(#faceGrad)"
      />

      {/* Left audio pod */}
      <circle cx="11" cy="26" r="3" fill="#CBD5E1" stroke="#475569" strokeWidth="1" />
      {/* Right audio pod */}
      <circle cx="53" cy="26" r="3" fill="#CBD5E1" stroke="#475569" strokeWidth="1" />

      {/* Eyes */}
      <circle cx="22" cy="24" r="3.5" fill="#38BDF8" />
      <circle cx="20.8" cy="23.3" r="0.9" fill="#FFFFFF" />
      <circle cx="42" cy="24" r="3.5" fill="#38BDF8" />
      <circle cx="40.8" cy="23.3" r="0.9" fill="#FFFFFF" />

      {/* Eyelashes */}
      <path
        d="M17 20 Q 22 17.5 Q 27 20"
        stroke="#0F172A"
        strokeWidth="1.5"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M47 20 Q 42 17.5 Q 37 20"
        stroke="#0F172A"
        strokeWidth="1.5"
        strokeLinecap="round"
        fill="none"
      />

      {/* Smile */}
      <path
        d="M24 29 Q 32 33 40 29"
        stroke="#0F172A"
        strokeWidth="1.8"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}