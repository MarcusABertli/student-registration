import { motion, useScroll, useSpring } from "framer-motion";

export default function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <motion.div
      style={{ scaleX }}
      className="vb27-chrome-hidden fixed top-0 left-0 right-0 z-[150] h-[3px] origin-left bg-gradient-to-r from-[#00b473] via-[#00ff9c] to-[#fac738] shadow-[0_0_12px_rgba(0,255,156,0.75)] transition-opacity duration-300"
    />
  );
}
