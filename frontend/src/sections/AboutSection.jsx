import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Cpu, Flame, Globe2, Shield } from "lucide-react";
import { FEST_CONFIG } from "../utils/festConfig";
import { fadeUpVariant, registerGsapReveal } from "../utils/animations";

const PILLARS = [
  {
    icon: Cpu,
    title: "Deep Tech Builders",
    text: "24-hour engineering sprints, AI agent forging, and live hardware combat.",
  },
  {
    icon: Flame,
    title: "Pro-Tier Esports",
    text: "Dedicated LAN servers, 120Hz booths, and arena shoutcasting for every clutch.",
  },
  {
    icon: Shield,
    title: "Zero-Day Cyber Lab",
    text: "Real-world capture-the-flag challenges built by campus security researchers.",
  },
  {
    icon: Globe2,
    title: "Inter-College Reach",
    text: "Welcoming 3,500+ students, coders, creators, and gamers across campuses.",
  },
];

export default function AboutSection() {
  const cardsRef = useRef(null);

  useEffect(() => {
    if (!cardsRef.current) return undefined;
    return registerGsapReveal(cardsRef.current.children, {
      trigger: cardsRef.current,
      stagger: 0.12,
    });
  }, []);

  return (
    <section id="about" className="relative z-10 mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="grid items-center gap-12 lg:grid-cols-2">
        <motion.div
          variants={fadeUpVariant}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.25 }}
          className="space-y-6"
        >
          <p className="font-mono text-xs font-semibold tracking-[0.28em] text-purple-400 uppercase">
            02 // ABOUT THE FEST
          </p>
          <h2 className="font-display text-3xl font-extrabold leading-tight text-white sm:text-5xl">
            WHERE <span className="text-cyan-400">ESPORTS</span> COLLIDES WITH{" "}
            <span className="text-purple-400">ENGINEERING</span>
          </h2>
          <p className="text-base leading-relaxed text-slate-300">
            {FEST_CONFIG.festName} transforms {FEST_CONFIG.collegeName} into a high-voltage
            digital arena. Designed for builders, hackers, designers, and tactical gamers,
            every track blends tournament adrenaline with frontier technology.
          </p>
          <div className="glass-panel rounded-2xl border-l-4 border-l-cyan-400 p-5">
            <p className="font-mono text-xs tracking-wider text-cyan-400 uppercase">
              Our Vision
            </p>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              To eliminate the wall between classroom theory and high-stakes execution—giving
              students an international-caliber stage to ship code, command LAN stages, and
              build lifelong teams.
            </p>
          </div>
        </motion.div>

        <div ref={cardsRef} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="glass-panel rounded-2xl p-6 transition hover:border-cyan-400/50 hover:shadow-neon-cyan"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-cyan-400/35 bg-cyan-500/10">
                  <Icon className="h-5 w-5 text-cyan-300" />
                </div>
                <h3 className="mt-4 font-display text-base font-bold text-white">
                  {pillar.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-400">{pillar.text}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
