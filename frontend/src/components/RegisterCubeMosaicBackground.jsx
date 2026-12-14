import { useEffect, useMemo, useRef, useState } from "react";
import { prefersReducedMotion } from "../utils/animations";

const FRONT_IMAGE = "/images/fest/register-doom.jpg";
const BACK_IMAGE = "/images/fest/register-ironman.jpg";
const IMAGE_ASPECT = 16 / 9;

function computeGridMetrics(vw, vh) {
  const safeW = Math.max(vw || 1280, 320);
  const safeH = Math.max(vh || 720, 480);
  const targetSize = safeW < 640 ? 64 : safeW < 1024 ? 76 : 86;
  const cols = Math.min(18, Math.max(6, Math.round(safeW / targetSize)));
  const rows = Math.min(11, Math.max(8, Math.round(safeH / targetSize)));
  const tileW = safeW / cols;
  const tileH = safeH / rows;
  const depth = Math.round(Math.min(tileW, tileH) * 0.42);

  // Compute object-fit: cover dimensions so every cube maps seamlessly across the full frame
  let coverW = safeW;
  let coverH = safeW / IMAGE_ASPECT;
  if (coverH < safeH) {
    coverH = safeH;
    coverW = safeH * IMAGE_ASPECT;
  }
  const offsetX = (safeW - coverW) / 2;
  const offsetY = (safeH - coverH) / 2;

  return {
    vw: safeW,
    vh: safeH,
    cols,
    rows,
    tileW,
    tileH,
    depth,
    coverW,
    coverH,
    offsetX,
    offsetY,
  };
}

/**
 * Full-viewport interactive 3D small-cube mosaic background.
 * Cubes lift/hover and slip 180deg from Image 1 (Doom) to Image 2 (Iron Man)
 * cleanly around the moving pointer via direct DOM transforms in RAF.
 */
export default function RegisterCubeMosaicBackground() {
  const reduced = prefersReducedMotion();
  const [viewport, setViewport] = useState(() =>
    typeof window === "undefined"
      ? { w: 1440, h: 900 }
      : { w: window.innerWidth, h: window.innerHeight }
  );

  const cubeRefs = useRef([]);
  const wallRefs = useRef([]);

  const metrics = useMemo(
    () => computeGridMetrics(viewport.w, viewport.h),
    [viewport.w, viewport.h]
  );

  const cubes = useMemo(() => {
    const list = [];
    for (let r = 0; r < metrics.rows; r += 1) {
      for (let c = 0; c < metrics.cols; c += 1) {
        const x = c * metrics.tileW;
        const y = r * metrics.tileH;
        list.push({
          id: r * metrics.cols + c,
          cx: x + metrics.tileW / 2,
          cy: y + metrics.tileH / 2,
          bgPosX: `${(metrics.offsetX - x).toFixed(2)}px`,
          bgPosY: `${(metrics.offsetY - y).toFixed(2)}px`,
        });
      }
    }
    return list;
  }, [metrics]);

  useEffect(() => {
    const onResize = () => {
      setViewport({ w: window.innerWidth, h: window.innerHeight });
    };
    window.addEventListener("resize", onResize, { passive: true });
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    if (reduced || !cubes.length) return undefined;

    const states = cubes.map(() => ({
      rotY: 0,
      rotX: 0,
      tiltY: 0,
      liftZ: 0,
      holdUntil: 0,
      lastProgress: -1,
    }));

    const pointer = { x: -9999, y: -9999, inside: false };
    const radius = Math.max(metrics.tileW, metrics.tileH) * 2.6;
    let rafId = 0;
    let prevTime = performance.now();

    const triggerWaveAt = (px, py) => {
      const now = performance.now();
      pointer.x = px;
      pointer.y = py;
      pointer.inside = true;

      for (let i = 0; i < cubes.length; i += 1) {
        const cube = cubes[i];
        const dx = cube.cx - px;
        const dy = cube.cy - py;
        const dist = Math.hypot(dx, dy);
        if (dist <= radius * 0.78) {
          const proximity = 1 - dist / (radius * 0.78);
          const stagger = (1 - proximity) * 70;
          states[i].holdUntil = Math.max(
            states[i].holdUntil,
            now + 750 + proximity * 650 + stagger
          );
        }
      }
      if (!rafId) {
        prevTime = now;
        rafId = requestAnimationFrame(tick);
      }
    };

    const onPointerMove = (e) => {
      triggerWaveAt(e.clientX, e.clientY);
    };

    const onPointerLeave = () => {
      pointer.inside = false;
      pointer.x = -9999;
      pointer.y = -9999;
      if (!rafId) {
        prevTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    function tick(now) {
      const dt = Math.min(0.05, Math.max(0.008, (now - prevTime) / 1000));
      prevTime = now;
      const damp = 1 - Math.exp(-dt * 9.5);
      let anyMoving = false;

      for (let i = 0; i < cubes.length; i += 1) {
        const el = cubeRefs.current[i];
        if (!el) continue;

        const st = states[i];
        const cube = cubes[i];
        const isHeld = now < st.holdUntil;
        const targetRotY = isHeld ? 180 : 0;

        let targetLiftZ = isHeld ? 20 : 0;
        let targetRotX = 0;
        let targetTiltY = 0;

        if (pointer.inside) {
          const dx = pointer.x - cube.cx;
          const dy = pointer.y - cube.cy;
          const dist = Math.hypot(dx, dy);
          if (dist < radius) {
            const p = 1 - dist / radius;
            targetLiftZ = Math.max(targetLiftZ, 38 * p);
            targetRotX = (-dy / radius) * 18 * p;
            targetTiltY = (dx / radius) * 14 * p;
          }
        }

        st.rotY += (targetRotY - st.rotY) * damp;
        st.rotX += (targetRotX - st.rotX) * damp;
        st.tiltY += (targetTiltY - st.tiltY) * damp;
        st.liftZ += (targetLiftZ - st.liftZ) * damp;

        const stillSettling =
          isHeld ||
          Math.abs(targetRotY - st.rotY) > 0.25 ||
          Math.abs(targetLiftZ - st.liftZ) > 0.2 ||
          Math.abs(targetRotX - st.rotX) > 0.15 ||
          Math.abs(targetTiltY - st.tiltY) > 0.15;

        if (stillSettling) {
          anyMoving = true;
          const finalRotY = st.rotY + st.tiltY;
          el.style.transform = `translate3d(0, 0, ${st.liftZ.toFixed(1)}px) rotateX(${st.rotX.toFixed(2)}deg) rotateY(${finalRotY.toFixed(2)}deg)`;

          const flipProgress = Math.min(1, Math.max(0, st.rotY / 180));
          const wallEl = wallRefs.current[i];
          if (wallEl && Math.abs(flipProgress - st.lastProgress) > 0.04) {
            st.lastProgress = flipProgress;
            wallEl.style.opacity = flipProgress > 0.08 ? "1" : "0.45";
            wallEl.dataset.flipped = flipProgress > 0.5 ? "1" : "0";
          }
        } else if (st.rotY !== targetRotY || st.liftZ !== 0 || st.rotX !== 0 || st.tiltY !== 0) {
          st.rotY = targetRotY;
          st.liftZ = 0;
          st.rotX = 0;
          st.tiltY = 0;
          el.style.transform = "translate3d(0, 0, 0px) rotateX(0deg) rotateY(0deg)";
        }
      }

      if (anyMoving) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    }

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerMove, { passive: true });
    document.addEventListener("mouseleave", onPointerLeave);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerMove);
      document.removeEventListener("mouseleave", onPointerLeave);
    };
  }, [cubes, metrics.tileW, metrics.tileH, reduced]);

  const halfDepth = Math.max(8, Math.round(metrics.depth / 2));
  const bgSize = `${metrics.coverW.toFixed(2)}px ${metrics.coverH.toFixed(2)}px`;

  if (reduced) {
    return (
      <div
        className="fixed inset-0 z-0 overflow-hidden bg-[#020504]"
        aria-hidden="true"
      >
        <img
          src={FRONT_IMAGE}
          alt=""
          className="h-full w-full object-cover opacity-80"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 50% 48%, rgba(2,6,4,0.68) 0%, rgba(2,6,4,0.34) 68%, rgba(2,6,4,0.72) 100%)",
          }}
        />
      </div>
    );
  }

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#020504] select-none"
      style={{ perspective: "1300px" }}
      aria-hidden="true"
    >
      <div
        className="grid h-full w-full"
        style={{
          gridTemplateColumns: `repeat(${metrics.cols}, minmax(0, 1fr))`,
          gridTemplateRows: `repeat(${metrics.rows}, minmax(0, 1fr))`,
          transformStyle: "preserve-3d",
        }}
      >
        {cubes.map((cube, idx) => (
          <div
            key={cube.id}
            className="relative h-full w-full"
            style={{ transformStyle: "preserve-3d" }}
          >
            <div
              ref={(el) => {
                cubeRefs.current[idx] = el;
              }}
              className="relative h-full w-full will-change-transform"
              style={{
                transformStyle: "preserve-3d",
                transform: "translate3d(0, 0, 0px) rotateX(0deg) rotateY(0deg)",
              }}
            >
              {/* Front Face: Doctor Doom */}
              <div
                className="absolute inset-0 border border-[#00ff9c]/14"
                style={{
                  backfaceVisibility: "hidden",
                  WebkitBackfaceVisibility: "hidden",
                  transform: `translateZ(${halfDepth}px)`,
                  backgroundImage: `url('${FRONT_IMAGE}')`,
                  backgroundSize: bgSize,
                  backgroundPosition: `${cube.bgPosX} ${cube.bgPosY}`,
                  backgroundRepeat: "no-repeat",
                }}
              />

              {/* Back Face: Iron Man */}
              <div
                className="absolute inset-0 border border-[#f59e0b]/28"
                style={{
                  backfaceVisibility: "hidden",
                  WebkitBackfaceVisibility: "hidden",
                  transform: `rotateY(180deg) translateZ(${halfDepth}px)`,
                  backgroundImage: `url('${BACK_IMAGE}')`,
                  backgroundSize: bgSize,
                  backgroundPosition: `${cube.bgPosX} ${cube.bgPosY}`,
                  backgroundRepeat: "no-repeat",
                }}
              />

              {/* Right & Left 3D Cube Walls for Solid Depth While Turning */}
              <div
                ref={(el) => {
                  wallRefs.current[idx] = el;
                }}
                className="register-cube-walls"
                style={{ opacity: 0.45, transformStyle: "preserve-3d" }}
              >
                <span
                  className="register-cube-wall register-cube-wall--right"
                  style={{
                    width: `${halfDepth * 2}px`,
                    height: "100%",
                    right: `-${halfDepth}px`,
                    transform: "rotateY(90deg)",
                  }}
                />
                <span
                  className="register-cube-wall register-cube-wall--left"
                  style={{
                    width: `${halfDepth * 2}px`,
                    height: "100%",
                    left: `-${halfDepth}px`,
                    transform: "rotateY(-90deg)",
                  }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Keep left portrait bright & vivid while right side supports readable form contrast */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(90deg, rgba(2, 6, 5, 0.08) 0%, rgba(2, 6, 5, 0.24) 48%, rgba(2, 6, 5, 0.72) 82%, rgba(2, 6, 5, 0.82) 100%)",
        }}
      />
    </div>
  );
}
