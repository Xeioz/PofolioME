import { useState } from "react";
import { Command, Menu, Moon, Sun, Volume2, VolumeX, X } from "lucide-react";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";

interface NavbarProps {
  activeSection: string;
  soundEnabled: boolean;
  onToggleSound: () => void;
  nightMode: boolean;
  onToggleNightMode: () => void;
  onOpenCommand: () => void;
  onPop: () => void;
}

const NAV_LINKS = [
  { id: "home", label: "01 STUDIO", href: "#home" },
  { id: "about", label: "02 ABOUT", href: "#about" },
  { id: "projects", label: "03 WORK", href: "#projects" },
  { id: "contact", label: "04 CONTACT", href: "#contact" },
];

export function Navbar({
  activeSection,
  soundEnabled,
  onToggleSound,
  nightMode,
  onToggleNightMode,
  onOpenCommand,
  onPop,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--studio-border)] bg-[#161614] text-[#FBF9F4]">
      {/* Architectural Gold Scroll Progress Hairline */}
      <motion.div
        style={{ scaleX }}
        className="fixed top-0 right-0 left-0 z-[60] h-[2px] origin-left bg-[#F0DA63]"
      />

      <div className="mx-auto grid h-16 max-w-[1600px] grid-cols-[1fr_auto] items-center px-4 sm:px-8 md:grid-cols-[1fr_auto_1fr] lg:px-12">
        {/* Brand Monogram: DP // ATELIER */}
        <div className="justify-self-start">
          <a
            href="#home"
            onClick={onPop}
            className="inline-flex items-center gap-3 text-[#FBF9F4]"
          >
            <span className="flex h-9 w-9 items-center justify-center border border-[#F0DA63] bg-[#161614] font-display text-lg font-extrabold tracking-wider text-[#FBF9F4]">
              DP
            </span>
            <span className="grid leading-none">
              <span className="font-display text-xl font-bold tracking-wider">
                DARREN PAUL
              </span>
              <span className="mt-0.5 flex items-center gap-1.5 font-mono-code text-[9px] font-bold tracking-[0.2em] text-[#F0DA63] uppercase">
                <span className="inline-block h-1.5 w-1.5 bg-[#F0DA63]" />
                3D ATELIER · XEIOZ
              </span>
            </span>
          </a>
        </div>

        {/* Center Architectural Navigation */}
        <nav
          aria-label="Primary"
          className="hidden items-center justify-center gap-1 justify-self-center md:flex"
        >
          {NAV_LINKS.map((link) => {
            const isActive = activeSection === link.id;
            return (
              <a
                key={link.href}
                href={link.href}
                onClick={onPop}
                className={`border px-3.5 py-2 font-mono-code text-[11px] font-bold tracking-[0.14em] uppercase transition-colors ${
                  isActive
                    ? "border-[#F0DA63] bg-[#F0DA63] text-[#161614]"
                    : "border-transparent text-[#FBF9F4]/80 hover:border-[#FBF9F4]/40 hover:text-[#FBF9F4]"
                }`}
              >
                {link.label}
              </a>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-1.5 justify-self-end sm:gap-2">
          <button
            type="button"
            onClick={() => {
              onPop();
              onOpenCommand();
            }}
            aria-label="Open quick command palette"
            title="Quick Commands (Ctrl+K)"
            className="hidden h-9 cursor-pointer items-center gap-1.5 border border-[#FBF9F4]/30 px-2.5 font-mono-code text-[11px] font-bold text-[#FBF9F4]/85 transition-colors hover:border-[#F0DA63] hover:bg-[#F0DA63] hover:text-[#161614] lg:inline-flex"
          >
            <Command className="h-3.5 w-3.5" />
            <span>K</span>
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? "Mute studio audio" : "Enable studio audio"}
            title={soundEnabled ? "Audio ON" : "Enable studio audio"}
            className={`flex h-9 w-9 cursor-pointer items-center justify-center border transition-colors ${
              soundEnabled
                ? "border-[#F0DA63] bg-[#F0DA63] text-[#161614]"
                : "border-[#FBF9F4]/30 text-[#FBF9F4] hover:border-[#F0DA63] hover:text-[#F0DA63]"
            }`}
          >
            {soundEnabled ? (
              <Volume2 className="h-4 w-4" />
            ) : (
              <VolumeX className="h-4 w-4 opacity-75" />
            )}
          </button>

          <button
            type="button"
            onClick={onToggleNightMode}
            aria-label={nightMode ? "Switch to Day Studio" : "Switch to Night Mode"}
            title={nightMode ? "Day Studio" : "Obsidian Night Studio"}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 border border-[#FBF9F4]/30 px-2.5 font-mono-code text-[10px] font-bold tracking-wider text-[#FBF9F4] uppercase transition-colors hover:border-[#F0DA63] hover:bg-[#F0DA63] hover:text-[#161614]"
          >
            {nightMode ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            <span className="hidden sm:inline">{nightMode ? "Day" : "Night"}</span>
          </button>

          <a
            href="#contact"
            onClick={onPop}
            className="hidden h-9 items-center justify-center border border-[#F0DA63] bg-[#F0DA63] px-4 font-mono-code text-[11px] font-bold tracking-[0.12em] text-[#161614] uppercase transition-colors hover:bg-[#FBF9F4] sm:inline-flex"
          >
            HIRE / CONTACT
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle menu"
            aria-expanded={mobileOpen}
            className="flex h-9 w-9 cursor-pointer items-center justify-center border border-[#FBF9F4]/35 text-[#FBF9F4] md:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden border-t border-[#3A3A33] bg-[#161614] md:hidden"
          >
            <div className="grid gap-1.5 px-4 py-4">
              {NAV_LINKS.map((link) => {
                const isActive = activeSection === link.id;
                return (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={() => {
                      onPop();
                      setMobileOpen(false);
                    }}
                    className={`flex min-h-11 items-center justify-between border px-3.5 font-mono-code text-xs font-bold tracking-[0.14em] uppercase ${
                      isActive
                        ? "border-[#F0DA63] bg-[#F0DA63] text-[#161614]"
                        : "border-[#3A3A33] text-[#FBF9F4]"
                    }`}
                  >
                    <span>{link.label}</span>
                  </a>
                );
              })}

              <button
                type="button"
                onClick={() => {
                  onPop();
                  setMobileOpen(false);
                  onOpenCommand();
                }}
                className="mt-1 flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 border border-[#FBF9F4]/35 font-mono-code text-xs font-bold tracking-[0.12em] text-[#FBF9F4] uppercase"
              >
                <Command className="h-3.5 w-3.5 text-[#F0DA63]" />
                Command Palette
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
