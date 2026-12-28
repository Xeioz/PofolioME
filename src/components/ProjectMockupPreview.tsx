import { Box, QrCode, ShoppingBag, Sparkles } from "lucide-react";

interface ProjectMockupPreviewProps {
  projectId: string;
  accent: string;
  previewImage?: string;
  title?: string;
}

export function ProjectMockupPreview({
  projectId,
  accent,
  previewImage,
  title,
}: ProjectMockupPreviewProps) {
  if (previewImage) {
    return (
      <div className="relative h-44 w-full overflow-hidden rounded-2xl bg-[var(--studio-bg-soft)]">
        <img
          src={previewImage}
          alt={title ? `${title} preview` : "Project preview"}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
      </div>
    );
  }
  if (projectId === "senn-ecommerce") {
    return (
      <div className="relative h-40 w-full overflow-hidden rounded-2xl bg-gradient-to-br from-[#F7E8D4] via-[#FBF4E8] to-[#F3D9BA] p-4 dark:from-[#262E43] dark:via-[#1E2639] dark:to-[#2A2633]">
        <div className="flex items-center justify-between text-[10px] font-extrabold tracking-[0.16em] text-[#1B2436]/75 uppercase dark:text-[#F7F1E5]/75">
          <span>SENN // FALL &apos;26</span>
          <span className="rounded-full bg-[#F58216] px-2 py-0.5 text-[9px] text-white">
            4 PORTALS
          </span>
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2.5">
          <div className="rounded-xl bg-white/85 p-2 shadow-sm transition-transform duration-300 group-hover:-translate-y-1 dark:bg-[#1B2335]">
            <div className="h-12 rounded-lg bg-gradient-to-br from-[#C87D55] to-[#8C4D32]" />
            <div className="mt-1.5 h-1.5 w-3/4 rounded bg-[#1B2436]/25 dark:bg-white/25" />
            <div className="mt-1 h-1.5 w-1/2 rounded bg-[#F58216]/60" />
          </div>
          <div className="rounded-xl bg-white/85 p-2 shadow-sm transition-transform duration-300 group-hover:-translate-y-1.5 dark:bg-[#1B2335]">
            <div className="flex h-12 items-center justify-center rounded-lg bg-gradient-to-br from-[#2B3447] to-[#171C29] text-[#F8BE43]">
              <ShoppingBag className="h-5 w-5" />
            </div>
            <div className="mt-1.5 h-1.5 w-4/5 rounded bg-[#1B2436]/25 dark:bg-white/25" />
            <div className="mt-1 h-1.5 w-1/2 rounded bg-[#22A06B]/60" />
          </div>
          <div className="rounded-xl bg-white/85 p-2 shadow-sm transition-transform duration-300 group-hover:-translate-y-1 dark:bg-[#1B2335]">
            <div className="h-12 rounded-lg bg-gradient-to-br from-[#E6D5BE] to-[#BFA686]" />
            <div className="mt-1.5 h-1.5 w-2/3 rounded bg-[#1B2436]/25 dark:bg-white/25" />
            <div className="mt-1 h-1.5 w-1/2 rounded bg-[#2E52B2]/60" />
          </div>
        </div>
      </div>
    );
  }

  if (projectId === "attendance-desk") {
    return (
      <div className="relative h-40 w-full overflow-hidden rounded-2xl bg-gradient-to-br from-[#DDE8FA] via-[#EEF4FE] to-[#D4E2FA] p-4 dark:from-[#1D2842] dark:via-[#1B2338] dark:to-[#223154]">
        <div className="flex items-center justify-between text-[10px] font-extrabold tracking-[0.14em] text-[#2E52B2] uppercase dark:text-[#8BB0FF]">
          <span>QR CLASSROOM SCANNER</span>
          <span className="rounded-full bg-[#22A06B] px-2 py-0.5 text-[9px] text-white">
            OFFLINE READY
          </span>
        </div>
        <div className="mt-3 flex items-center gap-3">
          <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-white shadow-sm transition-transform duration-300 group-hover:rotate-3 dark:bg-[#161E31]">
            <QrCode className="h-11 w-11 text-[#2E52B2] dark:text-[#8BB0FF]" />
          </div>
          <div className="flex-1 space-y-2">
            {[
              { label: "BSIT-3A · Present", pct: "92%", col: "#22A06B" },
              { label: "CSV / Excel Export", pct: "1-Click", col: "#2E52B2" },
            ].map((row) => (
              <div
                key={row.label}
                className="flex items-center justify-between rounded-xl bg-white/85 px-3 py-2 text-[11px] font-bold text-[#1B2436] shadow-xs dark:bg-[#161E31] dark:text-[#F7F1E5]"
              >
                <span>{row.label}</span>
                <span style={{ color: row.col }}>{row.pct}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (projectId === "clay-portfolio") {
    return (
      <div className="relative h-40 w-full overflow-hidden rounded-2xl bg-gradient-to-br from-[#FCECC8] via-[#FBF5EA] to-[#F9D99B] p-4 dark:from-[#2C2838] dark:via-[#21273A] dark:to-[#322923]">
        <div className="flex items-center justify-between text-[10px] font-extrabold tracking-[0.14em] text-[#B87408] uppercase dark:text-[#F8BE43]">
          <span>THREE.JS // R3F STUDIO</span>
          <span className="rounded-full bg-[#1B2436] px-2 py-0.5 text-[9px] text-[#F8BE43]">
            LIVE WEBGL
          </span>
        </div>
        <div className="mt-3 flex items-center justify-between gap-3">
          <div className="flex-1 space-y-1.5">
            <div className="font-display text-lg leading-none font-black text-[#1B2436] dark:text-[#F7F1E5]">
              Darren Paul T.
            </div>
            <span className="inline-block -rotate-2 rounded bg-[#2E52B2] px-2 py-0.5 text-[9px] font-extrabold text-white">
              WEB DEVELOPER
            </span>
            <div className="flex gap-1.5 pt-1">
              <span className="h-2.5 w-10 rounded-full bg-[#F8BE43]" />
              <span className="h-2.5 w-10 rounded-full border border-[#1B2436]/50 dark:border-white/40" />
            </div>
          </div>
          <div className="flex h-20 w-24 items-center justify-center rounded-2xl bg-[#F58216]/20 transition-transform duration-300 group-hover:scale-105">
            <Box className="h-10 w-10 text-[#F58216]" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="relative h-40 w-full overflow-hidden rounded-2xl p-4"
      style={{
        background: `linear-gradient(135deg, ${accent}24, ${accent}0D)`,
      }}
    >
      <div className="flex items-center justify-between text-[10px] font-extrabold tracking-[0.14em] text-[var(--studio-ink)]/75 uppercase">
        <span>INTERACTION LAB</span>
        <span className="rounded-full bg-[#22A06B] px-2 py-0.5 text-[9px] text-white">
          SANDBOX
        </span>
      </div>
      <div className="mt-4 flex items-center justify-center gap-3">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="clay-tile flex h-16 w-16 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:-translate-y-1"
            style={{ transitionDelay: `${i * 50}ms` }}
          >
            <Sparkles
              className="h-6 w-6"
              style={{ color: i === 1 ? "#F58216" : accent }}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
