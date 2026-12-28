import { useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  Code2,
  Copy,
  Gamepad2,
  Play,
  RotateCcw,
  Terminal,
  Trophy,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { CONTACT_INFO } from "../data/portfolio";
import { soundEngine } from "../lib/sound";

interface CodeInspectorModalProps {
  open: boolean;
  initialTab?: "code" | "game";
  onClose: () => void;
  onNotify: (msg: string) => void;
}

const DEVELOPER_JSON = {
  name: CONTACT_INFO.fullName,
  role: "Web Developer",
  location: CONTACT_INFO.fullAddress,
  education: "BS Information Technology",
  stack: [
    "React",
    "Next.js",
    "TypeScript",
    "Three.js",
    "Tailwind CSS",
    "PHP",
    "MySQL",
  ],
  availableForWork: true,
  email: CONTACT_INFO.email,
  github: CONTACT_INFO.github,
};

const TYPING_PROMPTS = [
  'const studio = createClayWorld({ dev: "Darren Paul T." });',
  "function buildWebApp(stack) { return stack.map(shipCleanCode); }",
  'export const status = { city: "Antipolo", openToWork: true };',
  "const lamp = toggleNightMode(scene); playLoFiBeats(speaker);",
];

const GAME_SECONDS = 15;

export function CodeInspectorModal({
  open,
  initialTab = "code",
  onClose,
  onNotify,
}: CodeInspectorModalProps) {
  const [tab, setTab] = useState<"code" | "game">(initialTab);
  const [ranOutput, setRanOutput] = useState<string[] | null>(null);
  const [copied, setCopied] = useState(false);

  // 15-Second Speed Type Mini-Game state
  const [promptIdx, setPromptIdx] = useState(0);
  const [typed, setTyped] = useState("");
  const [timeLeft, setTimeLeft] = useState(GAME_SECONDS);
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);
  const [bestWpm, setBestWpm] = useState<number>(() => {
    if (typeof window === "undefined") return 0;
    return Number(window.localStorage.getItem("dp-best-wpm") || "0");
  });
  const inputRef = useRef<HTMLInputElement | null>(null);

  const promptText = TYPING_PROMPTS[promptIdx % TYPING_PROMPTS.length];

  useEffect(() => {
    if (open) {
      setTab(initialTab);
    }
  }, [open, initialTab]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (!running || finished) return;
    const id = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          setRunning(false);
          setFinished(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, finished]);

  const { correctChars, accuracy, wpm } = useMemo(() => {
    let correct = 0;
    for (let i = 0; i < typed.length; i++) {
      if (typed[i] === promptText[i]) correct++;
    }
    const elapsed = Math.max(1, GAME_SECONDS - timeLeft);
    const acc =
      typed.length === 0 ? 100 : Math.round((correct / typed.length) * 100);
    const calcWpm = Math.round((correct / 5) / (elapsed / 60));
    return { correctChars: correct, accuracy: acc, wpm: calcWpm };
  }, [promptText, timeLeft, typed]);

  useEffect(() => {
    if (finished && wpm > bestWpm) {
      setBestWpm(wpm);
      window.localStorage.setItem("dp-best-wpm", String(wpm));
      soundEngine.playTrophyChime();
      onNotify(`New Studio Typing Record: ${wpm} WPM!`);
    } else if (finished) {
      soundEngine.playTrophyChime();
    }
  }, [bestWpm, finished, onNotify, wpm]);

  const resetGame = (nextPrompt = false) => {
    if (nextPrompt) setPromptIdx((i) => (i + 1) % TYPING_PROMPTS.length);
    setTyped("");
    setTimeLeft(GAME_SECONDS);
    setRunning(false);
    setFinished(false);
    window.setTimeout(() => inputRef.current?.focus(), 60);
  };

  const handleTypingChange = (value: string) => {
    if (finished) return;
    if (!running && value.length > 0) {
      setRunning(true);
    }
    soundEngine.playPop(520 + (value.length % 6) * 28);
    setTyped(value);
    if (value.length >= promptText.length) {
      setRunning(false);
      setFinished(true);
    }
  };

  const handleRun = () => {
    soundEngine.playTrophyChime();
    setRanOutput([
      `> launching studio for ${CONTACT_INFO.fullName}...`,
      `✓ location: ${CONTACT_INFO.location} 🇵🇭`,
      `✓ status: Open to internship & junior web developer roles`,
      `✓ studio online — ready to build together!`,
    ]);
    onNotify("Executed launchStudio(developer) in portfolio.js!");
  };

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(
        JSON.stringify(DEVELOPER_JSON, null, 2)
      );
      setCopied(true);
      onNotify("Copied Darren's developer JSON profile!");
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      onNotify("Unable to access clipboard in this browser.");
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[85] flex items-center justify-center bg-[#0F1420]/70 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="code-inspector-title"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={{ type: "spring", stiffness: 320, damping: 25 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl overflow-hidden rounded-3xl border border-white/10 bg-[#1B2232] text-[#E6EDF7] shadow-2xl"
          >
            {/* Editor Window Chrome with Interactive Tabs */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#141A27] px-5 py-3">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded-full bg-[#F87171]" />
                  <span className="h-3 w-3 rounded-full bg-[#FBBF24]" />
                  <span className="h-3 w-3 rounded-full bg-[#34D399]" />
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    id="code-inspector-title"
                    onClick={() => {
                      soundEngine.playPop(500);
                      setTab("code");
                    }}
                    className={`font-mono-code flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                      tab === "code"
                        ? "bg-[#242F47] text-[#F8C23A]"
                        : "text-[#8D9BB5] hover:text-white"
                    }`}
                  >
                    <Code2 className="h-3.5 w-3.5" />
                    portfolio.js
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playPop(560);
                      setTab("game");
                      window.setTimeout(() => inputRef.current?.focus(), 80);
                    }}
                    className={`font-mono-code flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                      tab === "game"
                        ? "bg-[#F58216] text-white"
                        : "text-[#8D9BB5] hover:text-white"
                    }`}
                  >
                    <Gamepad2 className="h-3.5 w-3.5" />
                    Speed Type (15s)
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close studio monitor"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-white/5 text-[#AEB7CA] transition hover:bg-white/15 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {tab === "code" ? (
              <>
                <div className="font-mono-code overflow-x-auto p-5 text-[13px] leading-7 sm:p-6 sm:text-sm">
                  <pre className="m-0">
                    <code>
                      <span className="text-[#637496]"> 1 </span>
                      <span className="text-[#C792EA]">const</span>{" "}
                      <span className="text-[#82AAFF]">developer</span>{" "}
                      <span className="text-[#D6DEEB]">= &#123;</span>
                      {"\n"}
                      <span className="text-[#637496]"> 2 </span>
                      {"  "}
                      <span className="text-[#7FDBCA]">name</span>:{" "}
                      <span className="text-[#ECC48D]">
                        &quot;{CONTACT_INFO.fullName}&quot;
                      </span>
                      ,{"\n"}
                      <span className="text-[#637496]"> 3 </span>
                      {"  "}
                      <span className="text-[#7FDBCA]">role</span>:{" "}
                      <span className="text-[#ECC48D]">
                        &quot;Web Developer&quot;
                      </span>
                      ,{"\n"}
                      <span className="text-[#637496]"> 4 </span>
                      {"  "}
                      <span className="text-[#7FDBCA]">location</span>:{" "}
                      <span className="text-[#ADDB67]">
                        &quot;{CONTACT_INFO.location}&quot;
                      </span>
                      ,{"\n"}
                      <span className="text-[#637496]"> 5 </span>
                      {"  "}
                      <span className="text-[#7FDBCA]">stack</span>: [
                      <span className="text-[#F78C6C]">&quot;React&quot;</span>,{" "}
                      <span className="text-[#F78C6C]">
                        &quot;Next.js&quot;
                      </span>
                      ,{" "}
                      <span className="text-[#F78C6C]">
                        &quot;TypeScript&quot;
                      </span>
                      ,{" "}
                      <span className="text-[#F78C6C]">
                        &quot;Three.js&quot;
                      </span>
                      , <span className="text-[#F78C6C]">&quot;PHP&quot;</span>,{" "}
                      <span className="text-[#F78C6C]">&quot;MySQL&quot;</span>
                      ],{"\n"}
                      <span className="text-[#637496]"> 6 </span>
                      {"  "}
                      <span className="text-[#7FDBCA]">craft</span>:{" "}
                      <span className="text-[#ECC48D]">
                        &quot;Playful 3D &amp; full-stack web apps&quot;
                      </span>
                      ,{"\n"}
                      <span className="text-[#637496]"> 7 </span>
                      {"  "}
                      <span className="text-[#7FDBCA]">available</span>:{" "}
                      <span className="text-[#FF5874]">true</span>,{"\n"}
                      <span className="text-[#637496]"> 8 </span>
                      <span className="text-[#D6DEEB]">&#125;;</span>
                      {"\n\n"}
                      <span className="text-[#637496]">10 </span>
                      <span className="text-[#82AAFF]">launchStudio</span>(
                      <span className="text-[#F8C23A]">developer</span>);
                    </code>
                  </pre>
                </div>

                <AnimatePresence>
                  {ranOutput && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="border-t border-white/10 bg-[#121723] px-6 py-4"
                    >
                      <div className="mb-1.5 flex items-center gap-2 text-[11px] font-bold tracking-wider text-[#7FDBCA] uppercase">
                        <Terminal className="h-3.5 w-3.5" />
                        Studio Console Output
                      </div>
                      <div className="font-mono-code space-y-1 text-xs text-[#C6D2E8]">
                        {ranOutput.map((line, i) => (
                          <div key={i}>{line}</div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-[#141A27] px-5 py-3.5">
                  <span className="text-xs text-[#8D9BB5]">
                    Tip: Try the 15s Dev Speed Type tab above!
                  </span>
                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={handleCopyJson}
                      className="flex cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-bold text-[#E6EDF7] transition hover:bg-white/10"
                    >
                      {copied ? (
                        <Check className="h-3.5 w-3.5 text-[#34D399]" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      {copied ? "Copied JSON" : "Copy JSON Bio"}
                    </button>
                    <button
                      type="button"
                      onClick={handleRun}
                      className="clay-btn-orange flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-xs font-extrabold"
                    >
                      <Play className="h-3.5 w-3.5 fill-current" />
                      Run launchStudio()
                    </button>
                  </div>
                </div>
              </>
            ) : (
              /* ── 15-Second Developer Speed Type Mini-Game ── */
              <div className="p-6">
                <div className="grid grid-cols-4 gap-3 text-center">
                  <div className="rounded-2xl bg-[#141A27] p-3">
                    <div className="font-display text-2xl font-black text-[#F8C23A]">
                      {timeLeft}s
                    </div>
                    <div className="text-[10px] font-bold text-[#8D9BB5] uppercase">
                      Time Left
                    </div>
                  </div>
                  <div className="rounded-2xl bg-[#141A27] p-3">
                    <div className="font-display text-2xl font-black text-[#F58216]">
                      {wpm}
                    </div>
                    <div className="text-[10px] font-bold text-[#8D9BB5] uppercase">
                      Live WPM
                    </div>
                  </div>
                  <div className="rounded-2xl bg-[#141A27] p-3">
                    <div className="font-display text-2xl font-black text-[#34D399]">
                      {accuracy}%
                    </div>
                    <div className="text-[10px] font-bold text-[#8D9BB5] uppercase">
                      Accuracy
                    </div>
                  </div>
                  <div className="rounded-2xl bg-[#141A27] p-3">
                    <div className="flex items-center justify-center gap-1 font-display text-2xl font-black text-[#82AAFF]">
                      <Trophy className="h-4 w-4 text-[#F8C23A]" />
                      {bestWpm}
                    </div>
                    <div className="text-[10px] font-bold text-[#8D9BB5] uppercase">
                      Best WPM
                    </div>
                  </div>
                </div>

                {/* Highlighted Code Prompt */}
                <div
                  onClick={() => inputRef.current?.focus()}
                  className="font-mono-code mt-5 cursor-text rounded-2xl border border-white/10 bg-[#121723] p-5 text-base leading-relaxed select-none"
                >
                  {promptText.split("").map((ch, idx) => {
                    let cls = "text-[#637496]";
                    if (idx < typed.length) {
                      cls =
                        typed[idx] === ch
                          ? "text-[#34D399]"
                          : "rounded bg-[#F87171]/30 text-[#FCA5A5]";
                    } else if (idx === typed.length && !finished) {
                      cls = "border-b-2 border-[#F8C23A] text-white";
                    }
                    return (
                      <span key={idx} className={cls}>
                        {ch}
                      </span>
                    );
                  })}
                </div>

                <input
                  ref={inputRef}
                  type="text"
                  value={typed}
                  disabled={finished}
                  onChange={(e) => handleTypingChange(e.target.value)}
                  placeholder="Start typing the code line above to begin the 15s timer..."
                  className="font-mono-code mt-4 w-full rounded-2xl border border-white/15 bg-[#141A27] px-4 py-3 text-sm text-white outline-none focus:border-[#F58216]"
                />

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                  <div className="text-xs text-[#AEB7CA]">
                    {finished ? (
                      <span className="font-bold text-[#34D399]">
                        Round complete! {correctChars}/{promptText.length} chars
                        at {wpm} WPM ({accuracy}% accuracy).
                      </span>
                    ) : (
                      <span>
                        Type cleanly to beat your studio high score!
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => resetGame(false)}
                      className="flex cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-bold text-[#E6EDF7] hover:bg-white/10"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Retry
                    </button>
                    <button
                      type="button"
                      onClick={() => resetGame(true)}
                      className="clay-btn-orange flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-xs font-extrabold"
                    >
                      Next Snippet
                    </button>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
