import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bot, X, Send, Sparkles } from "lucide-react";

const SUGGESTIONS = [
  "Why is this case suspicious?",
  "Explain the timeline contradiction",
  "Show evidence chain summary",
  "What should I investigate next?",
];

const REPLIES: Record<string, string> = {
  default:
    "Based on the autopsy findings, CCTV gap (20:47–21:05), and metadata anomalies, the case shows strong indicators of timeline tampering. Recommend cross-checking neighboring camera feeds and re-evaluating TOD with humidity-corrected models.",
};

export function AIAssistantOrb() {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<{ role: "user" | "ai"; text: string }[]>([
    { role: "ai", text: "I'm Aether — your forensic AI assistant. Ask anything about the active case." },
  ]);
  const [input, setInput] = useState("");

  const send = (text: string) => {
    if (!text.trim()) return;
    setMsgs((m) => [...m, { role: "user", text }, { role: "ai", text: REPLIES.default }]);
    setInput("");
  };

  return (
    <>
      <motion.button
        onClick={() => setOpen((o) => !o)}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.94 }}
        className="fixed bottom-6 right-6 z-50 h-16 w-16 rounded-full bg-rgb glow-violet grid place-items-center text-background shadow-[0_0_60px_oklch(0.55_0.27_295/0.6)]"
        aria-label="Open AI Assistant"
      >
        <motion.div
          animate={{ rotate: [0, 360] }}
          transition={{ duration: 16, repeat: Infinity, ease: "linear" }}
          className="absolute inset-0 rounded-full"
          style={{ background: "conic-gradient(from 0deg, transparent, oklch(1 0 0 / 0.4), transparent)" }}
        />
        <Bot className="h-7 w-7 relative z-10" />
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.9 }}
            transition={{ type: "spring", stiffness: 240, damping: 24 }}
            className="fixed bottom-28 right-6 z-50 w-[360px] max-w-[calc(100vw-2rem)] glass-card neon-border rounded-2xl p-4 flex flex-col gap-3"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-cyan" />
                <div className="font-semibold text-sm">Aether AI Assistant</div>
              </div>
              <button onClick={() => setOpen(false)} className="text-muted-foreground hover:text-foreground"><X className="h-4 w-4" /></button>
            </div>

            <div className="h-64 overflow-y-auto scrollbar-thin space-y-2 pr-1">
              {msgs.map((m, i) => (
                <div key={i} className={`text-xs rounded-xl p-2.5 ${m.role === "ai" ? "bg-glass text-foreground" : "bg-rgb text-background ml-8"}`}>
                  {m.text}
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-1.5">
              {SUGGESTIONS.map((s) => (
                <button key={s} onClick={() => send(s)} className="text-[10px] glass rounded-full px-2 py-1 hover:text-cyan transition-smooth">
                  {s}
                </button>
              ))}
            </div>

            <form onSubmit={(e) => { e.preventDefault(); send(input); }} className="glass rounded-xl p-2 flex items-center gap-2">
              <input
                value={input} onChange={(e) => setInput(e.target.value)}
                placeholder="Ask Aether…"
                className="flex-1 bg-transparent outline-none text-sm placeholder:text-muted-foreground"
              />
              <button className="h-8 w-8 rounded-lg bg-primary-gradient grid place-items-center text-background"><Send className="h-3.5 w-3.5" /></button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
