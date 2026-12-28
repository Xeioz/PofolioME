import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

interface Burst {
  id: number;
  x: number;
  y: number;
}

const COLORS = ["#F58216", "#F8BE43", "#2E52B2", "#66B46C", "#EF6B5B", "#38BDF8"];
const ANGLES = [0, 60, 120, 180, 240, 300];

export function ClickSparkleBurst() {
  const [bursts, setBursts] = useState<Burst[]>([]);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    let nextId = 1;
    const onPointerDown = (e: PointerEvent) => {
      const id = nextId++;
      setBursts((prev) => [...prev.slice(-6), { id, x: e.clientX, y: e.clientY }]);
      window.setTimeout(() => {
        setBursts((prev) => prev.filter((b) => b.id !== id));
      }, 560);
    };

    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    return () => window.removeEventListener("pointerdown", onPointerDown);
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[120] overflow-hidden"
    >
      <AnimatePresence>
        {bursts.map((burst) => (
          <div
            key={burst.id}
            className="absolute"
            style={{ left: burst.x, top: burst.y }}
          >
            {/* Expanding soft clay ring */}
            <motion.span
              initial={{ scale: 0.2, opacity: 0.7 }}
              animate={{ scale: 1.9, opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45, ease: "easeOut" }}
              className="absolute -top-3 -left-3 h-6 w-6 rounded-full border-2 border-[#F58216]/70"
            />
            {/* 6 radiating clay sparkles */}
            {ANGLES.map((deg, idx) => {
              const rad = (deg * Math.PI) / 180;
              const dist = 24 + (idx % 2) * 10;
              return (
                <motion.span
                  key={deg}
                  initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
                  animate={{
                    x: Math.cos(rad) * dist,
                    y: Math.sin(rad) * dist,
                    scale: 0,
                    opacity: 0,
                  }}
                  transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute -top-1 -left-1 h-2 w-2 rounded-full"
                  style={{ backgroundColor: COLORS[idx % COLORS.length] }}
                />
              );
            })}
          </div>
        ))}
      </AnimatePresence>
    </div>
  );
}
