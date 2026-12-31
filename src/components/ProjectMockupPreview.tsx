import { Box, Flame, QrCode, Scale, ShoppingBag, Swords } from "lucide-react";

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
      <div className="relative h-44 w-full overflow-hidden border border-[var(--studio-border)] bg-[var(--studio-bg-soft)]">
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
      <div className="grid-bg relative h-44 w-full overflow-hidden border border-[var(--studio-border)] p-4">
        <div className="flex items-center justify-between border-b border-[var(--studio-border)] pb-2 font-mono-code text-[10px] font-bold tracking-[0.16em] uppercase">
          <span>01 // SENN FALL &apos;26</span>
          <span className="bg-[#161614] px-2 py-0.5 text-[9px] text-[#F0DA63]">
            5-ENGINE 2.5D FIT LAB
          </span>
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2.5">
          {[
            { tag: "STOREFRONT", bg: "#161614", fg: "#F0DA63", sub: "4 Portals" },
            { tag: "FIT LAB", bg: "#F0DA63", fg: "#161614", sub: "Parametric" },
            { tag: "WEBHOOKS", bg: "#5A7A9A", fg: "#FBF9F4", sub: "HMAC-256" },
          ].map((col) => (
            <div
              key={col.tag}
              className="border border-[var(--studio-border)] bg-[var(--studio-surface)] p-2 transition-transform duration-200 group-hover:-translate-y-0.5"
            >
              <div
                className="flex h-12 items-center justify-center font-display text-xs font-bold tracking-wider"
                style={{ backgroundColor: col.bg, color: col.fg }}
              >
                {col.tag === "FIT LAB" ? <ShoppingBag className="h-4 w-4" /> : col.tag}
              </div>
              <div className="mt-1.5 font-mono-code text-[9px] font-bold uppercase text-[var(--studio-muted)]">
                {col.sub}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (projectId === "sukat-pos") {
    return (
      <div className="relative h-44 w-full overflow-hidden border border-[#14452F] bg-[#F1F5F0] p-4 dark:bg-[#13221A]">
        <div className="flex items-center justify-between border-b border-[#14452F] pb-2 font-mono-code text-[10px] font-bold tracking-[0.16em] text-[#14452F] uppercase dark:text-[#6EE7B7]">
          <span>02 // SUKAT POS &amp; RICE OS</span>
          <span className="bg-[#14452F] px-2 py-0.5 text-[9px] text-[#F0DA63]">
            OFFLINE + SYNC
          </span>
        </div>
        <div className="mt-3 grid grid-cols-[1fr_1.1fr] gap-2.5">
          <div className="border border-[#14452F] bg-[#14452F] p-2.5 text-[#FBF9F4]">
            <div className="flex items-center justify-between text-[9px] font-bold text-[#F0DA63] uppercase">
              <span>SINANDOMENG</span>
              <Scale className="h-3.5 w-3.5" />
            </div>
            <div className="mt-2 font-display text-xl leading-none">₱56.00 / KG</div>
            <div className="mt-1.5 flex gap-1 font-mono-code text-[8px]">
              <span className="bg-[#F0DA63] px-1.5 py-0.5 font-bold text-[#12261C]">7.5 KG</span>
              <span className="border border-[#FBF9F4]/40 px-1.5 py-0.5">+1 SACK</span>
            </div>
          </div>
          <div className="grid gap-1.5">
            <div className="flex items-center justify-between border border-[#14452F] bg-white px-2.5 py-1.5 font-mono-code text-[10px] font-bold text-[#12261C] dark:bg-[#0D1812] dark:text-[#F1F6F1]">
              <span>NET PROFIT</span>
              <span className="text-[#14532D] dark:text-[#6EE7B7]">+₱916.05</span>
            </div>
            <div className="flex items-center justify-between border border-[#14452F] bg-[#F0DA63] px-2.5 py-1.5 font-mono-code text-[10px] font-bold text-[#12261C]">
              <span>BUY LIST</span>
              <span>AUTO CSV →</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (projectId === "attendance-desk") {
    return (
      <div className="grid-bg relative h-44 w-full overflow-hidden border border-[var(--studio-border)] p-4">
        <div className="flex items-center justify-between border-b border-[var(--studio-border)] pb-2 font-mono-code text-[10px] font-bold tracking-[0.16em] uppercase">
          <span>03 // ATTENDANCE DESK</span>
          <span className="bg-[#5A7A9A] px-2 py-0.5 text-[9px] text-[#FBF9F4]">
            AES-GCM-256 PWA
          </span>
        </div>
        <div className="mt-3 flex items-center gap-3">
          <div className="flex h-20 w-20 shrink-0 items-center justify-center border border-[#161614] bg-white p-2">
            <QrCode className="h-12 w-12 text-[#161614]" />
          </div>
          <div className="grid flex-1 gap-1.5 font-mono-code text-[10px] font-bold">
            <div className="flex items-center justify-between border border-[var(--studio-border)] bg-[var(--studio-surface)] px-2.5 py-1.5">
              <span>CS 301 / A</span>
              <span className="text-[#14532D] dark:text-[#6EE7B7]">221 TESTS ✓</span>
            </div>
            <div className="flex items-center justify-between border border-[var(--studio-border)] bg-[#F0DA63] px-2.5 py-1.5 text-[#161614]">
              <span>DEMO PIN</span>
              <span>123456 →</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (projectId === "progrpg") {
    return (
      <div className="relative h-44 w-full overflow-hidden border border-[#B8843C] bg-[#161326] p-4 text-[#F8F3E6]">
        <div className="flex items-center justify-between border-b border-[#B8843C]/60 pb-2 font-mono-code text-[10px] font-bold tracking-[0.16em] text-[#F0DA63] uppercase">
          <span>04 // PROGRPG 16-BIT OS</span>
          <span className="bg-[#B8843C] px-2 py-0.5 text-[9px] text-[#161326]">
            FLUTTER · 4 REALMS
          </span>
        </div>
        <div className="mt-3 grid grid-cols-[1.15fr_1fr] gap-2.5">
          <div className="border border-[#B8843C] bg-[#221D3A] p-2.5">
            <div className="flex items-center justify-between font-mono-code text-[9px] font-bold text-[#F0DA63] uppercase">
              <span>LVL 22 · BOSS</span>
              <Swords className="h-3.5 w-3.5 text-[#F0DA63]" />
            </div>
            <div className="mt-2 flex gap-1">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((seg) => (
                <span
                  key={seg}
                  className="h-2.5 flex-1 border border-[#0E0B1A]"
                  style={{
                    backgroundColor: seg <= 5 ? "#38C172" : "#2D2748",
                  }}
                />
              ))}
            </div>
            <div className="mt-2 flex items-center justify-between font-mono-code text-[8.5px] font-bold text-[#9ED8FF]">
              <span>XP 250 / 500</span>
              <span className="inline-flex items-center gap-0.5 text-[#FF6B6B]">
                <Flame className="h-3 w-3" />
                DUE SOON
              </span>
            </div>
          </div>
          <div className="grid gap-1.5 font-mono-code text-[9.5px] font-bold">
            <div className="flex items-center justify-between border border-[#B8843C]/70 bg-[#1D1833] px-2.5 py-1.5">
              <span className="text-[#C7C1D9]">CHRONICLE</span>
              <span className="text-[#5AF7CE]">RUNIC ✓</span>
            </div>
            <div className="flex items-center justify-between border border-[#B8843C] bg-[#F0DA63] px-2.5 py-1.5 text-[#161326]">
              <span>253 TESTS</span>
              <span>APK CI →</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-44 w-full overflow-hidden border border-[var(--studio-border)] bg-[#161614] p-4 text-[#FBF9F4]">
      <div className="flex items-center justify-between border-b border-[#3A3A33] pb-2 font-mono-code text-[10px] font-bold tracking-[0.16em] text-[#F0DA63] uppercase">
        <span>05 // 3D ATELIER</span>
        <span className="border border-[#F0DA63] px-2 py-0.5 text-[9px]">THREE.JS + R3F</span>
      </div>
      <div className="mt-4 flex items-center justify-between gap-3">
        <div>
          <div className="font-display text-2xl leading-none tracking-wide">
            ARCHITECTURAL STUDIO
          </div>
          <p className="mt-1.5 font-mono-code text-[10px] text-[#A6A197]">
            4 CAMERAS · GALLERY WALL · DAY/NIGHT
          </p>
        </div>
        <div
          className="flex h-16 w-16 shrink-0 items-center justify-center border border-[#F0DA63]"
          style={{ backgroundColor: `${accent}28` }}
        >
          <Box className="h-8 w-8 text-[#F0DA63]" />
        </div>
      </div>
    </div>
  );
}
