import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Send, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { FEST_CONFIG } from "../utils/festConfig";

const GEMINI_API_KEY = (import.meta.env.VITE_GEMINI_API_KEY || "").trim();
const GEMINI_INTERACTIONS_URL = "https://generativelanguage.googleapis.com/v1beta/interactions";
const GEMINI_MODEL = "gemini-3.1-flash-lite-preview";

const JARVIS_SYSTEM_INSTRUCTION = `You are J.A.R.V.I.S., the witty, crisp comic-book AI assistant for ${FEST_CONFIG.festName} hosted at ${FEST_CONFIG.locationFull}.
Authoritative event facts (never invent different dates or venues):
- Dates: 15 & 16 January 2027 (Day 01 on 15 Jan is School Level; Day 02 on 16 Jan is College Level).
- Venue: ${FEST_CONFIG.address}
- Events: 7 Inter-School Competitions (Day 01), 9 Inter-Collegiate Competitions (Day 02), Other Competitions (Football 5s & E-Games: PES, PUBG, Mini Militia), 6 Creative Competitions, and 7 Fun Zone walk-in activities across both days.
- Pro Shows: BiggBoss Fame DJ Sibin on Day 01 (DJ Night) and Thekkinkadu Band, Attam Kalasamithy & Jassi Gift on Day 02 (Live Mega Musical Event).
- Registration & Fees: Fashion Fiesta lists ₹1,000 fee; other competition fees are marked 'To be announced' by organizers. Participants sign in/verify from the Register flow, submit an entry, and receive an instant VB27 QR pass & PDF ticket.
- Contact: ${FEST_CONFIG.contact.email}, ${FEST_CONFIG.contact.phone}.
Reply strictly in 1 short sentence or 2 brief lines (under 100 characters total), plain crisp comic text with zero lists or markdown.`;

function formatTwoLineReply(text) {
  const clean = String(text || "").replace(/\s+/g, " ").trim();
  if (!clean) return "";
  const sentences = clean.split(/(?<=[.!?])\s+/).filter(Boolean);
  let out = sentences.slice(0, 2).join(" ");
  if (out.length > 105 && sentences[0] && sentences[0].length <= 105) {
    out = sentences[0];
  }
  return out;
}

function extractInteractionReply(payload) {
  const fromSteps = (payload?.steps || [])
    .filter((step) => step?.type === "model_output")
    .flatMap((step) => step?.content || [])
    .filter((part) => part?.type === "text" && part?.text)
    .map((part) => part.text)
    .join(" ")
    .trim();
  if (fromSteps) return formatTwoLineReply(fromSteps);

  const fromOutputs = (payload?.outputs || [])
    .filter((part) => part?.type === "text" && part?.text)
    .map((part) => part.text)
    .join(" ")
    .trim();
  return formatTwoLineReply(fromOutputs);
}

function getFallbackReply(text) {
  const lower = text.toLowerCase();
  const found = QUICK_ANSWERS.find((item) => item.match.some((k) => lower.includes(k)));
  return formatTwoLineReply(
    found?.reply ||
      "Check Events, Pro Shows, or Register from the bar above — or verify your VB27 pass!"
  );
}

const QUICK_ANSWERS = [
  {
    match: ["day", "date", "school", "college", "schedule"],
    reply:
      "Day 01 (15 Jan): 7 School events + DJ Sibin. Day 02 (16 Jan): 9 College events + Jassi Gift!",
  },
  {
    match: ["register", "fee", "pass", "ticket", "qr", "pdf"],
    reply:
      "Tap Register to verify your account, pick an event, and get your instant VB27 QR pass.",
  },
  {
    match: ["where", "venue", "location", "college", "address"],
    reply: "Hosted at Christ College, Vizhinjam (15–16 Jan 2027). See Contact page for map info!",
  },
  {
    match: ["dj", "music", "concert", "band", "sibin", "jassi", "attam", "thekkinkadu", "pro"],
    reply: "DJ Sibin headlines Day 01; Thekkinkadu Band, Attam & Jassi Gift perform Day 02!",
  },
  {
    match: ["event", "fun", "creative", "game", "football", "sport", "prize"],
    reply: "7 School, 9 College, 6 Creative, Sports/E-Games & 7 Fun Zone activities await!",
  },
];

function JarvisHoloOrb() {
  return (
    <svg
      viewBox="0 0 120 120"
      aria-hidden="true"
      className="h-full w-full overflow-visible drop-shadow-[0_0_8px_rgba(255,176,32,0.85)]"
    >
      <defs>
        <radialGradient id="jarvis-core-grad" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fff9dc" stopOpacity="1" />
          <stop offset="28%" stopColor="#ffd45c" stopOpacity="0.96" />
          <stop offset="62%" stopColor="#ff9408" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#7a2c00" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="jarvis-shell-grad" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#261302" stopOpacity="0.95" />
          <stop offset="72%" stopColor="#120901" stopOpacity="0.88" />
          <stop offset="100%" stopColor="#ff980f" stopOpacity="0.18" />
        </radialGradient>
      </defs>

      {/* Dark holographic backdrop + ambient solar halo */}
      <circle cx="60" cy="60" r="53" fill="url(#jarvis-shell-grad)" />
      <circle cx="60" cy="60" r="44" fill="url(#jarvis-core-grad)" opacity="0.52" />

      {/* Outer jagged stepped holographic plates (JARVIS silhouette) */}
      <g className="jarvis-ring-cw-slow" fill="none" strokeLinecap="butt">
        <path
          d="M 60 3 A 57 57 0 0 1 112 36"
          stroke="#ff9e18"
          strokeWidth="3.2"
          strokeDasharray="11 4 22 6 9 4"
        />
        <path
          d="M 110 85 A 57 57 0 0 1 65 117"
          stroke="#ffb838"
          strokeWidth="3"
          strokeDasharray="16 5 8 5"
        />
        <path
          d="M 22 103 A 57 57 0 0 1 6 44"
          stroke="#ff8c00"
          strokeWidth="2.8"
          strokeDasharray="14 6 6 5"
        />
        <circle
          cx="60"
          cy="60"
          r="51"
          stroke="#ffcb66"
          strokeWidth="1.4"
          strokeDasharray="2.5 5.5"
          opacity="0.9"
        />
      </g>

      {/* Mid counter-rotating segmented telemetry ring */}
      <g className="jarvis-ring-ccw" fill="none">
        <circle
          cx="60"
          cy="60"
          r="43"
          stroke="#ffae24"
          strokeWidth="3.6"
          strokeDasharray="24 8 10 6 18 9"
          opacity="0.95"
        />
        <circle
          cx="60"
          cy="60"
          r="37"
          stroke="#ffe28a"
          strokeWidth="1.5"
          strokeDasharray="12 5 4 5"
          opacity="0.9"
        />
      </g>

      {/* 3D intersecting spherical wireframes & neural filaments */}
      <g className="jarvis-ring-cw" fill="none">
        <ellipse
          cx="60"
          cy="60"
          rx="31"
          ry="14"
          transform="rotate(-28 60 60)"
          stroke="#ffd86e"
          strokeWidth="1.7"
          strokeDasharray="28 6 14 5"
          opacity="0.92"
        />
        <ellipse
          cx="60"
          cy="60"
          rx="31"
          ry="14"
          transform="rotate(34 60 60)"
          stroke="#ff9e14"
          strokeWidth="1.7"
          strokeDasharray="20 5 18 6"
          opacity="0.9"
        />
        <ellipse
          cx="60"
          cy="60"
          rx="14"
          ry="31"
          transform="rotate(14 60 60)"
          stroke="#ffeb99"
          strokeWidth="1.2"
          strokeDasharray="10 5"
          opacity="0.82"
        />
      </g>

      {/* Radial data nodes */}
      <g className="jarvis-ring-ccw" fill="#fff4c4">
        <circle cx="60" cy="17" r="2.2" />
        <circle cx="98" cy="40" r="1.9" />
        <circle cx="96" cy="84" r="2.1" />
        <circle cx="24" cy="80" r="1.9" />
        <circle cx="28" cy="36" r="1.8" />
      </g>

      {/* Bright glowing neural plasma nucleus */}
      <g className="jarvis-core-pulse">
        <circle cx="60" cy="60" r="22" fill="url(#jarvis-core-grad)" />
        <circle
          cx="60"
          cy="60"
          r="15"
          fill="none"
          stroke="#ffe699"
          strokeWidth="1.6"
          strokeDasharray="9 4"
        />
        <circle cx="60" cy="60" r="6.8" fill="#fffbe6" />
      </g>
    </svg>
  );
}

export default function ChatAssistant() {
  const [open, setOpen] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const interactionIdRef = useRef(null);
  const listRef = useRef(null);
  const [messages, setMessages] = useState([
    {
      role: "ai",
      text: "J.A.R.V.I.S. online. Ask about VIBRANZA dates, events, Pro Shows, or QR passes!",
    },
  ]);

  useEffect(() => {
    const el = listRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [messages, thinking, open]);

  const handleSend = async (e) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || thinking) return;

    setMessages((prev) => [...prev, { role: "user", text: trimmed }]);
    setInput("");

    if (!GEMINI_API_KEY) {
      setMessages((prev) => [...prev, { role: "ai", text: getFallbackReply(trimmed) }]);
      return;
    }

    setThinking(true);
    try {
      const body = {
        model: GEMINI_MODEL,
        system_instruction: JARVIS_SYSTEM_INSTRUCTION,
        input: trimmed,
        ...(interactionIdRef.current
          ? { previous_interaction_id: interactionIdRef.current }
          : {}),
      };
      const res = await fetch(GEMINI_INTERACTIONS_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": GEMINI_API_KEY,
        },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        throw new Error(`Gemini HTTP ${res.status}`);
      }
      const data = await res.json();
      if (data?.id) {
        interactionIdRef.current = data.id;
      }
      const replyText = extractInteractionReply(data) || getFallbackReply(trimmed);
      setMessages((prev) => [...prev, { role: "ai", text: replyText }]);
    } catch {
      setMessages((prev) => [...prev, { role: "ai", text: getFallbackReply(trimmed) }]);
    } finally {
      setThinking(false);
    }
  };

  return (
    <div className="vb27-chrome-hidden fixed right-5 bottom-5 z-[120] transition-opacity duration-300">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, scale: 0.86, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.86, y: 12 }}
            transition={{ type: "spring", stiffness: 420, damping: 28 }}
            className="jarvis-comic-panel absolute right-0 bottom-[calc(100%+16px)] flex h-[370px] w-[min(324px,calc(100vw-2.5rem))] origin-bottom-right flex-col rounded-[14px]"
          >
            {/* Comic speech bubble tail anchored directly above the J.A.R.V.I.S. orb */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute right-5 -bottom-[14px] h-0 w-0 border-x-[11px] border-t-[14px] border-x-transparent border-t-[#090d0b]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute right-[23px] -bottom-[9px] h-0 w-0 border-x-[8px] border-t-[11px] border-x-transparent border-t-[#fffdf2]"
            />

            <div className="flex flex-1 flex-col overflow-hidden rounded-[11px]">
              <div className="flex items-center justify-between border-b-[2.5px] border-[#090d0b] bg-[#ffcf40] px-3.5 py-2.5">
                <div className="flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 rounded-full border border-[#090d0b] bg-[#ff6b00] shadow-[0_0_8px_rgba(255,107,0,0.85)]"
                    aria-hidden="true"
                  />
                  <span className="font-['Anton',sans-serif] text-sm tracking-[0.06em] text-[#090d0b] uppercase">
                    J.A.R.V.I.S. // VIBRANZA AI
                  </span>
                </div>
                <button
                  type="button"
                  aria-label="Close J.A.R.V.I.S. assistant"
                  onClick={() => setOpen(false)}
                  className="flex h-6 w-6 items-center justify-center rounded-[4px] border-[1.5px] border-[#090d0b] bg-[#fffdf2] text-[#090d0b] shadow-[1.5px_1.5px_0_#090d0b] transition hover:bg-[#090d0b] hover:text-[#ffcf40]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>

              <div ref={listRef} className="flex-1 space-y-2.5 overflow-y-auto p-3 text-xs">
                {messages.map((msg, i) => (
                  <div
                    key={i}
                    className={`rounded-[8px] border-2 border-[#090d0b] px-3 py-2 leading-relaxed shadow-[2px_2px_0_#090d0b] ${
                      msg.role === "ai"
                        ? "bg-white font-medium text-[#111827]"
                        : "ml-auto max-w-[84%] bg-[#ffd447] font-bold text-[#090d0b]"
                    }`}
                  >
                    {msg.text}
                  </div>
                ))}
                {thinking && (
                  <div className="inline-block rounded-[8px] border-2 border-[#090d0b] bg-[#fff4c2] px-3 py-1.5 font-mono text-[10px] font-bold tracking-[0.14em] text-[#090d0b] uppercase shadow-[2px_2px_0_#090d0b]">
                    J.A.R.V.I.S. COMPUTING...
                  </div>
                )}
                <div className="flex flex-wrap gap-1.5 pt-1">
                  <Link
                    to="/events"
                    className="rounded-[4px] border-[1.5px] border-[#090d0b] bg-[#fff4c2] px-2 py-1 font-mono text-[10px] font-bold text-[#090d0b] shadow-[1.5px_1.5px_0_#090d0b] transition hover:bg-[#ffcf40]"
                  >
                    All Events
                  </Link>
                  <Link
                    to="/pro-shows"
                    className="rounded-[4px] border-[1.5px] border-[#090d0b] bg-[#fff4c2] px-2 py-1 font-mono text-[10px] font-bold text-[#090d0b] shadow-[1.5px_1.5px_0_#090d0b] transition hover:bg-[#ffcf40]"
                  >
                    Live Musical Shows
                  </Link>
                  <Link
                    to="/register"
                    className="rounded-[4px] border-[1.5px] border-[#090d0b] bg-[#fff4c2] px-2 py-1 font-mono text-[10px] font-bold text-[#090d0b] shadow-[1.5px_1.5px_0_#090d0b] transition hover:bg-[#ffcf40]"
                  >
                    Register
                  </Link>
                </div>
              </div>

              <form
                onSubmit={handleSend}
                className="flex items-center gap-2 border-t-[2.5px] border-[#090d0b] bg-white px-3 py-2"
              >
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask J.A.R.V.I.S. anything..."
                  className="flex-1 bg-transparent text-xs font-medium text-[#090d0b] placeholder:text-[#4b5563] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={thinking}
                  aria-label="Send message"
                  className="flex h-7 w-7 items-center justify-center rounded-[4px] border-2 border-[#090d0b] bg-[#ffcf40] text-[#090d0b] shadow-[1.5px_1.5px_0_#090d0b] transition hover:bg-[#090d0b] hover:text-[#ffcf40] disabled:opacity-50"
                >
                  <Send className="h-3.5 w-3.5" />
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {hovered && !open && (
          <motion.div
            role="tooltip"
            initial={{ opacity: 0, scale: 0.72, y: 8, rotate: -2 }}
            animate={{ opacity: 1, scale: 1, y: 0, rotate: -1 }}
            exit={{ opacity: 0, scale: 0.78, y: 6, transition: { duration: 0.08 } }}
            transition={{ type: "spring", stiffness: 460, damping: 24 }}
            className="jarvis-comic-bubble pointer-events-none absolute right-0 bottom-[calc(100%+14px)] w-max max-w-[225px] rounded-[12px] px-3.5 py-2.5 text-[#090d0b]"
          >
            <span className="inline-block rounded-[2px] border border-[#090d0b] bg-[#ffcf40] px-1.5 py-0.5 font-mono text-[9px] font-extrabold tracking-[0.18em] text-[#090d0b] uppercase">
              J.A.R.V.I.S.
            </span>
            <p className="mt-1 font-['Anton',sans-serif] text-[15px] leading-[1.15] tracking-[0.03em] text-[#090d0b] uppercase">
              NEED EVENT INTEL? ASK ME!
            </p>
            {/* Comic speech bubble tail pointing to the J.A.R.V.I.S. orb */}
            <span
              aria-hidden="true"
              className="absolute right-5 -bottom-[11px] h-0 w-0 border-x-[9px] border-t-[11px] border-x-transparent border-t-[#090d0b]"
            />
            <span
              aria-hidden="true"
              className="absolute right-[22px] -bottom-[7px] h-0 w-0 border-x-[7px] border-t-[9px] border-x-transparent border-t-[#fffdf0]"
            />
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        aria-label="Toggle J.A.R.V.I.S. fest assistant"
        onClick={() => {
          setHovered(false);
          setOpen((prev) => !prev);
        }}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocus={() => setHovered(true)}
        onBlur={() => setHovered(false)}
        className="jarvis-launcher group relative flex h-14 w-14 items-center justify-center rounded-full border-0 bg-transparent p-0 transition duration-300 hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ffd86e]/80"
      >
        <JarvisHoloOrb />
      </button>
    </div>
  );
}
