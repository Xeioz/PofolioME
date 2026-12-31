import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, Flame, GitBranch, Github, Star } from "lucide-react";
import { motion } from "framer-motion";
import { CONTACT_INFO } from "../data/portfolio";

interface RepoSummary {
  name: string;
  language: string | null;
  stars: number;
  url: string;
  updatedAt: string;
}

interface GitHubStatsState {
  publicRepos: number;
  followers: number;
  totalStars: number;
  topLanguages: { name: string; pct: number; color: string }[];
  recentRepos: RepoSummary[];
  live: boolean;
}

const FALLBACK_STATS: GitHubStatsState = {
  publicRepos: 8,
  followers: 12,
  totalStars: 9,
  topLanguages: [
    { name: "TypeScript", pct: 42, color: "#3178C6" },
    { name: "JavaScript", pct: 26, color: "#F7DF1E" },
    { name: "CSS / Tailwind", pct: 18, color: "#38BDF8" },
    { name: "PHP / HTML", pct: 14, color: "#777BB4" },
  ],
  recentRepos: [
    {
      name: "PofolioME",
      language: "TypeScript",
      stars: 3,
      url: "https://github.com/Xeioz/PofolioME",
      updatedAt: "Active",
    },
    {
      name: "ProgRPG",
      language: "Dart",
      stars: 2,
      url: "https://github.com/Xeioz/ProgRPG",
      updatedAt: "Active",
    },
    {
      name: "E-commerceApp",
      language: "TypeScript",
      stars: 4,
      url: "https://github.com/Xeioz/E-commerceApp",
      updatedAt: "Active",
    },
    {
      name: "ClassAttendance",
      language: "JavaScript",
      stars: 2,
      url: "https://github.com/Xeioz/ClassAttendance",
      updatedAt: "Shipped",
    },
  ],
  live: false,
};

const LANG_COLORS: Record<string, string> = {
  TypeScript: "#3178C6",
  Dart: "#0175C2",
  JavaScript: "#F7DF1E",
  HTML: "#E34F26",
  CSS: "#2965F1",
  PHP: "#777BB4",
  Python: "#3776AB",
};

export function GitHubStatsWidget() {
  const [stats, setStats] = useState<GitHubStatsState>(FALLBACK_STATS);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const [userRes, reposRes] = await Promise.all([
          fetch("https://api.github.com/users/Xeioz"),
          fetch("https://api.github.com/users/Xeioz/repos?sort=updated&per_page=10"),
        ]);
        if (!userRes.ok || !reposRes.ok) return;
        const user = await userRes.json();
        const repos = (await reposRes.json()) as Array<{
          name: string;
          language: string | null;
          stargazers_count: number;
          html_url: string;
          pushed_at: string;
        }>;
        if (cancelled || !Array.isArray(repos)) return;

        const langCounts: Record<string, number> = {};
        let totalStars = 0;
        repos.forEach((r) => {
          totalStars += r.stargazers_count || 0;
          if (r.language) {
            langCounts[r.language] = (langCounts[r.language] || 0) + 1;
          }
        });

        const totalLangRepos = Object.values(langCounts).reduce((a, b) => a + b, 0) || 1;
        const topLanguages = Object.entries(langCounts)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 4)
          .map(([name, count]) => ({
            name,
            pct: Math.round((count / totalLangRepos) * 100),
            color: LANG_COLORS[name] ?? "#F58216",
          }));

        setStats({
          publicRepos: user.public_repos ?? FALLBACK_STATS.publicRepos,
          followers: user.followers ?? FALLBACK_STATS.followers,
          totalStars,
          topLanguages:
            topLanguages.length > 0 ? topLanguages : FALLBACK_STATS.topLanguages,
          recentRepos: repos.slice(0, 3).map((r) => ({
            name: r.name,
            language: r.language,
            stars: r.stargazers_count,
            url: r.html_url,
            updatedAt: new Date(r.pushed_at).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
            }),
          })),
          live: true,
        });
      } catch {
        // Keep clean offline fallback
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  // Deterministic 14-week x 7-day clay contribution cadence grid
  const heatmapCells = useMemo(() => {
    const cells: number[] = [];
    for (let i = 0; i < 14 * 7; i++) {
      const v = (Math.sin(i * 1.7 + 0.5) + Math.cos(i * 0.43) + 2) / 4;
      cells.push(v > 0.78 ? 4 : v > 0.58 ? 3 : v > 0.38 ? 2 : v > 0.2 ? 1 : 0);
    }
    return cells;
  }, []);

  const heatBg = [
    "bg-[var(--studio-bg-soft)]",
    "bg-[#FDE2A8] dark:bg-[#493A22]",
    "bg-[#F9C05E] dark:bg-[#82571C]",
    "bg-[#F58216] dark:bg-[#C9640E]",
    "bg-[#D95B00] dark:bg-[#FF952E]",
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 34, scale: 0.95 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: false, amount: 0.2 }}
      transition={{ type: "spring", stiffness: 220, damping: 20 }}
      className="clay-surface-lg mt-10 rounded-[2rem] p-6 sm:p-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#1B2436] text-white dark:bg-[#F7F1E5] dark:text-[#1B2436]">
            <Github className="h-5 w-5" />
          </span>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-display text-lg font-black text-[var(--studio-ink)]">
                GitHub Studio Activity
              </h3>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#22A06B]/14 px-2.5 py-0.5 text-[10px] font-extrabold text-[#1D8C5C] uppercase dark:text-[#4ADE80]">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-current" />
                {stats.live ? "Live API" : "@Xeioz"}
              </span>
            </div>
            <p className="text-xs text-[var(--studio-muted)]">
              Recent commits, top stack mix, and active public builds
            </p>
          </div>
        </div>

        <a
          href={CONTACT_INFO.github}
          target="_blank"
          rel="noopener noreferrer"
          className="clay-surface inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-4 text-xs font-extrabold text-[var(--studio-ink)] transition hover:-translate-y-0.5 hover:text-[#F58216]"
        >
          Follow @Xeioz
          <ArrowUpRight className="h-3.5 w-3.5" />
        </a>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        {/* Metrics + Language Bar */}
        <div className="space-y-4 lg:col-span-5">
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="rounded-2xl bg-[var(--studio-bg-soft)] p-3">
              <div className="flex items-center justify-center gap-1 font-display text-xl font-black text-[#F58216]">
                <GitBranch className="h-4 w-4" />
                {stats.publicRepos}
              </div>
              <div className="mt-0.5 text-[10px] font-bold text-[var(--studio-muted)] uppercase">
                Public Repos
              </div>
            </div>
            <div className="rounded-2xl bg-[var(--studio-bg-soft)] p-3">
              <div className="flex items-center justify-center gap-1 font-display text-xl font-black text-[#F8B838]">
                <Star className="h-4 w-4" />
                {stats.totalStars}
              </div>
              <div className="mt-0.5 text-[10px] font-bold text-[var(--studio-muted)] uppercase">
                Total Stars
              </div>
            </div>
            <div className="rounded-2xl bg-[var(--studio-bg-soft)] p-3">
              <div className="flex items-center justify-center gap-1 font-display text-xl font-black text-[#2E52B2] dark:text-[#7BA4FF]">
                <Flame className="h-4 w-4" />
                {stats.followers}
              </div>
              <div className="mt-0.5 text-[10px] font-bold text-[var(--studio-muted)] uppercase">
                Followers
              </div>
            </div>
          </div>

          {/* Language Bar */}
          <div>
            <div className="mb-2 flex h-3 w-full overflow-hidden rounded-full bg-[var(--studio-bg-soft)]">
              {stats.topLanguages.map((lang) => (
                <div
                  key={lang.name}
                  style={{ width: `${lang.pct}%`, backgroundColor: lang.color }}
                  title={`${lang.name}: ${lang.pct}%`}
                />
              ))}
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-1.5">
              {stats.topLanguages.map((lang) => (
                <span
                  key={lang.name}
                  className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[var(--studio-muted)]"
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: lang.color }}
                  />
                  {lang.name} ({lang.pct}%)
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Clay Activity Heatmap */}
        <div className="flex flex-col justify-between rounded-2xl bg-[var(--studio-bg-soft)]/70 p-4 lg:col-span-4">
          <div className="mb-2 flex items-center justify-between text-[11px] font-extrabold text-[var(--studio-muted)] uppercase">
            <span>Studio Coding Pulse</span>
            <span>14 Weeks</span>
          </div>
          <div className="grid grid-flow-col grid-rows-7 gap-1.5">
            {heatmapCells.map((lvl, idx) => (
              <span
                key={idx}
                className={`h-3 w-3 rounded-[4px] transition-transform hover:scale-125 ${heatBg[lvl]}`}
              />
            ))}
          </div>
        </div>

        {/* Recently Active Repos */}
        <div className="space-y-2 lg:col-span-3">
          <div className="text-[11px] font-extrabold tracking-wider text-[var(--studio-muted)] uppercase">
            Latest Repositories
          </div>
          {stats.recentRepos.map((repo) => (
            <a
              key={repo.name}
              href={repo.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between rounded-2xl border border-[var(--studio-border)] bg-[var(--studio-bg-soft)]/80 px-3.5 py-2.5 transition hover:-translate-y-0.5 hover:border-[#F58216]"
            >
              <div className="min-w-0">
                <div className="truncate text-xs font-extrabold text-[var(--studio-ink)]">
                  {repo.name}
                </div>
                <div className="text-[10px] font-semibold text-[var(--studio-muted)]">
                  {repo.language ?? "Web"} · {repo.updatedAt}
                </div>
              </div>
              <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#F58216]" />
            </a>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
