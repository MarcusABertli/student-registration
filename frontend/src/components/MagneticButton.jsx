import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { prefersReducedMotion } from "../utils/animations";

export default function MagneticButton({
  children,
  variant = "primary",
  className = "",
  onClick,
  type = "button",
  disabled = false,
  ...props
}) {
  const ref = useRef(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const reduced = prefersReducedMotion();

  const handleMouseMove = (e) => {
    if (reduced || disabled || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const x = (e.clientX - rect.left - rect.width / 2) * 0.16;
    const y = (e.clientY - rect.top - rect.height / 2) * 0.16;
    setOffset({ x, y });
  };

  const handleMouseLeave = () => setOffset({ x: 0, y: 0 });

  const styles = {
    primary:
      "bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600 text-slate-950 font-bold shadow-neon-cyan hover:shadow-[0_0_34px_rgba(34,211,238,0.55)]",
    secondary:
      "bg-slate-900/75 text-cyan-300 border border-cyan-400/50 hover:border-cyan-300 hover:bg-cyan-500/10 shadow-[0_0_20px_rgba(34,211,238,0.16)]",
    purple:
      "bg-gradient-to-r from-purple-600 to-pink-500 text-white font-bold shadow-neon-purple hover:shadow-[0_0_34px_rgba(236,72,153,0.5)]",
    ghost:
      "bg-white/5 text-slate-200 border border-white/15 hover:border-purple-400/50 hover:bg-white/10",
  };

  return (
    <motion.button
      ref={ref}
      type={type}
      disabled={disabled}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      animate={reduced ? undefined : { x: offset.x, y: offset.y }}
      whileTap={reduced || disabled ? undefined : { scale: 0.97 }}
      transition={{ type: "spring", stiffness: 320, damping: 20 }}
      className={`relative inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm tracking-wider uppercase transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed ${styles[variant]} ${className}`}
      {...props}
    >
      {children}
    </motion.button>
  );
}
