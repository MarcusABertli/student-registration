import { useEffect, useRef } from "react";
import { subscribeScroll } from "../utils/animations";

export default function ScrollProgress() {
  const barRef = useRef(null);

  useEffect(() => {
    return subscribeScroll(({ progress }) => {
      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${progress.toFixed(4)})`;
      }
    });
  }, []);

  return (
    <div
      ref={barRef}
      style={{ transform: "scaleX(0)" }}
      className="vb27-chrome-hidden fixed top-0 left-0 right-0 z-[150] h-[3px] origin-left bg-gradient-to-r from-[#00b473] via-[#00ff9c] to-[#fac738] shadow-[0_0_12px_rgba(0,255,156,0.75)] transition-opacity duration-300"
    />
  );
}
