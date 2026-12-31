import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  ArrowDownToLine,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Camera,
  Check,
  Clock,
  Code2,
  Copy,
  Eye,
  ExternalLink,
  Gamepad2,
  Github,
  LampDesk,
  Mail,
  MapPin,
  MessageSquare,
  Monitor,
  Music,
  Phone,
  Pin,
  Send,
  Sparkles,
  X,
} from "lucide-react";
import { AnimatePresence, motion, type Variants } from "framer-motion";
import { Navbar } from "./components/Navbar";
import { SceneErrorBoundary } from "./components/SceneErrorBoundary";
import { CodeInspectorModal } from "./components/CodeInspectorModal";
import { ProjectDetailModal } from "./components/ProjectDetailModal";
import { TiltCard } from "./components/TiltCard";
import { ProjectMockupPreview } from "./components/ProjectMockupPreview";
import { CommandPalette } from "./components/CommandPalette";
import { StudioBackdrop } from "./components/StudioBackdrop";
import { ClickSparkleBurst } from "./components/ClickSparkleBurst";
import { ResumePreviewModal } from "./components/ResumePreviewModal";
import { GitHubStatsWidget } from "./components/GitHubStatsWidget";
import {
  CorkboardGuestbookModal,
  DEFAULT_GUESTBOOK_NOTES,
  type StickyNoteItem,
} from "./components/CorkboardGuestbookModal";
import type { StudioCameraPreset } from "./components/DeskStudio3D";
import {
  CONTACT_INFO,
  PROJECTS,
  TECH_STACK_GROUPS,
  TECH_TILES,
  TIMELINE,
  type ProjectItem,
  type TechTile,
} from "./data/portfolio";
import { soundEngine } from "./lib/sound";

const DeskStudio3D = lazy(() =>
  import("./components/DeskStudio3D").then((m) => ({ default: m.DeskStudio3D }))
);

const PROJECT_FILTERS = [
  "All",
  "Next.js",
  "React",
  "Flutter",
  "TypeScript",
  "Full-Stack",
  "Offline-First",
  "Three.js",
  "Tailwind CSS",
];

const INQUIRY_TOPICS = [
  {
    id: "internship",
    label: "Internship / Hiring",
    placeholder:
      "Hi Darren! We have an internship or junior web developer opportunity we'd love to discuss...",
  },
  {
    id: "freelance",
    label: "Web Project",
    placeholder:
      "Hi Darren! I'd like to build an interactive website or web app. Here's my timeline and idea...",
  },
  {
    id: "collab",
    label: "Collaboration",
    placeholder:
      "Hey Darren! Want to team up on a hackathon, open-source repo, or creative build?",
  },
  {
    id: "hello",
    label: "Just Saying Hi",
    placeholder:
      "Hey Darren! Loved exploring your 3D clay studio portfolio...",
  },
];

const TOTAL_STUDIO_SECRETS = 6;

/* ── Playful Bouncy Clay Scroll Entrance Variants ── */
const clayHeadingVariants: Variants = {
  hidden: { opacity: 0, y: 28, scale: 0.94, rotate: -1.2 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    rotate: 0,
    transition: { type: "spring", stiffness: 230, damping: 18, mass: 0.9 },
  },
};

const clayStaggerContainer: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.09,
      delayChildren: 0.05,
    },
  },
};

const clayPopItem: Variants = {
  hidden: { opacity: 0, y: 32, scale: 0.92 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { type: "spring", stiffness: 250, damping: 19 },
  },
};

const clayPillPop: Variants = {
  hidden: { opacity: 0, scale: 0.72, y: 12 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { type: "spring", stiffness: 340, damping: 18 },
  },
};

function PhilippinesFlagSvg() {
  return (
    <svg
      viewBox="0 0 28 18"
      aria-label="Philippines flag"
      className="h-3.5 w-5 shrink-0 rounded-[3px] shadow-xs"
    >
      <rect width="28" height="9" fill="#0038A8" />
      <rect y="9" width="28" height="9" fill="#CE1126" />
      <polygon points="0,0 12,9 0,18" fill="#FFFFFF" />
      <circle cx="4.3" cy="9" r="2.1" fill="#FCD116" />
    </svg>
  );
}

function useManilaTime() {
  const [time, setTime] = useState("");
  useEffect(() => {
    const update = () => {
      try {
        setTime(
          new Intl.DateTimeFormat("en-PH", {
            timeZone: "Asia/Manila",
            hour: "numeric",
            minute: "2-digit",
            hour12: true,
          }).format(new Date())
        );
      } catch {
        setTime("GMT+8");
      }
    };
    update();
    const id = window.setInterval(update, 30_000);
    return () => window.clearInterval(id);
  }, []);
  return time;
}

export default function App() {
  const [nightMode, setNightMode] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    const param = new URLSearchParams(window.location.search).get("theme");
    if (param === "night") return true;
    if (param === "day") return false;
    return window.localStorage.getItem("dp-studio-theme") === "night";
  });
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [cameraPreset, setCameraPreset] =
    useState<StudioCameraPreset>("studio");
  const [discoveredProps, setDiscoveredProps] = useState<string[]>([]);
  const [activeSection, setActiveSection] = useState<string>("home");
  const [activeTile, setActiveTile] = useState<TechTile | null>(null);
  const [activeTimelineIdx, setActiveTimelineIdx] = useState<number>(2);
  const [activeFilter, setActiveFilter] = useState<string>("All");
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(
    null
  );
  const [codeModalOpen, setCodeModalOpen] = useState(false);
  const [codeModalTab, setCodeModalTab] = useState<"code" | "game">("code");
  const [resumeModalOpen, setResumeModalOpen] = useState(false);
  const [guestbookOpen, setGuestbookOpen] = useState(false);
  const [guestbookNotes, setGuestbookNotes] = useState<StickyNoteItem[]>(() => {
    if (typeof window === "undefined") return DEFAULT_GUESTBOOK_NOTES;
    try {
      const saved = window.localStorage.getItem("dp-corkboard-notes");
      if (saved) {
        const parsed = JSON.parse(saved) as StickyNoteItem[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // fallback
    }
    return DEFAULT_GUESTBOOK_NOTES;
  });
  const [commandOpen, setCommandOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  // Contact interactions
  const [copiedField, setCopiedField] = useState<"email" | "phone" | null>(
    null
  );
  const [topicId, setTopicId] = useState<string>("internship");
  const [formState, setFormState] = useState({
    name: "",
    email: "",
    message: "",
  });
  const [formSent, setFormSent] = useState(false);

  const manilaTime = useManilaTime();

  const notify = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 3400);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = nightMode ? "night" : "day";
    window.localStorage.setItem("dp-studio-theme", nightMode ? "night" : "day");
  }, [nightMode]);

  // Lock background page scroll whenever any modal/dialog is open
  const anyModalOpen = Boolean(
    selectedProject || resumeModalOpen || codeModalOpen || guestbookOpen || commandOpen
  );
  useEffect(() => {
    if (!anyModalOpen) return;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    const prevBodyPaddingRight = document.body.style.paddingRight;
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;

    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }
    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
      document.body.style.paddingRight = prevBodyPaddingRight;
    };
  }, [anyModalOpen]);

  useEffect(() => {
    return () => {
      soundEngine.stopLoFi();
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  // Deterministic scroll-position spy for Navbar active state
  useEffect(() => {
    const ids = ["home", "about", "projects", "contact"] as const;
    const syncActive = () => {
      if (window.scrollY < 120) {
        setActiveSection("home");
        return;
      }
      const nearBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 48;
      if (nearBottom) {
        setActiveSection("contact");
        return;
      }
      const probeY = window.scrollY + Math.min(260, window.innerHeight * 0.32);
      let current: string = "home";
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= probeY) {
          current = id;
        }
      }
      setActiveSection(current);
    };

    syncActive();
    window.addEventListener("scroll", syncActive, { passive: true });
    window.addEventListener("resize", syncActive, { passive: true });
    return () => {
      window.removeEventListener("scroll", syncActive);
      window.removeEventListener("resize", syncActive);
    };
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        "dp-corkboard-notes",
        JSON.stringify(guestbookNotes)
      );
    } catch {
      // ignore quota errors
    }
  }, [guestbookNotes]);

  const handleAddGuestbookNote = useCallback(
    (note: StickyNoteItem) => {
      setGuestbookNotes((prev) => [note, ...prev]);
      notify(`Pinned "${note.author}"'s note live onto the 3D corkboard!`);
    },
    [notify]
  );

  const handleDeleteGuestbookNote = useCallback(
    (id: string) => {
      setGuestbookNotes((prev) => prev.filter((n) => n.id !== id));
      notify("Removed sticky note from corkboard");
    },
    [notify]
  );

  const openCodeInspector = useCallback((initialTab: "code" | "game" = "code") => {
    setCodeModalTab(initialTab);
    setCodeModalOpen(true);
  }, []);

  const handlePop = useCallback(() => {
    soundEngine.playPop(490);
  }, []);

  const handleDiscoverProp = useCallback(
    (propId: string) => {
      setDiscoveredProps((prev) => {
        if (prev.includes(propId)) return prev;
        const next = [...prev, propId];
        if (next.length === TOTAL_STUDIO_SECRETS) {
          soundEngine.playTrophyChime();
          notify("★ Studio Master! You discovered all 6 interactive 3D props!");
        }
        return next;
      });
    },
    [notify]
  );

  const handleToggleNightMode = useCallback(() => {
    setNightMode((prev) => {
      const next = !prev;
      soundEngine.playLampClick(next);
      notify(
        next
          ? "Cozy Night Lamp Mode ON — starry sky & warm lamp glow"
          : "Warm Day Studio Mode ON"
      );
      return next;
    });
  }, [notify]);

  const handleToggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      soundEngine.setEnabled(next);
      if (!next) {
        setMusicPlaying(false);
        notify("Studio audio muted");
      } else {
        notify("Studio audio ON — tap the 3D orange speaker for lo-fi!");
      }
      return next;
    });
  }, [notify]);

  const handleToggleMusic = useCallback(() => {
    setMusicPlaying((prev) => {
      const next = !prev;
      if (next) {
        setSoundEnabled(true);
        soundEngine.startLoFi();
        notify("Playing cozy studio lo-fi notes ♫");
      } else {
        soundEngine.stopLoFi();
        notify("Studio lo-fi paused");
      }
      return next;
    });
  }, [notify]);

  // Global keyboard shortcuts (Ctrl+K / Cmd+K, L for Lamp, M for Music)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandOpen((v) => !v);
        return;
      }
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable);
      if (isTyping || e.ctrlKey || e.metaKey || e.altKey) return;

      if (e.key.toLowerCase() === "l") {
        handleToggleNightMode();
      } else if (e.key.toLowerCase() === "m") {
        handleToggleMusic();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleToggleMusic, handleToggleNightMode]);

  const handleJumpProjects = useCallback(() => {
    document.getElementById("projects")?.scrollIntoView({ behavior: "smooth" });
    notify("Jumped to Featured Projects");
  }, [notify]);

  const handleOpenProjectById = useCallback((projectId: string) => {
    const match = PROJECTS.find((p) => p.id === projectId);
    if (match) {
      setSelectedProject(match);
    } else {
      document.getElementById("projects")?.scrollIntoView({ behavior: "smooth" });
    }
  }, []);

  const handleSelectTile = useCallback((tile: TechTile) => {
    soundEngine.playPop(540);
    setActiveTile((prev) => (prev?.id === tile.id ? null : tile));
  }, []);

  const handleFilterFromSkill = useCallback(
    (skillTag: string) => {
      soundEngine.playPop(520);
      const matched = PROJECT_FILTERS.find(
        (f) => f.toLowerCase() === skillTag.toLowerCase()
      );
      setActiveFilter(matched ?? "All");
      document
        .getElementById("projects")
        ?.scrollIntoView({ behavior: "smooth" });
      if (matched) {
        notify(`Filtered projects by ${matched}`);
      } else {
        notify(`Showing all projects featuring ${skillTag}`);
      }
    },
    [notify]
  );

  const handleCopy = useCallback(
    async (field: "email" | "phone", value: string) => {
      soundEngine.playPop(600);
      try {
        await navigator.clipboard.writeText(value);
        setCopiedField(field);
        notify(
          field === "email"
            ? "Copied email to clipboard!"
            : "Copied phone number to clipboard!"
        );
        window.setTimeout(() => setCopiedField(null), 2000);
      } catch {
        notify("Clipboard unavailable — you can tap the link directly.");
      }
    },
    [notify]
  );

  const activeTopic = useMemo(
    () =>
      INQUIRY_TOPICS.find((t) => t.id === topicId) ?? INQUIRY_TOPICS[0],
    [topicId]
  );

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !formState.name.trim() ||
      !formState.email.trim() ||
      !formState.message.trim()
    ) {
      notify("Please fill out your name, email, and message.");
      return;
    }
    soundEngine.playTrophyChime();
    setFormSent(true);
    const subject = encodeURIComponent(
      `[${activeTopic.label}] Portfolio Inquiry from ${formState.name.trim()}`
    );
    const body = encodeURIComponent(
      `Hi Darren,\n\nTopic: ${activeTopic.label}\n\n${formState.message.trim()}\n\n— ${formState.name.trim()} (${formState.email.trim()})`
    );
    notify("Draft prepared! Opening your mail client.");
    window.location.href = `mailto:${CONTACT_INFO.email}?subject=${subject}&body=${body}`;
  };

  const filteredProjects = useMemo(() => {
    if (activeFilter === "All") return PROJECTS;
    return PROJECTS.filter((p) =>
      p.tags.some((t) => t.toLowerCase() === activeFilter.toLowerCase())
    );
  }, [activeFilter]);

  const filterCounts = useMemo(() => {
    const counts: Record<string, number> = { All: PROJECTS.length };
    PROJECT_FILTERS.slice(1).forEach((tag) => {
      counts[tag] = PROJECTS.filter((p) =>
        p.tags.some((t) => t.toLowerCase() === tag.toLowerCase())
      ).length;
    });
    return counts;
  }, []);

  const cycleModalProject = useCallback(
    (dir: -1 | 1) => {
      if (!selectedProject) return;
      const idx = PROJECTS.findIndex((p) => p.id === selectedProject.id);
      const nextIdx = (idx + dir + PROJECTS.length) % PROJECTS.length;
      soundEngine.playPop(540);
      setSelectedProject(PROJECTS[nextIdx]);
    },
    [selectedProject]
  );

  return (
    <div className="relative min-h-screen w-full overflow-x-clip transition-colors">
      {/* Living Blinking Stars & Clay Sparkles Studio Backdrop */}
      <StudioBackdrop nightMode={nightMode} />

      {/* Tactile Click Sparkle Burst Feedback */}
      <ClickSparkleBurst />

      <div className="relative z-10">
        <Navbar
          activeSection={activeSection}
          soundEnabled={soundEnabled}
          onToggleSound={handleToggleSound}
          nightMode={nightMode}
          onToggleNightMode={handleToggleNightMode}
          onOpenCommand={() => setCommandOpen(true)}
          onPop={handlePop}
        />

        <main className="w-full overflow-x-clip">
          {/* ════════════════════════════════════════════════════════════════
              HERO SECTION — Architectural Split Studio + Interactive 3D Atelier
              ════════════════════════════════════════════════════════════════ */}
          <section
            id="home"
            className="relative mx-auto flex min-h-[calc(100vh-4rem)] max-w-[1600px] scroll-mt-20 items-center px-4 py-8 sm:px-8 lg:px-12 lg:py-12"
          >
            <div className="grid w-full items-center gap-8 lg:grid-cols-[minmax(0,440px)_minmax(0,1fr)] xl:grid-cols-[minmax(0,470px)_minmax(0,1fr)] xl:gap-12">
              {/* LEFT COLUMN: Clean Architectural Identity Block */}
              <div className="relative z-10 min-w-0">
                <motion.div
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45 }}
                  className="clay-surface-lg p-6 sm:p-8"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--studio-border)] pb-3">
                    <span className="arch-eyebrow">01 // Creative Engineering Studio</span>
                    <span className="inline-flex items-center gap-1.5 border border-[var(--studio-border)] bg-[var(--studio-bg-soft)] px-2 py-0.5 font-mono-code text-[10px] font-bold uppercase">
                      <PhilippinesFlagSvg />
                      Antipolo, PH
                    </span>
                  </div>

                  <h1 className="font-display mt-5 text-[3.4rem] leading-[0.92] font-extrabold tracking-tight text-[var(--studio-ink)] sm:text-[4.4rem] xl:text-[4.8rem]">
                    <span className="block">Darren</span>
                    <span className="block">Paul T.</span>
                  </h1>

                  <div className="mt-4">
                    <span className="clay-ribbon inline-block px-3.5 py-1.5 font-mono-code text-[11px] font-bold tracking-[0.16em] uppercase">
                      {CONTACT_INFO.role}
                    </span>
                  </div>

                  <p className="mt-5 text-sm leading-relaxed text-[var(--studio-muted)]">
                    Building offline-first PWAs, full-stack Next.js commerce &amp; retail operating
                    systems, and interactive 3D web studios — unified under one architectural design
                    language.
                  </p>

                  {/* Primary Action Row */}
                  <div className="mt-6 flex flex-wrap items-center gap-2">
                    <a
                      href={CONTACT_INFO.resumePath}
                      download="Darren_Paul_T_CV.pdf"
                      onClick={() => {
                        soundEngine.playPop(580);
                        notify("Downloading Darren's CV (PDF)...");
                      }}
                      className="clay-btn-gold inline-flex min-h-[44px] items-center justify-center gap-2 px-4 font-mono-code text-[11px] font-bold tracking-[0.1em] uppercase"
                    >
                      <span>Download CV</span>
                      <ArrowDownToLine className="h-4 w-4" />
                    </a>

                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playPop(560);
                        setResumeModalOpen(true);
                      }}
                      title="Preview CV inline (PDF)"
                      aria-label="Preview CV inline"
                      className="clay-surface flex h-[44px] w-[44px] shrink-0 cursor-pointer items-center justify-center text-[var(--studio-ink)] transition-colors hover:bg-[var(--accent-gold)] hover:text-[#161614]"
                    >
                      <Eye className="h-4 w-4" />
                    </button>

                    <a
                      href="#projects"
                      onClick={handlePop}
                      className="clay-btn-orange inline-flex min-h-[44px] items-center justify-center gap-2 px-4 font-mono-code text-[11px] font-bold tracking-[0.1em] uppercase"
                    >
                      <span>View Work</span>
                      <ArrowRight className="h-4 w-4" />
                    </a>
                  </div>

                  {/* Architectural Tech Stack Mini-Grid (Clean on Mobile & Desktop!) */}
                  <div className="mt-6 border-t border-[var(--studio-border)] pt-4">
                    <p className="font-mono-code text-[10px] font-bold tracking-[0.16em] text-[var(--studio-muted)] uppercase">
                      Click any tile to inspect stack
                    </p>
                    <div className="mt-2.5 grid grid-cols-4 gap-2">
                      {TECH_TILES.map((tile) => (
                        <button
                          key={tile.id}
                          type="button"
                          onClick={() => handleSelectTile(tile)}
                          className={`flex min-h-10 cursor-pointer items-center justify-center border font-mono-code text-[11px] font-bold uppercase transition-colors ${
                            activeTile?.id === tile.id
                              ? "border-[#161614] bg-[var(--accent-gold)] text-[#161614]"
                              : "border-[var(--studio-border)] bg-[var(--studio-bg-soft)] text-[var(--studio-ink)] hover:bg-[var(--accent-gold)] hover:text-[#161614]"
                          }`}
                        >
                          {tile.short}
                        </button>
                      ))}
                    </div>

                    <AnimatePresence>
                      {activeTile && (
                        <motion.div
                          key={activeTile.id}
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 4 }}
                          className="mt-3 border border-[var(--studio-border)] bg-[var(--studio-bg-soft)] p-3"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <span className="font-display text-base font-bold text-[var(--studio-ink)]">
                                {activeTile.label}
                              </span>
                              <span className="ml-2 font-mono-code text-[10px] font-bold text-[var(--accent-slate)] uppercase">
                                {activeTile.category}
                              </span>
                              <p className="mt-1 text-xs leading-relaxed text-[var(--studio-muted)]">
                                {activeTile.note}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => setActiveTile(null)}
                              aria-label="Close skill note"
                              className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center border border-[var(--studio-border)]"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <div className="mt-2 flex justify-end">
                            <button
                              type="button"
                              onClick={() => handleFilterFromSkill(activeTile.filterTag)}
                              className="inline-flex cursor-pointer items-center gap-1 font-mono-code text-[11px] font-bold uppercase underline"
                            >
                              See related builds
                              <ArrowRight className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </motion.div>
              </div>

              {/* RIGHT COLUMN: Full Interactive 3D Architectural Atelier + Control Dock */}
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.08 }}
                className="min-w-0"
              >
                <div className="relative">
                  <SceneErrorBoundary
                    nightMode={nightMode}
                    onToggleNightMode={handleToggleNightMode}
                    onInspectCode={() => openCodeInspector("code")}
                    onToggleMusic={handleToggleMusic}
                  >
                    <Suspense
                      fallback={
                        <div className="clay-surface-lg grid-bg flex h-[430px] w-full flex-col items-center justify-center sm:h-[520px] lg:h-[600px]">
                          <div className="h-8 w-8 animate-spin border-2 border-[#161614] border-t-[#F0DA63]" />
                          <p className="mt-4 font-mono-code text-xs font-bold tracking-widest text-[var(--studio-muted)] uppercase">
                            Loading 3D Architectural Atelier...
                          </p>
                        </div>
                      }
                    >
                      <DeskStudio3D
                        nightMode={nightMode}
                        onToggleNightMode={handleToggleNightMode}
                        musicPlaying={musicPlaying}
                        onToggleMusic={handleToggleMusic}
                        onInspectCode={() => openCodeInspector("code")}
                        onJumpProjects={handleJumpProjects}
                        onOpenProject={handleOpenProjectById}
                        onOpenGuestbook={() => setGuestbookOpen(true)}
                        onNotify={notify}
                        cameraPreset={cameraPreset}
                        onDiscoverProp={handleDiscoverProp}
                        discoveredCount={discoveredProps.length}
                        totalSecrets={TOTAL_STUDIO_SECRETS}
                        latestNote={guestbookNotes[0]}
                      />
                    </Suspense>
                  </SceneErrorBoundary>

                  {/* Crisp Architectural Control Dock */}
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {(
                        [
                          { id: "studio", label: "Studio", icon: <Camera className="h-3.5 w-3.5" /> },
                          { id: "desk", label: "Desk", icon: <Monitor className="h-3.5 w-3.5" /> },
                          { id: "gallery", label: "Gallery", icon: <Sparkles className="h-3.5 w-3.5" /> },
                          { id: "corkboard", label: "Pinboard", icon: <Pin className="h-3.5 w-3.5" /> },
                        ] as const
                      ).map((cam) => {
                        const active = cameraPreset === cam.id;
                        return (
                          <button
                            key={cam.id}
                            type="button"
                            onClick={() => {
                              soundEngine.playPop(520);
                              setCameraPreset(cam.id);
                            }}
                            className={`inline-flex min-h-9 cursor-pointer items-center gap-1.5 px-3 font-mono-code text-[11px] font-bold uppercase transition-colors ${
                              active ? "clay-btn-gold" : "clay-surface hover:bg-[var(--studio-bg-soft)]"
                            }`}
                          >
                            {cam.icon}
                            <span>{cam.label}</span>
                          </button>
                        );
                      })}
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          handleDiscoverProp("lamp");
                          handleToggleNightMode();
                        }}
                        className={`inline-flex min-h-9 cursor-pointer items-center gap-1.5 px-3 font-mono-code text-[11px] font-bold uppercase transition-colors ${
                          nightMode ? "clay-btn-gold" : "clay-surface hover:bg-[var(--studio-bg-soft)]"
                        }`}
                      >
                        <LampDesk className="h-3.5 w-3.5" />
                        <span>{nightMode ? "Day" : "Lamp"}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          handleDiscoverProp("speaker");
                          handleToggleMusic();
                        }}
                        className={`inline-flex min-h-9 cursor-pointer items-center gap-1.5 px-3 font-mono-code text-[11px] font-bold uppercase transition-colors ${
                          musicPlaying ? "clay-btn-gold" : "clay-surface hover:bg-[var(--studio-bg-soft)]"
                        }`}
                      >
                        <Music className="h-3.5 w-3.5" />
                        <span>{musicPlaying ? "Pause" : "Lo-Fi"}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playPop(580);
                          handleDiscoverProp("corkboard");
                          setGuestbookOpen(true);
                        }}
                        className="clay-surface inline-flex min-h-9 cursor-pointer items-center gap-1.5 px-3 font-mono-code text-[11px] font-bold uppercase transition-colors hover:bg-[var(--studio-bg-soft)]"
                      >
                        <Pin className="h-3.5 w-3.5" />
                        <span>Pin Note</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playPop(600);
                          handleDiscoverProp("right-monitor");
                          openCodeInspector("game");
                        }}
                        className="clay-surface inline-flex min-h-9 cursor-pointer items-center gap-1.5 px-3 font-mono-code text-[11px] font-bold uppercase transition-colors hover:bg-[var(--studio-bg-soft)]"
                      >
                        <Gamepad2 className="h-3.5 w-3.5" />
                        <span>Type Game</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playPop(600);
                          handleDiscoverProp("right-monitor");
                          openCodeInspector("code");
                        }}
                        className="clay-surface inline-flex min-h-9 cursor-pointer items-center gap-1.5 px-3 font-mono-code text-[11px] font-bold uppercase transition-colors hover:bg-[var(--studio-bg-soft)]"
                      >
                        <Code2 className="h-3.5 w-3.5" />
                        <span>Code</span>
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </section>

          {/* ════════════════════════════════════════════════════════════════
              ABOUT ME — Playful Spring Entrance + Interactive Timeline Stepper
              ════════════════════════════════════════════════════════════════ */}
          <section
            id="about"
            className="scroll-mt-20 border-t border-[var(--studio-border)] py-20 sm:py-28"
          >
            <div className="mx-auto max-w-[1320px] px-5 sm:px-10">
              <motion.div
                variants={clayHeadingVariants}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: false, amount: 0.2 }}
                className="flex flex-col justify-between gap-5 md:flex-row md:items-end"
              >
                <div>
                  <motion.span
                    whileHover={{ scale: 1.06, rotate: -2 }}
                    className="inline-flex items-center gap-2 rounded-full bg-[#F58216]/12 px-4 py-1.5 text-xs font-extrabold tracking-[0.14em] text-[#F58216] uppercase"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    About Me
                  </motion.span>
                  <h2 className="mt-3 font-display text-3xl font-black tracking-tight text-[var(--studio-ink)] sm:text-5xl">
                    Crafting playful, fast &amp; dependable web products.
                  </h2>
                </div>
                <motion.button
                  whileHover={{ y: -2, scale: 1.04 }}
                  whileTap={{ scale: 0.95 }}
                  type="button"
                  onClick={() => {
                    soundEngine.playPop(560);
                    openCodeInspector("code");
                  }}
                  className="clay-surface inline-flex min-h-[44px] cursor-pointer items-center gap-2 self-start rounded-full px-5 text-xs font-extrabold text-[var(--studio-ink)] md:self-auto"
                >
                  <Code2 className="h-4 w-4 text-[#2E52B2]" />
                  Inspect portfolio.js
                </motion.button>
              </motion.div>

              <div className="mt-10 grid gap-6 lg:grid-cols-12 lg:gap-8">
                {/* Bio + Highlights TiltCard with Playful Spring Enter & Exit */}
                <motion.div
                  initial={{ opacity: 0, y: 38, scale: 0.92, rotate: -1.5 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
                  viewport={{ once: false, amount: 0.18 }}
                  transition={{ type: "spring", stiffness: 210, damping: 18 }}
                  className="min-w-0 lg:col-span-5"
                >
                  <TiltCard className="clay-surface-lg flex h-full flex-col justify-between rounded-[2rem] p-7 sm:p-9">
                    <div>
                      <div className="inline-flex items-center gap-2 rounded-full bg-[#22A06B]/14 px-3 py-1 text-xs font-bold text-[#1D8C5C] dark:text-[#4ADE80]">
                        <span className="h-2 w-2 animate-pulse rounded-full bg-current" />
                        Available for Internship &amp; Junior Dev Roles
                      </div>
                      <p className="mt-5 text-base leading-relaxed text-[var(--studio-ink)]/90">
                        I&apos;m <strong>Darren Paul T.</strong>, a BS
                        Information Technology student and web developer based
                        in <strong>Antipolo City, Philippines</strong>. I love
                        turning complex ideas into clean, responsive interfaces
                        that feel genuinely joyful to use.
                      </p>
                      <p className="mt-4 text-sm leading-relaxed text-[var(--studio-muted)]">
                        From multi-vendor e-commerce marketplaces and QR
                        classroom suites to interactive 3D WebGL studios, I
                        focus on crisp typography, thoughtful workflows, and
                        maintainable code.
                      </p>
                    </div>

                    <motion.div
                      variants={clayStaggerContainer}
                      initial="hidden"
                      whileInView="visible"
                      viewport={{ once: false, amount: 0.2 }}
                      className="mt-8 grid grid-cols-3 gap-3 border-t border-[var(--studio-border)] pt-6 text-center"
                    >
                      {[
                        { val: "4+", lbl: "Key Builds", col: "#F58216" },
                        { val: "BS IT", lbl: "Student", col: "#2E52B2" },
                        { val: "PH", lbl: "GMT+8", col: "#22A06B" },
                      ].map((stat) => (
                        <motion.div
                          key={stat.lbl}
                          variants={clayPillPop}
                          whileHover={{ y: -3, scale: 1.05 }}
                          className="rounded-2xl bg-[var(--studio-bg-soft)] p-3"
                        >
                          <div
                            className="font-display text-2xl font-black"
                            style={{ color: stat.col }}
                          >
                            {stat.val}
                          </div>
                          <div className="mt-0.5 text-[11px] font-bold text-[var(--studio-muted)]">
                            {stat.lbl}
                          </div>
                        </motion.div>
                      ))}
                    </motion.div>
                  </TiltCard>
                </motion.div>

                {/* Interactive Journey Timeline Stepper with Staggered Slide-Bounce Enter & Exit */}
                <motion.div
                  variants={clayStaggerContainer}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: false, amount: 0.16 }}
                  className="min-w-0 space-y-4 lg:col-span-7"
                >
                  {TIMELINE.map((step, idx) => {
                    const isSelected = activeTimelineIdx === idx;
                    return (
                      <motion.button
                        key={step.year}
                        variants={{
                          hidden: { opacity: 0, x: 38, scale: 0.94 },
                          visible: {
                            opacity: 1,
                            x: 0,
                            scale: 1,
                            transition: {
                              type: "spring",
                              stiffness: 240,
                              damping: 19,
                            },
                          },
                        }}
                        type="button"
                        onClick={() => {
                          soundEngine.playPop(500 + idx * 45);
                          setActiveTimelineIdx(idx);
                        }}
                        whileHover={{ x: 6, scale: 1.01 }}
                        whileTap={{ scale: 0.985 }}
                        className={`clay-surface flex w-full cursor-pointer gap-5 rounded-3xl p-6 text-left transition ${
                          isSelected
                            ? "ring-2 ring-[#F58216] ring-offset-2 ring-offset-[var(--studio-bg)]"
                            : "opacity-85 hover:opacity-100"
                        }`}
                      >
                        <div className="flex flex-col items-center">
                          <span
                            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl font-display text-sm font-black text-white shadow-md"
                            style={{ backgroundColor: step.accent }}
                          >
                            0{idx + 1}
                          </span>
                        </div>
                        <div className="flex-1">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs font-extrabold tracking-[0.12em] text-[var(--studio-muted)] uppercase">
                              {step.year}
                            </span>
                            {isSelected && (
                              <span className="rounded-full bg-[#F58216]/15 px-2.5 py-0.5 text-[10px] font-extrabold text-[#F58216] uppercase">
                                Active Chapter
                              </span>
                            )}
                          </div>
                          <h3 className="mt-1 font-display text-xl font-extrabold text-[var(--studio-ink)]">
                            {step.title}
                          </h3>
                          <p className="mt-1.5 text-sm leading-relaxed text-[var(--studio-muted)]">
                            {step.description}
                          </p>
                        </div>
                      </motion.button>
                    );
                  })}
                </motion.div>
              </div>

              {/* Interactive Tech Stack Shelf with Cascading Pebble Enter & Exit */}
              <motion.div
                variants={clayStaggerContainer}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: false, amount: 0.16 }}
                className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
              >
                {TECH_STACK_GROUPS.map((group) => (
                  <motion.div
                    key={group.label}
                    variants={clayPopItem}
                    whileHover={{ y: -4 }}
                    className="clay-surface rounded-3xl p-5"
                  >
                    <h3 className="text-xs font-extrabold tracking-[0.14em] text-[var(--studio-muted)] uppercase">
                      {group.label}
                    </h3>
                    <div className="mt-3.5 flex flex-wrap gap-2">
                      {group.items.map((item) => (
                        <motion.button
                          key={item}
                          whileHover={{ y: -2, scale: 1.06 }}
                          whileTap={{ scale: 0.94 }}
                          type="button"
                          onClick={() => handleFilterFromSkill(item)}
                          className="min-h-[34px] cursor-pointer rounded-full border border-[var(--studio-border)] bg-[var(--studio-bg-soft)] px-3 py-1 text-xs font-bold text-[var(--studio-ink)] transition hover:border-[#F58216] hover:text-[#F58216]"
                        >
                          {item}
                        </motion.button>
                      ))}
                    </div>
                  </motion.div>
                ))}
              </motion.div>

              {/* Live GitHub Stats & Clay Contribution Activity Widget */}
              <GitHubStatsWidget />
            </div>
          </section>

          {/* ════════════════════════════════════════════════════════════════
              FEATURED PROJECTS SHOWCASE — Bouncy Clay Card Drop + Filter
              ════════════════════════════════════════════════════════════════ */}
          <section
            id="projects"
            className="scroll-mt-20 border-t border-[var(--studio-border)] py-20 sm:py-28"
          >
            <div className="mx-auto max-w-[1320px] px-5 sm:px-10">
              <motion.div
                variants={clayHeadingVariants}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: false, amount: 0.2 }}
                className="flex flex-col justify-between gap-5 md:flex-row md:items-end"
              >
                <div>
                  <motion.span
                    whileHover={{ scale: 1.06, rotate: 2 }}
                    className="inline-flex items-center gap-2 rounded-full bg-[#2E52B2]/12 px-4 py-1.5 text-xs font-extrabold tracking-[0.14em] text-[#2E52B2] uppercase dark:text-[#7BA4FF]"
                  >
                    Selected Work
                  </motion.span>
                  <h2 className="mt-3 font-display text-3xl font-black tracking-tight text-[var(--studio-ink)] sm:text-5xl">
                    Projects Built in the Studio
                  </h2>
                </div>
                <p className="max-w-md text-sm text-[var(--studio-muted)]">
                  Filter by stack or tap any build to inspect case-study
                  highlights, live demos, and GitHub repositories.
                </p>
              </motion.div>

              {/* Playful Bouncy Filter Pills */}
              <motion.div
                variants={clayStaggerContainer}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: false, amount: 0.25 }}
                role="tablist"
                aria-label="Filter projects by technology"
                className="mt-8 flex flex-wrap gap-2.5"
              >
                {PROJECT_FILTERS.map((tag) => {
                  const isActive = activeFilter === tag;
                  return (
                    <motion.button
                      key={tag}
                      variants={clayPillPop}
                      whileHover={{ y: -2, scale: 1.05 }}
                      whileTap={{ scale: 0.94 }}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => {
                        soundEngine.playPop(500);
                        setActiveFilter(tag);
                      }}
                      className={`inline-flex min-h-[40px] shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-4 text-xs font-extrabold tracking-wide transition ${
                        isActive
                          ? "clay-btn-orange"
                          : "clay-surface text-[var(--studio-ink)] hover:text-[#F58216]"
                      }`}
                    >
                      <span>{tag}</span>
                      <span
                        className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                          isActive
                            ? "bg-white/25 text-white"
                            : "bg-[var(--studio-bg-soft)] text-[var(--studio-muted)]"
                        }`}
                      >
                        {filterCounts[tag] ?? 0}
                      </span>
                    </motion.button>
                  );
                })}
              </motion.div>

              {/* Interactive 3D Tilt Project Cards Grid with Playful Spring Drop */}
              <motion.div layout className="mt-8 grid gap-7 md:grid-cols-2">
                <AnimatePresence mode="popLayout">
                  {filteredProjects.map((project, idx) => (
                    <motion.div
                      layout
                      key={project.id}
                      initial={{
                        opacity: 0,
                        y: 44,
                        scale: 0.91,
                        rotate: idx % 2 === 0 ? -1.8 : 1.8,
                      }}
                      whileInView={{
                        opacity: 1,
                        y: 0,
                        scale: 1,
                        rotate: 0,
                      }}
                      viewport={{ once: false, amount: 0.15 }}
                      exit={{ opacity: 0, scale: 0.92, y: 12 }}
                      transition={{
                        type: "spring",
                        stiffness: 220,
                        damping: 19,
                        delay: (idx % 2) * 0.08,
                      }}
                    >
                      <TiltCard className="clay-surface-lg group flex h-full flex-col justify-between rounded-[2rem] p-6 sm:p-7">
                        <div>
                          {/* Preview Banner (Auto-supports real screenshots via project.previewImage!) */}
                          <button
                            type="button"
                            onClick={() => {
                              soundEngine.playPop(560);
                              setSelectedProject(project);
                            }}
                            className="mb-5 block w-full cursor-pointer text-left focus:outline-none"
                            aria-label={`Open details for ${project.title}`}
                          >
                            <ProjectMockupPreview
                              projectId={project.id}
                              accent={project.accent}
                              previewImage={project.previewImage}
                              title={project.title}
                            />
                          </button>

                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-center gap-3.5">
                              <div
                                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl font-display text-sm font-black text-white shadow-md transition-transform group-hover:scale-105"
                                style={{ backgroundColor: project.accent }}
                              >
                                {project.iconLabel}
                              </div>
                              <div>
                                <span className="text-[11px] font-extrabold tracking-[0.14em] text-[var(--studio-muted)] uppercase">
                                  {project.year}
                                </span>
                                <h3 className="font-display text-xl font-black text-[var(--studio-ink)] sm:text-2xl">
                                  {project.title}
                                </h3>
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => {
                                soundEngine.playPop(560);
                                setSelectedProject(project);
                              }}
                              aria-label={`Inspect details for ${project.title}`}
                              className="clay-surface flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full text-[var(--studio-ink)] transition hover:scale-110 hover:text-[#F58216]"
                            >
                              <ArrowUpRight className="h-4 w-4" />
                            </button>
                          </div>

                          <p className="mt-3 text-xs font-bold text-[#F58216]">
                            {project.subtitle}
                          </p>
                          <p className="mt-2.5 text-sm leading-relaxed text-[var(--studio-muted)]">
                            {project.description}
                          </p>

                          <div className="mt-4 flex flex-wrap gap-1.5">
                            {project.tags.map((tag) => (
                              <span
                                key={tag}
                                className="rounded-full border border-[var(--studio-border)] bg-[var(--studio-bg-soft)] px-3 py-1 text-[11px] font-bold text-[var(--studio-ink)]"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--studio-border)] pt-5">
                          <button
                            type="button"
                            onClick={() => {
                              soundEngine.playPop(540);
                              setSelectedProject(project);
                            }}
                            className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 text-xs font-extrabold tracking-[0.08em] text-[var(--studio-ink)] uppercase transition hover:text-[#F58216]"
                          >
                            Inspect Case Study
                            <ArrowRight className="h-3.5 w-3.5" />
                          </button>

                          <div className="flex items-center gap-2">
                            {project.liveUrl && (
                              <a
                                href={project.liveUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={handlePop}
                                className="clay-btn-gold inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-4 text-[11px] font-extrabold uppercase"
                              >
                                Live
                                <ExternalLink className="h-3 w-3" />
                              </a>
                            )}
                            <a
                              href={project.githubUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={handlePop}
                              className="clay-surface inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-4 text-[11px] font-extrabold text-[var(--studio-ink)] uppercase transition hover:text-[#F58216]"
                            >
                              <Github className="h-3.5 w-3.5" />
                              Code
                            </a>
                          </div>
                        </div>
                      </TiltCard>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </motion.div>
            </div>
          </section>

          {/* ════════════════════════════════════════════════════════════════
              INTERACTIVE CONTACT STUDIO — Playful Elastic Entrance
              ════════════════════════════════════════════════════════════════ */}
          <section
            id="contact"
            className="scroll-mt-20 border-t border-[var(--studio-border)] py-20 sm:py-28"
          >
            <div className="mx-auto max-w-[1320px] px-5 sm:px-10">
              <div className="grid gap-10 lg:grid-cols-12">
                {/* Left Info & Staggered Bouncy Contact Cards */}
                <div className="min-w-0 lg:col-span-5">
                  <motion.div
                    variants={clayHeadingVariants}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: false, amount: 0.2 }}
                  >
                    <motion.span
                      whileHover={{ scale: 1.06, rotate: -2 }}
                      className="inline-flex items-center gap-2 rounded-full bg-[#F8BE43]/25 px-4 py-1.5 text-xs font-extrabold tracking-[0.14em] text-[#B87408] uppercase dark:text-[#F8BE43]"
                    >
                      <MessageSquare className="h-3.5 w-3.5" />
                      Get In Touch
                    </motion.span>
                    <h2 className="mt-3 font-display text-3xl font-black tracking-tight text-[var(--studio-ink)] sm:text-5xl">
                      Let&apos;s build something memorable.
                    </h2>
                    <p className="mt-4 text-sm leading-relaxed text-[var(--studio-muted)]">
                      Looking for a web developer intern, collaborator, or
                      someone to craft an interactive site? Pick a topic or copy
                      my contact details below.
                    </p>

                    {manilaTime && (
                      <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-[var(--studio-border)] bg-[var(--studio-bg-soft)] px-3.5 py-1.5 text-xs font-bold text-[var(--studio-ink)]">
                        <Clock className="h-3.5 w-3.5 text-[#F58216]" />
                        <span>Antipolo Local Time: {manilaTime} (GMT+8)</span>
                      </div>
                    )}
                  </motion.div>

                  <motion.div
                    variants={clayStaggerContainer}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: false, amount: 0.16 }}
                    className="mt-6 space-y-3.5"
                  >
                    {/* Email Copy Card */}
                    <motion.div
                      variants={clayPopItem}
                      whileHover={{ x: 4 }}
                      className="clay-surface flex items-center justify-between gap-3 rounded-2xl p-4"
                    >
                      <div className="flex min-w-0 items-center gap-3.5">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F58216]/15 text-[#F58216]">
                          <Mail className="h-5 w-5" />
                        </span>
                        <div className="min-w-0">
                          <div className="text-[11px] font-extrabold tracking-wider text-[var(--studio-muted)] uppercase">
                            Email
                          </div>
                          <a
                            href={`mailto:${CONTACT_INFO.email}`}
                            className="block truncate text-sm font-bold text-[var(--studio-ink)] hover:text-[#F58216]"
                          >
                            {CONTACT_INFO.email}
                          </a>
                        </div>
                      </div>
                      <motion.button
                        whileHover={{ scale: 1.08 }}
                        whileTap={{ scale: 0.92 }}
                        type="button"
                        onClick={() => handleCopy("email", CONTACT_INFO.email)}
                        aria-label="Copy email address"
                        className="clay-surface flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full text-[var(--studio-ink)] hover:text-[#F58216]"
                      >
                        {copiedField === "email" ? (
                          <Check className="h-4 w-4 text-[#22A06B]" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                      </motion.button>
                    </motion.div>

                    {/* Phone Copy Card */}
                    <motion.div
                      variants={clayPopItem}
                      whileHover={{ x: 4 }}
                      className="clay-surface flex items-center justify-between gap-3 rounded-2xl p-4"
                    >
                      <div className="flex min-w-0 items-center gap-3.5">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#2E52B2]/15 text-[#2E52B2] dark:text-[#7BA4FF]">
                          <Phone className="h-5 w-5" />
                        </span>
                        <div className="min-w-0">
                          <div className="text-[11px] font-extrabold tracking-wider text-[var(--studio-muted)] uppercase">
                            Phone
                          </div>
                          <a
                            href={`tel:${CONTACT_INFO.phoneHref}`}
                            className="block truncate text-sm font-bold text-[var(--studio-ink)] hover:text-[#F58216]"
                          >
                            {CONTACT_INFO.phoneDisplay}
                          </a>
                        </div>
                      </div>
                      <motion.button
                        whileHover={{ scale: 1.08 }}
                        whileTap={{ scale: 0.92 }}
                        type="button"
                        onClick={() =>
                          handleCopy("phone", CONTACT_INFO.phoneDisplay)
                        }
                        aria-label="Copy phone number"
                        className="clay-surface flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full text-[var(--studio-ink)] hover:text-[#F58216]"
                      >
                        {copiedField === "phone" ? (
                          <Check className="h-4 w-4 text-[#22A06B]" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                      </motion.button>
                    </motion.div>

                    {/* Location Card */}
                    <motion.div
                      variants={clayPopItem}
                      whileHover={{ x: 4 }}
                      className="clay-surface flex items-center gap-3.5 rounded-2xl p-4"
                    >
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E04F5F]/15 text-[#E04F5F]">
                        <MapPin className="h-5 w-5" />
                      </span>
                      <div>
                        <div className="text-[11px] font-extrabold tracking-wider text-[var(--studio-muted)] uppercase">
                          Studio Base
                        </div>
                        <div className="flex items-center gap-2 text-sm font-bold text-[var(--studio-ink)]">
                          <span>{CONTACT_INFO.fullAddress}</span>
                          <PhilippinesFlagSvg />
                        </div>
                      </div>
                    </motion.div>
                  </motion.div>

                  {/* Social Pills with Spring Bounce */}
                  <motion.div
                    variants={clayStaggerContainer}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: false, amount: 0.2 }}
                    className="mt-6 flex flex-wrap gap-2.5"
                  >
                    {[
                      {
                        label: "GitHub",
                        href: CONTACT_INFO.github,
                        icon: <Github className="h-4 w-4" />,
                      },
                      { label: "Discord ↗", href: CONTACT_INFO.discord },
                      { label: "Facebook ↗", href: CONTACT_INFO.facebook },
                    ].map((s) => (
                      <motion.a
                        key={s.label}
                        variants={clayPillPop}
                        whileHover={{ y: -3, scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        href={s.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={handlePop}
                        className="clay-surface inline-flex min-h-[42px] items-center gap-2 rounded-full px-4 text-xs font-extrabold text-[var(--studio-ink)] hover:text-[#F58216]"
                      >
                        {s.icon}
                        {s.label}
                      </motion.a>
                    ))}
                  </motion.div>
                </div>

                {/* Right Clay Contact Form with Elastic Spring Enter & Exit */}
                <motion.div
                  initial={{ opacity: 0, y: 42, scale: 0.93, rotate: 1.2 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
                  viewport={{ once: false, amount: 0.16 }}
                  transition={{ type: "spring", stiffness: 210, damping: 18 }}
                  className="min-w-0 lg:col-span-7"
                >
                  <form
                    onSubmit={handleFormSubmit}
                    className="clay-surface-lg rounded-[2rem] p-7 sm:p-9"
                  >
                    <h3 className="font-display text-2xl font-black text-[var(--studio-ink)]">
                      Send a Quick Note
                    </h3>
                    <p className="mt-1 text-xs text-[var(--studio-muted)]">
                      Select a topic and compose a direct note straight to{" "}
                      <span className="font-semibold text-[var(--studio-ink)]">
                        {CONTACT_INFO.email}
                      </span>
                      .
                    </p>

                    {/* Interactive Topic Chips */}
                    <div className="mt-5 flex flex-wrap gap-2">
                      {INQUIRY_TOPICS.map((topic) => {
                        const active = topicId === topic.id;
                        return (
                          <motion.button
                            key={topic.id}
                            whileHover={{ y: -2, scale: 1.04 }}
                            whileTap={{ scale: 0.95 }}
                            type="button"
                            onClick={() => {
                              soundEngine.playPop(530);
                              setTopicId(topic.id);
                            }}
                            className={`min-h-[36px] cursor-pointer rounded-full px-3.5 text-xs font-extrabold transition ${
                              active
                                ? "clay-btn-orange"
                                : "border border-[var(--studio-border)] bg-[var(--studio-bg-soft)] text-[var(--studio-ink)] hover:border-[#F58216]"
                            }`}
                          >
                            {topic.label}
                          </motion.button>
                        );
                      })}
                    </div>

                    <div className="mt-5 grid gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="contact-name"
                          className="mb-1.5 block text-xs font-extrabold tracking-wider text-[var(--studio-muted)] uppercase"
                        >
                          Your Name
                        </label>
                        <input
                          id="contact-name"
                          type="text"
                          required
                          value={formState.name}
                          onChange={(e) => {
                            setFormSent(false);
                            setFormState((s) => ({
                              ...s,
                              name: e.target.value,
                            }));
                          }}
                          placeholder="Alex Rivera"
                          className="w-full rounded-2xl border border-[var(--studio-border)] bg-[var(--studio-bg-soft)] px-4 py-3 text-sm text-[var(--studio-ink)] outline-none transition focus:border-[#F58216] focus:ring-2 focus:ring-[#F58216]/25"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="contact-email"
                          className="mb-1.5 block text-xs font-extrabold tracking-wider text-[var(--studio-muted)] uppercase"
                        >
                          Your Email
                        </label>
                        <input
                          id="contact-email"
                          type="email"
                          required
                          value={formState.email}
                          onChange={(e) => {
                            setFormSent(false);
                            setFormState((s) => ({
                              ...s,
                              email: e.target.value,
                            }));
                          }}
                          placeholder="alex@studio.dev"
                          className="w-full rounded-2xl border border-[var(--studio-border)] bg-[var(--studio-bg-soft)] px-4 py-3 text-sm text-[var(--studio-ink)] outline-none transition focus:border-[#F58216] focus:ring-2 focus:ring-[#F58216]/25"
                        />
                      </div>
                    </div>

                    <div className="mt-4">
                      <div className="mb-1.5 flex items-center justify-between">
                        <label
                          htmlFor="contact-message"
                          className="text-xs font-extrabold tracking-wider text-[var(--studio-muted)] uppercase"
                        >
                          Message
                        </label>
                        <span className="text-[11px] font-semibold text-[var(--studio-muted)]">
                          {formState.message.length} chars
                        </span>
                      </div>
                      <textarea
                        id="contact-message"
                        rows={5}
                        required
                        value={formState.message}
                        onChange={(e) => {
                          setFormSent(false);
                          setFormState((s) => ({
                            ...s,
                            message: e.target.value,
                          }));
                        }}
                        placeholder={activeTopic.placeholder}
                        className="w-full resize-none rounded-2xl border border-[var(--studio-border)] bg-[var(--studio-bg-soft)] px-4 py-3 text-sm text-[var(--studio-ink)] outline-none transition focus:border-[#F58216] focus:ring-2 focus:ring-[#F58216]/25"
                      />
                    </div>

                    <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                      <span className="text-xs text-[var(--studio-muted)]">
                        {formSent
                          ? "✓ Mail draft opened — thanks for reaching out!"
                          : "Typically replies within 24 hours."}
                      </span>
                      <motion.button
                        whileHover={{ y: -2, scale: 1.03 }}
                        whileTap={{ scale: 0.96 }}
                        type="submit"
                        className="clay-btn-orange inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-full px-7 text-xs font-extrabold tracking-[0.1em] uppercase sm:w-auto"
                      >
                        <Send className="h-4 w-4" />
                        Send Message
                      </motion.button>
                    </div>
                  </form>
                </motion.div>
              </div>
            </div>
          </section>
        </main>

        {/* ════════════════════════════════════════════════════════════════
            FOOTER
            ════════════════════════════════════════════════════════════════ */}
        <footer className="border-t border-[var(--studio-border)] py-8">
          <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-4 px-5 text-center sm:flex-row sm:px-10 sm:text-left">
            <div className="flex flex-col items-center gap-2 sm:flex-row sm:gap-3">
              <span className="font-display text-2xl font-black text-[var(--studio-ink)]">
                dp<span className="text-[#F58216]">.</span>
              </span>
              <span className="text-xs text-[var(--studio-muted)]">
                © {new Date().getFullYear()} {CONTACT_INFO.fullName} · Built
                with React, Tailwind CSS &amp; Three.js · Press{" "}
                <kbd className="rounded border border-[var(--studio-border)] bg-[var(--studio-bg-soft)] px-1.5 py-0.5 text-[10px] font-bold">
                  Ctrl+K
                </kbd>{" "}
                for commands
              </span>
            </div>
            <a
              href="#home"
              onClick={handlePop}
              className="clay-surface inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-4 text-xs font-extrabold text-[var(--studio-ink)] transition hover:-translate-y-0.5 hover:text-[#F58216]"
            >
              Back to Studio
              <ArrowUp className="h-3.5 w-3.5" />
            </a>
          </div>
        </footer>
      </div>

      {/* ════════════════════════════════════════════════════════════════
          INTERACTIVE MODALS, COMMAND PALETTE & FLOATING CLAY TOAST
          ════════════════════════════════════════════════════════════════ */}
      <CodeInspectorModal
        open={codeModalOpen}
        initialTab={codeModalTab}
        onClose={() => setCodeModalOpen(false)}
        onNotify={notify}
      />

      <ResumePreviewModal
        open={resumeModalOpen}
        onClose={() => setResumeModalOpen(false)}
        onNotify={notify}
      />

      <CorkboardGuestbookModal
        open={guestbookOpen}
        notes={guestbookNotes}
        onAddNote={handleAddGuestbookNote}
        onDeleteNote={handleDeleteGuestbookNote}
        onClose={() => setGuestbookOpen(false)}
      />

      <ProjectDetailModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
        onPrev={() => cycleModalProject(-1)}
        onNext={() => cycleModalProject(1)}
      />

      <CommandPalette
        open={commandOpen}
        onClose={() => setCommandOpen(false)}
        nightMode={nightMode}
        musicPlaying={musicPlaying}
        onToggleNightMode={handleToggleNightMode}
        onToggleMusic={handleToggleMusic}
        onInspectCode={() => openCodeInspector("code")}
        onPlayTypingGame={() => openCodeInspector("game")}
        onOpenGuestbook={() => setGuestbookOpen(true)}
        onPreviewResume={() => setResumeModalOpen(true)}
        onSetCameraPreset={setCameraPreset}
        onCopyEmail={() => handleCopy("email", CONTACT_INFO.email)}
      />

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.94 }}
            role="status"
            aria-live="polite"
            className="clay-surface-lg fixed right-4 bottom-5 left-4 z-[90] mx-auto flex w-fit max-w-[calc(100vw-2rem)] items-center gap-2.5 rounded-full px-5 py-2.5 text-xs font-bold text-[var(--studio-ink)]"
          >
            <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#F58216]" />
            <span>{toast}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
