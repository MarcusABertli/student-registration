import { CORE_ORGANIZERS, FEST_COMMITTEES } from "../data/organizersData";

export const FEST_CONFIG = {
  festName: import.meta.env.VITE_FEST_NAME || "VIBRANZE // 27",
  heroMainPrefix: "V",
  heroMainRest: "IBRANZA",
  heroSubtitle: "College Fest",
  festBrand: "VIBRANZA",
  festYear: "27",
  festShort: "VB27",
  tagline: "ENTER THE NEXT LEVEL",
  collegeName: import.meta.env.VITE_COLLEGE_NAME || "Christ College, Vizhinjam",
  collegeShort: "Christ College Vizhinjam",
  datesLabel: "15 - 16 JANUARY, 2027",
  datesNumeric: "15-01-2027 & 16-01-2027",
  venueShort: "Christ College Campus, Vizhinjam",
  address: "Christ College, Vizhinjam, Thiruvananthapuram, Kerala 695521",
  totalPrizePool: "₹3,50,000+",
  expectedFootfall: "4,000+ Participants",
  designedBy: "Web Design Club, Christ College Vizhinjam",
  associationLine: "In Association with [Partner / Association Name]",
  aboutPlaceholder:
    "Vibranza (VIBRANZE // 27) is the flagship two-day inter-collegiate festival hosted by Christ College, Vizhinjam on 15-01-2027 & 16-01-2027—bringing together technology, music, dance, fine arts, sports, workshops, and evening pro shows on one campus stage.",
  logoBadge: "/images/ccv-badge.png",
  logoFull: "/images/ccv-logo.jpg",

  days: [
    {
      day: 1,
      code: "DAY 01",
      date: "15-01-2027",
      dateDisplay: "JANUARY 15, 2027",
      title: "INNOVATION • CULTURE • PRO BEATS",
      badge: "OPENING EDITION",
      description:
        "Robo Armageddon combat pit, 24-hour AetherHack sprint, Rhythm Odyssey dance finals, Lumina visual arts installation, Autonomous Drone Lab, Valorant LAN, and Sunset EDM DJ Night.",
    },
    {
      day: 2,
      code: "DAY 02",
      date: "16-01-2027",
      dateDisplay: "JANUARY 16, 2027",
      title: "CHAMPIONSHIPS • ARTS • FINALE",
      badge: "GRAND FINALE",
      description:
        "Zero-Day CTF security battle, AI & UI/UX Design Lab, Campus 7s Floodlight Cup, Battle of Bands, UV Neon Canvas, BGMI & EA FC Arena, and Headliner Live Band Night.",
    },
  ],

  showcaseEvents: [
    {
      id: "robo-armageddon",
      name: "ROBO ARMAGEDDON",
      category: "Technical",
      prize: "₹45,000",
      image: "/images/fest/event-robotics.webp",
      desc: "Combat robotics championship with custom 15kg bots battling in a reinforced polycarbonate arena pit. Build your champion, command mechanical torque, and outlast every challenger.",
    },
    {
      id: "rhythm-odyssey",
      name: "RHYTHM ODYSSEY",
      category: "Cultural",
      prize: "₹35,000",
      image: "/images/fest/event-cultural.webp",
      desc: "High-voltage inter-collegiate choreography showdown fusing contemporary, hip-hop, and classical movement under synchronized stage beams and dynamic fog arrays.",
    },
    {
      id: "aetherhack-24h",
      name: "AETHERHACK 24H",
      category: "Technical",
      prize: "₹40,000",
      image: "/images/fest/event-hackathon.webp",
      desc: "Flagship full-day product engineering sprint where builders forge AI, FinTech, and sustainability solutions from initial architecture to live mentor demo.",
    },
    {
      id: "campus-7s",
      name: "CAMPUS 7s CUP",
      category: "Sports",
      prize: "₹28,000",
      image: "/images/fest/event-sports.webp",
      desc: "High-tempo inter-collegiate 7-a-side floodlight football tournament and competitive arena showdown under the night skies of Christ College, Vizhinjam.",
    },
  ],

  performers: [
    {
      name: "DJ NOVA PULSE",
      category: "Electronic & EDM",
      day: "Day 01 • 06:30 PM",
      image: "/images/fest/performer-dj.webp",
    },
    {
      name: "RESONANCE COLLECTIVE",
      category: "Indie Rock Headliner",
      day: "Day 02 • 07:00 PM",
      image: "/images/fest/performer-band.webp",
    },
    {
      name: "CHOREO ALL-STARS",
      category: "Contemporary Stage",
      day: "Day 01 • 04:00 PM",
      image: "/images/fest/event-cultural.webp",
    },
    {
      name: "SYNTH & STRINGS",
      category: "Fusion Acoustic",
      day: "Day 02 • 05:30 PM",
      image: "/images/fest/performer-band.webp",
    },
    {
      name: "MIDNIGHT BASS CREW",
      category: "Visual DJ & Percussion",
      day: "Day 01 • 08:00 PM",
      image: "/images/fest/performer-dj.webp",
    },
    {
      name: "LUMINA ENSEMBLE",
      category: "Light & Sound",
      day: "Day 02 • 08:15 PM",
      image: "/images/fest/event-arts.webp",
    },
    {
      name: "ARENA SHOUTCASTERS",
      category: "Live Stage Showdown",
      day: "Day 01 & 02",
      image: "/images/fest/event-sports.webp",
    },
  ],

  // Re-exported from src/data/organizersData.js for easy customization
  organisersManagement: CORE_ORGANIZERS,
  organisersCommittees: FEST_COMMITTEES,

  partners: [
    { id: "christ-lab", name: "CHRIST INNOVATION LAB", tier: "Host Tech Partner" },
    { id: "kerala-grid", name: "KERALA STARTUP GRID", tier: "Innovation Partner" },
    { id: "cloudforge", name: "CLOUDFORGE AI", tier: "Hackathon Partner" },
    { id: "cybervault", name: "CYBERVAULT SEC", tier: "Security Partner" },
    { id: "pixelcraft", name: "PIXELCRAFT STUDIO", tier: "Design Partner" },
    { id: "aeromind", name: "AEROMIND LABS", tier: "Robotics Partner" },
    { id: "soundwave", name: "SOUNDWAVE PRO", tier: "Pro Show Audio" },
    { id: "arenasports", name: "ARENA SPORTS CO.", tier: "Athletics Partner" },
  ],

  sponsorsDetailed: [
    {
      name: "CLOUDFORGE AI",
      tier: "TITLE PRESENTING PARTNER",
      description: "Powering the AetherHack 24H Innovation Arena, GPU compute credits, and developer mentorship across VIBRANZE // 27.",
    },
    {
      name: "KERALA STARTUP GRID",
      tier: "INNOVATION & INCUBATION PARTNER",
      description: "Supporting student founders, prototype grants, and industry jury evaluations for technical competitions.",
    },
    {
      name: "CYBERVAULT SEC",
      tier: "CYBERSECURITY LAB PARTNER",
      description: "Hosting live Zero-Day CTF challenges and hands-on network defense training modules.",
    },
    {
      name: "SOUNDWAVE PRO",
      tier: "OFFICIAL PRO SHOWS AUDIO PARTNER",
      description: "Delivering concert-grade line-array audio and synchronized lighting for Day 1 & Day 2 Pro Nights.",
    },
  ],

  scheduleTimeline: [
    {
      day: 1,
      date: "15-01-2027",
      slots: [
        { time: "08:30 AM", title: "Gate Check-In & QR Pass Verification", venue: "Main Portico", category: "General" },
        { time: "09:30 AM", title: "Inaugural Ceremony & AetherHack 24H Kickoff", venue: "Main Innovation Arena", category: "Technical" },
        { time: "10:00 AM", title: "Robo Armageddon Weight-In & Qualifiers", venue: "Combat Pit Courtyard", category: "Technical" },
        { time: "10:30 AM", title: "Autonomous Drone Lab Workshop", venue: "Aerospace Lab B", category: "Workshops" },
        { time: "11:00 AM", title: "Lumina Installation & Valorant Vanguard", venue: "Block C / Auditorium", category: "Arts & Creativity" },
        { time: "02:00 PM", title: "Rhythm Odyssey Inter-College Dance Showdown", venue: "Christ Plaza Amphitheater", category: "Cultural" },
        { time: "06:30 PM", title: "Sunset EDM & DJ Nova Pulse Live", venue: "Main Arena Grounds", category: "Pro Shows" },
      ],
    },
    {
      day: 2,
      date: "16-01-2027",
      slots: [
        { time: "09:00 AM", title: "Campus 7s Floodlight Cup Kickoff", venue: "College Sports Ground", category: "Sports" },
        { time: "10:00 AM", title: "Zero-Day CTF & BGMI / EA FC Arena", venue: "CS Wing & Lounge C", category: "Technical" },
        { time: "10:30 AM", title: "AI & UI/UX Design Sprint Lab", venue: "Design Foundry 204", category: "Workshops" },
        { time: "11:30 AM", title: "Neon Canvas & Sculpt UV Exhibition", venue: "Creative Courtyard", category: "Arts & Creativity" },
        { time: "01:30 PM", title: "Voice & Battle of Bands Grand Finals", venue: "Christ Plaza Amphitheater", category: "Cultural" },
        { time: "05:30 PM", title: "Valedictory Awards & Prize Distribution", venue: "Main Arena Stage", category: "General" },
        { time: "06:30 PM", title: "Resonance Collective Finale Live Concert", venue: "Main Arena Grounds", category: "Pro Shows" },
      ],
    },
  ],

  galleryItems: [
    { src: "/images/campus/christ-college-main.jpg", title: "Christ College Main Campus", category: "Campus", caption: "Host venue of VIBRANZE // 27 at Vizhinjam" },
    { src: "/images/campus/christ-college-portico.jpg", title: "Main Entrance Portico", category: "Campus", caption: "Delegate check-in & QR pass gateway" },
    { src: "/images/campus/christ-college-sign.jpg", title: "Christ College Vizhinjam", category: "Campus", caption: "Home of Christ College Web Design Club & Tech Wings" },
    { src: "/images/fest/event-robotics.webp", title: "Combat Robotics Arena", category: "Events", caption: "15kg Battle Bots clashing in Robo Armageddon" },
    { src: "/images/fest/event-cultural.webp", title: "Rhythm Odyssey Stage", category: "Stage", caption: "Synchronized choreography & DMX stage beams" },
    { src: "/images/fest/event-hackathon.webp", title: "AetherHack Core", category: "Events", caption: "24-Hour AI & Full-Stack Innovation Sprint" },
    { src: "/images/fest/event-arts.webp", title: "Lumina Art Pavilion", category: "Events", caption: "Neon installations & interactive visual art" },
    { src: "/images/fest/event-sports.webp", title: "Floodlight Arena", category: "Events", caption: "Night sports & esports bracket finals" },
    { src: "/images/fest/performer-dj.webp", title: "Pro Show EDM Night", category: "Stage", caption: "Closing electronic music production showcase" },
  ],

  faqs: [
    {
      q: "What is VIBRANZE // 27?",
      a: "VIBRANZE // 27 is the annual inter-collegiate festival of Christ College, Vizhinjam held on 15–16 January 2027, uniting Cultural, Technical, Arts & Creativity, Sports, Certified Workshops, and Pro Shows.",
    },
    {
      q: "When and where is VIBRANZE // 27 hosted?",
      a: "The festival takes place on January 15 and January 16, 2027 across the Christ College, Vizhinjam campus in Thiruvananthapuram, Kerala. Check-in gates open at 08:30 AM on both days.",
    },
    {
      q: "How do I register for events and get my QR pass?",
      a: "Open any event on the Events, Workshops, or Schedule section, click Register, and submit your full name, department, and email. You immediately receive a unique Ticket ID (VB27-...), live QR pass, downloadable PDF ticket, and email confirmation.",
    },
    {
      q: "What categories are included in VIBRANZE // 27?",
      a: "Tracks span Technical (Robo Armageddon, AetherHack 24H, Zero-Day CTF), Cultural (Rhythm Odyssey, Battle of Bands), Arts & Creativity (Lumina Installation, Neon Canvas), Sports & Gaming, Hands-On Workshops, and Evening Pro Shows.",
    },
    {
      q: "Can I verify or re-download my event ticket later?",
      a: "Yes! Click 'Verify Pass' in the top navigation bar and enter your VB27-... Ticket ID to open your live QR pass and download the official PDF anytime.",
    },
    {
      q: "Who designed and built the VIBRANZE // 27 portal?",
      a: "The official festival platform is designed and maintained by the Web Design Club, Christ College Vizhinjam in collaboration with the Organising Committee.",
    },
  ],

  contact: {
    email: "vibranze27@christcollege.edu.in",
    phone: "+91 98470 27027",
    hours: "Mon – Sat, 09:00 AM – 05:30 PM IST",
    instagram: "https://instagram.com",
    youtube: "https://youtube.com",
    linkedin: "https://linkedin.com",
    twitter: "https://x.com",
  },
};
