import { useState } from "react";
import { Link } from "react-router-dom";
import { Bot, Send, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { FEST_CONFIG } from "../utils/festConfig";

const QUICK_ANSWERS = [
  {
    match: ["date", "when", "day", "jan", "schedule"],
    reply: `VIBRANZE // 27 runs on ${FEST_CONFIG.datesNumeric} (${FEST_CONFIG.datesLabel}) at Christ College, Vizhinjam. Gates open at 08:30 AM both days.`,
  },
  {
    match: ["register", "pass", "ticket", "qr", "pdf"],
    reply: "Head to the Events or Register page, pick any event, and enter your Name, Department, and Email to mint your instant VB27 QR pass & downloadable PDF.",
  },
  {
    match: ["where", "venue", "location", "college", "address"],
    reply: `Hosted at ${FEST_CONFIG.address}. See campus photos and map coordinates on our Contact page.`,
  },
  {
    match: ["event", "cultural", "tech", "sport", "art", "workshop", "pro"],
    reply: "We feature Technical (Robo Armageddon, AetherHack, CTF), Cultural (Rhythm Odyssey, Battle of Bands), Arts & Creativity, Sports, Certified Workshops, and Pro Shows.",
  },
];

export default function ChatAssistant() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([
    {
      role: "ai",
      text: "Welcome to VIBRANZE // 27 at Christ College, Vizhinjam (15–16 Jan 2027). Ask about dates, events, schedule, or pass registration.",
    },
  ]);

  const handleSend = (e) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed) return;
    const lower = trimmed.toLowerCase();
    const found = QUICK_ANSWERS.find((item) => item.match.some((k) => lower.includes(k)));
    const reply =
      found?.reply ||
      "Explore our Events, Workshops, Schedule, or Register pages from the top bar — or verify any VB27 pass ID anytime!";

    setMessages((prev) => [...prev, { role: "user", text: trimmed }, { role: "ai", text: reply }]);
    setInput("");
  };

  return (
    <div className="fixed right-5 bottom-5 z-[120]">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, scale: 0.85, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.85, y: 16 }}
            transition={{ duration: 0.2 }}
            className="mb-3 flex h-[340px] w-[310px] flex-col overflow-hidden rounded-xl border border-[#b75ff6]/50 bg-[#12091b]/95 shadow-[0_12px_40px_rgba(183,95,246,0.3)] backdrop-blur-xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 bg-gradient-to-r from-[#b75ff6]/20 to-transparent px-4 py-2.5">
              <span className="font-display text-xs font-bold tracking-wider text-white">
                VIBRANZE AI GUIDE
              </span>
              <button
                type="button"
                aria-label="Close fest assistant"
                onClick={() => setOpen(false)}
                className="text-white/70 transition hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-2.5 overflow-y-auto p-3 text-xs">
              {messages.map((msg, i) => (
                <div
                  key={i}
                  className={`rounded-lg px-3 py-2 leading-relaxed ${
                    msg.role === "ai"
                      ? "bg-white/10 text-[#ebddf7]"
                      : "ml-auto max-w-[82%] bg-[#8b2fd6] text-white"
                  }`}
                >
                  {msg.text}
                </div>
              ))}
              <div className="flex flex-wrap gap-1.5 pt-1">
                <Link
                  to="/events"
                  className="rounded border border-[#b75ff6]/40 px-2 py-1 text-[10px] font-semibold text-[#b75ff6] hover:bg-[#b75ff6]/15"
                >
                  All Events
                </Link>
                <Link
                  to="/schedule"
                  className="rounded border border-[#b75ff6]/40 px-2 py-1 text-[10px] font-semibold text-[#b75ff6] hover:bg-[#b75ff6]/15"
                >
                  15–16 Jan Schedule
                </Link>
                <Link
                  to="/register"
                  className="rounded border border-[#b75ff6]/40 px-2 py-1 text-[10px] font-semibold text-[#b75ff6] hover:bg-[#b75ff6]/15"
                >
                  Register
                </Link>
              </div>
            </div>

            <form
              onSubmit={handleSend}
              className="flex items-center gap-2 border-t border-white/10 bg-black/40 px-3 py-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask anything..."
                className="flex-1 bg-transparent text-xs text-white placeholder:text-white/40 focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Send message"
                className="flex h-7 w-7 items-center justify-center rounded bg-[#b75ff6] text-black transition hover:bg-[#ebddf7]"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        aria-label="Toggle VIBRANZE fest assistant"
        onClick={() => setOpen((prev) => !prev)}
        className="relative flex h-14 w-14 items-center justify-center rounded-full border border-[#b75ff6]/70 bg-black/80 text-[#b75ff6] shadow-[0_0_24px_rgba(183,95,246,0.45)] backdrop-blur-md transition hover:scale-105 hover:bg-[#b75ff6] hover:text-black"
      >
        <Bot className="h-6 w-6" />
      </button>
    </div>
  );
}
