import { useRef } from "react";

export default function ShowcaseFlairButton({ direction, onClick, label }) {
  const flairRef = useRef(null);

  const updateOrigin = (e) => {
    const flair = flairRef.current;
    if (!flair) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    flair.style.transformOrigin = `${x.toFixed(1)}% ${y.toFixed(1)}%`;
  };

  return (
    <button
      type="button"
      onClick={onClick}
      onMouseEnter={updateOrigin}
      onMouseMove={updateOrigin}
      aria-label={label}
      className="gsap-stroke-btn"
    >
      <span ref={flairRef} className="gsap-btn-flair" aria-hidden="true" />
      {direction === "prev" ? (
        <svg viewBox="0 0 26 12" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
          <path d="M25 6H2M2 6L7 1M2 6L7 11" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ) : (
        <svg viewBox="0 0 26 12" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
          <path d="M1 6H24M24 6L19 1M24 6L19 11" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
    </button>
  );
}
