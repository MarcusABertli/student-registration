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
    <div className="mx-auto max-w-3xl rounded-2xl border border-[#b75ff6]/40 bg-gradient-to-br from-[#12091f]/95 via-[#07040c] to-[#140e06]/90 p-7 text-center shadow-[0_0_50px_rgba(183,95,246,0.16)] sm:p-10">
      <div className="mx-auto mb-4 inline-flex items-center gap-2 rounded-full border border-[#fbb144]/45 bg-[#fbb144]/10 px-4 py-1.5 font-tech text-[11px] font-bold tracking-[0.2em] text-[#fbb144] uppercase">
        <Clock className="h-3.5 w-3.5" />
        <span>{badge}</span>
      </div>

      <h2 className="font-display text-xl font-black tracking-wide text-white uppercase sm:text-3xl">
        {title}
      </h2>

      <p className="mx-auto mt-3 max-w-xl text-xs leading-relaxed text-white/75 sm:text-sm">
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
              className="rounded-xl border border-white/15 bg-black/65 px-2 py-3 backdrop-blur-sm"
            >
              <span className="block font-display text-2xl font-black text-[#b75ff6] sm:text-3xl">
                {String(value).padStart(2, "0")}
              </span>
              <span className="mt-0.5 block font-tech text-[10px] font-bold tracking-widest text-white/60 uppercase">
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
