import { useEffect, useMemo, useRef } from "react";

interface StudioBackdropProps {
  nightMode: boolean;
}

interface SparkleSpec {
  id: number;
  x: number;
  y: number;
  size: number;
  delay: number;
  duration: number;
  kind: "star" | "dot" | "ring";
  dayColor: string;
  nightColor: string;
}

export function StudioBackdrop({ nightMode }: StudioBackdropProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Twinkling 4-point clay stars & soft decorative motes distributed cleanly across viewport
  const sparkles = useMemo<SparkleSpec[]>(() => {
    const items: SparkleSpec[] = [];
    const dayPalette = ["#F58216", "#F8BE43", "#2E52B2", "#E67E5E", "#66B46C"];
    const nightPalette = ["#FFF4D4", "#F8BE43", "#8BB5FF", "#FFD280", "#E2ECFF"];

    // Deterministic pseudo-random distribution so layout never flickers on re-render
    let seed = 4219;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let i = 0; i < 42; i++) {
      const rKind = rand();
      items.push({
        id: i,
        x: 3 + rand() * 94,
        y: 3 + rand() * 94,
        size: rKind < 0.45 ? 10 + rand() * 10 : 4 + rand() * 6,
        delay: rand() * 4.5,
        duration: 2.2 + rand() * 3.4,
        kind: rKind < 0.48 ? "star" : rKind < 0.82 ? "dot" : "ring",
        dayColor: dayPalette[i % dayPalette.length],
        nightColor: nightPalette[i % nightPalette.length],
      });
    }
    return items;
  }, []);

  // Smooth Canvas layer for fine blinking starfield & gentle drifting dust motes + occasional shooting star
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let rafId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const particles = Array.from({ length: 68 }, (_, i) => ({
      x: ((i * 197.3) % 100) * 0.01,
      y: ((i * 311.7) % 100) * 0.01,
      r: 1.1 + (i % 5) * 0.55,
      speedY: 0.000018 + (i % 4) * 0.00001,
      phase: i * 0.85,
      twinkleSpeed: 1.4 + (i % 6) * 0.45,
      tint: i % 3,
    }));

    let shootingStar = {
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      life: 0,
      nextAt: 4.5,
    };

    const startTime = performance.now();

    const draw = (now: number) => {
      const t = (now - startTime) * 0.001;
      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        const py = prefersReduced ? p.y : (p.y - t * p.speedY + 10) % 1;
        const px = p.x * width;
        const yPos = py * height;
        const alphaBase = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(t * p.twinkleSpeed + p.phase));

        if (nightMode) {
          const colors = [
            `rgba(255, 245, 214, ${alphaBase * 0.85})`,
            `rgba(248, 190, 67, ${alphaBase * 0.8})`,
            `rgba(147, 187, 255, ${alphaBase * 0.75})`,
          ];
          ctx.fillStyle = colors[p.tint];
        } else {
          const colors = [
            `rgba(245, 130, 22, ${alphaBase * 0.34})`,
            `rgba(232, 165, 36, ${alphaBase * 0.42})`,
            `rgba(46, 82, 178, ${alphaBase * 0.26})`,
          ];
          ctx.fillStyle = colors[p.tint];
        }

        ctx.beginPath();
        ctx.arc(px, yPos, p.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Gentle occasional shooting star in Night Mode (or warm gold sparkle streak in Day Mode)
      if (!prefersReduced) {
        if (!shootingStar.active && t > shootingStar.nextAt) {
          shootingStar = {
            active: true,
            x: width * (0.2 + Math.random() * 0.55),
            y: height * (0.06 + Math.random() * 0.25),
            vx: 460,
            vy: 190,
            life: 0,
            nextAt: t + 7 + Math.random() * 7,
          };
        }

        if (shootingStar.active) {
          shootingStar.life += 0.022;
          const sx = shootingStar.x + shootingStar.vx * shootingStar.life;
          const sy = shootingStar.y + shootingStar.vy * shootingStar.life;
          const fade = Math.sin(Math.min(1, shootingStar.life) * Math.PI);

          const grad = ctx.createLinearGradient(sx, sy, sx - 90, sy - 38);
          grad.addColorStop(
            0,
            nightMode
              ? `rgba(255, 240, 196, ${fade * 0.85})`
              : `rgba(245, 130, 22, ${fade * 0.35})`
          );
          grad.addColorStop(1, "rgba(255, 255, 255, 0)");

          ctx.strokeStyle = grad;
          ctx.lineWidth = nightMode ? 2 : 1.5;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(sx - 90, sy - 38);
          ctx.stroke();

          if (shootingStar.life >= 1) {
            shootingStar.active = false;
          }
        }
      }

      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    rafId = window.requestAnimationFrame(draw);

    return () => {
      window.removeEventListener("resize", resize);
      window.cancelAnimationFrame(rafId);
    };
  }, [nightMode]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Subtle warm ambient studio orbs */}
      <div
        className={`absolute -top-24 -left-24 h-[460px] w-[460px] rounded-full blur-3xl transition-colors duration-700 ${
          nightMode ? "bg-[#2E52B2]/18" : "bg-[#F8BE43]/22"
        }`}
      />
      <div
        className={`absolute top-[22%] -right-28 h-[520px] w-[520px] rounded-full blur-3xl transition-colors duration-700 ${
          nightMode ? "bg-[#F58216]/14" : "bg-[#F58216]/14"
        }`}
      />
      <div
        className={`absolute bottom-[-120px] left-[32%] h-[420px] w-[420px] rounded-full blur-3xl transition-colors duration-700 ${
          nightMode ? "bg-[#5B78BA]/14" : "bg-[#FCE3A2]/35"
        }`}
      />

      {/* Blinking Canvas Starfield & Drift Motes */}
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />

      {/* Crisp Twinkling Clay 4-Point Stars & Studio Accents */}
      {sparkles.map((sp) => {
        const color = nightMode ? sp.nightColor : sp.dayColor;
        const opacity = nightMode ? 0.8 : 0.42;
        return (
          <span
            key={sp.id}
            className="studio-twinkle absolute"
            style={{
              left: `${sp.x}%`,
              top: `${sp.y}%`,
              animationDelay: `${sp.delay}s`,
              animationDuration: `${sp.duration}s`,
              opacity,
            }}
          >
            {sp.kind === "star" ? (
              <svg
                width={sp.size}
                height={sp.size}
                viewBox="0 0 24 24"
                fill={color}
              >
                <path d="M12 1.5L14.3 9.7L22.5 12L14.3 14.3L12 22.5L9.7 14.3L1.5 12L9.7 9.7L12 1.5Z" />
              </svg>
            ) : sp.kind === "ring" ? (
              <span
                className="block rounded-full border-2"
                style={{
                  width: sp.size + 2,
                  height: sp.size + 2,
                  borderColor: color,
                }}
              />
            ) : (
              <span
                className="block rounded-full"
                style={{
                  width: sp.size,
                  height: sp.size,
                  backgroundColor: color,
                }}
              />
            )}
          </span>
        );
      })}
    </div>
  );
}
