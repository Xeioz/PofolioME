export interface TechTile {
  id: string;
  label: string;
  short: string;
  category: string;
  accent: string;
  note: string;
  filterTag: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  highlights: string[];
  tags: string[];
  accent: string;
  iconLabel: string;
  year: string;
  liveUrl: string;
  githubUrl: string;
  previewImage?: string;
}

export interface TimelineEntry {
  year: string;
  title: string;
  description: string;
  accent: string;
}

export const TECH_TILES: TechTile[] = [
  {
    id: "ts",
    label: "TypeScript",
    short: "TS",
    category: "Language",
    accent: "#5A7A9A",
    note: "Strict end-to-end TypeScript across Next.js APIs, domain engines, and 3D WebGL.",
    filterTag: "TypeScript",
  },
  {
    id: "react",
    label: "React 19 & Next.js 16",
    short: "React",
    category: "Framework",
    accent: "#161614",
    note: "App Router, Server Components, offline-first PWAs, and React Three Fiber.",
    filterTag: "Next.js",
  },
  {
    id: "css3",
    label: "Tailwind CSS",
    short: "CSS",
    category: "Design System",
    accent: "#F0DA63",
    note: "Signature 0px architectural design systems, WCAG contrast & mobile-first layouts.",
    filterTag: "Tailwind CSS",
  },
  {
    id: "mysql",
    label: "SQLite / Postgres / Dexie",
    short: "DB",
    category: "Persistence",
    accent: "#14452F",
    note: "Drizzle ORM, atomic transactions, IndexedDB outbox sync & AES-GCM local vaults.",
    filterTag: "Full-Stack",
  },
  {
    id: "js",
    label: "JavaScript / WebCrypto",
    short: "JS",
    category: "Web Platform",
    accent: "#B8860B",
    note: "WebCrypto AES-GCM-256, Service Workers, Camera QR/Barcode APIs & Web Audio.",
    filterTag: "Offline-First",
  },
  {
    id: "html5",
    label: "Vitest & Playwright",
    short: "QA",
    category: "Verification",
    accent: "#5A7A9A",
    note: "Automated unit, SQLite integration, accessibility (axe-core), and mobile E2E testing.",
    filterTag: "Full-Stack",
  },
  {
    id: "php",
    label: "PHP & REST APIs",
    short: "PHP",
    category: "Backend",
    accent: "#475569",
    note: "HMAC webhooks, scrypt password hashing, server validation & relational APIs.",
    filterTag: "Full-Stack",
  },
  {
    id: "figma",
    label: "3D & UI Craft",
    short: "3D",
    category: "Interactive",
    accent: "#161614",
    note: "Three.js spatial interfaces, architectural editorial grids, and interactive studios.",
    filterTag: "Three.js",
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: "senn-ecommerce",
    title: "SENN — Fall '26 Marketplace",
    subtitle: "Full-Stack Architectural Apparel Platform & 2.5D Parametric Fit Lab",
    description:
      "Production-grade multi-vendor storefront engineered with Next.js 16, React 19, Drizzle ORM + SQLite, and Tailwind CSS 4. Features 4 isolated role portals (Guest, Buyer, Seller, Admin), atomic BEGIN IMMEDIATE checkout in integer centavos, HMAC-SHA256 payment webhooks, buyer-seller dispute threads, promo vouchers, RMA returns, and a 5-engine 2.5D Parametric Fit Studio.",
    highlights: [
      "Drizzle ORM + SQLite backend with scrypt auth, atomic stock reservation & HMAC webhooks",
      "5-engine 2.5D Parametric Fit Lab (Sweater, Dress, Outerwear, Trouser, Shirt) + studio photography",
      "Buyer-Seller messaging, voucher engine, returns/RMA flow, verified with Vitest & Playwright E2E",
    ],
    tags: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Full-Stack"],
    accent: "#161614",
    iconLabel: "01",
    year: "2026",
    liveUrl: "",
    githubUrl: "https://github.com/Xeioz/E-commerceApp",
  },
  {
    id: "sukat-pos",
    title: "SUKAT — Mini-Grocery & Rice Trading OS",
    subtitle: "Offline-First POS, Auto-Inventory & Rice Sack-to-Kilo Ledger",
    description:
      "Built for real daily operations at a Filipino mini-grocery and rice trading store. Combines sub-20ms IndexedDB offline checkout with idempotent multi-device cloud sync (SQLite locally / Postgres on cloud), USB & mobile camera barcode auto-insert, 25kg/50kg sack-to-kilo fractional weight trading, weighted-average puhunan tracking, and an auto-generated Palengke Buy List.",
    highlights: [
      "Local-first Dexie IndexedDB outbox + idempotent UUID delta sync (/api/sync/push & /pull)",
      "Rice Trading Desk: sealed sacks vs. loose gram bins, 1-tap sack opening & custom kg POS",
      "Real net profit (Revenue - COGS), Daily/Weekly quota tracker, CSV buy list & mobile Playwright E2E",
    ],
    tags: ["Next.js", "React", "TypeScript", "Offline-First", "Full-Stack"],
    accent: "#14452F",
    iconLabel: "02",
    year: "2026",
    liveUrl: "",
    githubUrl: "https://github.com/Xeioz/Sukat",
  },
  {
    id: "attendance-desk",
    title: "Attendance Desk",
    subtitle: "Offline-First AES-GCM-256 Encrypted QR Class Attendance PWA",
    description:
      "Zero-server browser attendance system with PBKDF2 + AES-GCM-256 encrypted IndexedDB vaults, live camera QR scanning & built-in QR scan simulator, per-student attendance history, reasoned session reopening, audit trails, and Excel/CSV exports. Ships under strict offline CSP and bundle budgets with 221 automated unit, crypto, and axe-core accessibility tests.",
    highlights: [
      "1-click Interactive Demo mode (PIN 123456) + camera-free QR scan simulator & Student History",
      "Zero-server PBKDF2 + AES-GCM-256 vault, encrypted backup recovery & strict offline precache",
      "221/221 passing Vitest & axe-core tests — deployed live with HTTPS & PWA support",
    ],
    tags: ["React", "TypeScript", "Tailwind CSS", "Offline-First"],
    accent: "#5A7A9A",
    iconLabel: "03",
    year: "2026",
    liveUrl: "https://xeioz.github.io/ClassAttendance/",
    githubUrl: "https://github.com/Xeioz/ClassAttendance",
  },
  {
    id: "progrpg",
    title: "ProgRPG — 16-Bit Quest & Habit OS",
    subtitle: "Offline-First Flutter Android RPG Tracker, Boss Focus Battles & Living Magic Calendar",
    description:
      "Handcrafted 16-bit RPG productivity and habit tracker built with Flutter, Dart, and local SQLite. Powered by a custom zero-distortion pixel-grid CustomPainter UI engine (PixelCanvas) featuring 4 harmonized Realm Themes (Midnight Guild, Parchment Light, Forest Shrine, Ember Forge), live Weekly Boss focus battles with boss ambushes, portrait & landscape focus timers with mode-specific pixel particle atmospheres, and a Guild Chronicle Quest Calendar with cracked overdue tombstones, red burning pixel flames, difficulty tiers, and runic seals.",
    highlights: [
      "Custom pixel-grid CustomPainter Craft UI Kit with 4 harmonized Realm Themes & batched GPU rendering",
      "Weekly Boss Focus Timer (Focus, Busy, Open, Break + Landscape) with live Boss HP drain & Ambushes",
      "Living Guild Chronicle Calendar (cracked tombstones, red pixel flames, difficulty tiers & runic seals) — 253/253 tests passing",
    ],
    tags: ["Flutter", "Dart", "Offline-First", "Mobile"],
    accent: "#2B235A",
    iconLabel: "04",
    year: "2026",
    liveUrl: "",
    githubUrl: "https://github.com/Xeioz/ProgRPG",
  },
  {
    id: "clay-portfolio",
    title: "3D Architectural Studio Atelier",
    subtitle: "Interactive Three.js / React Three Fiber Portfolio Diorama",
    description:
      "This portfolio — an interactive WebGL architectural creative studio built with Vite, React 19, TypeScript, Framer Motion, and Three.js. Features clickable 3D gallery stations for every flagship project, smooth multi-angle camera presets, Obsidian Night Lamp lighting, Web Audio lo-fi synthesizer, live 3D corkboard guestbook, and Ctrl+K command palette.",
    highlights: [
      "Custom Three.js / R3F architectural room optimized for integrated GPUs & mobile browsers",
      "Clickable 3D project stations (SENN, SUKAT, Attendance Desk, ProgRPG) with smooth camera glides",
      "Zero-dependency Web Audio API lo-fi engine, live 3D pinned guestbook notes & Ctrl+K palette",
    ],
    tags: ["React", "TypeScript", "Three.js", "Tailwind CSS"],
    accent: "#B59410",
    iconLabel: "05",
    year: "2026",
    liveUrl: "https://xeioz.github.io/First-Repo/",
    githubUrl: "https://github.com/Xeioz/First-Repo",
  },
];

export const TIMELINE: TimelineEntry[] = [
  {
    year: "2019 – 2022",
    title: "First Lines of HTML & CSS",
    description:
      "Discovered web development in Senior High School. Built my first responsive layouts and fell in love with visual precision in the browser.",
    accent: "#5A7A9A",
  },
  {
    year: "2022 – 2024",
    title: "BS IT & Full-Stack Systems",
    description:
      "Enrolled in BS Information Technology. Built database-backed academic and operational systems using JavaScript, PHP, and MySQL.",
    accent: "#14452F",
  },
  {
    year: "2024 – Present",
    title: "Offline-First PWAs, Flutter Mobile & 3D Web",
    description:
      "Shipping production-architected apps — SENN, SUKAT, Attendance Desk, ProgRPG (Flutter Android), and this 3D Studio Atelier — with automated testing and handcrafted design systems.",
    accent: "#161614",
  },
];

export const TECH_STACK_GROUPS = [
  {
    label: "Languages",
    items: ["TypeScript", "Dart", "JavaScript", "HTML5", "CSS3", "PHP", "SQL"],
  },
  {
    label: "Frontend, Mobile & 3D",
    items: ["React 19", "Next.js 16", "Flutter", "Tailwind CSS", "Three.js / R3F", "Framer Motion"],
  },
  {
    label: "Backend & Offline",
    items: ["Drizzle ORM", "SQLite / Postgres", "Dexie IndexedDB", "WebCrypto", "PWA"],
  },
  {
    label: "Quality & Craft",
    items: ["Vitest", "Playwright E2E", "Flutter Test", "Git & Actions", "Figma", "Vite"],
  },
];

export const CONTACT_INFO = {
  fullName: "Darren Paul T.",
  role: "FULL-STACK & 3D WEB DEVELOPER",
  location: "Antipolo City, Philippines",
  fullAddress: "Cupang, Antipolo City, Rizal, Philippines",
  email: "darrenpaultamayo@gmail.com",
  phoneDisplay: "+63 966 114 0050",
  phoneHref: "+639661140050",
  resumePath: "resume/resume.pdf",
  github: "https://github.com/Xeioz",
  discord: "https://discord.gg/wx9vjJkR",
  facebook: "https://www.facebook.com/suuuppperrduuppercutee",
};
