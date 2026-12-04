export default function PartnerLogo({ partner }) {
  const paletteMap = {
    "christ-lab": { primary: "#1b1429", accent: "#8b2fd6" },
    "kerala-grid": { primary: "#0f172a", accent: "#e11d48" },
    cloudforge: { primary: "#111827", accent: "#f59e0b" },
    cybervault: { primary: "#091b32", accent: "#7c3aed" },
    pixelcraft: { primary: "#18181b", accent: "#ec4899" },
    aeromind: { primary: "#0f172a", accent: "#ea580c" },
    soundwave: { primary: "#1f1235", accent: "#9333ea" },
    arenasports: { primary: "#0b2545", accent: "#0284c7" },
  };
  const colors = paletteMap[partner.id] || { primary: "#111827", accent: "#8b2fd6" };

  return (
    <div className="flex w-full flex-col items-center justify-center gap-1.5 text-center">
      <div className="flex items-center gap-2.5">
        <svg
          width="32"
          height="32"
          viewBox="0 0 36 36"
          fill="none"
          aria-hidden="true"
          className="shrink-0"
        >
          <polygon
            points="18,2 33,10 33,26 18,34 3,26 3,10"
            fill={colors.accent}
            fillOpacity="0.14"
            stroke={colors.accent}
            strokeWidth="2.5"
          />
          <circle cx="18" cy="18" r="5" fill={colors.primary} />
        </svg>
        <span
          className="font-display text-sm font-extrabold tracking-wide uppercase sm:text-base"
          style={{ color: colors.primary }}
        >
          {partner.name}
        </span>
      </div>
      <span
        className="font-sans text-[10px] font-semibold tracking-widest uppercase"
        style={{ color: colors.accent }}
      >
        {partner.tier}
      </span>
    </div>
  );
}
