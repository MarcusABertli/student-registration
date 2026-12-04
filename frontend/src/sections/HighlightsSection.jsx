import { motion } from "framer-motion";
import { Code2, Gamepad2, Lightbulb, Sparkles, Trophy } from "lucide-react";
import { FEST_CONFIG } from "../utils/festConfig";
import { fadeUpVariant, staggerContainer, scaleRevealVariant } from "../utils/animations";

const ICONS = {
  tech: Code2,
  esports: Gamepad2,
  workshops: Lightbulb,
  entertainment: Sparkles,
};

const ACCENT_CLASSES = {
  cyan: "border-cyan-400/35 hover:border-cyan-400 text-cyan-300",
  purple: "border-purple-400/35 hover:border-purple-400 text-purple-300",
  blue: "border-blue-400/35 hover:border-blue-400 text-blue-300",
  magenta: "border-pink-400/35 hover:border-pink-400 text-pink-300",
};

export default function HighlightsSection({ onExploreEvents }) {
  return (
    <section id="highlights" className="relative z-10 mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <motion.div
        variants={fadeUpVariant}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.2 }}
        className="mb-12 flex flex-col items-start justify-between gap-6 md:flex-row md:items-end"
      >
        <div>
          <p className="font-mono text-xs font-semibold tracking-[0.28em] text-cyan-400 uppercase">
            03 // FESTIVAL HIGHLIGHTS
          </p>
          <h2 className="mt-3 font-display text-3xl font-extrabold text-white sm:text-5xl">
            BUILT FOR <span className="text-purple-400">MAXIMUM IMPACT</span>
          </h2>
        </div>

        {/* Configurable Prize Pool Banner */}
        <div className="glass-panel-glow flex items-center gap-4 rounded-2xl px-6 py-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-500/15 border border-amber-400/50">
            <Trophy className="h-6 w-6 text-amber-300" />
          </div>
          <div>
            <span className="block font-mono text-[11px] tracking-widest text-amber-300 uppercase">
              Total Prize Pool
            </span>
            <span className="font-display text-2xl font-black text-white">
              {FEST_CONFIG.totalPrizePool}
            </span>
          </div>
        </div>
      </motion.div>

      <motion.div
        variants={staggerContainer}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.15 }}
        className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4"
      >
        {FEST_CONFIG.highlights.map((item) => {
          const Icon = ICONS[item.id] || Sparkles;
          const accent = ACCENT_CLASSES[item.accent] || ACCENT_CLASSES.cyan;
          return (
            <motion.div
              key={item.id}
              variants={scaleRevealVariant}
              className={`glass-panel group rounded-2xl p-6 transition-all duration-300 ${accent}`}
            >
              <div className="flex items-center justify-between">
                <Icon className="h-7 w-7" />
                <span className="font-mono text-[10px] tracking-wider text-slate-400 uppercase">
                  {item.metric}
                </span>
              </div>
              <h3 className="mt-5 font-display text-lg font-bold text-white">
                {item.title}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-400">
                {item.description}
              </p>
              <button
                type="button"
                onClick={onExploreEvents}
                className="mt-5 font-mono text-[11px] font-bold tracking-wider uppercase text-cyan-300 hover:underline"
              >
                Explore Lineup →
              </button>
            </motion.div>
          );
        })}
      </motion.div>
    </section>
  );
}
