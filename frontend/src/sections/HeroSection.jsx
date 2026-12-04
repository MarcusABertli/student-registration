import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Calendar, ChevronDown, Cpu, Gamepad2, MapPin, Sparkles, Zap } from "lucide-react";
import MagneticButton from "../components/MagneticButton";
import { FEST_CONFIG } from "../utils/festConfig";
import { fadeUpVariant, prefersReducedMotion } from "../utils/animations";

export default function HeroSection({ onExploreEvents, onRegisterNow }) {
  const [pointer, setPointer] = useState({ x: 0, y: 0 });
  const reduced = prefersReducedMotion();

  useEffect(() => {
    if (reduced) return;
    const handleMove = (e) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 24;
      const ny = (e.clientY / window.innerHeight - 0.5) * 24;
      setPointer({ x: nx, y: ny });
    };
    window.addEventListener("mousemove", handleMove, { passive: true });
    return () => window.removeEventListener("mousemove", handleMove);
  }, [reduced]);

  return (
    <section
      id="hero"
      className="relative flex min-h-screen items-center justify-center overflow-hidden pt-20 pb-16"
    >
      {/* 3D-inspired cyber perspective glow & parallax orbital geometry */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <motion.div
          animate={reduced ? undefined : { x: pointer.x * -0.9, y: pointer.y * -0.9 }}
          transition={{ type: "spring", stiffness: 60, damping: 20 }}
          className="absolute -top-28 left-1/2 h-[540px] w-[540px] -translate-x-1/2 rounded-full bg-purple-600/20 blur-[120px]"
        />
        <motion.div
          animate={reduced ? undefined : { x: pointer.x * 1.1, y: pointer.y * 0.8 }}
          transition={{ type: "spring", stiffness: 60, damping: 20 }}
          className="absolute bottom-10 right-[10%] h-[380px] w-[380px] rounded-full bg-cyan-500/15 blur-[110px]"
        />

        {/* Floating HUD wireframe rings */}
        <motion.div
          animate={
            reduced
              ? undefined
              : {
                  x: pointer.x * 0.6,
                  y: pointer.y * 0.6,
                  rotate: 360,
                }
          }
          transition={{
            rotate: { duration: 48, repeat: Infinity, ease: "linear" },
            x: { type: "spring", stiffness: 50, damping: 20 },
            y: { type: "spring", stiffness: 50, damping: 20 },
          }}
          className="absolute top-1/2 left-1/2 hidden h-[640px] w-[640px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-cyan-400/10 md:block"
        >
          <div className="absolute -top-1.5 left-1/2 h-3 w-3 rounded-full bg-cyan-400 shadow-neon-cyan" />
          <div className="absolute -bottom-1.5 left-1/2 h-3 w-3 rounded-full bg-purple-500 shadow-neon-purple" />
        </motion.div>

        <motion.div
          animate={
            reduced
              ? undefined
              : {
                  x: pointer.x * -0.45,
                  y: pointer.y * -0.45,
                  rotate: -360,
                }
          }
          transition={{
            rotate: { duration: 36, repeat: Infinity, ease: "linear" },
          }}
          className="absolute top-1/2 left-1/2 hidden h-[470px] w-[470px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-purple-500/20 md:block"
        />

        {/* Floating neon accent badges */}
        <motion.div
          animate={reduced ? undefined : { y: [-8, 10, -8], x: pointer.x * 0.8 }}
          transition={{ y: { duration: 5, repeat: Infinity, ease: "easeInOut" } }}
          className="glass-panel absolute top-[22%] left-[7%] hidden items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-mono text-cyan-300 lg:flex"
        >
          <Cpu className="h-4 w-4 text-cyan-400" />
          <span>HACKATHON // CTF</span>
        </motion.div>

        <motion.div
          animate={reduced ? undefined : { y: [10, -10, 10], x: pointer.x * -0.8 }}
          transition={{ y: { duration: 5.8, repeat: Infinity, ease: "easeInOut" } }}
          className="glass-panel absolute bottom-[24%] right-[7%] hidden items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-mono text-pink-300 lg:flex"
        >
          <Gamepad2 className="h-4 w-4 text-pink-400" />
          <span>128-TICK LAN ARENA</span>
        </motion.div>
      </div>

      {/* Foreground Content */}
      <div className="relative z-10 mx-auto max-w-5xl px-4 text-center sm:px-6">
        {/* College Fest Logo Badge */}
        <motion.div
          variants={fadeUpVariant}
          initial="hidden"
          animate="visible"
          custom={0}
          className="mb-6 inline-flex items-center gap-3 rounded-full border border-cyan-400/35 bg-slate-900/75 px-4 py-2 backdrop-blur-md shadow-neon-cyan"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-cyan-400 to-purple-600 text-slate-950">
            <Sparkles className="h-4 w-4" />
          </span>
          <span className="font-mono text-xs font-semibold tracking-[0.22em] text-cyan-200 uppercase">
            {FEST_CONFIG.collegeName} Presents
          </span>
        </motion.div>

        {/* Fest Name */}
        <motion.h1
          variants={fadeUpVariant}
          initial="hidden"
          animate="visible"
          custom={0.1}
          className="font-display text-5xl font-black tracking-tight text-white sm:text-7xl lg:text-8xl"
        >
          <span className="bg-gradient-to-r from-white via-cyan-200 to-purple-300 bg-clip-text text-transparent drop-shadow-[0_0_32px_rgba(34,211,238,0.28)]">
            {FEST_CONFIG.festName}
          </span>
        </motion.h1>

        {/* Glowing Tagline */}
        <motion.div
          variants={fadeUpVariant}
          initial="hidden"
          animate="visible"
          custom={0.2}
          className="mt-4 inline-block"
        >
          <p className="font-display text-lg font-bold tracking-[0.28em] text-cyan-400 uppercase sm:text-2xl">
            {FEST_CONFIG.tagline}
          </p>
          <div className="mx-auto mt-2 h-[2px] w-48 bg-gradient-to-r from-transparent via-pink-500 to-transparent" />
        </motion.div>

        {/* Description */}
        <motion.p
          variants={fadeUpVariant}
          initial="hidden"
          animate="visible"
          custom={0.3}
          className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg"
        >
          Two electrifying days of competitive esports, 24-hour AI hackathons, combat
          robotics, zero-day cyber challenges, and synthwave culture inside a next-gen
          campus arena.
        </motion.p>

        {/* Dates & Venue Pill Row */}
        <motion.div
          variants={fadeUpVariant}
          initial="hidden"
          animate="visible"
          custom={0.38}
          className="mt-8 flex flex-wrap items-center justify-center gap-3 text-xs font-mono sm:text-sm"
        >
          <div className="glass-panel flex items-center gap-2 rounded-xl px-4 py-2.5 text-cyan-200">
            <Calendar className="h-4 w-4 text-cyan-400" />
            <span>{FEST_CONFIG.datesLabel}</span>
          </div>
          <div className="glass-panel flex items-center gap-2 rounded-xl px-4 py-2.5 text-purple-200">
            <MapPin className="h-4 w-4 text-purple-400" />
            <span>{FEST_CONFIG.venueShort}</span>
          </div>
          <div className="glass-panel flex items-center gap-2 rounded-xl px-4 py-2.5 text-pink-200">
            <Zap className="h-4 w-4 text-pink-400" />
            <span>PRIZE POOL {FEST_CONFIG.totalPrizePool}</span>
          </div>
        </motion.div>

        {/* CTAs */}
        <motion.div
          variants={fadeUpVariant}
          initial="hidden"
          animate="visible"
          custom={0.46}
          className="mt-10 flex flex-wrap items-center justify-center gap-4"
        >
          <MagneticButton variant="primary" onClick={onExploreEvents}>
            Explore Events
          </MagneticButton>
          <MagneticButton variant="secondary" onClick={onRegisterNow}>
            Register Now
          </MagneticButton>
        </motion.div>
      </div>

      {/* Scroll indicator */}
      <motion.a
        href="#schedule"
        aria-label="Scroll to schedule"
        animate={reduced ? undefined : { y: [0, 8, 0] }}
        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        className="absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 text-xs font-mono tracking-widest text-slate-400 hover:text-cyan-300"
      >
        <span>SCROLL</span>
        <ChevronDown className="h-5 w-5 text-cyan-400" />
      </motion.a>
    </section>
  );
}
