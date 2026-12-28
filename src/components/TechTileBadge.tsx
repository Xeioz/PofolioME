import { motion } from "framer-motion";
import type { TechTile } from "../data/portfolio";

interface TechTileBadgeProps {
  tile: TechTile;
  active: boolean;
  delay?: number;
  rotateDeg?: number;
  className?: string;
  onSelect: (tile: TechTile) => void;
}

function TileGlyph({ id }: { id: string }) {
  switch (id) {
    case "html5":
      /* Authentic HTML5 Shield SVG Icon */
      return (
        <svg
          viewBox="0 0 36 42"
          aria-hidden="true"
          className="h-9 w-8 drop-shadow-xs"
        >
          {/* Top tiny HTML wordmark */}
          <path
            d="M7.2 2h1.6v1.6h1.5V2h1.6v4.8h-1.6V5.1H8.8v1.7H7.2V2zm6.7 1.6h-1.4V2h4.4v1.6h-1.4v3.2h-1.6V3.6zm3.7-1.6h1.7l1 1.7 1-1.7h1.7v4.8h-1.6V4.4l-1.1 1.7h-.1l-1.1-1.7v2.4h-1.5V2zm6.1 0h1.6v3.2h2.2v1.6h-3.8V2z"
            className="fill-[#1B2436] dark:fill-[#F7F1E5]"
          />
          {/* Orange Shield */}
          <path d="M4.5 9.5L7 37.2 18 40.3 29 37.2 31.5 9.5H4.5z" fill="#E34F26" />
          {/* Right Highlight Half */}
          <path d="M18 11.8v26.1l8.9-2.5 2.1-23.6H18z" fill="#EF652A" />
          {/* Left Shadowed 5 */}
          <path
            d="M18 22.1h-4.5l-.3-3.5H18v-3.4H9.5l.9 10.2H18v-3.3zm0 8.8l-.1.1-3.8-1-.2-2.7h-3.4l.4 5.3 7 2 .1-.1v-3.6z"
            fill="#EBEBEB"
          />
          {/* Right Bright 5 */}
          <path
            d="M18 22.1v3.3h4.2l-.4 4.5-3.8 1v3.6l7-2 .1-.6.8-9 .1-.8H18zm0-6.9v3.4h8.2l.1-.8.2-1.8.1-.8H18z"
            fill="#FFFFFF"
          />
        </svg>
      );

    case "css3":
      /* Authentic CSS3 Shield SVG Icon */
      return (
        <svg
          viewBox="0 0 36 42"
          aria-hidden="true"
          className="h-9 w-8 drop-shadow-xs"
        >
          {/* Top tiny CSS wordmark */}
          <path
            d="M9.8 2h4v1.5h-2.4v.6h2.4v2.7h-4V5.3h2.4v-.5H9.8V2zm4.8 0h4v1.5h-2.4v.6h2.4v2.7h-4V5.3h2.4v-.5h-2.4V2zm4.8 0h4v1.5H21v.6h2.4v2.7h-4V5.3h2.4v-.5h-2.4V2z"
            className="fill-[#1B2436] dark:fill-[#F7F1E5]"
          />
          {/* Royal Blue Shield */}
          <path d="M4.5 9.5L7 37.2 18 40.3 29 37.2 31.5 9.5H4.5z" fill="#264DE4" />
          {/* Right Highlight Half */}
          <path d="M18 11.8v26.1l8.9-2.5 2.1-23.6H18z" fill="#2965F1" />
          {/* Left Shadowed 3 */}
          <path
            d="M18 22.1h-7.8l.3 3.3H18v-3.3zm0-6.9H9.5l.3 3.4H18v-3.4zm0 15.7l-.1.1-3.8-1-.2-2.7h-3.4l.4 5.3 7 2 .1-.1v-3.6z"
            fill="#EBEBEB"
          />
          {/* Right Bright 3 */}
          <path
            d="M18 15.2v3.4h4.7l-.3 3.5H18v3.3h4.1l-.4 4.5-3.7 1v3.6l7-2 .1-.6.8-9 .1-.8.6-6.9H18z"
            fill="#FFFFFF"
          />
        </svg>
      );

    case "js":
      return (
        <span className="flex h-8 w-8 items-end justify-end rounded-lg bg-[#F7DF1E] p-1 text-xs font-black leading-none text-[#1B2436] shadow-inner">
          JS
        </span>
      );

    case "ts":
      return (
        <span className="flex h-8 w-8 items-end justify-end rounded-lg bg-[#3178C6] p-1 text-xs font-black leading-none text-white shadow-inner">
          TS
        </span>
      );

    case "php":
      return (
        <span className="flex h-7 w-10 items-center justify-center rounded-full bg-[#777BB4] text-[11px] font-extrabold italic tracking-tight text-white shadow-inner">
          php
        </span>
      );

    case "mysql":
      return (
        <span className="text-[11px] font-extrabold tracking-tight text-[#00758F]">
          My<span className="text-[#E48E00]">SQL</span>
        </span>
      );

    case "react":
      return (
        <svg viewBox="0 0 32 32" className="h-7 w-7 text-[#38BDF8]" fill="none">
          <circle cx="16" cy="16" r="2.8" fill="currentColor" />
          <ellipse
            cx="16"
            cy="16"
            rx="12.5"
            ry="4.8"
            stroke="currentColor"
            strokeWidth="2"
          />
          <ellipse
            cx="16"
            cy="16"
            rx="12.5"
            ry="4.8"
            stroke="currentColor"
            strokeWidth="2"
            transform="rotate(60 16 16)"
          />
          <ellipse
            cx="16"
            cy="16"
            rx="12.5"
            ry="4.8"
            stroke="currentColor"
            strokeWidth="2"
            transform="rotate(120 16 16)"
          />
        </svg>
      );

    default:
      /* Authentic Colorful Figma UI Icon */
      return (
        <svg viewBox="0 0 28 38" className="h-7 w-6" aria-hidden="true">
          <path
            d="M8 38a6 6 0 0 0 6-6v-6H8a6 6 0 1 0 0 12z"
            fill="#0ACF83"
          />
          <path
            d="M2 20a6 6 0 0 1 6-6h6v12H8a6 6 0 0 1-6-6z"
            fill="#A259FF"
          />
          <path
            d="M2 8a6 6 0 0 1 6-6h6v12H8a6 6 0 0 1-6-6z"
            fill="#F24E1E"
          />
          <path
            d="M14 2h6a6 6 0 1 1 0 12h-6V2z"
            fill="#FF7262"
          />
          <circle cx="20" cy="20" r="6" fill="#1ABCFE" />
        </svg>
      );
  }
}

export function TechTileBadge({
  tile,
  active,
  delay = 0,
  rotateDeg = 0,
  className = "",
  onSelect,
}: TechTileBadgeProps) {
  return (
    <motion.button
      type="button"
      onClick={() => onSelect(tile)}
      initial={{ opacity: 0, scale: 0.7, y: 12 }}
      animate={{
        opacity: 1,
        scale: active ? 1.12 : 1,
        y: [0, -6, 0],
        rotate: rotateDeg,
      }}
      transition={{
        opacity: { duration: 0.45, delay },
        scale: { type: "spring", stiffness: 320, damping: 20 },
        y: {
          duration: 3.4 + (delay % 1.4),
          repeat: Infinity,
          ease: "easeInOut",
          delay,
        },
      }}
      whileHover={{ scale: 1.16, rotate: 0, y: -6 }}
      whileTap={{ scale: 0.94 }}
      aria-label={`${tile.label}: ${tile.note}`}
      title={`${tile.label} — Click to inspect`}
      className={`clay-tile flex h-12 w-12 cursor-pointer items-center justify-center rounded-2xl transition-shadow sm:h-14 sm:w-14 ${
        active
          ? "ring-2 ring-[#F58216] ring-offset-2 ring-offset-[var(--studio-bg)]"
          : ""
      } ${className}`}
    >
      <TileGlyph id={tile.id} />
    </motion.button>
  );
}
