// Centralized VIBRANZA 2027 Events, Fun Zone & Live Musical Performances Data
// Official program details for Christ College Vizhinjam, Thiruvananthapuram, Kerala.
import OFFICIAL_EVENTS_FALLBACK_JSON from "./eventsFallback.json";

export const PROGRAM_SECTIONS = {
  inter_school: {
    key: "inter_school",
    day: 1,
    dayCode: "DAY 01",
    levelTitle: "DAY 01 – SCHOOL LEVEL · 15 JAN 2027",
    audience: "High School & Higher Secondary",
    heading: "INTER-SCHOOL COMPETITIONS",
    badge: "DAY 01 • 15 JAN 2027 • SCHOOL LEVEL",
  },
  inter_collegiate: {
    key: "inter_collegiate",
    day: 2,
    dayCode: "DAY 02",
    levelTitle: "DAY 02 – COLLEGE LEVEL · 16 JAN 2027",
    audience: "Undergraduate & Postgraduate",
    heading: "INTER-COLLEGIATE LEVEL COMPETITIONS",
    badge: "DAY 02 • 16 JAN 2027 • COLLEGE LEVEL",
  },
  other_competitions: {
    key: "other_competitions",
    day: 0,
    dayCode: "BOTH DAYS",
    levelTitle: "COMMON COMPETITIONS – BOTH DAYS · 15–16 JAN 2027",
    audience: "Sports & E-Gaming Arena",
    heading: "OTHER COMPETITIONS",
    badge: "BOTH DAYS • 15–16 JAN 2027 • OTHER COMPETITIONS",
  },
  creative_competitions: {
    key: "creative_competitions",
    day: 0,
    dayCode: "BOTH DAYS",
    levelTitle: "CREATIVE COMPETITIONS – BOTH DAYS · 15–16 JAN 2027",
    audience: "Creative Arts & Digital Media • 15–16 Jan 2027",
    heading: "CREATIVE COMPETITIONS",
    badge: "BOTH DAYS • 15–16 JAN 2027 • CREATIVE",
  },
  fun_zone: {
    key: "fun_zone",
    day: 0,
    dayCode: "BOTH DAYS",
    levelTitle: "FUN EVENTS – BOTH DAYS · 15–16 JAN 2027",
    audience: "Campus Fun Activities • Faculty In-charge: Dr Arunima Raj",
    heading: "FUN ZONE",
    badge: "BOTH DAYS • 15–16 JAN 2027 • FUN ZONE",
  },
  live_musical: {
    key: "live_musical",
    heading: "LIVE MUSICAL PERFORMANCES",
    badge: "LIVE CONCERT SHOWCASE",
  },
};

export const EVENT_VISUAL_META = {
  "crispello-spell-bee": {
    icon: "spellcheck",
    categoryLabel: "English & Spelling",
    accent: "gold",
    poster: "/images/fest/event-literary.svg",
  },
  "bisquest": {
    icon: "briefcase",
    categoryLabel: "Business & Quiz",
    accent: "purple",
    poster: "/images/fest/event-quiz-biz.svg",
  },
  "webxcelerate-ai-techblizt": {
    icon: "cpu",
    categoryLabel: "Tech Innovation",
    accent: "cyan",
    poster: "/images/fest/event-robotics.webp",
  },
  "mind-matters": {
    icon: "brain",
    categoryLabel: "Analytical & Logic",
    accent: "purple",
    poster: "/images/fest/event-quiz-biz.svg",
  },
  "freeze-it": {
    icon: "sparkles",
    categoryLabel: "Dance & Freeze",
    accent: "pink",
    poster: "/images/fest/event-cultural.webp",
  },
  "group-dance-dance-damakka": {
    icon: "flame",
    categoryLabel: "Group Dance",
    accent: "gold",
    poster: "/images/fest/event-cultural.webp",
  },
  "rhythm-warriors-music-band": {
    icon: "music",
    categoryLabel: "Live Band",
    accent: "purple",
    poster: "/images/fest/event-music.svg",
  },
  "football-5s": {
    icon: "trophy",
    categoryLabel: "Sports • 5s Football",
    accent: "emerald",
    poster: "/images/fest/event-sports.webp",
  },
  "synergy-360-best-management-team": {
    icon: "award",
    categoryLabel: "Management",
    accent: "gold",
    poster: "/images/fest/event-strategy.svg",
  },
  "pitch-mind-ai-techvortex": {
    icon: "terminal",
    categoryLabel: "Tech Challenge",
    accent: "cyan",
    poster: "/images/fest/event-robotics.webp",
  },
  "spot-choreography": {
    icon: "footprints",
    categoryLabel: "Spot Dance",
    accent: "pink",
    poster: "/images/fest/event-cultural.webp",
  },
  "fashion-fiesta": {
    icon: "crown",
    categoryLabel: "Fashion & Runway",
    accent: "gold",
    poster: "/images/fest/event-arts.webp",
  },
  "group-dance-beat-blast": {
    icon: "flame",
    categoryLabel: "Group Dance",
    accent: "purple",
    poster: "/images/fest/event-cultural.webp",
  },
  "mindscape": {
    icon: "brain",
    categoryLabel: "Psychology & Logic",
    accent: "cyan",
    poster: "/images/fest/event-quiz-biz.svg",
  },
  "ipl-auction": {
    icon: "gavel",
    categoryLabel: "Strategy & Bidding",
    accent: "gold",
    poster: "/images/fest/event-strategy.svg",
  },
  "football-inferno-5s": {
    icon: "trophy",
    categoryLabel: "Sports • 5s Football",
    accent: "emerald",
    poster: "/images/fest/event-sports.webp",
  },
  "e-games-arena": {
    icon: "gamepad",
    categoryLabel: "E-Gaming",
    accent: "cyan",
    poster: "/images/fest/event-sports.webp",
  },
  "music-band-collegiate": {
    icon: "music",
    categoryLabel: "Live Band",
    accent: "gold",
    poster: "/images/fest/event-music.svg",
  },
  "cinemix": {
    icon: "clapperboard",
    categoryLabel: "Cinematic Remix",
    accent: "pink",
    poster: "/images/fest/event-media.svg",
  },
  "day-02-mega-musical": {
    icon: "music",
    categoryLabel: "Pro Show • Day 02",
    accent: "gold",
    poster: "/images/fest/mega-musical-day2.webp",
  },
  "1:CRISPELLO": {
    icon: "spellcheck",
    categoryLabel: "English & Spelling",
    accent: "gold",
    poster: "/images/fest/event-literary.svg",
  },
  "1:BIZQUEST": {
    icon: "briefcase",
    categoryLabel: "Business & Quiz",
    accent: "purple",
    poster: "/images/fest/event-quiz-biz.svg",
  },
  "1:TECHNOVA": {
    icon: "cpu",
    categoryLabel: "Tech Innovation",
    accent: "cyan",
    poster: "/images/fest/event-robotics.webp",
  },
  "1:MIND MATTERS": {
    icon: "brain",
    categoryLabel: "Analytical & Logic",
    accent: "purple",
    poster: "/images/fest/event-quiz-biz.svg",
  },
  "1:FREEZE IT": {
    icon: "sparkles",
    categoryLabel: "Dance & Freeze",
    accent: "pink",
    poster: "/images/fest/event-cultural.webp",
  },
  "1:DANCE DHAMMAKKA": {
    icon: "flame",
    categoryLabel: "Cinematic Dance",
    accent: "gold",
    poster: "/images/fest/event-cultural.webp",
  },
  "1:MUSIC BAND": {
    icon: "music",
    categoryLabel: "Live Band",
    accent: "purple",
    poster: "/images/fest/event-music.svg",
  },
  "2:BEST MANAGER": {
    icon: "award",
    categoryLabel: "Leadership & Management",
    accent: "gold",
    poster: "/images/fest/event-strategy.svg",
  },
  "2:TECH WAR": {
    icon: "terminal",
    categoryLabel: "Technical Challenge",
    accent: "cyan",
    poster: "/images/fest/event-robotics.webp",
  },
  "2:SPOT CHOREOGRAPHY": {
    icon: "footprints",
    categoryLabel: "Spot Dance",
    accent: "pink",
    poster: "/images/fest/event-cultural.webp",
  },
  "2:FASHION FIESTA": {
    icon: "crown",
    categoryLabel: "Fashion & Runway",
    accent: "gold",
    poster: "/images/fest/event-arts.webp",
  },
  "2:DANCE DHAMMAKKA": {
    icon: "flame",
    categoryLabel: "Cinematic Dance",
    accent: "purple",
    poster: "/images/fest/event-cultural.webp",
  },
  "2:MIND MATTERS": {
    icon: "brain",
    categoryLabel: "Analytical & Logic",
    accent: "cyan",
    poster: "/images/fest/event-quiz-biz.svg",
  },
  "2:MUSIC BAND": {
    icon: "music",
    categoryLabel: "Live Band",
    accent: "gold",
    poster: "/images/fest/event-music.svg",
  },
  "2:CINEMIX": {
    icon: "clapperboard",
    categoryLabel: "Cinematic Performance",
    accent: "pink",
    poster: "/images/fest/event-media.svg",
  },
  "2:IPL AUCTION": {
    icon: "gavel",
    categoryLabel: "Strategy & Bidding",
    accent: "gold",
    poster: "/images/fest/event-strategy.svg",
  },
  "0:FOOTBALL 5s": {
    icon: "trophy",
    categoryLabel: "Sports • 5s Football",
    accent: "emerald",
    poster: "/images/fest/event-sports.webp",
  },
  "0:E-GAMES": {
    icon: "gamepad",
    categoryLabel: "E-Gaming",
    accent: "cyan",
    poster: "/images/fest/event-sports.webp",
  },
  "0:SPOT PHOTOGRAPHY": {
    icon: "camera",
    categoryLabel: "Photography",
    accent: "gold",
    poster: "/images/fest/event-media.svg",
  },
  "0:REELS MAKING COMPETITION": {
    icon: "video",
    categoryLabel: "Reels Creation",
    accent: "pink",
    poster: "/images/fest/event-media.svg",
  },
  "0:CREATIVE INSTAGRAM STORY": {
    icon: "smartphone",
    categoryLabel: "Instagram Story",
    accent: "purple",
    poster: "/images/fest/event-media.svg",
  },
  "0:NAIL ART": {
    icon: "palette",
    categoryLabel: "Nail Design",
    accent: "pink",
    poster: "/images/fest/event-arts.webp",
  },
  "0:FACE PAINTING": {
    icon: "brush",
    categoryLabel: "Face Art",
    accent: "gold",
    poster: "/images/fest/event-arts.webp",
  },
  "0:MEHANDI ART": {
    icon: "flower",
    categoryLabel: "Henna Design",
    accent: "emerald",
    poster: "/images/fest/event-arts.webp",
  },
};

export const FUN_ZONE_ACTIVITIES = [
  { id: "funny-photo-booth", name: "Funny Photo Booth", icon: "camera", accent: "purple", poster: "/images/funzone/01-asgard.webp" },
  { id: "lucky-number-hunt", name: "Lucky Number Hunt", icon: "hash", accent: "gold", poster: "/images/funzone/02-wakanda.webp" },
  { id: "spin-and-win", name: "Spin and Win", icon: "disc", accent: "pink", poster: "/images/funzone/03-latveria.webp" },
  { id: "coin-balancing", name: "Coin Balancing", icon: "coins", accent: "gold", poster: "/images/funzone/04-x-mansion.webp" },
  { id: "stand-the-bottle", name: "Stand the Bottle", icon: "bottle", accent: "cyan", poster: "/images/funzone/05-baxter-building.webp" },
  { id: "cover-the-red-circle", name: "Cover the Red Circle", icon: "target", accent: "rose", poster: "/images/funzone/06-talokan.webp" },
  { id: "arranging-cup-challenge", name: "Arranging Cup Challenge", icon: "layers", accent: "purple", poster: "/images/funzone/07-knowhere.webp" },
];

export const LIVE_MUSICAL_SHOWCASES = [
  {
    id: "day-01-dj-night",
    day: 1,
    dayCode: "DAY 01",
    heading: "DAY 01 – DJ NIGHT",
    headline: "DJ SIBIN",
    artists: ["DJ SIBIN"],
    supportingText: "The Live Concert Experience with BiggBoss Fame DJ Sibin.",
    poster: "/images/fest/dj-sibin.webp",
    posterAlt: "Sibin Banjamin alias DJ Sibin Performing Music Concert DJ Live",
    accent: "purple",
  },
  {
    id: "day-02-mega-musical",
    day: 2,
    dayCode: "DAY 02",
    heading: "DAY 02 – LIVE MEGA MUSICAL EVENT",
    headline: "THEKKINKADU BAND • ATTAM KALASAMITHY • JASSI GIFT",
    artists: ["Thekkinkadu Band", "Attam Kalasamithy", "Jassi Gift"],
    supportingText:
      "Live Mega Musical Event by Thekkinkadu Band, Attam Kalasamithy, and Jassi Gift. Exclusively for College students — Entry Fee: ₹200.",
    eligibilityLabel: "College Students Only",
    entryFeeLabel: "₹200",
    registerEventSlug: "day-02-mega-musical",
    poster: "/images/fest/mega-musical-day2.webp",
    posterAlt: "Aattam Thekkinkaadu Band and Jassie Gift Live Show",
    accent: "gold",
    bookMyShowUrl: import.meta.env.VITE_DAY2_PROSHOW_BOOK_URL || "",
  },
];

// Fallback mirror of the 24 official competitions used only if the Django API is offline.
export const OFFICIAL_COMPETITIONS_FALLBACK = OFFICIAL_EVENTS_FALLBACK_JSON;

export function formatEventDayLabel(event) {
  if (!event) return "";
  if (event.day_label) return event.day_label;
  if (Number(event.day) === 0) return "Both Days";
  return `Day 0${event.day}`;
}

export function formatEventAudienceLabel(event) {
  if (!event) return "";
  if (Number(event.day) === 1) return "School";
  if (Number(event.day) === 2) return "College";
  return "Open";
}

export function formatEventTeamBadge(event) {
  if (!event) return "";
  const mode = String(event.registration_mode || "").toUpperCase();
  if (mode === "NONE") return "Selected Only";
  if (mode === "SOLO") return "Individual";
  if (mode === "DUAL") {
    return `Solo / Team (${event.min_team_size || 2}–${event.max_team_size || 4})`;
  }
  if (mode === "TEAM") {
    if (event.is_fixed_team_size && event.min_team_size) {
      return `Team (${event.min_team_size})`;
    }
    if (event.min_team_size && event.max_team_size) {
      return `Team (${event.min_team_size}–${event.max_team_size})`;
    }
  }
  return event.team_size || "Team";
}

export function hasEventFee(event) {
  if (!event) return false;
  if (Number(event.day) === 1) return true;
  const raw = event.registration_fee;
  if (raw === null || raw === undefined || raw === "") return false;
  const num = Number(raw);
  return !Number.isNaN(num) && num >= 0;
}

export function formatEventFee(event) {
  if (!event) return "";
  if (Number(event.day) === 1) return "Free";
  const raw = event.registration_fee;
  if (raw === null || raw === undefined || raw === "") {
    const cleanNote = String(event.fee_note || "").replace(/₹/g, "").trim();
    return cleanNote || "To be announced";
  }
  const num = Number(raw);
  if (Number.isNaN(num)) {
    return String(raw).replace(/₹/g, "").trim();
  }
  return num === 0 ? "Free" : `₹${num.toFixed(0)}`;
}

export function hasAvailablePhone(coord) {
  const raw = String(coord?.phone || "").trim();
  if (!raw) return false;
  if (/not stated|tba|n\/a/i.test(raw)) return false;
  return /\d/.test(raw);
}

function wrapLines(text, maxWidth = 74, subsequentIndent = "") {
  const words = String(text || "").replace(/\s+/g, " ").trim().split(" ");
  if (!words.length || !words[0]) return [""];
  const out = [];
  let current = "";
  const firstLimit = maxWidth;
  const nextLimit = Math.max(24, maxWidth - subsequentIndent.length);

  words.forEach((word) => {
    const limit = out.length === 0 ? firstLimit : nextLimit;
    if (!current) {
      current = word;
    } else if (current.length + 1 + word.length <= limit) {
      current += ` ${word}`;
    } else {
      out.push(out.length === 0 ? current : `${subsequentIndent}${current}`);
      current = word;
    }
  });
  if (current) {
    out.push(out.length === 0 ? current : `${subsequentIndent}${current}`);
  }
  return out;
}

function pushAlignedField(lines, label, value, width = 74) {
  const prefix = `${label.padEnd(18, " ")} : `;
  const indent = " ".repeat(prefix.length);
  const wrapped = wrapLines(value, width - prefix.length, "");
  lines.push(`${prefix}${wrapped[0] || ""}`);
  for (let i = 1; i < wrapped.length; i += 1) {
    lines.push(`${indent}${wrapped[i]}`);
  }
}

function pushBulletedItem(lines, marker, text, width = 74) {
  const indent = " ".repeat(marker.length);
  const wrapped = wrapLines(text, width - marker.length, "");
  lines.push(`${marker}${wrapped[0] || ""}`);
  for (let i = 1; i < wrapped.length; i += 1) {
    lines.push(`${indent}${wrapped[i]}`);
  }
}

export function buildEventRuleSheetText(event) {
  if (!event) return "";
  const ruleBar = "=".repeat(74);
  const subBar = "-".repeat(74);
  const lines = [
    ruleBar,
    "VIBRANZA 2027 — OFFICIAL EVENT DETAILS & RULES SHEET",
    "Christ College, Vizhinjam, Thiruvananthapuram, Kerala",
    ruleBar,
    "",
  ];

  pushAlignedField(lines, "Event Name", event.event_name || "TBA");
  if (event.subtitle) pushAlignedField(lines, "Official Title", event.subtitle);
  pushAlignedField(
    lines,
    "Schedule",
    `${formatEventDayLabel(event)} (${event.date_display || event.date || "TBA"})`
  );
  pushAlignedField(lines, "Category", event.category || "TBA");
  pushAlignedField(lines, "Timing", event.time || "TBA");
  pushAlignedField(lines, "Venue", event.venue || "TBA");
  pushAlignedField(lines, "Eligibility", event.eligibility || event.audience || "TBA");
  pushAlignedField(lines, "Team Format", event.team_size || "TBA");
  pushAlignedField(
    lines,
    "Registration Fee",
    `${formatEventFee(event)}${event.fee_note ? ` — ${event.fee_note}` : ""}`
  );
  if (event.spot_registration) pushAlignedField(lines, "Spot Registration", event.spot_registration);
  if (event.prize_pool) pushAlignedField(lines, "Prize Worth", event.prize_pool);
  if (event.prize_breakdown) pushAlignedField(lines, "Prize Details", event.prize_breakdown);

  lines.push("", subBar, "ABOUT THE EVENT", subBar);
  wrapLines(event.description || "", 74).forEach((l) => lines.push(l));

  const highlights = event.highlights_list?.length
    ? event.highlights_list
    : (event.highlights || "").split("\n").filter(Boolean);
  if (highlights.length) {
    lines.push("", subBar, "EVENT HIGHLIGHTS", subBar);
    highlights.forEach((h) => pushBulletedItem(lines, "  • ", h));
  }

  if (event.rule_sections?.length) {
    event.rule_sections.forEach((sec) => {
      lines.push("", subBar, sec.heading.toUpperCase(), subBar);
      (sec.items || []).forEach((item, i) => {
        const marker = `  ${String(i + 1).padStart(2, " ")}. `;
        pushBulletedItem(lines, marker, item);
      });
    });
  } else {
    const rules = event.rules_list?.length
      ? event.rules_list
      : (event.rules || "").split("\n").filter(Boolean);
    if (rules.length) {
      lines.push("", subBar, "RULES & GUIDELINES", subBar);
      rules.forEach((r, i) => {
        const marker = `  ${String(i + 1).padStart(2, " ")}. `;
        pushBulletedItem(lines, marker, r);
      });
    }
  }

  const reqs = event.requirements_list?.length
    ? event.requirements_list
    : (event.registration_requirements || "").split("\n").filter(Boolean);
  if (reqs.length) {
    lines.push("", subBar, "REGISTRATION REQUIREMENTS", subBar);
    reqs.forEach((r) => pushBulletedItem(lines, "  • ", r));
  }

  const facultyCoords = (event.faculty_coordinators || []).filter(hasAvailablePhone);
  const studentCoords = (event.student_coordinators || []).filter(hasAvailablePhone);
  if (facultyCoords.length) {
    lines.push("", subBar, "FACULTY COORDINATORS", subBar);
    facultyCoords.forEach((fc) =>
      pushBulletedItem(lines, "  • ", `${fc.name}${fc.role ? ` (${fc.role})` : ""} — ${fc.phone}`)
    );
  }
  if (studentCoords.length) {
    lines.push("", subBar, "STUDENT COORDINATORS", subBar);
    studentCoords.forEach((sc) =>
      pushBulletedItem(lines, "  • ", `${sc.name}${sc.role ? ` (${sc.role})` : ""} — ${sc.phone}`)
    );
  }

  lines.push("", ruleBar);
  return `${lines.join("\n")}\n`;
}

export function getEventVisualMeta(event) {
  if (!event) {
    return {
      icon: "sparkles",
      categoryLabel: "Competition",
      accent: "purple",
      poster: "/images/fest/event-cultural.webp",
    };
  }
  if (event.slug && EVENT_VISUAL_META[event.slug]) {
    return EVENT_VISUAL_META[event.slug];
  }
  const key = `${Number(event.day)}:${(event.event_name || "").toUpperCase().trim()}`;
  if (EVENT_VISUAL_META[key]) return EVENT_VISUAL_META[key];

  return {
    icon: "sparkles",
    categoryLabel: event.category || "Competition",
    accent: Number(event.day) === 1 ? "purple" : Number(event.day) === 2 ? "gold" : "cyan",
    poster: event.poster || "/images/fest/event-cultural.webp",
  };
}

function compareEventsByOrder(a, b) {
  const orderDiff = Number(a?.display_order ?? 999) - Number(b?.display_order ?? 999);
  if (orderDiff !== 0) return orderDiff;
  const dayDiff = Number(a?.day ?? 0) - Number(b?.day ?? 0);
  if (dayDiff !== 0) return dayDiff;
  return Number(a?.id ?? 0) - Number(b?.id ?? 0);
}

export function groupOfficialEvents(events = []) {
  const sorted = [...events].sort(compareEventsByOrder);
  const norm = (val) => String(val || "").toLowerCase().replace(/-/g, "_").trim();
  return {
    interSchool: sorted.filter((ev) => {
      const g = norm(ev.program_group);
      return g === "inter_school" || (Number(ev.day) === 1 && !g);
    }),
    interCollegiate: sorted.filter((ev) => {
      const g = norm(ev.program_group);
      return g === "inter_collegiate" || (Number(ev.day) === 2 && !g);
    }),
    otherCompetitions: sorted.filter((ev) => {
      const g = norm(ev.program_group);
      return g === "other_competitions" || g === "other";
    }),
    creativeCompetitions: sorted.filter((ev) => {
      const g = norm(ev.program_group);
      return g === "creative_competitions" || g === "creative";
    }),
    proShows: sorted.filter((ev) => {
      const g = norm(ev.program_group);
      return g === "pro_shows" || g === "pro_show";
    }),
  };
}
