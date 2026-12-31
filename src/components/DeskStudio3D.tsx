import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Html, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { soundEngine } from "../lib/sound";

export type StudioCameraPreset = "studio" | "desk" | "gallery" | "corkboard";

export interface DeskStudio3DProps {
  nightMode: boolean;
  onToggleNightMode: () => void;
  musicPlaying: boolean;
  onToggleMusic: () => void;
  onInspectCode: () => void;
  onJumpProjects: () => void;
  onOpenProject?: (projectId: string) => void;
  onOpenGuestbook: () => void;
  onNotify: (msg: string) => void;
  cameraPreset: StudioCameraPreset;
  onDiscoverProp: (propId: string) => void;
  discoveredCount: number;
  totalSecrets: number;
  latestNote?: { author: string; text: string; color: string };
}

const CAMERA_PRESETS: Record<
  StudioCameraPreset,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  studio: {
    pos: [-4.6, 3.35, 5.8],
    target: [0.25, 1.15, -0.25],
  },
  desk: {
    pos: [-1.15, 1.75, 2.35],
    target: [-0.4, 1.18, -0.55],
  },
  gallery: {
    pos: [0.65, 2.0, 3.05],
    target: [1.55, 1.48, -1.75],
  },
  corkboard: {
    pos: [-2.2, 2.1, 1.65],
    target: [-1.65, 1.85, -1.9],
  },
};

/* ── Procedural Architectural Canvas Textures ── */

function useSennMonitorTexture() {
  return useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 640;
    canvas.height = 360;
    const ctx = canvas.getContext("2d")!;

    // Warm Cream SENN architectural storefront
    ctx.fillStyle = "#FBF9F4";
    ctx.fillRect(0, 0, 640, 360);

    // Top Obsidian Bar
    ctx.fillStyle = "#161614";
    ctx.fillRect(0, 0, 640, 44);
    ctx.fillStyle = "#FBF9F4";
    ctx.font = "800 20px sans-serif";
    ctx.fillText("SENN // FALL '26", 22, 29);
    ctx.fillStyle = "#F0DA63";
    ctx.fillRect(510, 12, 108, 20);
    ctx.fillStyle = "#161614";
    ctx.font = "700 10px monospace";
    ctx.fillText("2.5D FIT LAB", 522, 26);

    // Left Hero Gold Color-Block
    ctx.fillStyle = "#F0DA63";
    ctx.fillRect(22, 62, 250, 200);
    ctx.strokeStyle = "#161614";
    ctx.lineWidth = 2;
    ctx.strokeRect(22, 62, 250, 200);

    ctx.fillStyle = "#161614";
    ctx.font = "800 28px sans-serif";
    ctx.fillText("ARCHITECTURAL", 36, 114);
    ctx.fillText("APPAREL.", 36, 146);
    ctx.font = "600 11px monospace";
    ctx.fillText("DRIZZLE + SQLITE + HMAC", 36, 174);
    ctx.fillRect(36, 202, 126, 36);
    ctx.fillStyle = "#FBF9F4";
    ctx.font = "700 11px monospace";
    ctx.fillText("ENTER STUDIO →", 48, 224);

    // Right Blueprint Fit Lab Grid
    ctx.fillStyle = "#F4F1EA";
    ctx.fillRect(290, 62, 328, 200);
    ctx.strokeStyle = "rgba(22,22,20,0.12)";
    ctx.lineWidth = 1;
    for (let x = 290; x <= 618; x += 22) {
      ctx.beginPath();
      ctx.moveTo(x, 62);
      ctx.lineTo(x, 262);
      ctx.stroke();
    }
    for (let y = 62; y <= 262; y += 22) {
      ctx.beginPath();
      ctx.moveTo(290, y);
      ctx.lineTo(618, y);
      ctx.stroke();
    }
    ctx.strokeStyle = "#161614";
    ctx.lineWidth = 2;
    ctx.strokeRect(290, 62, 328, 200);

    // Stylized Jacket Blueprint Silhouette
    ctx.strokeStyle = "#161614";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(410, 96);
    ctx.lineTo(498, 96);
    ctx.lineTo(526, 134);
    ctx.lineTo(506, 232);
    ctx.lineTo(402, 232);
    ctx.lineTo(382, 134);
    ctx.closePath();
    ctx.stroke();
    ctx.strokeStyle = "#5A7A9A";
    ctx.beginPath();
    ctx.moveTo(454, 96);
    ctx.lineTo(454, 232);
    ctx.stroke();

    // Bottom Metrics Band
    const cards = ["4 PORTALS", "5 FIT ENGINES", "ATOMIC STOCK", "PLAYWRIGHT OK"];
    cards.forEach((label, i) => {
      const bx = 22 + i * 151;
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(bx, 280, 143, 58);
      ctx.strokeStyle = "#161614";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(bx, 280, 143, 58);
      ctx.fillStyle = "#5A7A9A";
      ctx.font = "700 10px monospace";
      ctx.fillText(`0${i + 1}`, bx + 10, 300);
      ctx.fillStyle = "#161614";
      ctx.font = "800 13px sans-serif";
      ctx.fillText(label, bx + 10, 322);
    });

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);
}

function useCodeMonitorTexture() {
  return useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 360;
    canvas.height = 512;
    const ctx = canvas.getContext("2d")!;

    ctx.fillStyle = "#161614";
    ctx.fillRect(0, 0, 360, 512);
    ctx.fillStyle = "#22221E";
    ctx.fillRect(0, 0, 360, 34);
    ctx.fillStyle = "#F0DA63";
    ctx.fillRect(0, 0, 130, 34);
    ctx.fillStyle = "#161614";
    ctx.font = "700 12px monospace";
    ctx.fillText("atelier.ts", 18, 22);

    const lines: Array<[string, string][]> = [
      [["export const ", "#8AB0D3"], ["studio", "#F0DA63"], [" = {", "#F2EFE9"]],
      [["  dev: ", "#A6A197"], ['"Darren Paul T."', "#F0DA63"], [",", "#F2EFE9"]],
      [["  handle: ", "#A6A197"], ['"@Xeioz"', "#6EE7B7"], [",", "#F2EFE9"]],
      [["  city: ", "#A6A197"], ['"Antipolo, PH"', "#F2EFE9"], [",", "#F2EFE9"]],
      [["  builds: [", "#A6A197"]],
      [["    ", "#F2EFE9"], ['"SENN Marketplace"', "#F0DA63"], [",", "#F2EFE9"]],
      [["    ", "#F2EFE9"], ['"SUKAT Rice & POS"', "#6EE7B7"], [",", "#F2EFE9"]],
      [["    ", "#F2EFE9"], ['"Attendance Desk"', "#8AB0D3"], [",", "#F2EFE9"]],
      [["    ", "#F2EFE9"], ['"ProgRPG 16-Bit OS"', "#E8B954"], [",", "#F2EFE9"]],
      [["  ],", "#F2EFE9"]],
      [["  offlineFirst: ", "#A6A197"], ["true", "#6EE7B7"], [",", "#F2EFE9"]],
      [["  tests: ", "#A6A197"], ['"479+ passing"', "#F0DA63"], [",", "#F2EFE9"]],
      [["};", "#F2EFE9"]],
      [["", "#F2EFE9"]],
      [["// Click monitor to", "#6E6C64"]],
      [["// inspect or play", "#6E6C64"]],
      [["// speed-type game", "#6E6C64"]],
    ];

    ctx.font = "600 14px monospace";
    lines.forEach((segs, i) => {
      const y = 68 + i * 26;
      ctx.fillStyle = "#52504A";
      ctx.fillText(String(i + 1).padStart(2, "0"), 12, y);
      let x = 44;
      segs.forEach(([txt, col]) => {
        ctx.fillStyle = col;
        ctx.fillText(txt, x, y);
        x += ctx.measureText(txt).width;
      });
    });

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);
}

function useGalleryPosterTexture(kind: "senn" | "sukat" | "qr" | "progrpg") {
  return useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 320;
    const ctx = canvas.getContext("2d")!;

    if (kind === "senn") {
      ctx.fillStyle = "#FBF9F4";
      ctx.fillRect(0, 0, 256, 320);
      ctx.fillStyle = "#161614";
      ctx.fillRect(16, 16, 224, 150);
      ctx.fillStyle = "#F0DA63";
      ctx.fillRect(16, 180, 224, 62);
      ctx.fillStyle = "#FBF9F4";
      ctx.font = "800 34px sans-serif";
      ctx.fillText("SENN", 34, 86);
      ctx.font = "700 12px monospace";
      ctx.fillText("FALL '26 // FIT LAB", 34, 114);
      ctx.fillStyle = "#161614";
      ctx.font = "800 16px sans-serif";
      ctx.fillText("01 MARKETPLACE", 32, 218);
      ctx.font = "600 11px monospace";
      ctx.fillText("NEXT 16 · DRIZZLE · SQLITE", 20, 286);
    } else if (kind === "sukat") {
      ctx.fillStyle = "#14452F";
      ctx.fillRect(0, 0, 256, 320);
      ctx.fillStyle = "#F0DA63";
      ctx.fillRect(16, 16, 224, 120);
      ctx.fillStyle = "#12261C";
      ctx.font = "800 36px sans-serif";
      ctx.fillText("SUKAT", 34, 84);
      ctx.font = "700 12px monospace";
      ctx.fillText("POS & RICE TRADING OS", 34, 112);
      ctx.fillStyle = "#FBF9F4";
      ctx.font = "700 14px monospace";
      ctx.fillText("50KG SACK ↔ KG BIN", 26, 184);
      ctx.fillText("OFFLINE INDEXEDDB", 26, 214);
      ctx.fillStyle = "#F0DA63";
      ctx.fillText("02 · CLICK TO OPEN →", 26, 284);
    } else if (kind === "qr") {
      ctx.fillStyle = "#FBF9F4";
      ctx.fillRect(0, 0, 256, 320);
      ctx.fillStyle = "#161614";
      ctx.fillRect(16, 16, 224, 52);
      ctx.fillStyle = "#F0DA63";
      ctx.font = "800 18px sans-serif";
      ctx.fillText("ATTENDANCE DESK", 28, 49);

      // Clean geometric QR matrix
      const ox = 56;
      const oy = 92;
      const s = 16;
      ctx.fillStyle = "#161614";
      const pattern = [
        "111010111",
        "101001101",
        "111010111",
        "000101000",
        "101110101",
        "010011010",
        "111010111",
        "101001001",
        "111011101",
      ];
      pattern.forEach((row, r) => {
        [...row].forEach((cell, c) => {
          if (cell === "1") ctx.fillRect(ox + c * s, oy + r * s, s - 2, s - 2);
        });
      });
      ctx.fillStyle = "#5A7A9A";
      ctx.font = "700 11px monospace";
      ctx.fillText("03 · AES-GCM-256 PWA", 36, 286);
    } else {
      // ProgRPG 16-Bit Midnight-Gold Quest Poster
      ctx.fillStyle = "#161326";
      ctx.fillRect(0, 0, 256, 320);
      ctx.strokeStyle = "#D8A24A";
      ctx.lineWidth = 6;
      ctx.strokeRect(12, 12, 232, 296);

      // Top carved mahogany header plaque
      ctx.fillStyle = "#4A2D18";
      ctx.fillRect(24, 24, 208, 62);
      ctx.strokeStyle = "#F0DA63";
      ctx.lineWidth = 2;
      ctx.strokeRect(24, 24, 208, 62);
      ctx.fillStyle = "#F0DA63";
      ctx.font = "800 28px sans-serif";
      ctx.fillText("PROGRPG", 46, 62);
      ctx.font = "700 10px monospace";
      ctx.fillText("16-BIT QUEST & HABIT OS", 42, 78);

      // Pixel segmented HP / XP bars
      for (let i = 0; i < 8; i++) {
        ctx.fillStyle = i < 6 ? "#38C172" : "#292344";
        ctx.fillRect(28 + i * 25, 112, 20, 14);
        ctx.fillStyle = i < 5 ? "#4DA8FF" : "#292344";
        ctx.fillRect(28 + i * 25, 136, 20, 14);
      }

      // 4 Realm Theme swatches
      const realms = ["#2B235A", "#E5C794", "#21925C", "#C74B1E"];
      realms.forEach((hex, idx) => {
        ctx.fillStyle = hex;
        ctx.fillRect(28 + idx * 52, 174, 42, 26);
        ctx.strokeStyle = "#F0DA63";
        ctx.lineWidth = 2;
        ctx.strokeRect(28 + idx * 52, 174, 42, 26);
      });

      ctx.fillStyle = "#F8F3E6";
      ctx.font = "700 12px monospace";
      ctx.fillText("4 REALMS · BOSS TIMER", 32, 232);
      ctx.fillStyle = "#FF6B6B";
      ctx.fillText("FLUTTER · SQLITE · APK", 30, 254);
      ctx.fillStyle = "#F0DA63";
      ctx.fillText("04 · CLICK TO OPEN →", 36, 286);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, [kind]);
}

function useGuestbookNoteTexture(note?: { author: string; text: string; color: string }) {
  return useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext("2d")!;

    ctx.fillStyle = "#F0DA63";
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = "#161614";
    ctx.lineWidth = 6;
    ctx.strokeRect(3, 3, 250, 250);

    ctx.fillStyle = "#161614";
    ctx.font = "800 15px monospace";
    ctx.fillText("GUESTBOOK NOTE", 20, 38);

    ctx.font = "700 20px sans-serif";
    const words = (note?.text || "Open to Full-Stack & Frontend roles! Pin a note.").split(" ");
    const lines: string[] = [];
    let cur = "";
    for (const w of words) {
      const test = cur ? `${cur} ${w}` : w;
      if (ctx.measureText(test).width > 210 && cur) {
        lines.push(cur);
        cur = w;
      } else {
        cur = test;
      }
    }
    if (cur) lines.push(cur);
    lines.slice(0, 4).forEach((line, i) => ctx.fillText(line, 20, 82 + i * 30));

    ctx.fillStyle = "#4A4636";
    ctx.font = "700 16px monospace";
    ctx.fillText(`— ${(note?.author || "Darren").slice(0, 16)}`, 20, 224);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, [note?.author, note?.text]);
}

/* ── Smooth Camera Rig ── */
function CameraRig({
  preset,
  controlsRef,
}: {
  preset: StudioCameraPreset;
  controlsRef: React.RefObject<OrbitControlsImpl | null>;
}) {
  const { camera } = useThree();
  const transitioning = useRef(true);
  const targetPos = useRef(new THREE.Vector3(...CAMERA_PRESETS[preset].pos));
  const targetLook = useRef(new THREE.Vector3(...CAMERA_PRESETS[preset].target));

  useEffect(() => {
    const cfg = CAMERA_PRESETS[preset];
    targetPos.current.set(...cfg.pos);
    targetLook.current.set(...cfg.target);
    transitioning.current = true;
  }, [preset]);

  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;
    const stop = () => {
      transitioning.current = false;
    };
    controls.addEventListener("start", stop);
    return () => controls.removeEventListener("start", stop);
  }, [controlsRef]);

  useFrame((_, delta) => {
    if (!transitioning.current) return;
    const k = 1 - Math.exp(-5.5 * delta);
    camera.position.lerp(targetPos.current, k);
    if (controlsRef.current) {
      controlsRef.current.target.lerp(targetLook.current, k);
      controlsRef.current.update();
    }
    if (
      camera.position.distanceTo(targetPos.current) < 0.025 &&
      (!controlsRef.current ||
        controlsRef.current.target.distanceTo(targetLook.current) < 0.025)
    ) {
      transitioning.current = false;
    }
  });

  return null;
}

/* ── Espresso Steam Wisps ── */
function EspressoSteam({
  position,
  boostRef,
}: {
  position: [number, number, number];
  boostRef: React.MutableRefObject<number>;
}) {
  const refs = [
    useRef<THREE.Mesh>(null),
    useRef<THREE.Mesh>(null),
    useRef<THREE.Mesh>(null),
  ];

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (boostRef.current > 0.01) {
      boostRef.current = Math.max(0, boostRef.current - 0.015);
    }
    const speed = 0.45 + boostRef.current * 0.5;
    refs.forEach((r, idx) => {
      const m = r.current;
      if (!m) return;
      const p = (t * speed + idx * 0.33) % 1;
      m.position.y = p * 0.32;
      m.position.x = Math.sin(t * 2 + idx * 2) * 0.024;
      const s = 0.018 + p * 0.022;
      m.scale.setScalar(s);
      (m.material as THREE.MeshStandardMaterial).opacity = Math.sin(p * Math.PI) * 0.45;
    });
  });

  return (
    <group position={position}>
      {refs.map((ref, i) => (
        <mesh key={i} ref={ref}>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color="#FBF9F4" transparent opacity={0.35} />
        </mesh>
      ))}
    </group>
  );
}

/* ── Minimalist Gold Audio Bars Above Studio Speaker ── */
function AudioBars({ active, position }: { active: boolean; position: [number, number, number] }) {
  const groupRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime();
    groupRef.current.children.forEach((child, idx) => {
      const h = active ? 0.08 + Math.abs(Math.sin(t * 6.5 + idx * 1.4)) * 0.2 : 0.02;
      child.scale.y = h / 0.1;
      child.position.y = h / 2;
    });
  });

  return (
    <group ref={groupRef} position={position}>
      {[-0.08, -0.027, 0.027, 0.08].map((x, idx) => (
        <mesh key={idx} position={[x, 0.05, 0]}>
          <boxGeometry args={[0.03, 0.1, 0.03]} />
          <meshStandardMaterial
            color="#F0DA63"
            emissive={active ? "#F0DA63" : "#000000"}
            emissiveIntensity={active ? 0.65 : 0}
          />
        </mesh>
      ))}
    </group>
  );
}

/* ── Architectural Hover Tag ── */
function StudioTag({ text, position }: { text: string; position: [number, number, number] }) {
  return (
    <Html position={position} center distanceFactor={6.5} style={{ pointerEvents: "none" }}>
      <div className="whitespace-nowrap border border-[#F0DA63] bg-[#161614] px-2.5 py-1 font-mono text-[10px] font-bold tracking-[0.14em] text-[#F0DA63] uppercase shadow-md">
        {text}
      </div>
    </Html>
  );
}

/* ── Main Architectural 3D Atelier Room ── */
function ArchitecturalAtelierScene({
  nightMode,
  onToggleNightMode,
  musicPlaying,
  onToggleMusic,
  onInspectCode,
  onJumpProjects,
  onOpenProject,
  onOpenGuestbook,
  onNotify,
  cameraPreset,
  onDiscoverProp,
  latestNote,
}: DeskStudio3DProps) {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const wooferRef = useRef<THREE.Mesh>(null);
  const coffeeBoostRef = useRef(0);
  const [hovered, setHovered] = useState<string | null>(null);

  const sennScreenTex = useSennMonitorTexture();
  const codeScreenTex = useCodeMonitorTexture();
  const posterSenn = useGalleryPosterTexture("senn");
  const posterSukat = useGalleryPosterTexture("sukat");
  const posterQr = useGalleryPosterTexture("qr");
  const posterProgRpg = useGalleryPosterTexture("progrpg");
  const guestNoteTex = useGuestbookNoteTexture(latestNote);

  useEffect(() => {
    document.body.style.cursor = hovered ? "pointer" : "auto";
    return () => {
      document.body.style.cursor = "auto";
    };
  }, [hovered]);

  useFrame(({ clock }) => {
    if (wooferRef.current) {
      const t = clock.getElapsedTime();
      const s = musicPlaying ? 1 + Math.abs(Math.sin(t * 8.5)) * 0.14 : 1;
      wooferRef.current.scale.set(s, s, 1);
    }
  });

  const floorTone = nightMode ? "#1E1E1A" : "#EFEBE1";
  const wallBackTone = nightMode ? "#181815" : "#F8F5EE";
  const wallRightTone = nightMode ? "#151512" : "#F3EFE5";
  const steelTone = "#161614";
  const walnutTone = nightMode ? "#3B2D22" : "#6D513B";
  const goldTone = "#F0DA63";

  const openProjectOrJump = (projectId: string, label: string) => {
    soundEngine.playPop(580);
    onDiscoverProp(projectId);
    if (onOpenProject) {
      onOpenProject(projectId);
    } else {
      onJumpProjects();
    }
    onNotify(`Inspecting ${label}`);
  };

  return (
    <>
      <CameraRig preset={cameraPreset} controlsRef={controlsRef} />

      {/* Clean Architectural Studio Lighting (Optimized for Intel HD 4600) */}
      <ambientLight
        intensity={nightMode ? 0.55 : 0.95}
        color={nightMode ? "#9AB0D4" : "#FFFDF8"}
      />
      <hemisphereLight
        args={[
          nightMode ? "#5D749E" : "#FFFFFF",
          nightMode ? "#141412" : "#DDD6C6",
          nightMode ? 0.5 : 0.65,
        ]}
      />
      <directionalLight
        castShadow
        position={[-4.5, 6.8, 5.2]}
        intensity={nightMode ? 0.45 : 1.35}
        color={nightMode ? "#A4B8DC" : "#FFF8EA"}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-left={-4.8}
        shadow-camera-right={4.8}
        shadow-camera-top={4.8}
        shadow-camera-bottom={-4.8}
        shadow-bias={-0.0005}
      />
      {/* Architect Desk Lamp Warm Key */}
      <pointLight
        position={[-1.45, 1.55, -0.35]}
        intensity={nightMode ? 6.2 : 1.2}
        distance={6.2}
        decay={1.8}
        color="#FFCA63"
      />
      {/* Gallery Track Accent Light */}
      <pointLight
        position={[1.35, 2.85, -0.8]}
        intensity={nightMode ? 3.2 : 0.9}
        distance={5.5}
        decay={1.8}
        color="#FFF2CC"
      />

      {/* ═══ ARCHITECTURAL ROOM SHELL ═══ */}
      <group>
        {/* Floor Slab */}
        <mesh receiveShadow position={[0.25, -0.07, 0.25]}>
          <boxGeometry args={[6.4, 0.14, 5.0]} />
          <meshStandardMaterial color={floorTone} roughness={0.85} />
        </mesh>

        {/* Architectural Brass Floor Grid Inlays */}
        {[-1.5, 0.25, 2.0].map((x) => (
          <mesh key={`fx-${x}`} position={[x, 0.003, 0.25]}>
            <boxGeometry args={[0.014, 0.004, 4.8]} />
            <meshStandardMaterial color={nightMode ? "#3A3A33" : "#D4CCB8"} />
          </mesh>
        ))}
        {[-1.2, 0.4, 2.0].map((z) => (
          <mesh key={`fz-${z}`} position={[0.25, 0.003, z]}>
            <boxGeometry args={[6.2, 0.004, 0.014]} />
            <meshStandardMaterial color={nightMode ? "#3A3A33" : "#D4CCB8"} />
          </mesh>
        ))}

        {/* Back Plaster Wall */}
        <mesh receiveShadow position={[0.25, 1.9, -2.2]}>
          <planeGeometry args={[6.4, 3.85]} />
          <meshStandardMaterial color={wallBackTone} roughness={0.92} side={THREE.FrontSide} />
        </mesh>

        {/* Right Window Wall */}
        <mesh receiveShadow position={[3.45, 1.9, 0.25]} rotation={[0, -Math.PI / 2, 0]}>
          <planeGeometry args={[5.0, 3.85]} />
          <meshStandardMaterial color={wallRightTone} roughness={0.92} side={THREE.FrontSide} />
        </mesh>

        {/* Matte Charcoal Steel Baseboard Trim */}
        <mesh position={[0.25, 0.05, -2.18]}>
          <boxGeometry args={[6.4, 0.1, 0.03]} />
          <meshStandardMaterial color={steelTone} roughness={0.5} />
        </mesh>
        <mesh position={[3.43, 0.05, 0.25]} rotation={[0, -Math.PI / 2, 0]}>
          <boxGeometry args={[5.0, 0.1, 0.03]} />
          <meshStandardMaterial color={steelTone} roughness={0.5} />
        </mesh>

        {/* Slatted Oak Acoustic Panel Behind Workstation */}
        <group position={[-0.45, 1.85, -2.16]}>
          <mesh>
            <boxGeometry args={[2.15, 2.9, 0.03]} />
            <meshStandardMaterial color={steelTone} roughness={0.8} />
          </mesh>
          {Array.from({ length: 13 }).map((_, i) => (
            <mesh key={i} position={[-0.96 + i * 0.16, 0, 0.025]}>
              <boxGeometry args={[0.075, 2.84, 0.035]} />
              <meshStandardMaterial color={walnutTone} roughness={0.72} />
            </mesh>
          ))}
        </group>

        {/* Floor-to-Ceiling Architectural Window on Right Wall */}
        <group position={[3.41, 1.95, 0.45]} rotation={[0, -Math.PI / 2, 0]}>
          {/* Outer Steel Frame */}
          <mesh>
            <boxGeometry args={[2.6, 2.85, 0.06]} />
            <meshStandardMaterial color={steelTone} roughness={0.4} metalness={0.3} />
          </mesh>
          {/* Sky Glass Backing */}
          <mesh position={[0, 0, 0.035]}>
            <planeGeometry args={[2.4, 2.65]} />
            <meshStandardMaterial
              color={nightMode ? "#1A2742" : "#DCE9F7"}
              emissive={nightMode ? "#15223B" : "#FFF3D1"}
              emissiveIntensity={nightMode ? 0.85 : 0.45}
              roughness={0.2}
            />
          </mesh>
          {/* Crisp Architectural Mullions */}
          <mesh position={[0, 0, 0.05]}>
            <boxGeometry args={[0.05, 2.65, 0.03]} />
            <meshStandardMaterial color={steelTone} />
          </mesh>
          <mesh position={[0, 0.35, 0.05]}>
            <boxGeometry args={[2.4, 0.05, 0.03]} />
            <meshStandardMaterial color={steelTone} />
          </mesh>
          {/* Gold Horizon Sun / Moon Accent */}
          <mesh position={[0.62, 0.88, 0.045]}>
            <boxGeometry args={[0.24, 0.24, 0.01]} />
            <meshStandardMaterial
              color={goldTone}
              emissive={goldTone}
              emissiveIntensity={nightMode ? 0.9 : 0.35}
            />
          </mesh>
        </group>

        {/* Overhead Architectural Track Light Bar */}
        <group position={[0.45, 3.5, -1.05]}>
          <mesh>
            <boxGeometry args={[4.4, 0.05, 0.05]} />
            <meshStandardMaterial color={steelTone} metalness={0.5} roughness={0.3} />
          </mesh>
          {[-1.5, 0.1, 1.6].map((x) => (
            <group key={x} position={[x, -0.09, 0]} rotation={[0.35, 0, 0]}>
              <mesh>
                <cylinderGeometry args={[0.045, 0.06, 0.14, 12]} />
                <meshStandardMaterial color={steelTone} metalness={0.4} roughness={0.35} />
              </mesh>
              <mesh position={[0, -0.075, 0]}>
                <cylinderGeometry args={[0.04, 0.04, 0.015, 12]} />
                <meshStandardMaterial
                  color={goldTone}
                  emissive={goldTone}
                  emissiveIntensity={nightMode ? 1.2 : 0.5}
                />
              </mesh>
            </group>
          ))}
        </group>

        {/* Architectural Woven Area Rug under Desk */}
        <mesh receiveShadow position={[-0.45, 0.01, 0.05]}>
          <boxGeometry args={[3.2, 0.02, 2.3]} />
          <meshStandardMaterial color={nightMode ? "#262621" : "#E5DFD2"} roughness={0.95} />
        </mesh>
        <mesh position={[-0.45, 0.022, 1.18]}>
          <boxGeometry args={[3.2, 0.006, 0.05]} />
          <meshStandardMaterial color={goldTone} roughness={0.7} />
        </mesh>

        {/* ═══ MAIN ARCHITECTURAL DRAFTING & DEV DESK ═══ */}
        <group position={[-0.45, 0, -0.65]}>
          {/* Walnut Desk Top */}
          <mesh castShadow receiveShadow position={[0, 0.88, 0]}>
            <boxGeometry args={[2.5, 0.07, 1.02]} />
            <meshStandardMaterial color={walnutTone} roughness={0.55} />
          </mesh>
          {/* Steel Hairline Edge Frame Legs */}
          {[-1.18, 1.18].map((lx) => (
            <group key={lx} position={[lx, 0.44, 0]}>
              <mesh castShadow position={[0, 0, -0.45]}>
                <boxGeometry args={[0.05, 0.88, 0.05]} />
                <meshStandardMaterial color={steelTone} metalness={0.4} roughness={0.4} />
              </mesh>
              <mesh castShadow position={[0, 0, 0.45]}>
                <boxGeometry args={[0.05, 0.88, 0.05]} />
                <meshStandardMaterial color={steelTone} metalness={0.4} roughness={0.4} />
              </mesh>
              <mesh position={[0, -0.41, 0]}>
                <boxGeometry args={[0.05, 0.04, 0.94]} />
                <meshStandardMaterial color={steelTone} metalness={0.4} roughness={0.4} />
              </mesh>
            </group>
          ))}

          {/* Dark Felt Architectural Desk Mat */}
          <mesh receiveShadow position={[0.02, 0.92, 0.14]}>
            <boxGeometry args={[1.38, 0.012, 0.52]} />
            <meshStandardMaterial color="#1F1F1C" roughness={0.95} />
          </mesh>

          {/* Minimalist Mechanical Keyboard + Gold Escape Key */}
          <group position={[-0.08, 0.94, 0.18]}>
            <mesh castShadow>
              <boxGeometry args={[0.54, 0.026, 0.19]} />
              <meshStandardMaterial color="#2A2A26" roughness={0.5} />
            </mesh>
            <mesh position={[0, 0.018, 0]}>
              <boxGeometry args={[0.5, 0.012, 0.15]} />
              <meshStandardMaterial color="#E9E4D8" roughness={0.6} />
            </mesh>
            <mesh position={[-0.23, 0.022, -0.055]}>
              <boxGeometry args={[0.032, 0.014, 0.032]} />
              <meshStandardMaterial color={goldTone} roughness={0.4} />
            </mesh>
          </group>

          {/* Wireless Mouse */}
          <mesh castShadow position={[0.36, 0.94, 0.18]}>
            <boxGeometry args={[0.08, 0.026, 0.13]} />
            <meshStandardMaterial color="#2A2A26" roughness={0.4} />
          </mesh>

          {/* ── CLICKABLE 1: Primary Ultrawide Monitor (SENN Storefront) ── */}
          <group
            position={[-0.06, 1.38, -0.24]}
            onPointerOver={(e) => {
              e.stopPropagation();
              setHovered("senn-monitor");
            }}
            onPointerOut={() => setHovered(null)}
            onClick={(e) => {
              e.stopPropagation();
              openProjectOrJump("senn-ecommerce", "SENN Marketplace");
            }}
          >
            {/* Stand */}
            <mesh position={[0, -0.36, -0.03]}>
              <boxGeometry args={[0.06, 0.28, 0.04]} />
              <meshStandardMaterial color={steelTone} metalness={0.5} roughness={0.35} />
            </mesh>
            <mesh position={[0, -0.46, 0.01]}>
              <boxGeometry args={[0.36, 0.02, 0.22]} />
              <meshStandardMaterial color={steelTone} metalness={0.5} roughness={0.35} />
            </mesh>
            {/* Thin Bezel Body */}
            <mesh castShadow>
              <boxGeometry args={[1.18, 0.64, 0.04]} />
              <meshStandardMaterial
                color={hovered === "senn-monitor" ? goldTone : steelTone}
                roughness={0.35}
              />
            </mesh>
            {/* Crisp Live SENN Screen */}
            <mesh position={[0, 0, 0.023]}>
              <planeGeometry args={[1.12, 0.58]} />
              <meshStandardMaterial
                map={sennScreenTex}
                emissiveMap={sennScreenTex}
                emissive="#FFFFFF"
                emissiveIntensity={nightMode ? 0.55 : 0.22}
                roughness={0.25}
              />
            </mesh>
            {hovered === "senn-monitor" && (
              <StudioTag text="01 · INSPECT SENN MARKETPLACE" position={[0, 0.48, 0]} />
            )}
          </group>

          {/* ── CLICKABLE 2: Vertical Code Monitor (Code Inspector / Typing Game) ── */}
          <group
            position={[0.78, 1.4, -0.14]}
            rotation={[0, -0.34, 0]}
            onPointerOver={(e) => {
              e.stopPropagation();
              setHovered("code-monitor");
            }}
            onPointerOut={() => setHovered(null)}
            onClick={(e) => {
              e.stopPropagation();
              soundEngine.playPop(600);
              onDiscoverProp("right-monitor");
              onInspectCode();
            }}
          >
            <mesh position={[0, -0.38, -0.02]}>
              <boxGeometry args={[0.05, 0.24, 0.04]} />
              <meshStandardMaterial color={steelTone} />
            </mesh>
            <mesh position={[0, -0.48, 0]}>
              <boxGeometry args={[0.24, 0.02, 0.2]} />
              <meshStandardMaterial color={steelTone} />
            </mesh>
            <mesh castShadow>
              <boxGeometry args={[0.48, 0.68, 0.038]} />
              <meshStandardMaterial
                color={hovered === "code-monitor" ? goldTone : steelTone}
                roughness={0.35}
              />
            </mesh>
            <mesh position={[0, 0, 0.021]}>
              <planeGeometry args={[0.43, 0.63]} />
              <meshStandardMaterial
                map={codeScreenTex}
                emissiveMap={codeScreenTex}
                emissive="#FFFFFF"
                emissiveIntensity={nightMode ? 0.65 : 0.25}
                roughness={0.25}
              />
            </mesh>
            {hovered === "code-monitor" && (
              <StudioTag text="OPEN CODE INSPECTOR" position={[0, 0.48, 0]} />
            )}
          </group>

          {/* ── CLICKABLE 3: Architect Desk Lamp (Day/Night Toggle) ── */}
          <group
            position={[-0.96, 0.92, -0.22]}
            onPointerOver={(e) => {
              e.stopPropagation();
              setHovered("lamp");
            }}
            onPointerOut={() => setHovered(null)}
            onClick={(e) => {
              e.stopPropagation();
              onDiscoverProp("lamp");
              onToggleNightMode();
            }}
          >
            <mesh castShadow position={[0, 0.02, 0]}>
              <boxGeometry args={[0.22, 0.04, 0.22]} />
              <meshStandardMaterial color={steelTone} />
            </mesh>
            <mesh castShadow position={[-0.04, 0.28, -0.02]} rotation={[0, 0, 0.14]}>
              <boxGeometry args={[0.035, 0.52, 0.035]} />
              <meshStandardMaterial color={steelTone} />
            </mesh>
            <mesh castShadow position={[0.09, 0.56, 0.04]} rotation={[0.15, 0, -0.68]}>
              <boxGeometry args={[0.03, 0.42, 0.03]} />
              <meshStandardMaterial color={steelTone} />
            </mesh>
            {/* Gold Architectural Shade */}
            <mesh castShadow position={[0.22, 0.56, 0.08]} rotation={[0.2, 0, -0.35]}>
              <cylinderGeometry args={[0.08, 0.15, 0.15, 4]} />
              <meshStandardMaterial
                color={hovered === "lamp" ? "#FFF2A6" : goldTone}
                emissive={nightMode ? goldTone : "#000000"}
                emissiveIntensity={nightMode ? 0.55 : 0}
                roughness={0.35}
              />
            </mesh>
            {hovered === "lamp" && (
              <StudioTag
                text={nightMode ? "SWITCH TO DAY STUDIO" : "TOGGLE NIGHT LAMP"}
                position={[0.18, 0.85, 0]}
              />
            )}
          </group>

          {/* ── CLICKABLE 4: Studio Monitor Speaker (Lo-Fi Audio Toggle) ── */}
          <group
            position={[-0.95, 1.07, 0.25]}
            rotation={[0, 0.32, 0]}
            onPointerOver={(e) => {
              e.stopPropagation();
              setHovered("speaker");
            }}
            onPointerOut={() => setHovered(null)}
            onClick={(e) => {
              e.stopPropagation();
              onDiscoverProp("speaker");
              onToggleMusic();
            }}
          >
            <mesh castShadow>
              <boxGeometry args={[0.24, 0.32, 0.22]} />
              <meshStandardMaterial
                color={hovered === "speaker" ? "#262622" : steelTone}
                roughness={0.45}
              />
            </mesh>
            <mesh ref={wooferRef} position={[0, -0.04, 0.112]}>
              <cylinderGeometry args={[0.068, 0.068, 0.015, 20]} />
              <meshStandardMaterial
                color={goldTone}
                roughness={0.3}
                emissive={musicPlaying ? goldTone : "#000000"}
                emissiveIntensity={musicPlaying ? 0.45 : 0}
              />
            </mesh>
            <mesh position={[0, 0.09, 0.112]}>
              <boxGeometry args={[0.055, 0.055, 0.012]} />
              <meshStandardMaterial color="#5A7A9A" />
            </mesh>
            <AudioBars active={musicPlaying} position={[0, 0.18, 0]} />
            {hovered === "speaker" && (
              <StudioTag
                text={musicPlaying ? "PAUSE STUDIO LO-FI" : "PLAY STUDIO LO-FI"}
                position={[0, 0.42, 0]}
              />
            )}
          </group>

          {/* ── CLICKABLE 5: Ceramic Espresso Cup ── */}
          <group
            position={[0.72, 0.98, 0.26]}
            onPointerOver={(e) => {
              e.stopPropagation();
              setHovered("coffee");
            }}
            onPointerOut={() => setHovered(null)}
            onClick={(e) => {
              e.stopPropagation();
              soundEngine.playPop(640);
              onDiscoverProp("coffee");
              coffeeBoostRef.current = 1.4;
              onNotify("Fresh Kapeng Barako brewed — shipping mode activated!");
            }}
          >
            <mesh castShadow>
              <cylinderGeometry args={[0.055, 0.048, 0.11, 12]} />
              <meshStandardMaterial color="#FBF9F4" roughness={0.35} />
            </mesh>
            <mesh position={[0, 0.052, 0]}>
              <cylinderGeometry args={[0.046, 0.046, 0.01, 12]} />
              <meshStandardMaterial color="#3B2314" roughness={0.3} />
            </mesh>
            <EspressoSteam position={[0, 0.08, 0]} boostRef={coffeeBoostRef} />
            {hovered === "coffee" && <StudioTag text="SIP KAPENG BARAKO" position={[0, 0.34, 0]} />}
          </group>

          {/* Minimalist Architectural Desk Chair */}
          <group position={[0, 0, 0.88]}>
            <mesh castShadow position={[0, 0.48, 0]}>
              <boxGeometry args={[0.56, 0.07, 0.52]} />
              <meshStandardMaterial color={steelTone} roughness={0.7} />
            </mesh>
            <mesh castShadow position={[0, 0.86, 0.23]}>
              <boxGeometry args={[0.54, 0.62, 0.06]} />
              <meshStandardMaterial color={steelTone} roughness={0.7} />
            </mesh>
            <mesh position={[0, 0.24, 0]}>
              <cylinderGeometry args={[0.032, 0.032, 0.44, 10]} />
              <meshStandardMaterial color={steelTone} metalness={0.5} />
            </mesh>
            <mesh position={[0, 0.04, 0]}>
              <boxGeometry args={[0.56, 0.035, 0.06]} />
              <meshStandardMaterial color={steelTone} metalness={0.5} />
            </mesh>
            <mesh position={[0, 0.04, 0]}>
              <boxGeometry args={[0.06, 0.035, 0.56]} />
              <meshStandardMaterial color={steelTone} metalness={0.5} />
            </mesh>
          </group>
        </group>

        {/* ═══ RIGHT-BACK ARCHITECTURAL GALLERY WALL & PROJECT PEDESTAL (4 FLAGSHIP STATIONS) ═══ */}
        <group position={[1.55, 0, -1.78]}>
          {/* Long Low Architectural Gallery Credenza / Plinth */}
          <mesh castShadow receiveShadow position={[0, 0.42, 0.08]}>
            <boxGeometry args={[2.86, 0.84, 0.62]} />
            <meshStandardMaterial color={nightMode ? "#21211D" : "#FBF9F4"} roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.845, 0.08]}>
            <boxGeometry args={[2.88, 0.02, 0.64]} />
            <meshStandardMaterial color={steelTone} roughness={0.4} />
          </mesh>

          {/* STATION 01: SENN Framed Poster + Miniature Steel Garment Rail */}
          <group
            position={[-1.02, 0, 0]}
            onPointerOver={(e) => {
              e.stopPropagation();
              setHovered("gallery-senn");
            }}
            onPointerOut={() => setHovered(null)}
            onClick={(e) => {
              e.stopPropagation();
              openProjectOrJump("senn-ecommerce", "SENN — Fall '26 Marketplace");
            }}
          >
            {/* Wall Frame */}
            <mesh castShadow position={[0, 1.92, -0.37]}>
              <boxGeometry args={[0.6, 0.78, 0.04]} />
              <meshStandardMaterial
                color={hovered === "gallery-senn" ? goldTone : steelTone}
                roughness={0.4}
              />
            </mesh>
            <mesh position={[0, 1.92, -0.348]}>
              <planeGeometry args={[0.53, 0.7]} />
              <meshStandardMaterial map={posterSenn} roughness={0.45} />
            </mesh>
            {/* Miniature Architectural Garment Rail on Plinth */}
            <group position={[0, 0.86, 0.08]}>
              <mesh position={[-0.18, 0.24, 0]}>
                <boxGeometry args={[0.02, 0.48, 0.02]} />
                <meshStandardMaterial color={steelTone} />
              </mesh>
              <mesh position={[0.18, 0.24, 0]}>
                <boxGeometry args={[0.02, 0.48, 0.02]} />
                <meshStandardMaterial color={steelTone} />
              </mesh>
              <mesh position={[0, 0.48, 0]}>
                <boxGeometry args={[0.38, 0.02, 0.02]} />
                <meshStandardMaterial color={goldTone} />
              </mesh>
              {/* 2 Stylized Coats on Rail */}
              <mesh castShadow position={[-0.07, 0.28, 0]}>
                <boxGeometry args={[0.1, 0.3, 0.05]} />
                <meshStandardMaterial color="#C8B296" roughness={0.8} />
              </mesh>
              <mesh castShadow position={[0.07, 0.26, 0]}>
                <boxGeometry args={[0.1, 0.34, 0.05]} />
                <meshStandardMaterial color="#2A2A26" roughness={0.8} />
              </mesh>
            </group>
            {hovered === "gallery-senn" && (
              <StudioTag text="01 · SENN MARKETPLACE" position={[0, 2.52, -0.25]} />
            )}
          </group>

          {/* STATION 02: SUKAT Forest Green Poster + Miniature Rice Sack & Brass Counter Scale */}
          <group
            position={[-0.34, 0, 0]}
            onPointerOver={(e) => {
              e.stopPropagation();
              setHovered("gallery-sukat");
            }}
            onPointerOut={() => setHovered(null)}
            onClick={(e) => {
              e.stopPropagation();
              openProjectOrJump("sukat-pos", "SUKAT — Mini-Grocery & Rice Trading OS");
            }}
          >
            {/* Wall Frame */}
            <mesh castShadow position={[0, 1.92, -0.37]}>
              <boxGeometry args={[0.6, 0.78, 0.04]} />
              <meshStandardMaterial
                color={hovered === "gallery-sukat" ? goldTone : "#14452F"}
                roughness={0.4}
              />
            </mesh>
            <mesh position={[0, 1.92, -0.348]}>
              <planeGeometry args={[0.53, 0.7]} />
              <meshStandardMaterial map={posterSukat} roughness={0.45} />
            </mesh>
            {/* Miniature Stylized 50kg Rice Sack & Brass Scale */}
            <group position={[0, 0.86, 0.08]}>
              {/* Rice Sack */}
              <mesh castShadow position={[-0.12, 0.16, 0]}>
                <boxGeometry args={[0.22, 0.32, 0.16]} />
                <meshStandardMaterial color="#EFE7D6" roughness={0.9} />
              </mesh>
              <mesh position={[-0.12, 0.17, 0.082]}>
                <boxGeometry args={[0.16, 0.07, 0.006]} />
                <meshStandardMaterial color="#14452F" />
              </mesh>
              {/* Counter Scale */}
              <mesh castShadow position={[0.15, 0.08, 0]}>
                <boxGeometry args={[0.16, 0.16, 0.16]} />
                <meshStandardMaterial color="#14452F" roughness={0.4} />
              </mesh>
              <mesh position={[0.15, 0.19, 0]}>
                <boxGeometry args={[0.2, 0.025, 0.18]} />
                <meshStandardMaterial color={goldTone} metalness={0.4} roughness={0.35} />
              </mesh>
            </group>
            {hovered === "gallery-sukat" && (
              <StudioTag text="02 · SUKAT POS & RICE OS" position={[0, 2.52, -0.25]} />
            )}
          </group>

          {/* STATION 03: Attendance Desk QR Poster + Angled 3D Tablet Stand */}
          <group
            position={[0.34, 0, 0]}
            onPointerOver={(e) => {
              e.stopPropagation();
              setHovered("gallery-qr");
            }}
            onPointerOut={() => setHovered(null)}
            onClick={(e) => {
              e.stopPropagation();
              openProjectOrJump("attendance-desk", "Attendance Desk — Encrypted QR PWA");
            }}
          >
            {/* Wall Frame */}
            <mesh castShadow position={[0, 1.92, -0.37]}>
              <boxGeometry args={[0.6, 0.78, 0.04]} />
              <meshStandardMaterial
                color={hovered === "gallery-qr" ? goldTone : steelTone}
                roughness={0.4}
              />
            </mesh>
            <mesh position={[0, 1.92, -0.348]}>
              <planeGeometry args={[0.53, 0.7]} />
              <meshStandardMaterial map={posterQr} roughness={0.45} />
            </mesh>
            {/* Tilted 3D QR Tablet Stand */}
            <group position={[0, 0.86, 0.08]}>
              <mesh position={[0, 0.02, 0]}>
                <boxGeometry args={[0.22, 0.03, 0.16]} />
                <meshStandardMaterial color={steelTone} />
              </mesh>
              <mesh castShadow position={[0, 0.18, 0]} rotation={[-0.25, 0, 0]}>
                <boxGeometry args={[0.3, 0.24, 0.025]} />
                <meshStandardMaterial color={steelTone} />
              </mesh>
              <mesh position={[0, 0.18, 0.015]} rotation={[-0.25, 0, 0]}>
                <planeGeometry args={[0.25, 0.19]} />
                <meshStandardMaterial map={posterQr} />
              </mesh>
            </group>
            {hovered === "gallery-qr" && (
              <StudioTag text="03 · ATTENDANCE DESK PWA" position={[0, 2.52, -0.25]} />
            )}
          </group>

          {/* STATION 04: ProgRPG 16-Bit Midnight-Gold Poster + Miniature Android RPG Handheld & Pixel Sword Trophy */}
          <group
            position={[1.02, 0, 0]}
            onPointerOver={(e) => {
              e.stopPropagation();
              setHovered("gallery-progrpg");
            }}
            onPointerOut={() => setHovered(null)}
            onClick={(e) => {
              e.stopPropagation();
              openProjectOrJump("progrpg", "ProgRPG — 16-Bit Quest & Habit OS");
            }}
          >
            {/* Ornate Midnight-Gold Wall Frame */}
            <mesh castShadow position={[0, 1.92, -0.37]}>
              <boxGeometry args={[0.6, 0.78, 0.04]} />
              <meshStandardMaterial
                color={hovered === "gallery-progrpg" ? goldTone : "#2B235A"}
                roughness={0.35}
              />
            </mesh>
            <mesh position={[0, 1.92, -0.348]}>
              <planeGeometry args={[0.53, 0.7]} />
              <meshStandardMaterial
                map={posterProgRpg}
                emissiveMap={posterProgRpg}
                emissive="#FFFFFF"
                emissiveIntensity={nightMode ? 0.35 : 0.1}
                roughness={0.4}
              />
            </mesh>
            {/* Miniature Android Phone Dock + Pixel Sword/Shield Pedestal */}
            <group position={[0, 0.86, 0.08]}>
              {/* Carved Base Dock */}
              <mesh castShadow position={[-0.08, 0.025, 0]}>
                <boxGeometry args={[0.2, 0.05, 0.15]} />
                <meshStandardMaterial color="#4A2D18" roughness={0.6} />
              </mesh>
              {/* Angled Android Handheld Phone Running ProgRPG */}
              <mesh castShadow position={[-0.08, 0.2, 0]} rotation={[-0.22, 0, 0]}>
                <boxGeometry args={[0.17, 0.32, 0.026]} />
                <meshStandardMaterial color={steelTone} roughness={0.35} />
              </mesh>
              <mesh position={[-0.08, 0.2, 0.015]} rotation={[-0.22, 0, 0]}>
                <planeGeometry args={[0.14, 0.27]} />
                <meshStandardMaterial
                  map={posterProgRpg}
                  emissiveMap={posterProgRpg}
                  emissive="#FFFFFF"
                  emissiveIntensity={nightMode ? 0.55 : 0.18}
                />
              </mesh>
              {/* Miniature Voxel RPG Shield + Golden Sword Prop */}
              <mesh castShadow position={[0.13, 0.14, 0.02]} rotation={[0, -0.25, 0]}>
                <boxGeometry args={[0.13, 0.18, 0.035]} />
                <meshStandardMaterial color="#2B235A" roughness={0.45} />
              </mesh>
              <mesh position={[0.13, 0.14, 0.04]} rotation={[0, -0.25, 0]}>
                <boxGeometry args={[0.04, 0.12, 0.01]} />
                <meshStandardMaterial color={goldTone} metalness={0.5} roughness={0.3} />
              </mesh>
              {/* Upright Mini Pixel Blade */}
              <mesh castShadow position={[0.13, 0.28, -0.02]} rotation={[0, 0, 0.12]}>
                <boxGeometry args={[0.035, 0.22, 0.018]} />
                <meshStandardMaterial color="#9ED8FF" metalness={0.6} roughness={0.25} />
              </mesh>
              <mesh position={[0.14, 0.18, -0.02]} rotation={[0, 0, 0.12]}>
                <boxGeometry args={[0.11, 0.025, 0.028]} />
                <meshStandardMaterial color={goldTone} metalness={0.5} roughness={0.3} />
              </mesh>
            </group>
            {hovered === "gallery-progrpg" && (
              <StudioTag text="04 · PROGRPG 16-BIT OS" position={[0, 2.52, -0.25]} />
            )}
          </group>
        </group>

        {/* ═══ LEFT-BACK ARCHITECTURAL PINBOARD / GUESTBOOK ═══ */}
        <group
          position={[-2.15, 1.88, -2.14]}
          onPointerOver={(e) => {
            e.stopPropagation();
            setHovered("corkboard");
          }}
          onPointerOut={() => setHovered(null)}
          onClick={(e) => {
            e.stopPropagation();
            soundEngine.playPop(560);
            onDiscoverProp("corkboard");
            onOpenGuestbook();
          }}
        >
          {/* Steel Frame */}
          <mesh castShadow>
            <boxGeometry args={[0.96, 0.82, 0.04]} />
            <meshStandardMaterial
              color={hovered === "corkboard" ? goldTone : steelTone}
              roughness={0.4}
            />
          </mesh>
          {/* Linen Pinboard Surface */}
          <mesh position={[0, 0, 0.022]}>
            <planeGeometry args={[0.88, 0.74]} />
            <meshStandardMaterial color={nightMode ? "#2E2B24" : "#DFD7C4"} roughness={0.95} />
          </mesh>
          {/* Live Visitor Sticky Note */}
          <mesh position={[-0.14, 0.04, 0.028]} rotation={[0, 0, -0.04]}>
            <planeGeometry args={[0.42, 0.42]} />
            <meshStandardMaterial map={guestNoteTex} roughness={0.6} />
          </mesh>
          {/* Secondary Slate Blueprint Card */}
          <mesh position={[0.24, -0.1, 0.028]} rotation={[0, 0, 0.05]}>
            <planeGeometry args={[0.26, 0.34]} />
            <meshStandardMaterial color="#5A7A9A" roughness={0.6} />
          </mesh>
          {hovered === "corkboard" && (
            <StudioTag text="PIN A GUESTBOOK NOTE" position={[0, 0.54, 0]} />
          )}
        </group>

        {/* Minimalist Architectural Potted Plant (Left Corner) */}
        <group position={[-2.28, 0, -1.62]}>
          <mesh castShadow position={[0, 0.24, 0]}>
            <boxGeometry args={[0.42, 0.48, 0.42]} />
            <meshStandardMaterial color={steelTone} roughness={0.7} />
          </mesh>
          <mesh castShadow position={[0, 0.62, 0]}>
            <boxGeometry args={[0.16, 0.36, 0.16]} />
            <meshStandardMaterial color="#14452F" roughness={0.75} />
          </mesh>
          <mesh castShadow position={[-0.1, 0.78, 0.05]} rotation={[0.15, 0, 0.22]}>
            <boxGeometry args={[0.11, 0.44, 0.06]} />
            <meshStandardMaterial color="#1E6042" roughness={0.75} />
          </mesh>
          <mesh castShadow position={[0.1, 0.74, -0.05]} rotation={[-0.15, 0, -0.2]}>
            <boxGeometry args={[0.11, 0.4, 0.06]} />
            <meshStandardMaterial color="#277955" roughness={0.75} />
          </mesh>
        </group>
      </group>

      <ContactShadows
        position={[0.25, 0.01, 0.25]}
        opacity={nightMode ? 0.5 : 0.32}
        scale={9}
        blur={1.8}
        far={3.5}
        resolution={256}
      />

      <OrbitControls
        ref={controlsRef}
        enablePan={false}
        enableDamping
        dampingFactor={0.07}
        minDistance={2.8}
        maxDistance={9.5}
        minPolarAngle={0.45}
        maxPolarAngle={Math.PI / 2.15}
        minAzimuthAngle={-Math.PI / 2.2}
        maxAzimuthAngle={Math.PI / 6}
      />
    </>
  );
}

export function DeskStudio3D(props: DeskStudio3DProps) {
  return (
    <div className="relative h-[430px] w-full overflow-hidden border border-[var(--studio-border)] bg-[var(--studio-bg-soft)] sm:h-[520px] lg:h-[600px] xl:h-[640px]">
      {/* Architectural Coordinate Corner HUD */}
      <div className="pointer-events-none absolute top-3 left-3 z-10 flex items-center gap-2 border border-[var(--studio-border)] bg-[var(--studio-surface)]/92 px-2.5 py-1 font-mono-code text-[10px] font-bold tracking-[0.14em] uppercase">
        <span className="inline-block h-2 w-2 bg-[#F0DA63]" />
        <span>ATELIER // 3D INTERACTIVE</span>
      </div>

      <div className="pointer-events-none absolute top-3 right-3 z-10 border border-[var(--studio-border)] bg-[#161614] px-2.5 py-1 font-mono-code text-[10px] font-bold tracking-[0.14em] text-[#F0DA63] uppercase">
        DISCOVERED {props.discoveredCount}/{props.totalSecrets}
      </div>

      <Canvas
        shadows
        dpr={[1, 1.5]}
        camera={{ position: CAMERA_PRESETS.studio.pos, fov: 36, near: 0.1, far: 45 }}
        gl={{ antialias: true, powerPreference: "high-performance" }}
        className="studio-canvas-blend h-full w-full"
      >
        <ArchitecturalAtelierScene {...props} />
      </Canvas>

      <div className="pointer-events-none absolute right-3 bottom-3 left-3 z-10 flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono-code font-bold uppercase tracking-wider">
        <span className="border border-[var(--studio-border)] bg-[var(--studio-surface)]/90 px-2.5 py-1 text-[var(--studio-muted)]">
          Drag to orbit · Scroll to zoom · Click gallery props to open builds
        </span>
      </div>
    </div>
  );
}
