import { useEffect } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Github,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import type { ProjectItem } from "../data/portfolio";
import { ProjectMockupPreview } from "./ProjectMockupPreview";

interface ProjectDetailModalProps {
  project: ProjectItem | null;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}

export function ProjectDetailModal({
  project,
  onClose,
  onPrev,
  onNext,
}: ProjectDetailModalProps) {
  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") onPrev();
      if (e.key === "ArrowRight") onNext();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [project, onClose, onPrev, onNext]);

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[80] flex items-center justify-center bg-[#121826]/65 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
        >
          <motion.div
            key={project.id}
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={{ type: "spring", stiffness: 320, damping: 26 }}
            onClick={(e) => e.stopPropagation()}
            className="clay-surface-lg relative max-h-[90vh] w-full max-w-2xl overflow-y-auto overscroll-contain p-5 sm:p-7"
          >
            <div className="mb-3 flex items-center justify-between gap-3 border-b border-[var(--studio-border)] pb-2.5">
              <span className="arch-eyebrow">
                CASE STUDY // {project.iconLabel} · {project.year}
              </span>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close project details"
                className="clay-surface flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center text-[var(--studio-ink)] transition-colors hover:bg-[var(--accent-gold)] hover:text-[#161614]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="mb-5">
              <ProjectMockupPreview
                projectId={project.id}
                accent={project.accent}
                previewImage={project.previewImage}
                title={project.title}
              />
            </div>

            <div className="flex items-center gap-4">
              <div
                className="flex h-12 w-12 shrink-0 items-center justify-center border border-[#161614] font-display text-lg font-black text-[#F0DA63] sm:h-14 sm:w-14 sm:text-xl"
                style={{ backgroundColor: project.accent }}
              >
                {project.iconLabel}
              </div>
              <div>
                <span className="arch-eyebrow">
                  {project.year} · Flagship Build
                </span>
                <h3
                  id="project-modal-title"
                  className="font-display text-2xl font-bold text-[var(--studio-ink)] sm:text-3xl"
                >
                  {project.title}
                </h3>
              </div>
            </div>

            <p className="mt-2 text-sm font-semibold text-[var(--studio-muted)]">
              {project.subtitle}
            </p>

            <p className="mt-4 text-sm leading-relaxed text-[var(--studio-ink)]/90 sm:text-[15px]">
              {project.description}
            </p>

            <div className="mt-5">
              <h4 className="text-xs font-extrabold tracking-[0.14em] text-[var(--studio-muted)] uppercase">
                Key Highlights
              </h4>
              <ul className="mt-3 space-y-2.5">
                {project.highlights.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-sm text-[var(--studio-ink)]"
                  >
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0"
                      style={{ color: project.accent }}
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              {project.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-[var(--studio-border)] bg-[var(--studio-bg-soft)] px-3 py-1 text-xs font-bold text-[var(--studio-ink)]"
                >
                  {tag}
                </span>
              ))}
            </div>

            <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--studio-border)] pt-5">
              <div className="flex flex-wrap gap-2.5">
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="clay-btn-orange inline-flex min-h-[44px] items-center gap-2 rounded-full px-5 text-xs font-extrabold tracking-[0.1em] uppercase"
                  >
                    Live Demo
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                )}
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="clay-btn-outline inline-flex min-h-[44px] items-center gap-2 rounded-full px-5 text-xs font-extrabold tracking-[0.1em] uppercase"
                >
                  <Github className="h-4 w-4" />
                  Repository
                </a>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onPrev}
                  aria-label="Previous project"
                  className="clay-surface flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-[var(--studio-ink)] transition hover:text-[#F58216]"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={onNext}
                  aria-label="Next project"
                  className="clay-surface flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-[var(--studio-ink)] transition hover:text-[#F58216]"
                >
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
