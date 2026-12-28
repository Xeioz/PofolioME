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
  /** Optional real screenshot path (e.g. "projects/senn.png") — falls back to clay mockup preview when omitted */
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
    id: "html5",
    label: "HTML5",
    short: "HTML",
    category: "Core Web",
    accent: "#E34F26",
    note: "Semantic structure, accessibility landmarks, and clean markup.",
    filterTag: "Web",
  },
  {
    id: "css3",
    label: "CSS3",
    short: "CSS",
    category: "Styling",
    accent: "#2965F1",
    note: "Responsive grids, fluid layouts, Tailwind CSS & tactile motion.",
    filterTag: "Tailwind CSS",
  },
  {
    id: "js",
    label: "JavaScript",
    short: "JS",
    category: "Language",
    accent: "#F7DF1E",
    note: "Interactive UI architecture, ES6+, async workflows, and Web APIs.",
    filterTag: "TypeScript",
  },
  {
    id: "ts",
    label: "TypeScript",
    short: "TS",
    category: "Language",
    accent: "#3178C6",
    note: "Type-safe React, Next.js & Three.js apps with rock-solid interfaces.",
    filterTag: "TypeScript",
  },
  {
    id: "php",
    label: "PHP",
    short: "php",
    category: "Backend",
    accent: "#6B7DB3",
    note: "Server-side web workflows, CRUD APIs, and Laravel fundamentals.",
    filterTag: "Backend",
  },
  {
    id: "mysql",
    label: "MySQL",
    short: "MySQL",
    category: "Database",
    accent: "#00758F",
    note: "Relational schema modeling, queries, and transactional data.",
    filterTag: "Backend",
  },
  {
    id: "react",
    label: "React",
    short: "React",
    category: "Framework",
    accent: "#38BDF8",
    note: "Component systems, Next.js 16 App Router, React 19 & Three.js.",
    filterTag: "React",
  },
  {
    id: "figma",
    label: "UI / Figma",
    short: "UI",
    category: "Design",
    accent: "#A855F7",
    note: "Interactive prototyping, visual hierarchy, and design systems.",
    filterTag: "Prototype",
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: "senn-ecommerce",
    title: "SENN — Fall '26 E-Commerce",
    subtitle: "Multi-Vendor Architectural Fashion Marketplace",
    description:
      "Full multi-role storefront & marketplace built with Next.js 16, React 19, TypeScript, and Tailwind CSS 4. Features 4 isolated role portals (Guest, Buyer, Seller, Admin), a 2.5D Parametric Fit Lab, editable Seller brand storefronts, region-based multi-vendor shipping, escrow confirm-receipt & dispute arbitration, and verified 1–5★ fit reviews.",
    highlights: [
      "4 isolated portals: Guest, Buyer Hub, Seller Studio & Admin Governance",
      "Interactive 2.5D Parametric Fit Lab with live body sliders & dual Flat-Lay / On-Model gallery",
      "Escrow protection, buyer disputes, distance-based regional shipping & verified fit reviews",
    ],
    tags: ["React", "Next.js", "TypeScript", "Tailwind CSS"],
    accent: "#F58216",
    iconLabel: "SN",
    year: "2026",
    liveUrl: "",
    githubUrl: "https://github.com/Xeioz/E-commerceApp",
  },
  {
    id: "attendance-desk",
    title: "Attendance Desk",
    subtitle: "Browser-Based QR Classroom Attendance Suite",
    description:
      "A fast, offline-ready QR attendance platform with dedicated teacher and student workflows, encrypted local storage, real-time camera scanning, and one-click CSV/Excel reporting.",
    highlights: [
      "Real-time camera QR scanner with duplicate & late-entry checks",
      "Encrypted local storage with full offline classroom reliability",
      "Instant CSV & Excel attendance exports for faculty",
    ],
    tags: ["React", "TypeScript", "Tailwind CSS", "School Work"],
    accent: "#2E52B2",
    iconLabel: "QR",
    year: "2025",
    liveUrl: "https://xeioz.github.io/ClassAttendance/",
    githubUrl: "https://github.com/Xeioz/ClassAttendance",
  },
  {
    id: "clay-portfolio",
    title: "Interactive 3D Clay Portfolio",
    subtitle: "WebGL Developer Studio & Tactile Showcase",
    description:
      "This portfolio — engineered with Vite, React 19, TypeScript, Framer Motion, and Three.js (React Three Fiber). Features a real-time 3D isometric clay desk studio with clickable props, Day/Night desk lamp lighting, and Web Audio sound feedback.",
    highlights: [
      "Real-time Three.js / React Three Fiber interactive 3D studio diorama",
      "Clickable desk lamp switches studio & page into Cozy Night Mode",
      "Zero-dependency Web Audio API tactile sounds & ambient lo-fi speaker",
    ],
    tags: ["React", "TypeScript", "Three.js", "Tailwind CSS"],
    accent: "#F8B838",
    iconLabel: "3D",
    year: "2026",
    liveUrl: "",
    githubUrl: "https://github.com/Xeioz/First-Repo",
  },
  {
    id: "prototype-lab",
    title: "Prototype Sandbox",
    subtitle: "UI Experiments & Early Engineering Builds",
    description:
      "An active playground repository for frontend micro-interactions, layout studies, and early architectural prototypes exploring modern browser capabilities.",
    highlights: [
      "Rapid UI interaction & animation experiments",
      "Clean vanilla & component architecture studies",
      "Continuously updated sandbox on GitHub",
    ],
    tags: ["Prototype", "School Work"],
    accent: "#22A06B",
    iconLabel: "LAB",
    year: "2024",
    liveUrl: "",
    githubUrl: "https://github.com/Xeioz/prototype",
  },
];

export const TIMELINE: TimelineEntry[] = [
  {
    year: "2019 – 2022",
    title: "First Lines of HTML & CSS",
    description:
      "Discovered web development in Senior High School. Built my first browser layouts and fell in love with crafting interactive pages.",
    accent: "#F8B838",
  },
  {
    year: "2022 – 2024",
    title: "BS IT & Full-Stack Foundations",
    description:
      "Enrolled in BS Information Technology. Built academic & personal systems using JavaScript, PHP, and MySQL.",
    accent: "#2E52B2",
  },
  {
    year: "2024 – Present",
    title: "Modern React, TypeScript & 3D Web",
    description:
      "Shipping full-featured React, Next.js, TypeScript, and Three.js projects — actively open to internship and junior developer roles.",
    accent: "#F58216",
  },
];

export const TECH_STACK_GROUPS = [
  {
    label: "Languages",
    items: ["HTML5", "CSS3", "JavaScript", "TypeScript", "PHP"],
  },
  {
    label: "Frontend & Interactive",
    items: ["React", "Next.js", "Tailwind CSS", "Framer Motion", "Three.js"],
  },
  {
    label: "Backend & Data",
    items: ["MySQL", "Node.js", "REST APIs", "Laravel (Learning)"],
  },
  {
    label: "Tools & Craft",
    items: ["Git", "GitHub", "VS Code", "Figma", "Vite"],
  },
];

export const CONTACT_INFO = {
  fullName: "Darren Paul T.",
  role: "WEB DEVELOPER",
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
