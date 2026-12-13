import { useState } from "react";
import { Link } from "react-router-dom";
import { Bot, Send, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { FEST_CONFIG } from "../utils/festConfig";

const QUICK_ANSWERS = [
  {
    match: ["day", "date", "school", "college", "schedule"],
    reply:
      "Day 01 (15 January 2027) hosts 7 Inter-School Competitions (High School & Higher Secondary) plus DJ Night with DJ Sibin. Day 02 (16 January 2027) hosts 9 Inter-Collegiate Level Competitions (UG & PG) plus the Live Mega Musical Event with Thekkinkadu Band, Attam Kalasamithy & Jassi Gift.",
  },
  {
    match: ["register", "fee", "pass", "ticket", "qr", "pdf"],
    reply:
      "Fashion Fiesta lists a ₹1,000 fee, while most other competition fee amounts are currently marked 'To be announced' by organizers. Verify your participant account from the Hero Register button, choose any competition, and submit your entry to generate an instant VB27 QR pass & downloadable PDF.",
  },
  {
    match: ["where", "venue", "location", "college", "address"],
    reply: `Hosted at ${FEST_CONFIG.address}. See campus photos and map coordinates on our Contact page.`,
  },
  {
    match: ["dj", "music", "concert", "band", "sibin", "jassi", "attam", "thekkinkadu", "pro"],
    reply:
      "Live Musical Performances feature BiggBoss Fame DJ Sibin on Day 01 (DJ Night) and Thekkinkadu Band, Attam Kalasamithy & Jassi Gift on Day 02 (Live Mega Musical Event).",
  },
  {
    match: ["event", "fun", "creative", "game", "football", "sport", "prize"],
    reply:
      "We have 7 Inter-School Competitions (Day 01), 9 Inter-Collegiate Competitions (Day 02), Other Competitions (Football 5s & E-Games: PES, PUBG, Mini Militia), 6 Creative Competitions, and 7 Fun Zone activities across both days.",
  },
];

export default function ChatAssistant() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([
    {
      role: "ai",
      text: "Welcome to VIBRANZA 2027 at Christ College Vizhinjam, Thiruvananthapuram, Kerala. Ask about Day 01/02 competitions, Fun Zone, Live Musical Shows, or QR pass registration.",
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
      "Explore our Events, Pro Shows, Schedule, or Register pages from the top bar — or verify any VB27 pass ID anytime!";

    setMessages((prev) => [...prev, { role: "user", text: trimmed }, { role: "ai", text: reply }]);
    setInput("");
  };

  return (
    <div className="vb27-chrome-hidden fixed right-5 bottom-5 z-[120] transition-opacity duration-300">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, scale: 0.85, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.85, y: 16 }}
            transition={{ duration: 0.2 }}
            className="mb-3 flex h-[340px] w-[310px] flex-col overflow-hidden rounded-[4px] border border-[#00ff9c]/50 bg-[#030f0a]/95 shadow-[0_12px_40px_rgba(0,255,156,0.22)] backdrop-blur-xl"
          >
            <div className="flex items-center justify-between border-b border-[#00ff9c]/20 bg-gradient-to-r from-[#00ff9c]/18 to-transparent px-4 py-2.5">
              <span className="font-['Chakra_Petch',sans-serif] text-xs font-bold tracking-wider text-[#eafff6]">
                VIBRANZA GUIDE
              </span>
              <button
                type="button"
                aria-label="Close fest assistant"
                onClick={() => setOpen(false)}
                className="text-white/70 transition hover:text-[#00ff9c]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-2.5 overflow-y-auto p-3 text-xs">
              {messages.map((msg, i) => (
                <div
                  key={i}
                  className={`rounded-[3px] px-3 py-2 leading-relaxed ${
                    msg.role === "ai"
                      ? "border border-[#00ff9c]/15 bg-white/5 text-[#c7ddd4]"
                      : "ml-auto max-w-[82%] bg-[#00ff9c] font-semibold text-[#02120b]"
                  }`}
                >
                  {msg.text}
                </div>
              ))}
              <div className="flex flex-wrap gap-1.5 pt-1">
                <Link
                  to="/events"
                  className="rounded-[2px] border border-[#00ff9c]/40 px-2 py-1 text-[10px] font-semibold text-[#00ff9c] hover:bg-[#00ff9c]/15"
                >
                  All Events
                </Link>
                <Link
                  to="/pro-shows"
                  className="rounded-[2px] border border-[#00ff9c]/40 px-2 py-1 text-[10px] font-semibold text-[#00ff9c] hover:bg-[#00ff9c]/15"
                >
                  Live Musical Shows
                </Link>
                <Link
                  to="/register"
                  className="rounded-[2px] border border-[#00ff9c]/40 px-2 py-1 text-[10px] font-semibold text-[#00ff9c] hover:bg-[#00ff9c]/15"
                >
                  Register
                </Link>
              </div>
            </div>

            <form
              onSubmit={handleSend}
              className="flex items-center gap-2 border-t border-[#00ff9c]/20 bg-black/45 px-3 py-2"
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
                className="flex h-7 w-7 items-center justify-center rounded-[2px] bg-[#00ff9c] text-[#02120b] transition hover:bg-[#9dffd6]"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        aria-label="Toggle VIBRANZA fest assistant"
        onClick={() => setOpen((prev) => !prev)}
        className="relative flex h-14 w-14 items-center justify-center rounded-full border border-[#00ff9c]/70 bg-[#020d08]/90 text-[#00ff9c] shadow-[0_0_24px_rgba(0,255,156,0.38)] backdrop-blur-md transition hover:scale-105 hover:bg-[#00ff9c] hover:text-[#02120b]"
      >
        <Bot className="h-6 w-6" />
      </button>
    </div>
  );
}
