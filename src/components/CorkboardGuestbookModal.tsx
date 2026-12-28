import { useEffect, useState } from "react";
import { Pin, Plus, Trash2, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { soundEngine } from "../lib/sound";

export interface StickyNoteItem {
  id: string;
  author: string;
  text: string;
  color: string;
  tilt: number;
  createdAt: string;
}

const NOTE_COLORS = [
  { name: "Butter Yellow", hex: "#FCE38A" },
  { name: "Coral Peach", hex: "#F7B385" },
  { name: "Sky Pastel", hex: "#B9DBFB" },
  { name: "Mint Clay", hex: "#BCEAD5" },
];

export const DEFAULT_GUESTBOOK_NOTES: StickyNoteItem[] = [
  {
    id: "starter-1",
    author: "Darren Paul T.",
    text: "Welcome to my 3D Clay Studio! Open to internship & junior dev roles.",
    color: "#FCE38A",
    tilt: -2,
    createdAt: "Studio Host",
  },
  {
    id: "starter-2",
    author: "Classmate",
    text: "Attendance Desk saved our whole class from manual roll calls!",
    color: "#F7B385",
    tilt: 2,
    createdAt: "BS IT",
  },
  {
    id: "starter-3",
    author: "Design Peer",
    text: "Clicking the desk lamp into Night Mode + starry sky is so cozy.",
    color: "#B9DBFB",
    tilt: -1.5,
    createdAt: "Visitor",
  },
];

interface CorkboardGuestbookModalProps {
  open: boolean;
  notes: StickyNoteItem[];
  onAddNote: (note: StickyNoteItem) => void;
  onDeleteNote: (id: string) => void;
  onClose: () => void;
}

export function CorkboardGuestbookModal({
  open,
  notes,
  onAddNote,
  onDeleteNote,
  onClose,
}: CorkboardGuestbookModalProps) {
  const [author, setAuthor] = useState("");
  const [text, setText] = useState("");
  const [color, setColor] = useState(NOTE_COLORS[0].hex);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    const note: StickyNoteItem = {
      id: `note-${Date.now()}`,
      author: author.trim() || "Studio Visitor",
      text: text.trim().slice(0, 120),
      color,
      tilt: Number(((Math.random() - 0.5) * 5).toFixed(1)),
      createdAt: "Pinned just now",
    };
    soundEngine.playTrophyChime();
    onAddNote(note);
    setAuthor("");
    setText("");
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[90] flex items-center justify-center bg-[#0F1420]/70 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="corkboard-modal-title"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 14 }}
            transition={{ type: "spring", stiffness: 300, damping: 24 }}
            onClick={(e) => e.stopPropagation()}
            className="clay-surface-lg max-h-[88vh] w-full max-w-3xl overflow-y-auto rounded-[2rem] p-6 sm:p-8"
          >
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#D5B184]/35 text-[#8A5E3B] dark:text-[#F8BE43]">
                  <Pin className="h-5 w-5" />
                </span>
                <div>
                  <h3
                    id="corkboard-modal-title"
                    className="font-display text-2xl font-black text-[var(--studio-ink)]"
                  >
                    Studio Corkboard Pinboard
                  </h3>
                  <p className="text-xs text-[var(--studio-muted)]">
                    Pin a clay sticky note — your latest note appears live on the
                    3D corkboard!
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close corkboard guestbook"
                className="clay-surface flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-[var(--studio-ink)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Pin New Sticky Note Form */}
            <form
              onSubmit={handleSubmit}
              className="mt-6 rounded-3xl border border-[var(--studio-border)] bg-[var(--studio-bg-soft)] p-5"
            >
              <div className="grid gap-3 sm:grid-cols-12">
                <input
                  type="text"
                  maxLength={28}
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  placeholder="Your name (e.g. Alex)"
                  className="rounded-2xl border border-[var(--studio-border)] bg-[var(--studio-surface)] px-4 py-2.5 text-sm text-[var(--studio-ink)] outline-none focus:border-[#F58216] sm:col-span-4"
                />
                <input
                  type="text"
                  required
                  maxLength={120}
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Leave a note on Darren's studio corkboard..."
                  className="rounded-2xl border border-[var(--studio-border)] bg-[var(--studio-surface)] px-4 py-2.5 text-sm text-[var(--studio-ink)] outline-none focus:border-[#F58216] sm:col-span-8"
                />
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-extrabold text-[var(--studio-muted)] uppercase">
                    Note Color:
                  </span>
                  {NOTE_COLORS.map((c) => (
                    <button
                      key={c.hex}
                      type="button"
                      onClick={() => {
                        soundEngine.playPop(540);
                        setColor(c.hex);
                      }}
                      title={c.name}
                      aria-label={`Choose ${c.name}`}
                      className={`h-7 w-7 cursor-pointer rounded-full border-2 transition-transform hover:scale-110 ${
                        color === c.hex
                          ? "scale-110 border-[#1B2436] dark:border-white"
                          : "border-transparent"
                      }`}
                      style={{ backgroundColor: c.hex }}
                    />
                  ))}
                </div>

                <button
                  type="submit"
                  className="clay-btn-orange inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-full px-5 text-xs font-extrabold uppercase"
                >
                  <Plus className="h-4 w-4" />
                  Pin to Corkboard
                </button>
              </div>
            </form>

            {/* Corkboard Display Wall */}
            <div className="mt-6 rounded-3xl border-[6px] border-[#D5B184] bg-[#C59A6C] p-5 shadow-inner">
              <div className="grid gap-4 sm:grid-cols-3">
                <AnimatePresence>
                  {notes.map((note) => (
                    <motion.div
                      key={note.id}
                      layout
                      initial={{ opacity: 0, scale: 0.75, y: -12 }}
                      animate={{
                        opacity: 1,
                        scale: 1,
                        y: 0,
                        rotate: note.tilt,
                      }}
                      exit={{ opacity: 0, scale: 0.75 }}
                      whileHover={{ scale: 1.04, rotate: 0 }}
                      className="relative rounded-xl p-4 text-[#1B2436] shadow-md"
                      style={{ backgroundColor: note.color }}
                    >
                      {/* Pushpin dot */}
                      <span className="mx-auto mb-2 block h-3 w-3 rounded-full bg-[#EF6B5B] shadow-xs" />
                      <p className="text-xs leading-relaxed font-semibold">
                        &ldquo;{note.text}&rdquo;
                      </p>
                      <div className="mt-3 flex items-center justify-between border-t border-black/10 pt-2 text-[10px] font-extrabold text-[#1B2436]/75">
                        <span>— {note.author}</span>
                        {!note.id.startsWith("starter-") && (
                          <button
                            type="button"
                            onClick={() => onDeleteNote(note.id)}
                            aria-label="Remove sticky note"
                            className="cursor-pointer rounded p-0.5 hover:bg-black/10"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
