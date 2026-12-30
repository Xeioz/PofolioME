import { useEffect } from "react";
import { ArrowDownToLine, ExternalLink, FileText, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { CONTACT_INFO } from "../data/portfolio";

interface ResumePreviewModalProps {
  open: boolean;
  onClose: () => void;
  onNotify: (msg: string) => void;
}

export function ResumePreviewModal({
  open,
  onClose,
  onNotify,
}: ResumePreviewModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[90] flex items-center justify-center overscroll-contain bg-[#0F1420]/70 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="resume-modal-title"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 14 }}
            transition={{ type: "spring", stiffness: 300, damping: 24 }}
            onClick={(e) => e.stopPropagation()}
            className="clay-surface-lg flex h-[86vh] w-full max-w-4xl flex-col overflow-hidden rounded-[2rem]"
          >
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--studio-border)] px-6 py-4">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#F8BE43]/25 text-[#B87408] dark:text-[#F8BE43]">
                  <FileText className="h-5 w-5" />
                </span>
                <div>
                  <h3
                    id="resume-modal-title"
                    className="font-display text-lg font-black text-[var(--studio-ink)]"
                  >
                    {CONTACT_INFO.fullName} — Curriculum Vitae
                  </h3>
                  <p className="text-xs text-[var(--studio-muted)]">
                    Inline PDF preview · Download or open in a new tab anytime
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <a
                  href={CONTACT_INFO.resumePath}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="clay-surface inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-4 text-xs font-extrabold text-[var(--studio-ink)] transition hover:text-[#F58216]"
                >
                  Open Tab
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <a
                  href={CONTACT_INFO.resumePath}
                  download="Darren_Paul_T_CV.pdf"
                  onClick={() => onNotify("Downloading Darren's CV (PDF)...")}
                  className="clay-btn-gold inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-4 text-xs font-extrabold uppercase"
                >
                  Download PDF
                  <ArrowDownToLine className="h-3.5 w-3.5" />
                </a>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close resume preview"
                  className="clay-surface flex h-9 w-9 cursor-pointer items-center justify-center text-[var(--studio-ink)] transition-colors hover:bg-[var(--accent-gold)] hover:text-[#161614]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Embedded PDF Viewer */}
            <div className="relative flex-1 bg-[var(--studio-bg-soft)] p-3">
              <iframe
                src={`${CONTACT_INFO.resumePath}#view=FitH`}
                title="Darren Paul T. Resume PDF"
                className="h-full w-full rounded-2xl border border-[var(--studio-border)] bg-white"
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
