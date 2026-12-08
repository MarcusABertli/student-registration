import {
  FUN_ZONE_ACTIVITIES,
  LIVE_MUSICAL_SHOWCASES,
  PROGRAM_SECTIONS,
} from "../data/eventsData";

export const FEST_CONFIG = {
  festName: import.meta.env.VITE_FEST_NAME || "VIBRANZA // 2027",
  heroMainPrefix: "V",
  heroMainRest: "IBRANZA",
  heroSubtitle: "College Fest 2027",
  festBrand: "VIBRANZA",
  festYear: "2027",
  festShort: "VB27",
  tagline: "UNLEASH THE VIBE. IGNITE THE VIBRANZA",
  collegeName: import.meta.env.VITE_COLLEGE_NAME || "Christ College, Vizhinjam",
  collegeShort: "Christ College Vizhinjam",
  locationFull: "Christ College Vizhinjam, Thiruvananthapuram, Kerala",
  datesLabel: "15 & 16 JANUARY 2027 • DAY 01 (SCHOOL LEVEL) • DAY 02 (COLLEGE LEVEL)",
  datesNumeric: "15-01-2027 & 16-01-2027",
  venueShort: "Christ College Campus, Vizhinjam",
  address: "Christ College, Vizhinjam, Thiruvananthapuram, Kerala 695521",
  designedBy: "Gaming and Web Design Club, Christ College Vizhinjam",
  associationLine: "In Association with Marcus A Bertli",
  aboutPlaceholder:
    "VIBRANZA 2027 is the flagship two-day festival hosted by Christ College Vizhinjam, Thiruvananthapuram, Kerala on 15 & 16 January 2027—bringing together Inter-School Competitions on Day 01, Inter-Collegiate Level Competitions on Day 02, Other & Creative Competitions, Fun Zone activities, and electrifying Live Musical Performances.",
  logoBadge: "/images/ccv-badge.png",
  logoFull: "/images/ccv-logo.jpg",

  days: [
    {
      day: 1,
      code: "DAY 01",
      level: "SCHOOL LEVEL • 15 JAN 2027",
      audience: "High School & Higher Secondary",
      heading: "INTER-SCHOOL COMPETITIONS",
      title: "SCHOOL LEVEL • 15 JANUARY 2027 • INTER-SCHOOL COMPETITIONS",
      badge: "15 JAN 2027 • HIGH SCHOOL & HIGHER SECONDARY",
      description:
        "Seven inter-school competitions on 15 January 2027 spanning Crispello, BizQuest, Technova (WebXcelerate AI), Mind Matters, Freeze It, Dance Dhammakka, and Music Band (Rhythm Warriors 2027)—followed by Day 01 DJ Night with DJ Sibin.",
    },
    {
      day: 2,
      code: "DAY 02",
      level: "COLLEGE LEVEL • 16 JAN 2027",
      audience: "Undergraduate & Postgraduate",
      heading: "INTER-COLLEGIATE LEVEL COMPETITIONS",
      title: "COLLEGE LEVEL • 16 JANUARY 2027 • INTER-COLLEGIATE COMPETITIONS",
      badge: "16 JAN 2027 • UNDERGRADUATE & POSTGRADUATE",
      description:
        "Nine inter-collegiate competitions on 16 January 2027 including Best Manager (Synergy 360°), Tech War (TechVortex – Pitch Mind AI), Spot Choreography, Fashion Fiesta, Dance Dhammakka (Beat Blast), Mind Matters (Mindscape), Music Band, Cinemix, and IPL Auction—culminating in the Live Mega Musical Event.",
    },
  ],

  programSections: PROGRAM_SECTIONS,
  funZoneActivities: FUN_ZONE_ACTIVITIES,
  liveMusicalShowcases: LIVE_MUSICAL_SHOWCASES,

  performers: [
    {
      name: "DJ SIBIN",
      category: "Day 01 • DJ Night",
      day: "Day 01",
      image: "/images/fest/dj-sibin.webp",
      supportingText: "The Live Concert Experience with BiggBoss Fame DJ Sibin.",
    },
    {
      name: "THEKKINKADU BAND",
      category: "Day 02 • Live Mega Musical Event",
      day: "Day 02",
      image: "/images/fest/mega-musical-day2.webp",
      supportingText:
        "Live Mega Musical Event by Thekkinkadu Band and Attam Kalasamithy and Jassi Gift.",
    },
    {
      name: "ATTAM KALASAMITHY",
      category: "Day 02 • Live Mega Musical Event",
      day: "Day 02",
      image: "/images/fest/mega-musical-day2.webp",
      supportingText:
        "Live Mega Musical Event by Thekkinkadu Band and Attam Kalasamithy and Jassi Gift.",
    },
    {
      name: "JASSI GIFT",
      category: "Day 02 • Live Mega Musical Event",
      day: "Day 02",
      image: "/images/fest/mega-musical-day2.webp",
      supportingText:
        "Live Mega Musical Event by Thekkinkadu Band and Attam Kalasamithy and Jassi Gift.",
    },
  ],

  faqs: [
    {
      q: "What is VIBRANZA 2027?",
      a: "VIBRANZA 2027 is the official two-day college fest of Christ College Vizhinjam, Thiruvananthapuram, Kerala on 15 & 16 January 2027, featuring Day 01 Inter-School Competitions, Day 02 Inter-Collegiate Level Competitions, Other Competitions, Creative Competitions, Fun Zone, and Live Musical Performances.",
    },
    {
      q: "How are Day 01 and Day 02 competitions structured?",
      a: "Day 01 – School Level (15 January 2027, High School & Higher Secondary) hosts 7 Inter-School Competitions. Day 02 – College Level (16 January 2027, Undergraduate & Postgraduate) hosts 9 Inter-Collegiate Level Competitions.",
    },
    {
      q: "Which programs run across both days?",
      a: "Other Competitions (Football 5s — NEXTGEN 5s on Day 1 & INFERNO 5s on Day 2 — and E-Games featuring PES, PUBG, and Mini Militia), Creative Competitions (6 contests), and Fun Zone (7 fun activities) run across 15–16 January 2027.",
    },
    {
      q: "Who are the Live Musical Performance artists?",
      a: "Day 01 (15 January 2027) features DJ Night with BiggBoss Fame DJ Sibin. Day 02 (16 January 2027) features the Live Mega Musical Event by Thekkinkadu Band, Attam Kalasamithy, and Jassi Gift.",
    },
    {
      q: "How do I register for a competition and what is the fee?",
      a: "Fashion Fiesta has a confirmed registration fee of ₹1,000, while fees for most other competitions are pending final confirmation ('To be announced'). Click Register in the hero to verify your account, pick your event, and mint your VB27 QR pass & downloadable PDF ticket.",
    },
    {
      q: "Can I verify or re-download my event ticket later?",
      a: "Yes! Click the ticket verify icon in the navigation bar and enter your VB27-... Ticket ID to open your live QR pass and download the official PDF anytime.",
    },
  ],

  contact: {
    email: "ccvvibranza2027@gmail.com",
    phone: "+91 95269 59525",
    hours: "Christ College Vizhinjam • Campus Help Desk",
    instagram: "https://instagram.com",
    youtube: "https://youtube.com",
    linkedin: "https://linkedin.com",
    twitter: "https://x.com",
    web:"http://www.ccv.ac.in/"
  },
};
