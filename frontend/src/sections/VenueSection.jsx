import { motion } from "framer-motion";
import { Compass, ExternalLink, MapPin, Navigation } from "lucide-react";
import { FEST_CONFIG } from "../utils/festConfig";
import { fadeUpVariant } from "../utils/animations";

export default function VenueSection() {
  const mapQuery = encodeURIComponent(`${FEST_CONFIG.collegeName} Kerala`);

  return (
    <section id="venue" className="relative z-10 mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <motion.div
        variants={fadeUpVariant}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.2 }}
        className="mb-12 text-center"
      >
        <p className="font-mono text-xs font-semibold tracking-[0.28em] text-cyan-400 uppercase">
          05 // ARENA COORDINATES
        </p>
        <h2 className="mt-3 font-display text-3xl font-extrabold text-white sm:text-5xl">
          HOST CAMPUS &amp; <span className="text-purple-400">VENUE</span>
        </h2>
      </motion.div>

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Campus Visual Showcase using uploaded photos */}
        <motion.div
          variants={fadeUpVariant}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          className="glass-panel overflow-hidden rounded-3xl p-4"
        >
          <div className="relative h-64 overflow-hidden rounded-2xl sm:h-72">
            <img
              src={FEST_CONFIG.campusImages.main}
              alt={`${FEST_CONFIG.collegeName} Main Campus`}
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#080B14] via-transparent to-transparent" />
            <span className="absolute bottom-4 left-4 rounded-full border border-cyan-400/50 bg-slate-950/80 px-3 py-1 font-mono text-[11px] font-bold text-cyan-300 backdrop-blur-md">
              OFFICIAL HOST ARENA
            </span>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-4">
            <div className="overflow-hidden rounded-2xl border border-white/10">
              <img
                src={FEST_CONFIG.campusImages.portico}
                alt="Campus Main Entrance"
                className="h-32 w-full object-cover transition duration-500 hover:scale-105"
              />
            </div>
            <div className="overflow-hidden rounded-2xl border border-white/10">
              <img
                src={FEST_CONFIG.campusImages.sign}
                alt="Christ College Facade"
                className="h-32 w-full object-cover transition duration-500 hover:scale-105"
              />
            </div>
          </div>
        </motion.div>

        {/* Venue Details + Interactive Map Placeholder */}
        <motion.div
          variants={fadeUpVariant}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          custom={0.12}
          className="glass-panel flex flex-col justify-between rounded-3xl p-7 sm:p-8"
        >
          <div className="space-y-5">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-purple-400/40 bg-purple-500/15">
                <MapPin className="h-6 w-6 text-purple-300" />
              </div>
              <div>
                <p className="font-mono text-xs tracking-widest text-cyan-400 uppercase">
                  College Venue
                </p>
                <h3 className="mt-1 font-display text-2xl font-extrabold text-white">
                  {FEST_CONFIG.collegeName}
                </h3>
                <p className="mt-1 text-sm text-slate-300">{FEST_CONFIG.address}</p>
              </div>
            </div>

            {/* Cyber Map Radar Placeholder */}
            <div className="relative overflow-hidden rounded-2xl border border-cyan-400/30 bg-[#070B15] p-6">
              <div
                aria-hidden="true"
                className="cyber-grid-bg pointer-events-none absolute inset-0 opacity-70"
              />
              <div className="relative z-10 flex flex-col items-center justify-center py-8 text-center">
                <div className="relative flex h-16 w-16 items-center justify-center rounded-full border border-cyan-400/50 bg-cyan-500/15 shadow-neon-cyan">
                  <Compass className="h-8 w-8 text-cyan-300" />
                </div>
                <p className="mt-4 font-display text-base font-bold text-white">
                  ARENA NAVIGATION BEACON
                </p>
                <p className="mt-1 max-w-sm text-xs text-slate-400">
                  Check-in gates open at 08:30 AM on both days. Carry your college ID and
                  QR PDF pass for rapid scanner entry.
                </p>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${mapQuery}`}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-5 inline-flex items-center gap-2 rounded-xl border border-cyan-400/50 bg-cyan-400/15 px-5 py-2.5 font-mono text-xs font-bold tracking-wider text-cyan-200 uppercase transition hover:bg-cyan-400 hover:text-slate-950"
                >
                  <Navigation className="h-4 w-4" />
                  Open in Maps
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-3 gap-3 border-t border-white/10 pt-5 text-center">
            <div>
              <p className="font-mono text-[10px] text-slate-400 uppercase">Gates Open</p>
              <p className="mt-1 font-display text-sm font-bold text-white">08:30 AM</p>
            </div>
            <div>
              <p className="font-mono text-[10px] text-slate-400 uppercase">Arena Wi-Fi</p>
              <p className="mt-1 font-display text-sm font-bold text-cyan-300">1 Gbps LAN</p>
            </div>
            <div>
              <p className="font-mono text-[10px] text-slate-400 uppercase">Parking</p>
              <p className="mt-1 font-display text-sm font-bold text-white">Available</p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
