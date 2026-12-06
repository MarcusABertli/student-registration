import { CORE_ORGANIZERS, FEST_COMMITTEES } from "../data/organizersData";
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
  designedBy: "Web Design Club, Christ College Vizhinjam",
  associationLine: "In Association with [Partner / Association Name]",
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

  // Re-exported from src/data/organizersData.js for easy customization
  organisersManagement: CORE_ORGANIZERS,
  organisersCommittees: FEST_COMMITTEES,

  partners: [
    { id: "christ-lab", name: "CHRIST INNOVATION LAB", tier: "Campus Tech Wing" },
    { id: "kerala-grid", name: "KERALA STARTUP GRID", tier: "Innovation Partner" },
    { id: "cloudforge", name: "CLOUDFORGE AI", tier: "Technology Partner" },
    { id: "cybervault", name: "CYBERVAULT SEC", tier: "Digital Security Partner" },
    { id: "pixelcraft", name: "PIXELCRAFT STUDIO", tier: "Creative Design Partner" },
    { id: "aeromind", name: "AEROMIND LABS", tier: "STEM Partner" },
    { id: "soundwave", name: "SOUNDWAVE PRO", tier: "Live Audio Partner" },
    { id: "arenasports", name: "ARENA SPORTS CO.", tier: "Athletics Partner" },
  ],

  sponsorsDetailed: [
    {
      name: "CLOUDFORGE AI",
      tier: "PRESENTING PARTNER",
      description:
        "Supporting student innovation, technology showcases, and campus digital experiences at VIBRANZA 2027.",
    },
    {
      name: "KERALA STARTUP GRID",
      tier: "INNOVATION PARTNER",
      description:
        "Backing student creators, business strategy competitions, and emerging campus talent.",
    },
    {
      name: "CYBERVAULT SEC",
      tier: "TECHNICAL ARENA PARTNER",
      description:
        "Supporting campus technical competitions and collaborative problem-solving challenges.",
    },
    {
      name: "SOUNDWAVE PRO",
      tier: "LIVE STAGE AUDIO PARTNER",
      description:
        "Delivering concert-grade stage sound and lighting for Live Musical Performances.",
    },
  ],

  galleryItems: [
    {
      src: "/images/campus/christ-college-main.jpg",
      title: "Christ College Main Campus",
      category: "Campus",
      caption: "Host venue of VIBRANZA 2027 at Vizhinjam",
    },
    {
      src: "/images/campus/christ-college-portico.jpg",
      title: "Main Entrance Portico",
      category: "Campus",
      caption: "Delegate check-in & QR pass gateway",
    },
    {
      src: "/images/campus/christ-college-sign.jpg",
      title: "Christ College Vizhinjam",
      category: "Campus",
      caption: "Thiruvananthapuram, Kerala",
    },
    {
      src: "/images/fest/dj-sibin.webp",
      title: "Day 01 – DJ Night: DJ Sibin",
      category: "Stage",
      caption: "The Live Concert Experience with BiggBoss Fame DJ Sibin.",
    },
    {
      src: "/images/fest/mega-musical-day2.webp",
      title: "Day 02 – Live Mega Musical Event",
      category: "Stage",
      caption:
        "Live Mega Musical Event by Thekkinkadu Band and Attam Kalasamithy and Jassi Gift.",
    },
    {
      src: "/images/fest/event-cultural.webp",
      title: "Dance & Music Arena",
      category: "Events",
      caption: "Dance Dhammakka, Freeze It, Spot Choreography & Music Band",
    },
    {
      src: "/images/fest/event-robotics.webp",
      title: "Technova & Tech War",
      category: "Events",
      caption: "Technological creativity, innovation & technical challenges",
    },
    {
      src: "/images/fest/event-arts.webp",
      title: "Creative Competitions Showcase",
      category: "Events",
      caption: "Spot Photography, Reels Making, Nail Art, Face Painting & Mehandi Art",
    },
    {
      src: "/images/fest/event-sports.webp",
      title: "Other Competitions Arena",
      category: "Events",
      caption: "Football 5s (NEXTGEN 5s & INFERNO 5s) & E-Games (PES, PUBG, Mini Militia)",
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
      a: "All competitions currently list a provisional ₹100 registration fee (subject to organiser updates). Click Register on any competition card or open the Register page, choose your event, and submit your details to generate an instant VB27 QR pass and downloadable PDF ticket.",
    },
    {
      q: "Can I verify or re-download my event ticket later?",
      a: "Yes! Click the ticket verify icon in the navigation bar and enter your VB27-... Ticket ID to open your live QR pass and download the official PDF anytime.",
    },
  ],

  contact: {
    email: "vibranze27@christcollege.edu.in",
    phone: "+91 98470 27027",
    hours: "Christ College Vizhinjam • Campus Help Desk",
    instagram: "https://instagram.com",
    youtube: "https://youtube.com",
    linkedin: "https://linkedin.com",
    twitter: "https://x.com",
  },
};
