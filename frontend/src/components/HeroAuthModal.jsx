import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import ParticipantAuthPanel from "./ParticipantAuthPanel";

export default function HeroAuthModal() {
  const { heroAuthOpen, heroAuthMode, closeHeroAuthModal } = useAuth();

  if (!heroAuthOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={closeHeroAuthModal}
        className="fixed inset-0 z-[170] flex items-center justify-center overflow-y-auto bg-black/85 p-4 backdrop-blur-md"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 12 }}
          transition={{ duration: 0.2 }}
          onClick={(e) => e.stopPropagation()}
          data-lenis-prevent
          role="dialog"
          aria-modal="true"
          aria-label="VIBRANZA 2027 Participant Registration"
          className="hud-registration-shell w-full max-w-xl"
        >
          <div className="hud-registration-card cogni-popup-scroll relative max-h-[92vh] overflow-y-auto p-6 sm:p-8">
            <div className="hud-registration-frame-accent" aria-hidden="true" />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-6 left-0 flex flex-col gap-1.5 bg-black/75 px-1 py-1.5"
            >
              {[0, 1, 2, 3].map((dot) => (
                <span key={dot} className="block h-1 w-1 bg-white/80" />
              ))}
            </div>
            <button
              type="button"
              aria-label="Close registration modal"
              onClick={closeHeroAuthModal}
              className="absolute top-4 right-4 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-black/60 text-white/80 hover:border-[#00ff9c] hover:text-[#00ff9c]"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="relative z-10">
              <ParticipantAuthPanel
                initialMode={heroAuthMode}
                onContinueAction={closeHeroAuthModal}
                continueLabel="Continue to Event"
                allowTeacherLogin={false}
              />
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
