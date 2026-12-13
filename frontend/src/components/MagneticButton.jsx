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
    const x = (e.clientX - rect.left - rect.width / 2) * 0.14;
    const y = (e.clientY - rect.top - rect.height / 2) * 0.14;
    setOffset({ x, y });
  };

  const handleMouseLeave = () => setOffset({ x: 0, y: 0 });

  const styles = {
    primary:
      "bg-[#00ff9c] text-[#02120b] font-bold hover:bg-[#9dffd6] shadow-[0_0_22px_rgba(0,255,156,0.35)]",
    secondary:
      "bg-transparent text-white border border-[#00ff9c]/60 hover:bg-[#00ff9c]/15 hover:shadow-[0_0_20px_rgba(0,255,156,0.32)]",
    gold:
      "bg-gradient-to-br from-[#00ff9c] to-[#9dffd6] text-[#02120b] font-bold hover:brightness-105",
    ghost:
      "bg-white/5 text-white border border-white/15 hover:border-[#00ff9c]/60 hover:bg-white/10",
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
      className={`relative inline-flex items-center justify-center gap-2 rounded px-6 py-3 font-display text-xs tracking-widest uppercase transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-50 ${styles[variant] || styles.primary} ${className}`}
      {...props}
    >
      {children}
    </motion.button>
  );
}
