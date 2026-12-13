import { useEffect, useState } from "react";
import { Clock } from "lucide-react";

function computeRemaining(targetIso) {
  const target = new Date(targetIso).getTime();
  const diff = Math.max(target - Date.now(), 0);
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { diff, days, hours, minutes, seconds };
}

export default function CountdownBanner({
  targetIso = "2027-01-15T08:30:00+05:30",
  badge = "AVAILABLE ON EVENT DAYS",
  title = "COMING SOON — FEST DAYS 15 & 16 JAN 2027",
  message = "This section unlocks automatically on Day 01 & Day 02 (IST) or when published by Main Administration.",
  children = null,
}) {
  const [timeLeft, setTimeLeft] = useState(() => computeRemaining(targetIso));

  useEffect(() => {
    setTimeLeft(computeRemaining(targetIso));
    const timer = setInterval(() => {
      setTimeLeft(computeRemaining(targetIso));
    }, 1000);
    return () => clearInterval(timer);
  }, [targetIso]);

  return (
    <div className="mx-auto max-w-3xl rounded-[4px] border border-[#00ff9c]/40 bg-gradient-to-br from-[#03140d]/92 via-[#020806]/90 to-[#041811]/92 p-7 text-center shadow-[0_0_50px_rgba(0,255,156,0.16)] backdrop-blur-md sm:p-10">
      <div className="mx-auto mb-4 inline-flex items-center gap-2 rounded-[2px] border border-[#00ff9c]/45 bg-[#00ff9c]/10 px-4 py-1.5 font-mono text-[11px] font-bold tracking-[0.2em] text-[#00ff9c] uppercase">
        <Clock className="h-3.5 w-3.5" />
        <span>{badge}</span>
      </div>

      <h2 className="font-display text-xl font-bold tracking-wider text-[#eafff6] uppercase sm:text-3xl">
        {title}
      </h2>

      <p className="mx-auto mt-3 max-w-xl text-xs leading-relaxed text-[#b8ccc3] sm:text-sm">
        {message}
      </p>

      {timeLeft.diff > 0 && (
        <div className="mx-auto mt-7 grid max-w-md grid-cols-4 gap-2.5 sm:gap-4">
          {[
            { value: timeLeft.days, label: "Days" },
            { value: timeLeft.hours, label: "Hours" },
            { value: timeLeft.minutes, label: "Mins" },
            { value: timeLeft.seconds, label: "Secs" },
          ].map(({ value, label }) => (
            <div
              key={label}
              className="rounded-[3px] border border-[#00ff9c]/25 bg-black/70 px-2 py-3 backdrop-blur-sm"
            >
              <span className="block font-display text-2xl font-extrabold text-[#00ff9c] sm:text-3xl">
                {String(value).padStart(2, "0")}
              </span>
              <span className="mt-0.5 block font-mono text-[10px] font-bold tracking-widest text-[#9dffd6]/70 uppercase">
                {label}
              </span>
            </div>
          ))}
        </div>
      )}

      {children && <div className="mt-7">{children}</div>}
    </div>
  );
}
