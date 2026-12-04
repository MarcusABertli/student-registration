export const FEST_CONFIG = {
  festName: import.meta.env.VITE_FEST_NAME || "NEXUS // 26",
  festShort: "NX26",
  tagline: "ENTER THE NEXT LEVEL",
  collegeName: import.meta.env.VITE_COLLEGE_NAME || "Christ College",
  datesLabel: "DECEMBER 18 – 19, 2026",
  venueShort: "Christ College Main Arena & Campus Grounds",
  address: "Christ Nagar Campus, Irinjalakuda / Vizhinjam Tech Corridor, Kerala",
  totalPrizePool: "₹2,44,000+",
  expectedFootfall: "3,500+ Gamers & Builders",
  days: [
    {
      day: 1,
      code: "DAY 01",
      date: "DEC 18, 2026",
      title: "CODE // BREACH // QUALIFIERS",
      description:
        "24-Hour product engineering sprints, zero-day cyber defense, generative AI forging, Valorant LAN qualifiers, and the Neon Runway.",
      accent: "cyan",
      badge: "OPENING PROTOCOL",
    },
    {
      day: 2,
      code: "DAY 02",
      date: "DEC 19, 2026",
      title: "TITANS // FINALS // OVERDRIVE",
      description:
        "15kg Robowars steel pit battles, BGMI squad championships, UI/UX speed blitz, EA FC 26 console knockouts, and AR campus treasure hunt.",
      accent: "purple",
      badge: "CHAMPIONSHIP PROTOCOL",
    },
  ],
  highlights: [
    {
      id: "tech",
      title: "Technical Arenas",
      metric: "4 Flagship Contests",
      description:
        "24H Hackathons, Zero-Day CTF security labs, Generative AI challenges, and 15kg Combat Robotics.",
      accent: "cyan",
    },
    {
      id: "esports",
      title: "Esports Tournaments",
      metric: "128-Tick LAN Stage",
      description:
        "Pro-grade Valorant, BGMI, and EA FC 26 brackets with live arena shoutcasting and MVP bounties.",
      accent: "purple",
    },
    {
      id: "workshops",
      title: "Future Tech Labs",
      metric: "Hands-On Mentorship",
      description:
        "Live masterclasses on LLM agents, cyber forensics, and high-craft interactive frontend engineering.",
      accent: "blue",
    },
    {
      id: "entertainment",
      title: "Cyber Culture & Stage",
      metric: "Synthwave Nights",
      description:
        "Neon Cosplay runway, AR campus-wide cipher hunts, and synchronized DMX light performances.",
      accent: "magenta",
    },
  ],
  sponsors: [
    { name: "AETHER CLOUD", tier: "Title Tech Partner" },
    { name: "VORTEX GEAR", tier: "Official Esports Peripherals" },
    { name: "QUANTUM LABS", tier: "AI & Hackathon Partner" },
    { name: "HYPERION FIBER", tier: "Low-Latency Arena ISP" },
    { name: "SYNAPSE STUDIOS", tier: "Design & Motion Partner" },
    { name: "NEXGEN HARDWARE", tier: "GPU Showcase Partner" },
  ],
  committee: [
    { role: "Fest Director", name: "Arjun Krishnan", dept: "Dept. of Computer Science" },
    { role: "Esports Lead", name: "Meera Nair", dept: "BCA Esports Wing" },
    { role: "Tech & CTF Chair", name: "Rohan Varghese", dept: "CyberSec & AI Guild" },
    { role: "Faculty Convener", name: "Dr. Thomas Mathew", dept: "Christ College" },
  ],
  contact: {
    email: "nexus26@christcollege.edu.in",
    phone: "+91 98470 26026",
    discord: "discord.gg/nexus26-arena",
  },
  campusImages: {
    main: "/images/campus/christ-college-main.jpg",
    sign: "/images/campus/christ-college-sign.jpg",
    portico: "/images/campus/christ-college-portico.jpg",
  },
};
