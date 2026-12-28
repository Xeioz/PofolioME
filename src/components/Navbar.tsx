import { useEffect, useState } from "react";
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
  { id: "about", label: "ABOUT", href: "#about" },
  { id: "projects", label: "PROJECTS", href: "#projects" },
  { id: "contact", label: "CONTACT", href: "#contact" },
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
  const [scrolled, setScrolled] = useState(false);
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 200,
    damping: 30,
    restDelta: 0.001,
  });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled
          ? "border-b border-[var(--studio-border)] bg-[var(--studio-bg)]/90 shadow-xs backdrop-blur-md"
          : "bg-[var(--studio-bg)]/75 backdrop-blur-sm"
      }`}
    >
      {/* Smooth Top Scroll Progress Indicator */}
      <motion.div
        style={{ scaleX }}
        className="fixed top-0 right-0 left-0 z-[60] h-[3px] origin-left bg-gradient-to-r from-[#F8BE43] via-[#F58216] to-[#2E52B2]"
      />

      <div className="mx-auto grid h-20 max-w-[1720px] grid-cols-[1fr_auto] items-center px-6 sm:px-12 lg:px-14 xl:px-20 md:grid-cols-[1fr_auto_1fr]">
        {/* Brand Wordmark: dp. with playful clay pop-in & hover micro-transition */}
        <div className="justify-self-start">
          <motion.a
            href="#home"
            onClick={onPop}
            initial="rest"
            whileHover="hover"
            whileTap={{ scale: 0.94 }}
            className="group inline-flex items-baseline gap-1 font-display text-2xl font-black tracking-tight text-[var(--studio-ink)] sm:text-3xl"
          >
            <motion.span
              initial={{ opacity: 0, y: -12, rotate: -10 }}
              animate={{ opacity: 1, y: 0, rotate: 0 }}
              transition={{ type: "spring", stiffness: 320, damping: 18 }}
              className="inline-block"
            >
              d
            </motion.span>
            <motion.span
              initial={{ opacity: 0, y: -12, rotate: 10 }}
              animate={{ opacity: 1, y: 0, rotate: 0 }}
              transition={{
                type: "spring",
                stiffness: 320,
                damping: 18,
                delay: 0.06,
              }}
              className="-ml-1 inline-block"
            >
              p
            </motion.span>
            <motion.span
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              variants={{
                rest: { y: 0, scale: 1 },
                hover: {
                  y: [0, -7, 0],
                  scale: [1, 1.35, 1],
                  transition: { duration: 0.45, ease: "easeOut" },
                },
              }}
              transition={{
                type: "spring",
                stiffness: 420,
                damping: 14,
                delay: 0.14,
              }}
              className="-ml-1 inline-block text-[#F58216]"
            >
              .
            </motion.span>
            <motion.span
              variants={{
                rest: { opacity: 0, x: -6, width: 0 },
                hover: { opacity: 1, x: 2, width: "auto" },
              }}
              transition={{ type: "spring", stiffness: 320, damping: 24 }}
              className="overflow-hidden rounded-full bg-[#F58216]/14 px-2 py-0.5 text-[10px] font-extrabold tracking-[0.14em] text-[#F58216] uppercase"
            >
              studio
            </motion.span>
          </motion.a>
        </div>

        {/* True-Centered Navigation with Animated Active Indicator */}
        <nav
          aria-label="Primary"
          className="hidden items-center justify-center gap-3 justify-self-center md:flex lg:gap-6"
        >
          {NAV_LINKS.map((link) => {
            const isActive = activeSection === link.id;
            return (
              <a
                key={link.href}
                href={link.href}
                onClick={onPop}
                className={`relative rounded-full px-4 py-2 text-xs font-extrabold tracking-[0.15em] uppercase transition ${
                  isActive
                    ? "text-[#F58216]"
                    : "text-[var(--studio-ink)] hover:text-[#F58216]"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="active-nav-pill"
                    transition={{ type: "spring", stiffness: 360, damping: 28 }}
                    className="clay-surface absolute inset-0 -z-10 rounded-full"
                  />
                )}
                {link.label}
              </a>
            );
          })}
        </nav>

        {/* Right Controls: Quick Command + GET IN TOUCH + Sound Toggle + Lamp Mode */}
        <div className="flex items-center gap-2 justify-self-end sm:gap-2.5">
          <button
            type="button"
            onClick={() => {
              onPop();
              onOpenCommand();
            }}
            aria-label="Open quick command palette"
            title="Quick Commands (Ctrl+K)"
            className="clay-surface hidden h-10 cursor-pointer items-center gap-1.5 rounded-full px-3 text-[11px] font-extrabold text-[var(--studio-muted)] transition hover:text-[var(--studio-ink)] lg:inline-flex"
          >
            <Command className="h-3.5 w-3.5" />
            <span>K</span>
          </button>

          <a
            href="#contact"
            onClick={onPop}
            className="clay-btn-orange hidden min-h-[42px] items-center justify-center rounded-full px-5 text-xs font-extrabold tracking-[0.1em] uppercase sm:inline-flex lg:px-6"
          >
            GET IN TOUCH
          </a>

          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? "Mute studio audio" : "Enable studio audio"}
            title={
              soundEnabled
                ? "Audio ON (click to mute)"
                : "Enable tactile audio & lo-fi"
            }
            className={`clay-surface flex h-10 w-10 cursor-pointer items-center justify-center rounded-full transition-transform hover:scale-105 active:scale-95 ${
              soundEnabled
                ? "text-[#F58216] ring-2 ring-[#F58216]"
                : "text-[var(--studio-ink)]"
            }`}
          >
            {soundEnabled ? (
              <Volume2 className="h-4 w-4" />
            ) : (
              <VolumeX className="h-4 w-4 opacity-70" />
            )}
          </button>

          <button
            type="button"
            onClick={onToggleNightMode}
            aria-label={
              nightMode ? "Switch to Day Studio" : "Switch to Night Lamp Mode"
            }
            title={nightMode ? "Day Studio Mode" : "Cozy Night Lamp Mode"}
            className="clay-surface flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-[var(--studio-ink)] transition-transform hover:scale-105 active:scale-95"
          >
            {nightMode ? (
              <Sun className="h-4 w-4 text-[#F8BE43]" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle menu"
            aria-expanded={mobileOpen}
            className="clay-surface flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-[var(--studio-ink)] md:hidden"
          >
            {mobileOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <Menu className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Clay Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden border-t border-[var(--studio-border)] bg-[var(--studio-surface)] md:hidden"
          >
            <div className="flex flex-col gap-2 px-4 py-4">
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
                    className={`flex min-h-[44px] items-center justify-between rounded-2xl px-4 text-sm font-extrabold tracking-[0.12em] uppercase transition ${
                      isActive
                        ? "bg-[#F58216]/12 text-[#F58216]"
                        : "text-[var(--studio-ink)] hover:bg-[var(--studio-bg-soft)]"
                    }`}
                  >
                    <span>{link.label}</span>
                    {isActive && (
                      <span className="h-2 w-2 rounded-full bg-[#F58216]" />
                    )}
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
                className="clay-surface mt-1 flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-full text-xs font-extrabold tracking-[0.1em] text-[var(--studio-ink)] uppercase"
              >
                <Command className="h-3.5 w-3.5 text-[#F58216]" />
                Quick Actions
              </button>

              <a
                href="#contact"
                onClick={() => {
                  onPop();
                  setMobileOpen(false);
                }}
                className="clay-btn-orange mt-1 flex min-h-[46px] items-center justify-center rounded-full text-xs font-extrabold tracking-[0.12em] uppercase"
              >
                GET IN TOUCH
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
