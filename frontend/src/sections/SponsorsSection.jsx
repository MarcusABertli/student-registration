import { motion } from "framer-motion";
import { Hexagon } from "lucide-react";
import { FEST_CONFIG } from "../utils/festConfig";
import { fadeUpVariant } from "../utils/animations";

export default function SponsorsSection() {
  const repeated = [...FEST_CONFIG.sponsors, ...FEST_CONFIG.sponsors];

  return (
    <section id="sponsors" className="relative z-10 py-20 overflow-hidden">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          variants={fadeUpVariant}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          className="mb-10 text-center"
        >
          <p className="font-mono text-xs font-semibold tracking-[0.28em] text-pink-400 uppercase">
            04 // ARENA PARTNERS
          </p>
          <h2 className="mt-3 font-display text-3xl font-extrabold text-white sm:text-4xl">
            POWERED BY <span className="text-cyan-400">INDUSTRY ALLIES</span>
          </h2>
        </motion.div>
      </div>

      {/* Infinite Animated Carousel */}
      <div className="relative border-y border-white/10 bg-white/[0.02] py-8">
        <div className="animate-marquee gap-6 px-3">
          {repeated.map((sponsor, idx) => (
            <div
              key={`${sponsor.name}-${idx}`}
              className="glass-panel flex min-w-[240px] items-center gap-3.5 rounded-2xl px-6 py-4 transition hover:border-cyan-400/50"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-purple-400/40 bg-purple-500/15">
                <Hexagon className="h-5 w-5 text-cyan-300" />
              </div>
              <div>
                <p className="font-display text-sm font-bold tracking-wider text-white">
                  {sponsor.name}
                </p>
                <p className="font-mono text-[10px] tracking-wider text-slate-400 uppercase">
                  {sponsor.tier}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
