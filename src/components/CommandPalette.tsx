import { useEffect, useMemo, useState } from "react";
import {
  Code2,
  Copy,
  Download,
  ExternalLink,
  FileText,
  FolderGit2,
  Gamepad2,
  Home,
  LampDesk,
  Mail,
  Music,
  Pin,
  Search,
  User,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { CONTACT_INFO } from "../data/portfolio";
import type { StudioCameraPreset } from "./DeskStudio3D";

interface CommandItem {
  id: string;
  label: string;
  category: string;
  shortcut?: string;
  icon: React.ReactNode;
  action: () => void;
}

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  nightMode: boolean;
  musicPlaying: boolean;
  onToggleNightMode: () => void;
  onToggleMusic: () => void;
  onInspectCode: () => void;
  onPlayTypingGame: () => void;
  onOpenGuestbook: () => void;
  onPreviewResume: () => void;
  onSetCameraPreset: (preset: StudioCameraPreset) => void;
  onCopyEmail: () => void;
}

export function CommandPalette({
  open,
  onClose,
  nightMode,
  musicPlaying,
  onToggleNightMode,
  onToggleMusic,
  onInspectCode,
  onPlayTypingGame,
  onOpenGuestbook,
  onPreviewResume,
  onSetCameraPreset,
  onCopyEmail,
}: CommandPaletteProps) {
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!open) {
      setQuery("");
      return;
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const commands = useMemo<CommandItem[]>(
    () => [
      {
        id: "go-home",
        label: "Jump to 3D Clay Studio (Hero)",
        category: "Navigation",
        icon: <Home className="h-4 w-4 text-[#F58216]" />,
        action: () => {
          document.getElementById("home")?.scrollIntoView({ behavior: "smooth" });
          onClose();
        },
      },
      {
        id: "go-about",
        label: "Jump to About & Journey Timeline",
        category: "Navigation",
        icon: <User className="h-4 w-4 text-[#2E52B2]" />,
        action: () => {
          document.getElementById("about")?.scrollIntoView({ behavior: "smooth" });
          onClose();
        },
      },
      {
        id: "go-projects",
        label: "Jump to Featured Projects",
        category: "Navigation",
        icon: <FolderGit2 className="h-4 w-4 text-[#22A06B]" />,
        action: () => {
          document
            .getElementById("projects")
            ?.scrollIntoView({ behavior: "smooth" });
          onClose();
        },
      },
      {
        id: "go-contact",
        label: "Jump to Contact Studio",
        category: "Navigation",
        icon: <Mail className="h-4 w-4 text-[#E04F5F]" />,
        action: () => {
          document
            .getElementById("contact")
            ?.scrollIntoView({ behavior: "smooth" });
          onClose();
        },
      },
      {
        id: "toggle-lamp",
        label: nightMode
          ? "Switch to Warm Day Studio"
          : "Switch to Cozy Night Lamp Mode",
        category: "3D Studio",
        shortcut: "L",
        icon: <LampDesk className="h-4 w-4 text-[#F8BE43]" />,
        action: () => {
          onToggleNightMode();
          onClose();
        },
      },
      {
        id: "toggle-music",
        label: musicPlaying ? "Pause Studio Lo-Fi Music" : "Play Studio Lo-Fi Music",
        category: "3D Studio",
        shortcut: "M",
        icon: <Music className="h-4 w-4 text-[#F58216]" />,
        action: () => {
          onToggleMusic();
          onClose();
        },
      },
      {
        id: "inspect-code",
        label: "Open portfolio.js Code Inspector",
        category: "3D Studio",
        icon: <Code2 className="h-4 w-4 text-[#2E52B2]" />,
        action: () => {
          onClose();
          onInspectCode();
        },
      },
      {
        id: "play-typing",
        label: "Play 15s Dev Speed Type Mini-Game",
        category: "3D Studio",
        icon: <Gamepad2 className="h-4 w-4 text-[#F58216]" />,
        action: () => {
          onClose();
          onPlayTypingGame();
        },
      },
      {
        id: "open-guestbook",
        label: "Pin a Sticky Note on 3D Corkboard",
        category: "3D Studio",
        icon: <Pin className="h-4 w-4 text-[#D59A4E]" />,
        action: () => {
          onClose();
          onOpenGuestbook();
        },
      },
      {
        id: "preview-cv",
        label: "Preview Darren's Resume (Inline PDF)",
        category: "Quick Actions",
        icon: <FileText className="h-4 w-4 text-[#2E52B2]" />,
        action: () => {
          onClose();
          onPreviewResume();
        },
      },
      {
        id: "cam-desk",
        label: "Focus 3D Camera on Desk & Dual Monitors",
        category: "3D Studio",
        icon: <Home className="h-4 w-4 text-[#F58216]" />,
        action: () => {
          onSetCameraPreset("desk");
          document.getElementById("home")?.scrollIntoView({ behavior: "smooth" });
          onClose();
        },
      },
      {
        id: "cam-gallery",
        label: "Focus 3D Camera on Flagship Project Gallery Wall",
        category: "3D Studio",
        icon: <FolderGit2 className="h-4 w-4 text-[#14452F]" />,
        action: () => {
          onSetCameraPreset("gallery");
          document.getElementById("home")?.scrollIntoView({ behavior: "smooth" });
          onClose();
        },
      },
      {
        id: "cam-corkboard",
        label: "Focus 3D Camera on Guestbook Pinboard",
        category: "3D Studio",
        icon: <Home className="h-4 w-4 text-[#5A7A9A]" />,
        action: () => {
          onSetCameraPreset("corkboard");
          document.getElementById("home")?.scrollIntoView({ behavior: "smooth" });
          onClose();
        },
      },
      {
        id: "copy-email",
        label: `Copy Email (${CONTACT_INFO.email})`,
        category: "Quick Actions",
        icon: <Copy className="h-4 w-4 text-[#22A06B]" />,
        action: () => {
          onCopyEmail();
          onClose();
        },
      },
      {
        id: "download-cv",
        label: "Download Darren's CV (PDF)",
        category: "Quick Actions",
        icon: <Download className="h-4 w-4 text-[#F8BE43]" />,
        action: () => {
          const link = document.createElement("a");
          link.href = CONTACT_INFO.resumePath;
          link.download = "Darren_Paul_T_CV.pdf";
          link.click();
          onClose();
        },
      },
      {
        id: "open-github",
        label: "Open GitHub Profile (@Xeioz)",
        category: "Quick Actions",
        icon: <ExternalLink className="h-4 w-4 text-[var(--studio-ink)]" />,
        action: () => {
          window.open(CONTACT_INFO.github, "_blank", "noopener,noreferrer");
          onClose();
        },
      },
    ],
    [
      musicPlaying,
      nightMode,
      onClose,
      onCopyEmail,
      onInspectCode,
      onOpenGuestbook,
      onPlayTypingGame,
      onPreviewResume,
      onSetCameraPreset,
      onToggleMusic,
      onToggleNightMode,
    ]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter(
      (c) =>
        c.label.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q)
    );
  }, [commands, query]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[95] flex items-start justify-center bg-[#0F1420]/65 px-4 pt-20 backdrop-blur-sm sm:pt-28"
          role="dialog"
          aria-modal="true"
          aria-label="Studio command palette"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -10 }}
            transition={{ type: "spring", stiffness: 360, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="clay-surface-lg w-full max-w-lg overflow-hidden rounded-3xl"
          >
            <div className="flex items-center gap-3 border-b border-[var(--studio-border)] px-4 py-3.5">
              <Search className="h-4 w-4 text-[var(--studio-muted)]" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Type a command or search studio actions..."
                className="w-full bg-transparent text-sm font-medium text-[var(--studio-ink)] outline-none placeholder:text-[var(--studio-muted)]"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close command palette"
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[var(--studio-muted)] hover:bg-[var(--studio-bg-soft)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-80 overflow-y-auto p-2">
              {filtered.length === 0 ? (
                <div className="py-8 text-center text-xs font-semibold text-[var(--studio-muted)]">
                  No matching studio actions.
                </div>
              ) : (
                filtered.map((cmd) => (
                  <button
                    key={cmd.id}
                    type="button"
                    onClick={cmd.action}
                    className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-2xl px-3.5 py-2.5 text-left transition hover:bg-[var(--studio-bg-soft)]"
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--studio-bg-soft)]">
                        {cmd.icon}
                      </span>
                      <div>
                        <div className="text-xs font-extrabold text-[var(--studio-ink)]">
                          {cmd.label}
                        </div>
                        <div className="text-[10px] font-bold text-[var(--studio-muted)] uppercase">
                          {cmd.category}
                        </div>
                      </div>
                    </div>
                    {cmd.shortcut && (
                      <kbd className="rounded-lg border border-[var(--studio-border)] bg-[var(--studio-bg-soft)] px-2 py-0.5 text-[10px] font-bold text-[var(--studio-muted)]">
                        {cmd.shortcut}
                      </kbd>
                    )}
                  </button>
                ))
              )}
            </div>

            <div className="flex items-center justify-between border-t border-[var(--studio-border)] bg-[var(--studio-bg-soft)]/70 px-4 py-2 text-[11px] font-semibold text-[var(--studio-muted)]">
              <span>Press Esc to close</span>
              <span>Tip: Ctrl+K anywhere</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
