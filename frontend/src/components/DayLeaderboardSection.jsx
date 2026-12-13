import { useEffect, useState } from "react";
import { Award, Crown, Loader2, Medal, Shield, Trophy } from "lucide-react";
import { motion } from "framer-motion";
import { fetchPublicLeaderboard, resolveBackendAssetUrl } from "../api/client";

const PODIUM_STYLES = {
  1: {
    ring: "border-[#fbb144]/80 bg-gradient-to-b from-[#2b1e08]/95 via-[#140e06]/95 to-black shadow-[0_0_32px_rgba(251,177,68,0.24)]",
    badge: "bg-[#fbb144] text-black",
    text: "text-[#fbb144]",
    rowBorder: "border-l-4 border-l-[#fbb144] bg-[#fbb144]/[0.06]",
    label: "1ST PLACE • GOLD",
    Icon: Crown,
  },
  2: {
    ring: "border-slate-300/65 bg-gradient-to-b from-slate-800/45 via-[#0e0c14]/95 to-black shadow-[0_0_24px_rgba(203,213,225,0.14)]",
    badge: "bg-slate-200 text-slate-950",
    text: "text-slate-200",
    rowBorder: "border-l-4 border-l-slate-300 bg-slate-300/[0.04]",
    label: "2ND PLACE • SILVER",
    Icon: Medal,
  },
  3: {
    ring: "border-amber-600/70 bg-gradient-to-b from-amber-900/35 via-[#120b09]/95 to-black shadow-[0_0_22px_rgba(217,119,6,0.16)]",
    badge: "bg-amber-600 text-white",
    text: "text-amber-400",
    rowBorder: "border-l-4 border-l-amber-600 bg-amber-600/[0.04]",
    label: "3RD PLACE • BRONZE",
    Icon: Award,
  },
};

function getInitials(name = "") {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "TM";
  return parts
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();
}

function TeamMatchCard({ match }) {
  const isLive = match.status === "LIVE";
  const isUpcoming = match.status === "UPCOMING";

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-[4px] border border-[#00ff9c]/25 bg-[#030f0a]/90 p-5 shadow-[0_14px_34px_rgba(0,0,0,0.55)] backdrop-blur-md transition hover:border-[#00ff9c]/65"
    >
      {/* Top Match Meta Row */}
      <div className="mb-4 flex items-center justify-between gap-2 text-xs text-white/60">
        <span className="font-medium text-white/75">
          {match.match_label || `Match day ${match.day}`}
        </span>
        <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 font-tech text-[10px] font-semibold tracking-wider text-white/75 uppercase">
          {match.competition_name}
        </span>
      </div>

      {/* Team A vs Team B Score Row */}
      <div className="grid grid-cols-3 items-center gap-2 text-center">
        {/* Team A */}
        <div className="flex flex-col items-center">
          <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-full border border-white/15 bg-black/70">
            {match.team_a_logo_url ? (
              <img
                src={resolveBackendAssetUrl(match.team_a_logo_url)}
                alt={match.team_a_name}
                className="h-full w-full object-cover"
              />
            ) : (
              <span className="font-display text-xs font-extrabold text-sky-300">
                {getInitials(match.team_a_name)}
              </span>
            )}
          </div>
          <p className="mt-2 font-display text-xs font-bold text-white sm:text-sm">
            {match.team_a_name}
          </p>
        </div>

        {/* Center Live / Status */}
        <div className="flex flex-col items-center justify-center">
          {isLive ? (
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-rose-400">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-rose-500" />
              Live
            </span>
          ) : isUpcoming ? (
            <span className="text-[11px] font-semibold text-[#9dffd6]">
              Upcoming
            </span>
          ) : (
            <span className="text-[11px] font-semibold text-emerald-400">
              Final
            </span>
          )}

          <div className="mt-1.5 rounded-xl border border-white/10 bg-white/[0.06] px-3 py-1.5 text-[11px] font-medium text-white/85">
            {match.match_time || (isUpcoming ? "Scheduled" : "Full Time")}
          </div>
        </div>

        {/* Team B */}
        <div className="flex flex-col items-center">
          <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-full border border-white/15 bg-black/70">
            {match.team_b_logo_url ? (
              <img
                src={resolveBackendAssetUrl(match.team_b_logo_url)}
                alt={match.team_b_name}
                className="h-full w-full object-cover"
              />
            ) : (
              <span className="font-display text-xs font-extrabold text-[#00ff9c]">
                {getInitials(match.team_b_name)}
              </span>
            )}
          </div>
          <p className="mt-2 font-display text-xs font-bold text-white sm:text-sm">
            {match.team_b_name}
          </p>
        </div>
      </div>

      {/* Large Score Numbers Row */}
      <div className="mt-3 grid grid-cols-3 items-center text-center">
        <span className="font-display text-3xl font-black text-white tabular-nums sm:text-4xl">
          {isUpcoming ? "—" : match.team_a_score}
        </span>
        <span className="font-tech text-xs font-bold tracking-widest text-white/35 uppercase">
          VS
        </span>
        <span className="font-display text-3xl font-black text-white tabular-nums sm:text-4xl">
          {isUpcoming ? "—" : match.team_b_score}
        </span>
      </div>
    </motion.div>
  );
}

export default function DayLeaderboardSection({ day = 1 }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchPublicLeaderboard()
      .then((res) => {
        if (active) setData(res);
      })
      .catch(() => {
        if (active) setData(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const board =
    Number(day) === 2
      ? data?.day2 || { published: false, matches: [], standings: [] }
      : data?.day1 || { published: false, matches: [], standings: [] };

  const matches = board.matches || [];
  const standings = board.standings || [];
  const topThree = standings.slice(0, 3);

  return (
    <section className="mx-auto mt-14 max-w-[1380px] px-4 sm:px-[6vw]">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-[#00ff9c]/25 pb-4">
        <div>
          <span className="font-mono text-xs font-bold tracking-[0.2em] text-[#00ff9c] uppercase">
            DAY 0{day} • TEAM SCOREBOARD
          </span>
          <h2 className="mt-1 font-display text-xl font-bold tracking-wider text-[#eafff6] uppercase sm:text-2xl">
            DAY 0{day} TEAM SCOREBOARD &amp; STANDINGS
          </h2>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-[2px] border border-[#00ff9c]/40 bg-[#00ff9c]/10 px-3.5 py-1.5 font-mono text-xs font-bold text-[#9dffd6] uppercase">
          <Trophy className="h-3.5 w-3.5 text-[#00ff9c]" />
          <span>{standings.length} Teams</span>
        </span>
      </div>

      {loading ? (
        <div className="flex h-40 items-center justify-center rounded-[4px] border border-[#00ff9c]/20 bg-[#030f0a]/75">
          <Loader2 className="h-6 w-6 animate-spin text-[#00ff9c]" />
        </div>
      ) : !board.published || (standings.length === 0 && matches.length === 0) ? (
        <div className="rounded-[4px] border border-[#00ff9c]/25 bg-[#030f0a]/85 p-8 text-center backdrop-blur-md">
          <Trophy className="mx-auto h-9 w-9 text-[#00ff9c]/65" />
          <h3 className="mt-3 font-display text-lg font-bold tracking-wide text-white uppercase">
            Day 0{day} Scoreboard Not Yet Published
          </h3>
          <p className="mt-1 text-xs text-[#aebbb5]">
            Live team match scores and rankings will appear here once declared by Fest Administration.
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Head-to-Head Match Scoreboard Cards (UEFA-style) */}
          {matches.length > 0 && (
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {matches.map((match) => (
                <TeamMatchCard key={match.id} match={match} />
              ))}
            </div>
          )}

          {/* Top 3 Team Podium */}
          {topThree.length > 0 && (
            <div className="grid gap-5 md:grid-cols-3">
              {topThree.map((team) => {
                const style = PODIUM_STYLES[team.rank] || PODIUM_STYLES[3];
                const BadgeIcon = style.Icon;
                return (
                  <motion.div
                    key={team.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex flex-col items-center rounded-2xl border p-5 text-center backdrop-blur-md ${style.ring} ${
                      team.rank === 1 ? "md:-translate-y-1.5" : ""
                    }`}
                  >
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-tech text-[10px] font-black tracking-wider uppercase ${style.badge}`}
                    >
                      <BadgeIcon className="h-3.5 w-3.5" />
                      <span>{style.label}</span>
                    </span>

                    <div className="mt-4 flex h-16 w-16 items-center justify-center overflow-hidden rounded-full border-2 border-white/20 bg-black/80">
                      {team.logo_url ? (
                        <img
                          src={resolveBackendAssetUrl(team.logo_url)}
                          alt={team.team_name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <span className={`font-display text-lg font-black ${style.text}`}>
                          {getInitials(team.team_name)}
                        </span>
                      )}
                    </div>

                    <h3 className="mt-3 font-display text-base font-extrabold text-white uppercase">
                      {team.team_name}
                    </h3>

                    <div className="mt-4 grid w-full grid-cols-2 gap-2 border-t border-white/10 pt-3">
                      <div className="rounded-lg bg-white/[0.04] py-1.5">
                        <p className="font-tech text-[10px] text-white/55 uppercase">
                          Wins
                        </p>
                        <p className="font-display text-base font-bold text-white tabular-nums">
                          {team.wins}
                        </p>
                      </div>
                      <div className="rounded-lg bg-white/[0.04] py-1.5">
                        <p className="font-tech text-[10px] text-white/55 uppercase">
                          Points
                        </p>
                        <p className={`font-display text-base font-black tabular-nums ${style.text}`}>
                          {team.points}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}

          {/* Team-Wise Standings Table */}
          {standings.length > 0 && (
            <div className="overflow-hidden rounded-[4px] border border-[#00ff9c]/25 bg-[#030f0a]/92 shadow-[0_12px_36px_rgba(0,0,0,0.55)] backdrop-blur-md">
              <div className="flex items-center justify-between border-b border-[#00ff9c]/20 bg-black/60 px-5 py-3.5">
                <div className="flex items-center gap-2">
                  <Shield className="h-4 w-4 text-[#00ff9c]" />
                  <span className="font-['Chakra_Petch',sans-serif] text-xs font-bold tracking-wider text-white uppercase sm:text-sm">
                    Day 0{day} Team League Standings
                  </span>
                </div>
                <span className="font-tech text-[11px] text-white/60 uppercase">
                  Team-Wise Points Table
                </span>
              </div>

              <div className="no-scrollbar overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-white/10 bg-white/[0.03] font-tech text-[11px] font-bold tracking-widest text-white/60 uppercase">
                    <tr>
                      <th className="w-20 px-5 py-3">Rank</th>
                      <th className="px-5 py-3">Team</th>
                      <th className="px-5 py-3 text-center">Wins</th>
                      <th className="px-5 py-3 text-right">Points</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/8">
                    {standings.map((team) => {
                      const topStyle = PODIUM_STYLES[team.rank];
                      return (
                        <tr
                          key={team.id}
                          className={`transition hover:bg-white/[0.04] ${
                            topStyle ? topStyle.rowBorder : ""
                          }`}
                        >
                          <td className="px-5 py-3.5 font-display text-base font-black tabular-nums">
                            <span className={topStyle ? topStyle.text : "text-white/75"}>
                              #{team.rank}
                            </span>
                          </td>
                          <td className="px-5 py-3.5">
                            <div className="flex items-center gap-3">
                              <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-white/15 bg-black">
                                {team.logo_url ? (
                                  <img
                                    src={resolveBackendAssetUrl(team.logo_url)}
                                    alt={team.team_name}
                                    className="h-full w-full object-cover"
                                  />
                                ) : (
                                  <span className="font-display text-xs font-bold text-white/80">
                                    {getInitials(team.team_name)}
                                  </span>
                                )}
                              </div>
                              <p className="font-display text-sm font-bold text-white uppercase">
                                {team.team_name}
                              </p>
                            </div>
                          </td>
                          <td className="px-5 py-3.5 text-center font-display text-base font-bold text-white/90 tabular-nums">
                            {team.wins}
                          </td>
                          <td className="px-5 py-3.5 text-right font-display text-base font-black tabular-nums">
                            <span className={topStyle ? topStyle.text : "text-[#00ff9c]"}>
                              {team.points}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
