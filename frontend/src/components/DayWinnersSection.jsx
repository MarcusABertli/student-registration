import { useEffect, useState } from "react";
import { Award, Crown, Loader2, Medal, Trophy } from "lucide-react";
import { motion } from "framer-motion";
import { fetchPublicWinners, resolveBackendAssetUrl } from "../api/client";

const POSITION_META = {
  1: {
    label: "1st • Gold",
    card: "border-[#fbb144]/80 bg-gradient-to-b from-[#2e2007]/95 via-[#150f05]/95 to-black shadow-[0_0_20px_rgba(251,177,68,0.2)] md:order-2",
    badge: "bg-[#fbb144] text-black",
    ring: "border-[#fbb144]",
    Icon: Crown,
  },
  2: {
    label: "2nd • Silver",
    card: "border-slate-300/60 bg-gradient-to-b from-slate-800/40 via-[#0e0c14]/95 to-black md:order-1",
    badge: "bg-slate-200 text-slate-950",
    ring: "border-slate-300",
    Icon: Medal,
  },
  3: {
    label: "3rd • Bronze",
    card: "border-amber-600/70 bg-gradient-to-b from-amber-900/30 via-[#120b09]/95 to-black md:order-3",
    badge: "bg-amber-600 text-white",
    ring: "border-amber-600",
    Icon: Award,
  },
};

function getInitials(name = "") {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "W";
  return parts
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();
}

export default function DayWinnersSection({ day = 1 }) {
  const [eventsWithWinners, setEventsWithWinners] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchPublicWinners({ day })
      .then((res) => {
        if (active) setEventsWithWinners(res?.events || []);
      })
      .catch(() => {
        if (active) setEventsWithWinners([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [day]);

  return (
    <section className="mx-auto mt-10 mb-8 max-w-[1380px] px-4 sm:px-[6vw]">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#00ff9c]/25 pb-3">
        <div>
          <span className="font-mono text-[11px] font-bold tracking-[0.2em] text-[#00ff9c] uppercase">
            DAY 0{day} • AWARDS PODIUM
          </span>
          <h2 className="mt-0.5 font-display text-xl font-bold tracking-wider text-[#eafff6] uppercase sm:text-2xl">
            DAY 0{day} INDIVIDUAL WINNERS
          </h2>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-[2px] border border-[#00ff9c]/45 bg-[#00ff9c]/12 px-3 py-1 font-mono text-[11px] font-bold text-[#9dffd6] uppercase">
          <Trophy className="h-3.5 w-3.5 text-[#00ff9c]" />
          <span>{eventsWithWinners.length} Events</span>
        </span>
      </div>

      {loading ? (
        <div className="flex h-28 items-center justify-center rounded-[4px] border border-[#00ff9c]/20 bg-[#030f0a]/75">
          <Loader2 className="h-5 w-5 animate-spin text-[#00ff9c]" />
        </div>
      ) : eventsWithWinners.length === 0 ? (
        <div className="rounded-[4px] border border-[#00ff9c]/25 bg-[#030f0a]/85 p-6 text-center backdrop-blur-md">
          <Trophy className="mx-auto h-7 w-7 text-[#00ff9c]/70" />
          <h3 className="mt-2 font-display text-base font-bold tracking-wide text-white uppercase sm:text-lg">
            Day 0{day} Winners Not Yet Published
          </h3>
          <p className="mt-1 text-xs text-[#aebbb5]">
            Individual event 1st, 2nd, and 3rd place winners will appear here once published.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {eventsWithWinners.map((ev) => (
            <div
              key={ev.event_id}
              className="rounded-[4px] border border-[#00ff9c]/22 bg-[#030f0a]/88 p-4 backdrop-blur-md"
            >
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[#00ff9c]/15 pb-2.5">
                <div className="flex items-center gap-2">
                  <span className="rounded-[2px] border border-[#00ff9c]/45 bg-[#00ff9c]/15 px-2 py-0.5 font-mono text-[10px] font-bold tracking-wider text-[#9dffd6] uppercase">
                    {ev.event_category}
                  </span>
                  <h3 className="font-display text-sm font-bold tracking-wide text-[#eafff6] uppercase sm:text-base">
                    {ev.event_name}
                  </h3>
                </div>
                <span className="font-mono text-[10px] font-bold text-[#00ff9c] uppercase">
                  Day 0{ev.day}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                {ev.winners.map((winner) => {
                  const meta = POSITION_META[winner.position] || POSITION_META[3];
                  const Icon = meta.Icon;
                  return (
                    <motion.div
                      key={winner.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`flex flex-col items-center rounded-xl border p-3 text-center ${meta.card}`}
                    >
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-tech text-[9px] font-black tracking-wider uppercase ${meta.badge}`}
                      >
                        <Icon className="h-3 w-3" />
                        <span>{meta.label}</span>
                      </span>

                      <div
                        className={`mt-2.5 h-12 w-12 overflow-hidden rounded-full border-2 bg-black/80 ${meta.ring}`}
                      >
                        {winner.photo_url ? (
                          <img
                            src={resolveBackendAssetUrl(winner.photo_url)}
                            alt={winner.participant_name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center font-display text-xs font-black text-white/80">
                            {getInitials(winner.participant_name)}
                          </div>
                        )}
                      </div>

                      <h4 className="mt-2 font-display text-xs font-extrabold text-white uppercase">
                        {winner.participant_name}
                      </h4>
                      <p className="mt-0.5 text-[10px] font-medium text-white/65">
                        {winner.institution_name}
                      </p>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
