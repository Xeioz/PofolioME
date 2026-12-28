import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  ContactShadows,
  Float,
  Html,
  OrbitControls,
  RoundedBox,
} from "@react-three/drei";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { CONTACT_INFO } from "../data/portfolio";
import { soundEngine } from "../lib/sound";

export type StudioCameraPreset = "studio" | "desk" | "corkboard";

export interface DeskStudio3DProps {
  nightMode: boolean;
  onToggleNightMode: () => void;
  musicPlaying: boolean;
  onToggleMusic: () => void;
  onInspectCode: () => void;
  onJumpProjects: () => void;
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
  // Wide, open isometric studio view with spacious breathing room around the whole room
  studio: {
    pos: [-4.25, 3.05, 6.05],
    target: [0.35, 1.1, -0.05],
  },
  // Close-up of dual monitors, character, mug, penguin, lamp & speaker
  desk: {
    pos: [-1.45, 1.85, 2.85],
    target: [0.25, 1.2, -0.22],
  },
  // Focus on corkboard stickers, books, and trophy shelf
  corkboard: {
    pos: [-1.1, 2.35, 2.95],
    target: [0.3, 2.05, -1.1],
  },
};

/* ── Procedural Canvas Textures for Crisp Clay Monitors & Corkboard ── */

function useLeftMonitorTexture() {
  return useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 340;
    const ctx = canvas.getContext("2d")!;

    ctx.fillStyle = "#F7FAFF";
    ctx.fillRect(0, 0, 512, 340);

    // Top browser bar
    ctx.fillStyle = "#E4EDF9";
    ctx.fillRect(0, 0, 512, 42);
    ["#F87171", "#FBBF24", "#34D399"].forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(24 + i * 20, 21, 6, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.roundRect(96, 11, 250, 20, 10);
    ctx.fill();

    // Hero illustration card (sky + hills + sun)
    ctx.fillStyle = "#C9DDF8";
    ctx.beginPath();
    ctx.roundRect(28, 60, 260, 150, 16);
    ctx.fill();

    ctx.fillStyle = "#F8C23A";
    ctx.beginPath();
    ctx.arc(238, 100, 18, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#6286D8";
    ctx.beginPath();
    ctx.moveTo(42, 210);
    ctx.lineTo(126, 118);
    ctx.lineTo(205, 210);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#486BC2";
    ctx.beginPath();
    ctx.moveTo(138, 210);
    ctx.lineTo(206, 146);
    ctx.lineTo(278, 210);
    ctx.closePath();
    ctx.fill();

    // Right UI card lines + orange CTA
    ctx.fillStyle = "#E4ECF7";
    ctx.beginPath();
    ctx.roundRect(306, 62, 178, 22, 8);
    ctx.fill();
    ctx.fillStyle = "#D4E0F3";
    ctx.beginPath();
    ctx.roundRect(306, 98, 138, 16, 6);
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(306, 124, 160, 16, 6);
    ctx.fill();
    ctx.fillStyle = "#F58216";
    ctx.beginPath();
    ctx.roundRect(306, 158, 118, 34, 17);
    ctx.fill();

    // Bottom widget cards
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.roundRect(28, 228, 215, 86, 14);
    ctx.fill();
    ctx.fillStyle = "#EF6B5B";
    ctx.beginPath();
    ctx.arc(64, 270, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#CBD7EA";
    ctx.fillRect(98, 256, 118, 12);
    ctx.fillRect(98, 276, 86, 10);

    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.roundRect(262, 228, 222, 86, 14);
    ctx.fill();
    [28, 44, 34, 56, 48, 62].forEach((h, i) => {
      ctx.fillStyle = i % 2 === 0 ? "#48B583" : "#77C9A2";
      ctx.beginPath();
      ctx.roundRect(288 + i * 28, 300 - h, 16, h, 4);
      ctx.fill();
    });

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);
}

function useRightMonitorTexture() {
  return useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 340;
    const ctx = canvas.getContext("2d")!;

    ctx.fillStyle = "#1E2534";
    ctx.fillRect(0, 0, 512, 340);

    ctx.fillStyle = "#171D29";
    ctx.fillRect(0, 0, 62, 340);

    ctx.fillStyle = "#252E42";
    ctx.fillRect(62, 0, 450, 34);
    ctx.fillStyle = "#1E2534";
    ctx.fillRect(72, 4, 144, 30);

    ctx.fillStyle = "#F8C23A";
    ctx.font = "600 13px monospace";
    ctx.fillText("portfolio.js", 86, 23);

    ["#5C6C8C", "#F8C23A", "#5C6C8C", "#5C6C8C"].forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.roundRect(20, 52 + i * 38, 22, 22, 5);
      ctx.fill();
    });

    const lines: { num: string; segs: [string, string][] }[] = [
      {
        num: "1",
        segs: [
          ["const ", "#C792EA"],
          ["developer", "#82AAFF"],
          [" = {", "#D6DEEB"],
        ],
      },
      {
        num: "2",
        segs: [
          ["  name: ", "#7FDBCA"],
          ['"Darren Paul T."', "#ECC48D"],
          [",", "#D6DEEB"],
        ],
      },
      {
        num: "3",
        segs: [
          ["  role: ", "#7FDBCA"],
          ['"Web Developer"', "#ECC48D"],
          [",", "#D6DEEB"],
        ],
      },
      {
        num: "4",
        segs: [
          ["  city: ", "#7FDBCA"],
          ['"Antipolo, PH"', "#ADDB67"],
          [",", "#D6DEEB"],
        ],
      },
      {
        num: "5",
        segs: [
          ["  stack: ", "#7FDBCA"],
          ["[", "#D6DEEB"],
          ['"React"', "#F78C6C"],
          [", ", "#D6DEEB"],
          ['"TS"', "#F78C6C"],
          [", ", "#D6DEEB"],
          ['"3D"', "#F78C6C"],
          ["],", "#D6DEEB"],
        ],
      },
      {
        num: "6",
        segs: [
          ["  craft: ", "#7FDBCA"],
          ['"Interactive UI"', "#ECC48D"],
          [",", "#D6DEEB"],
        ],
      },
      {
        num: "7",
        segs: [
          ["  available: ", "#7FDBCA"],
          ["true", "#FF5874"],
        ],
      },
      { num: "8", segs: [["};", "#D6DEEB"]] },
      { num: "9", segs: [["", "#D6DEEB"]] },
      {
        num: "10",
        segs: [
          ["launchStudio", "#82AAFF"],
          ["(", "#D6DEEB"],
          ["developer", "#F8C23A"],
          [");", "#D6DEEB"],
        ],
      },
    ];

    ctx.font = "500 15px monospace";
    lines.forEach((line, idx) => {
      const y = 66 + idx * 25;
      ctx.fillStyle = "#546380";
      ctx.fillText(line.num, 76, y);
      let x = 108;
      line.segs.forEach(([text, color]) => {
        ctx.fillStyle = color;
        ctx.fillText(text, x, y);
        x += ctx.measureText(text).width;
      });
    });

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);
}

function usePinStickerTexture(kind: "github" | "discord" | "wireframe" | "note") {
  return useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext("2d")!;

    if (kind === "github") {
      ctx.fillStyle = "#FFFDF8";
      ctx.beginPath();
      ctx.roundRect(12, 12, 232, 232, 52);
      ctx.fill();
      ctx.fillStyle = "#1E2534";
      ctx.beginPath();
      ctx.arc(128, 126, 78, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#FFFDF8";
      ctx.beginPath();
      ctx.arc(128, 134, 42, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#1E2534";
      ctx.beginPath();
      ctx.arc(114, 130, 8, 0, Math.PI * 2);
      ctx.arc(142, 130, 8, 0, Math.PI * 2);
      ctx.fill();
    } else if (kind === "discord") {
      ctx.fillStyle = "#5865F2";
      ctx.beginPath();
      ctx.roundRect(10, 10, 236, 236, 56);
      ctx.fill();
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.roundRect(56, 76, 144, 102, 34);
      ctx.fill();
      ctx.fillStyle = "#5865F2";
      ctx.beginPath();
      ctx.arc(102, 128, 14, 0, Math.PI * 2);
      ctx.arc(154, 128, 14, 0, Math.PI * 2);
      ctx.fill();
    } else if (kind === "wireframe") {
      ctx.fillStyle = "#FCFBF7";
      ctx.fillRect(0, 0, 256, 256);
      ctx.strokeStyle = "#7D879A";
      ctx.lineWidth = 4;
      ctx.strokeRect(24, 34, 208, 188);
      ctx.strokeRect(38, 52, 86, 72);
      ctx.beginPath();
      ctx.moveTo(38, 124);
      ctx.lineTo(124, 52);
      ctx.stroke();
      ctx.fillStyle = "#CBD5E6";
      ctx.fillRect(140, 56, 74, 14);
      ctx.fillRect(140, 82, 58, 12);
      ctx.fillRect(38, 144, 176, 16);
      ctx.fillRect(38, 172, 140, 14);
    } else {
      ctx.fillStyle = "#FCE38A";
      ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = "#4A3E24";
      ctx.font = "800 26px sans-serif";
      ctx.fillText("OPEN TO", 32, 96);
      ctx.fillText("WORK! ✦", 32, 130);
      ctx.fillStyle = "#8A7341";
      ctx.fillRect(32, 160, 172, 10);
      ctx.fillRect(32, 184, 126, 10);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, [kind]);
}

function useDynamicStickyNoteTexture(note?: {
  author: string;
  text: string;
  color: string;
}) {
  return useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext("2d")!;

    ctx.fillStyle = note?.color || "#FCE38A";
    ctx.fillRect(0, 0, 256, 256);

    ctx.fillStyle = "#2A2417";
    ctx.font = "800 21px sans-serif";
    const words = (note?.text || "OPEN TO WORK! Pin a note!").split(" ");
    const lines: string[] = [];
    let current = "";
    for (const w of words) {
      const test = current ? `${current} ${w}` : w;
      if (ctx.measureText(test).width > 200 && current) {
        lines.push(current);
        current = w;
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);

    lines.slice(0, 4).forEach((line, i) => {
      ctx.fillText(line, 24, 68 + i * 32);
    });

    ctx.fillStyle = "#6B5730";
    ctx.font = "700 18px sans-serif";
    ctx.fillText(`— ${(note?.author || "Darren").slice(0, 16)}`, 24, 218);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, [note?.author, note?.color, note?.text]);
}

/* ── Smooth Camera Rig That Glides Between Presets Without Fighting Orbit ── */
function CameraRig({
  preset,
  controlsRef,
}: {
  preset: StudioCameraPreset;
  controlsRef: React.RefObject<OrbitControlsImpl | null>;
}) {
  const { camera } = useThree();
  const isTransitioningRef = useRef(true);
  const desiredPos = useRef(new THREE.Vector3(...CAMERA_PRESETS[preset].pos));
  const desiredTarget = useRef(
    new THREE.Vector3(...CAMERA_PRESETS[preset].target)
  );

  useEffect(() => {
    const cfg = CAMERA_PRESETS[preset];
    desiredPos.current.set(...cfg.pos);
    desiredTarget.current.set(...cfg.target);
    isTransitioningRef.current = true;
  }, [preset]);

  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;
    const stopTransition = () => {
      isTransitioningRef.current = false;
    };
    controls.addEventListener("start", stopTransition);
    return () => {
      controls.removeEventListener("start", stopTransition);
    };
  }, [controlsRef]);

  useFrame((_, delta) => {
    if (!isTransitioningRef.current) return;
    const step = 1 - Math.exp(-5.5 * delta);
    camera.position.lerp(desiredPos.current, step);
    if (controlsRef.current) {
      controlsRef.current.target.lerp(desiredTarget.current, step);
      controlsRef.current.update();
    }
    if (
      camera.position.distanceTo(desiredPos.current) < 0.02 &&
      (!controlsRef.current ||
        controlsRef.current.target.distanceTo(desiredTarget.current) < 0.02)
    ) {
      isTransitioningRef.current = false;
    }
  });

  return null;
}

/* ── Animated Steam Wisps Above Coffee Mug ── */
function CoffeeSteam({
  position,
  boostRef,
}: {
  position: [number, number, number];
  boostRef: React.MutableRefObject<number>;
}) {
  const s1 = useRef<THREE.Mesh>(null);
  const s2 = useRef<THREE.Mesh>(null);
  const s3 = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const boost = 1 + boostRef.current * 0.9;
    if (boostRef.current > 0.01) {
      boostRef.current = Math.max(0, boostRef.current - 0.015);
    }

    [s1.current, s2.current, s3.current].forEach((mesh, idx) => {
      if (!mesh) return;
      const p = (t * 0.48 * boost + idx * 0.33) % 1;
      mesh.position.y = p * (0.36 + boostRef.current * 0.16);
      mesh.position.x = Math.sin(t * 2.3 + idx * 2.1) * 0.035;
      const sc = (0.028 + p * 0.036) * (1 + boostRef.current * 0.35);
      mesh.scale.setScalar(sc);
      (mesh.material as THREE.MeshStandardMaterial).opacity =
        Math.sin(p * Math.PI) * (0.45 + boostRef.current * 0.25);
    });
  });

  return (
    <group position={position}>
      {[s1, s2, s3].map((ref, i) => (
        <mesh key={i} ref={ref}>
          <sphereGeometry args={[1, 12, 12]} />
          <meshStandardMaterial color="#FFFDF8" transparent opacity={0.38} />
        </mesh>
      ))}
    </group>
  );
}

/* ── Floating Music Notes Above Orange Speaker ── */
function MusicNotes({
  active,
  position,
}: {
  active: boolean;
  position: [number, number, number];
}) {
  const groupRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime();
    groupRef.current.children.forEach((child, idx) => {
      const phase = (t * (active ? 0.72 : 0.28) + idx * 0.33) % 1;
      child.position.y = phase * 0.78;
      child.position.x = Math.sin(t * 2.4 + idx * 2) * 0.11 + idx * 0.07;
      child.rotation.z = Math.sin(t * 2.2 + idx) * 0.26;
      const s = active ? Math.sin(phase * Math.PI) * 1.25 : 0.72;
      child.scale.setScalar(Math.max(0.01, s));
    });
  });

  const colors = ["#F58216", "#4BA8F5", "#F070A1"];
  return (
    <group ref={groupRef} position={position}>
      {colors.map((color, idx) => (
        <group key={color} position={[idx * 0.06, idx * 0.2, 0]}>
          <mesh>
            <sphereGeometry args={[0.052, 12, 12]} />
            <meshStandardMaterial
              color={color}
              roughness={0.35}
              emissive={active ? color : "#000000"}
              emissiveIntensity={active ? 0.45 : 0}
            />
          </mesh>
          <mesh position={[0.036, 0.09, 0]}>
            <cylinderGeometry args={[0.012, 0.012, 0.17, 8]} />
            <meshStandardMaterial color={color} roughness={0.35} />
          </mesh>
          <mesh position={[0.078, 0.155, 0]} rotation={[0, 0, -0.35]}>
            <boxGeometry args={[0.08, 0.026, 0.02]} />
            <meshStandardMaterial color={color} roughness={0.35} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/* ── Main 3D Clay Developer Room Scene ── */
function ClayStudioScene({
  nightMode,
  onToggleNightMode,
  musicPlaying,
  onToggleMusic,
  onInspectCode,
  onJumpProjects,
  onOpenGuestbook,
  onNotify,
  cameraPreset,
  onDiscoverProp,
  latestNote,
}: DeskStudio3DProps) {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const headRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Mesh>(null);
  const rightArmRef = useRef<THREE.Mesh>(null);
  const penguinRef = useRef<THREE.Group>(null);
  const trophyRef = useRef<THREE.Group>(null);
  const wooferRef = useRef<THREE.Mesh>(null);

  const penguinBounceRef = useRef(0);
  const trophySpinRef = useRef(0);
  const coffeeBoostRef = useRef(0);
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);

  const leftScreenTex = useLeftMonitorTexture();
  const rightScreenTex = useRightMonitorTexture();
  const githubTex = usePinStickerTexture("github");
  const discordTex = usePinStickerTexture("discord");
  const wireframeTex = usePinStickerTexture("wireframe");
  const noteTex = useDynamicStickyNoteTexture(latestNote);

  useEffect(() => {
    return () => {
      document.body.style.cursor = "auto";
    };
  }, []);

  useFrame(({ clock, pointer }) => {
    const t = clock.getElapsedTime();

    // Developer head gently follows cursor
    if (headRef.current) {
      headRef.current.rotation.y = THREE.MathUtils.lerp(
        headRef.current.rotation.y,
        pointer.x * 0.35,
        0.07
      );
      headRef.current.rotation.x = THREE.MathUtils.lerp(
        headRef.current.rotation.x,
        -0.1 - pointer.y * 0.16,
        0.07
      );
    }

    // Typing arm motion
    if (leftArmRef.current) {
      leftArmRef.current.position.y = 0.99 + Math.sin(t * 7.5) * 0.013;
    }
    if (rightArmRef.current) {
      rightArmRef.current.position.y = 0.99 + Math.cos(t * 6.5) * 0.011;
    }

    // Speaker woofer thumps gently when lo-fi is playing!
    if (wooferRef.current) {
      const pulse = musicPlaying ? 1 + Math.abs(Math.sin(t * 9.2)) * 0.14 : 1;
      wooferRef.current.scale.set(pulse, 1, pulse);
    }

    // Penguin joyful hop + wiggle
    if (penguinRef.current) {
      if (penguinBounceRef.current > 0.01) {
        const b = penguinBounceRef.current;
        penguinRef.current.rotation.z = Math.sin(t * 28) * 0.34 * b;
        penguinRef.current.position.y =
          1.08 + Math.abs(Math.sin(t * 16)) * 0.14 * b;
        penguinBounceRef.current = Math.max(0, b - 0.022);
      } else {
        penguinRef.current.rotation.z = Math.sin(t * 1.6) * 0.03;
        penguinRef.current.position.y = 1.08;
      }
    }

    // Gold Trophy celebratory spin
    if (trophyRef.current && trophySpinRef.current > 0.01) {
      trophyRef.current.rotation.y += 0.3 * trophySpinRef.current;
      trophySpinRef.current = Math.max(0, trophySpinRef.current - 0.016);
    }
  });

  const wallBackColor = nightMode ? "#313F61" : "#FAF3E6";
  const wallSideColor = nightMode ? "#2A3756" : "#F6ECDA";
  const floorColor = nightMode ? "#26324E" : "#F6EBD7";
  const deskWhite = nightMode ? "#DCE3F1" : "#FCF9F3";

  return (
    <>
      <CameraRig preset={cameraPreset} controlsRef={controlsRef} />

      {/* Warm Tactile Clay Studio Lighting */}
      <ambientLight
        intensity={nightMode ? 0.72 : 1.05}
        color={nightMode ? "#9AB4E6" : "#FFF8EE"}
      />
      <hemisphereLight
        args={[
          nightMode ? "#6987C8" : "#FFFDF7",
          nightMode ? "#24304B" : "#E5CDAE",
          nightMode ? 0.72 : 0.75,
        ]}
      />
      {/* Key Sunlight from Front-Left for Crisp Soft Clay Sculpting */}
      <directionalLight
        castShadow
        position={[-4.5, 7.2, 5.4]}
        intensity={nightMode ? 0.55 : 1.45}
        color={nightMode ? "#9AB6E8" : "#FFF2DC"}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-left={-4.5}
        shadow-camera-right={4.5}
        shadow-camera-top={4.5}
        shadow-camera-bottom={-4.5}
        shadow-bias={-0.0004}
      />
      {/* Rim Fill */}
      <directionalLight
        position={[4.2, 3.8, 3.5]}
        intensity={nightMode ? 0.25 : 0.45}
        color="#FFE5C2"
      />
      {/* Warm Desk Lamp Glow */}
      <pointLight
        position={[1.18, 1.38, 0.18]}
        intensity={nightMode ? 5.8 : 1.0}
        distance={6.8}
        decay={1.8}
        color="#FFBE55"
      />
      {/* Soft Screen Glow in Night Mode */}
      {nightMode && (
        <pointLight
          position={[0.15, 1.48, 0.1]}
          intensity={1.9}
          distance={3.8}
          color="#7AA7F8"
        />
      )}

      <group position={[0, 0, 0]}>
        {/* ── Sculpted Diorama Corner Floor & Two Open Studio Walls (Single-Sided so they NEVER occlude!) ── */}
        <RoundedBox
          receiveShadow
          position={[0.5, -0.06, 0.3]}
          args={[5.6, 0.12, 4.1]}
          radius={0.05}
          smoothness={4}
        >
          <meshStandardMaterial
            color={floorColor}
            emissive={nightMode ? "#1C253D" : "#000000"}
            emissiveIntensity={nightMode ? 0.52 : 0}
            roughness={0.9}
          />
        </RoundedBox>

        {/* Back Wall (faces +Z toward camera) */}
        <mesh receiveShadow position={[0.5, 1.95, -1.55]}>
          <planeGeometry args={[5.6, 4.0]} />
          <meshStandardMaterial
            color={wallBackColor}
            emissive={nightMode ? "#202B46" : "#000000"}
            emissiveIntensity={nightMode ? 0.56 : 0}
            roughness={0.94}
            side={THREE.FrontSide}
          />
        </mesh>

        {/* Right Wall (faces -X toward front-left camera — NEVER blocks view!) */}
        <mesh
          receiveShadow
          position={[3.25, 1.95, 0.45]}
          rotation={[0, -Math.PI / 2, 0]}
        >
          <planeGeometry args={[4.1, 4.0]} />
          <meshStandardMaterial
            color={wallSideColor}
            emissive={nightMode ? "#1D263E" : "#000000"}
            emissiveIntensity={nightMode ? 0.52 : 0}
            roughness={0.94}
            side={THREE.FrontSide}
          />
        </mesh>

        {/* Subtle Baseboard Trim for Studio Polish */}
        <mesh position={[0.5, 0.06, -1.53]}>
          <boxGeometry args={[5.56, 0.12, 0.04]} />
          <meshStandardMaterial
            color={nightMode ? "#293552" : "#EAD8BD"}
            roughness={0.8}
          />
        </mesh>
        <mesh position={[3.23, 0.06, 0.45]} rotation={[0, -Math.PI / 2, 0]}>
          <boxGeometry args={[4.06, 0.12, 0.04]} />
          <meshStandardMaterial
            color={nightMode ? "#293552" : "#EAD8BD"}
            roughness={0.8}
          />
        </mesh>

        {/* ── Signature Striped Orange & Buttercream Rug (Thin Layered Clay Rug!) ── */}
        <group position={[-0.25, 0.012, 0.65]}>
          <RoundedBox
            receiveShadow
            args={[3.35, 0.022, 2.35]}
            radius={0.01}
            smoothness={4}
          >
            <meshStandardMaterial color="#F19630" roughness={0.86} />
          </RoundedBox>
          <RoundedBox
            receiveShadow
            position={[0, 0.012, 0]}
            args={[2.72, 0.014, 1.76]}
            radius={0.006}
            smoothness={4}
          >
            <meshStandardMaterial color="#F9CA59" roughness={0.86} />
          </RoundedBox>
          <RoundedBox
            receiveShadow
            position={[0, 0.02, 0]}
            args={[2.0, 0.01, 1.18]}
            radius={0.004}
            smoothness={4}
          >
            <meshStandardMaterial color="#FCE6A2" roughness={0.86} />
          </RoundedBox>
        </group>

        {/* ── L-Shaped Clay Desk (White Rounded Top + Chunky Wooden Legs) ── */}
        <group>
          <RoundedBox
            castShadow
            receiveShadow
            position={[0.35, 0.94, -0.22]}
            args={[2.7, 0.11, 1.06]}
            radius={0.05}
            smoothness={4}
          >
            <meshStandardMaterial color={deskWhite} roughness={0.38} />
          </RoundedBox>
          <RoundedBox
            castShadow
            receiveShadow
            position={[-0.8, 0.94, 0.28]}
            args={[0.94, 0.11, 1.24]}
            radius={0.05}
            smoothness={4}
          >
            <meshStandardMaterial color={deskWhite} roughness={0.38} />
          </RoundedBox>
          {(
            [
              [-1.14, 0.45, 0.74],
              [-1.14, 0.45, -0.58],
              [1.54, 0.45, -0.58],
              [1.54, 0.45, 0.2],
              [-0.38, 0.45, 0.74],
            ] as [number, number, number][]
          ).map((pos, idx) => (
            <mesh key={idx} castShadow position={pos}>
              <cylinderGeometry args={[0.058, 0.05, 0.9, 18]} />
              <meshStandardMaterial color="#D6AD80" roughness={0.64} />
            </mesh>
          ))}
        </group>

        {/* ── Cantilevered White Desk Chair ── */}
        <group position={[0.18, 0, 0.64]}>
          {/* Metal sled frame */}
          <mesh castShadow position={[0, 0.035, 0.34]}>
            <boxGeometry args={[0.6, 0.04, 0.045]} />
            <meshStandardMaterial color="#BDC5D2" metalness={0.55} roughness={0.28} />
          </mesh>
          <mesh castShadow position={[-0.28, 0.035, 0.08]}>
            <boxGeometry args={[0.045, 0.04, 0.56]} />
            <meshStandardMaterial color="#BDC5D2" metalness={0.55} roughness={0.28} />
          </mesh>
          <mesh castShadow position={[0.28, 0.035, 0.08]}>
            <boxGeometry args={[0.045, 0.04, 0.56]} />
            <meshStandardMaterial color="#BDC5D2" metalness={0.55} roughness={0.28} />
          </mesh>
          <mesh castShadow position={[-0.28, 0.3, -0.17]}>
            <cylinderGeometry args={[0.025, 0.025, 0.54, 12]} />
            <meshStandardMaterial color="#BDC5D2" metalness={0.6} roughness={0.26} />
          </mesh>
          <mesh castShadow position={[0.28, 0.3, -0.17]}>
            <cylinderGeometry args={[0.025, 0.025, 0.54, 12]} />
            <meshStandardMaterial color="#BDC5D2" metalness={0.6} roughness={0.26} />
          </mesh>
          {/* Seat & backrest */}
          <RoundedBox
            castShadow
            position={[0, 0.58, 0.02]}
            args={[0.68, 0.1, 0.64]}
            radius={0.045}
            smoothness={4}
          >
            <meshStandardMaterial color="#F8F4EC" roughness={0.5} />
          </RoundedBox>
          <RoundedBox
            castShadow
            position={[0, 0.96, 0.28]}
            rotation={[0.08, 0, 0]}
            args={[0.68, 0.68, 0.1]}
            radius={0.045}
            smoothness={4}
          >
            <meshStandardMaterial color="#F8F4EC" roughness={0.5} />
          </RoundedBox>
        </group>

        {/* ── Stylized 3D Clay Developer Character (Darren) ── */}
        <group position={[0.18, 0, 0.45]}>
          <RoundedBox
            castShadow
            position={[0, 0.96, 0]}
            args={[0.48, 0.54, 0.3]}
            radius={0.12}
            smoothness={4}
          >
            <meshStandardMaterial color="#323844" roughness={0.62} />
          </RoundedBox>
          {/* Short sleeves */}
          <mesh castShadow position={[-0.26, 1.07, -0.04]} rotation={[0.5, 0, 0.4]}>
            <capsuleGeometry args={[0.085, 0.12, 8, 14]} />
            <meshStandardMaterial color="#323844" roughness={0.62} />
          </mesh>
          <mesh castShadow position={[0.26, 1.07, -0.04]} rotation={[0.5, 0, -0.4]}>
            <capsuleGeometry args={[0.085, 0.12, 8, 14]} />
            <meshStandardMaterial color="#323844" roughness={0.62} />
          </mesh>
          {/* Neck */}
          <mesh castShadow position={[0, 1.25, 0]}>
            <cylinderGeometry args={[0.085, 0.095, 0.14, 16]} />
            <meshStandardMaterial color="#F2C6A5" roughness={0.58} />
          </mesh>
          {/* Head Group */}
          <group ref={headRef} position={[0, 1.54, -0.02]}>
            <mesh castShadow>
              <sphereGeometry args={[0.275, 24, 24]} />
              <meshStandardMaterial color="#F3C8A8" roughness={0.56} />
            </mesh>
            <mesh position={[-0.265, -0.02, 0]}>
              <sphereGeometry args={[0.056, 12, 12]} />
              <meshStandardMaterial color="#F0C19E" roughness={0.56} />
            </mesh>
            <mesh position={[0.265, -0.02, 0]}>
              <sphereGeometry args={[0.056, 12, 12]} />
              <meshStandardMaterial color="#F0C19E" roughness={0.56} />
            </mesh>
            {/* Sculpted clay hair */}
            <mesh castShadow position={[0, 0.06, 0.04]} scale={[1.07, 1.03, 1.09]}>
              <sphereGeometry
                args={[0.268, 24, 24, 0, Math.PI * 2, 0, Math.PI * 0.7]}
              />
              <meshStandardMaterial color="#4D372B" roughness={0.7} />
            </mesh>
            <mesh castShadow position={[0, -0.02, 0.14]}>
              <sphereGeometry args={[0.225, 18, 18]} />
              <meshStandardMaterial color="#4D372B" roughness={0.7} />
            </mesh>
            <mesh
              castShadow
              position={[0.05, 0.29, 0.02]}
              rotation={[0.2, 0.3, -0.38]}
            >
              <coneGeometry args={[0.07, 0.14, 12]} />
              <meshStandardMaterial color="#4D372B" roughness={0.7} />
            </mesh>
            <mesh
              castShadow
              position={[-0.08, 0.26, 0.08]}
              rotation={[-0.1, -0.2, 0.42]}
            >
              <coneGeometry args={[0.058, 0.12, 12]} />
              <meshStandardMaterial color="#4D372B" roughness={0.7} />
            </mesh>
          </group>

          {/* Arms */}
          <mesh
            ref={leftArmRef}
            castShadow
            position={[-0.24, 0.99, -0.22]}
            rotation={[1.18, 0.25, 0.18]}
          >
            <capsuleGeometry args={[0.07, 0.3, 8, 16]} />
            <meshStandardMaterial color="#F2C6A5" roughness={0.56} />
          </mesh>
          <mesh
            ref={rightArmRef}
            castShadow
            position={[0.28, 0.99, -0.22]}
            rotation={[1.2, -0.28, -0.18]}
          >
            <capsuleGeometry args={[0.07, 0.32, 8, 16]} />
            <meshStandardMaterial color="#F2C6A5" roughness={0.56} />
          </mesh>

          {/* Legs + White Sneakers */}
          <mesh
            castShadow
            position={[-0.13, 0.56, -0.22]}
            rotation={[Math.PI / 2, 0, 0]}
          >
            <capsuleGeometry args={[0.09, 0.28, 8, 16]} />
            <meshStandardMaterial color="#2C384E" roughness={0.72} />
          </mesh>
          <mesh
            castShadow
            position={[0.13, 0.56, -0.22]}
            rotation={[Math.PI / 2, 0, 0]}
          >
            <capsuleGeometry args={[0.09, 0.28, 8, 16]} />
            <meshStandardMaterial color="#2C384E" roughness={0.72} />
          </mesh>
          <mesh castShadow position={[-0.13, 0.32, -0.34]}>
            <capsuleGeometry args={[0.08, 0.32, 8, 16]} />
            <meshStandardMaterial color="#2C384E" roughness={0.72} />
          </mesh>
          <mesh castShadow position={[0.13, 0.32, -0.34]}>
            <capsuleGeometry args={[0.08, 0.32, 8, 16]} />
            <meshStandardMaterial color="#2C384E" roughness={0.72} />
          </mesh>
          <RoundedBox
            castShadow
            position={[-0.13, 0.09, -0.4]}
            args={[0.16, 0.12, 0.26]}
            radius={0.05}
            smoothness={4}
          >
            <meshStandardMaterial color="#F5F2EB" roughness={0.48} />
          </RoundedBox>
          <RoundedBox
            castShadow
            position={[0.13, 0.09, -0.4]}
            args={[0.16, 0.12, 0.26]}
            radius={0.05}
            smoothness={4}
          >
            <meshStandardMaterial color="#F5F2EB" roughness={0.48} />
          </RoundedBox>
        </group>

        {/* ── Dual Monitors (Clickable!) ── */}
        <group
          position={[-0.38, 1.38, -0.5]}
          rotation={[0, 0.26, 0]}
          onPointerOver={() => {
            setHoveredItem("projects-monitor");
            document.body.style.cursor = "pointer";
          }}
          onPointerOut={() => {
            setHoveredItem(null);
            document.body.style.cursor = "auto";
          }}
          onClick={(e) => {
            e.stopPropagation();
            soundEngine.playPop(540);
            onDiscoverProp("left-monitor");
            onJumpProjects();
          }}
        >
          <mesh castShadow position={[0, -0.36, -0.05]}>
            <boxGeometry args={[0.12, 0.18, 0.06]} />
            <meshStandardMaterial color="#3A404D" roughness={0.5} />
          </mesh>
          <RoundedBox
            castShadow
            position={[0, -0.43, 0]}
            args={[0.38, 0.035, 0.24]}
            radius={0.015}
          >
            <meshStandardMaterial color="#3A404D" roughness={0.5} />
          </RoundedBox>
          <RoundedBox
            castShadow
            args={[1.08, 0.72, 0.075]}
            radius={0.05}
            smoothness={4}
          >
            <meshStandardMaterial
              color={hoveredItem === "projects-monitor" ? "#5A6780" : "#3E4554"}
              roughness={0.44}
            />
          </RoundedBox>
          <mesh position={[0, 0, 0.04]}>
            <planeGeometry args={[0.96, 0.6]} />
            <meshStandardMaterial
              map={leftScreenTex}
              emissive="#FFFFFF"
              emissiveMap={leftScreenTex}
              emissiveIntensity={nightMode ? 0.55 : 0.2}
              roughness={0.25}
            />
          </mesh>
          {hoveredItem === "projects-monitor" && (
            <Html position={[0, 0.48, 0]} center distanceFactor={6}>
              <div className="pointer-events-none whitespace-nowrap rounded-full bg-[#1B2436] px-3 py-1 text-[11px] font-bold text-[#FBF5EA] shadow-lg">
                View Projects →
              </div>
            </Html>
          )}
        </group>

        <group
          position={[0.66, 1.38, -0.46]}
          rotation={[0, -0.14, 0]}
          onPointerOver={() => {
            setHoveredItem("code-monitor");
            document.body.style.cursor = "pointer";
          }}
          onPointerOut={() => {
            setHoveredItem(null);
            document.body.style.cursor = "auto";
          }}
          onClick={(e) => {
            e.stopPropagation();
            soundEngine.playPop(620);
            onDiscoverProp("right-monitor");
            onInspectCode();
          }}
        >
          <mesh castShadow position={[0, -0.36, -0.05]}>
            <boxGeometry args={[0.12, 0.18, 0.06]} />
            <meshStandardMaterial color="#3A404D" roughness={0.5} />
          </mesh>
          <RoundedBox
            castShadow
            position={[0, -0.43, 0]}
            args={[0.42, 0.035, 0.24]}
            radius={0.015}
          >
            <meshStandardMaterial color="#3A404D" roughness={0.5} />
          </RoundedBox>
          <RoundedBox
            castShadow
            args={[1.18, 0.76, 0.08]}
            radius={0.05}
            smoothness={4}
          >
            <meshStandardMaterial
              color={hoveredItem === "code-monitor" ? "#5A6780" : "#383F4D"}
              roughness={0.44}
            />
          </RoundedBox>
          <mesh position={[0, 0, 0.043]}>
            <planeGeometry args={[1.06, 0.64]} />
            <meshStandardMaterial
              map={rightScreenTex}
              emissive="#FFFFFF"
              emissiveMap={rightScreenTex}
              emissiveIntensity={nightMode ? 0.68 : 0.3}
              roughness={0.22}
            />
          </mesh>
          {hoveredItem === "code-monitor" && (
            <Html position={[0, 0.5, 0]} center distanceFactor={6}>
              <div className="pointer-events-none whitespace-nowrap rounded-full bg-[#1B2436] px-3 py-1 text-[11px] font-bold text-[#F8BE43] shadow-lg">
                Inspect portfolio.js
              </div>
            </Html>
          )}
        </group>

        {/* Keyboard (with tiny keycap bar) & Mouse */}
        <group position={[0.3, 1.005, -0.02]}>
          <RoundedBox castShadow args={[0.64, 0.036, 0.24]} radius={0.014}>
            <meshStandardMaterial color="#3A404E" roughness={0.52} />
          </RoundedBox>
          <RoundedBox position={[0, 0.022, 0]} args={[0.56, 0.014, 0.18]} radius={0.006}>
            <meshStandardMaterial color="#50586A" roughness={0.55} />
          </RoundedBox>
        </group>
        <RoundedBox
          castShadow
          position={[0.78, 1.008, 0.04]}
          args={[0.13, 0.036, 0.18]}
          radius={0.036}
        >
          <meshStandardMaterial color="#E9E4DB" roughness={0.42} />
        </RoundedBox>

        {/* ── Desk Props (Left Return: Succulent, Penguin, Pencil Cup, Coffee Mug) ── */}
        <group position={[-1.02, 1.06, 0.28]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.088, 0.07, 0.15, 18]} />
            <meshStandardMaterial color="#D67C4E" roughness={0.72} />
          </mesh>
          {[0, 1.25, 2.5, 3.75, 5.0].map((ang, i) => (
            <mesh
              key={i}
              castShadow
              position={[Math.cos(ang) * 0.042, 0.11, Math.sin(ang) * 0.042]}
              rotation={[0.45, ang, 0]}
            >
              <sphereGeometry args={[0.05, 10, 10]} />
              <meshStandardMaterial color="#67B36E" roughness={0.56} />
            </mesh>
          ))}
        </group>

        {/* Cute Clickable Penguin Figurine (with crisp eyes!) */}
        <group
          ref={penguinRef}
          position={[-0.78, 1.08, 0.16]}
          rotation={[0, 0.45, 0]}
          onPointerOver={() => {
            setHoveredItem("penguin");
            document.body.style.cursor = "pointer";
          }}
          onPointerOut={() => {
            setHoveredItem(null);
            document.body.style.cursor = "auto";
          }}
          onClick={(e) => {
            e.stopPropagation();
            penguinBounceRef.current = 1;
            soundEngine.playPenguinChirp();
            onDiscoverProp("penguin");
            onNotify("Noot noot! Debugging companion approves.");
          }}
        >
          <mesh castShadow scale={[0.92, 1.18, 0.88]}>
            <sphereGeometry args={[0.12, 18, 18]} />
            <meshStandardMaterial color="#2A313D" roughness={0.48} />
          </mesh>
          <mesh position={[0, -0.015, 0.068]} scale={[0.74, 0.92, 0.52]}>
            <sphereGeometry args={[0.104, 16, 16]} />
            <meshStandardMaterial color="#FFFDF8" roughness={0.48} />
          </mesh>
          {/* Eyes */}
          <mesh position={[-0.036, 0.062, 0.095]}>
            <sphereGeometry args={[0.015, 10, 10]} />
            <meshStandardMaterial color="#111622" roughness={0.2} />
          </mesh>
          <mesh position={[0.036, 0.062, 0.095]}>
            <sphereGeometry args={[0.015, 10, 10]} />
            <meshStandardMaterial color="#111622" roughness={0.2} />
          </mesh>
          {/* Beak */}
          <mesh position={[0, 0.032, 0.122]} rotation={[Math.PI / 2, 0, 0]}>
            <coneGeometry args={[0.026, 0.058, 10]} />
            <meshStandardMaterial color="#F59E2D" roughness={0.44} />
          </mesh>
          {/* Feet */}
          <mesh position={[-0.048, -0.105, 0.04]}>
            <sphereGeometry args={[0.034, 10, 10]} />
            <meshStandardMaterial color="#F59E2D" roughness={0.48} />
          </mesh>
          <mesh position={[0.048, -0.105, 0.04]}>
            <sphereGeometry args={[0.034, 10, 10]} />
            <meshStandardMaterial color="#F59E2D" roughness={0.48} />
          </mesh>
          {hoveredItem === "penguin" && (
            <Html position={[0, 0.27, 0]} center distanceFactor={6}>
              <div className="pointer-events-none whitespace-nowrap rounded-full bg-[#1B2436] px-2.5 py-0.5 text-[10px] font-bold text-[#FBF5EA]">
                Boop me! 🐧
              </div>
            </Html>
          )}
        </group>

        {/* Pencil Cup */}
        <group position={[-0.66, 1.07, -0.1]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.076, 0.066, 0.17, 16]} />
            <meshStandardMaterial color="#E0BA8E" roughness={0.68} />
          </mesh>
          {[
            { pos: [-0.02, 0.12, 0.01], rot: [0.1, 0, 0.18], col: "#F4C244" },
            { pos: [0.02, 0.13, -0.01], rot: [-0.12, 0, -0.15], col: "#E86C5C" },
            { pos: [0, 0.12, 0.02], rot: [0.15, 0, -0.06], col: "#4F83DF" },
          ].map((pen, i) => (
            <mesh
              key={i}
              castShadow
              position={pen.pos as [number, number, number]}
              rotation={pen.rot as [number, number, number]}
            >
              <cylinderGeometry args={[0.013, 0.013, 0.23, 8]} />
              <meshStandardMaterial color={pen.col} roughness={0.48} />
            </mesh>
          ))}
        </group>

        {/* Interactive Coffee Mug + Animated Steam */}
        <group
          position={[-0.56, 1.06, 0.44]}
          onPointerOver={() => {
            setHoveredItem("coffee");
            document.body.style.cursor = "pointer";
          }}
          onPointerOut={() => {
            setHoveredItem(null);
            document.body.style.cursor = "auto";
          }}
          onClick={(e) => {
            e.stopPropagation();
            coffeeBoostRef.current = 1;
            soundEngine.playPop(510);
            onDiscoverProp("coffee");
            onNotify("Fresh brewed studio coffee ☕ — +10 coding speed!");
          }}
        >
          <mesh castShadow>
            <cylinderGeometry args={[0.08, 0.074, 0.15, 18]} />
            <meshStandardMaterial color="#FAF4E8" roughness={0.4} />
          </mesh>
          <mesh position={[0, 0.07, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.067, 16]} />
            <meshStandardMaterial color="#6F4428" roughness={0.24} />
          </mesh>
          <mesh position={[0.078, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <torusGeometry args={[0.042, 0.014, 10, 16, Math.PI]} />
            <meshStandardMaterial color="#FAF4E8" roughness={0.4} />
          </mesh>
          <CoffeeSteam position={[0, 0.11, 0]} boostRef={coffeeBoostRef} />
          {hoveredItem === "coffee" && (
            <Html position={[0, 0.28, 0]} center distanceFactor={6}>
              <div className="pointer-events-none whitespace-nowrap rounded-full bg-[#1B2436] px-2.5 py-0.5 text-[10px] font-bold text-[#FBF5EA]">
                Fresh brew ☕
              </div>
            </Html>
          )}
        </group>

        {/* ── Clickable Desk Lamp (Toggles Daylight ↔ Cozy Night Mode!) ── */}
        <group
          position={[1.18, 1.0, 0.12]}
          rotation={[0, -0.5, 0]}
          onPointerOver={() => {
            setHoveredItem("lamp");
            document.body.style.cursor = "pointer";
          }}
          onPointerOut={() => {
            setHoveredItem(null);
            document.body.style.cursor = "auto";
          }}
          onClick={(e) => {
            e.stopPropagation();
            onDiscoverProp("lamp");
            onToggleNightMode();
          }}
        >
          <mesh castShadow position={[0, 0.02, 0]}>
            <cylinderGeometry args={[0.11, 0.125, 0.04, 18]} />
            <meshStandardMaterial color="#D6AD80" roughness={0.64} />
          </mesh>
          <mesh castShadow position={[-0.03, 0.16, 0]} rotation={[0, 0, 0.25]}>
            <cylinderGeometry args={[0.017, 0.017, 0.28, 10]} />
            <meshStandardMaterial color="#D6AD80" roughness={0.6} />
          </mesh>
          <mesh castShadow position={[0.01, 0.3, 0]} rotation={[0, 0, -0.45]}>
            <cylinderGeometry args={[0.016, 0.016, 0.22, 10]} />
            <meshStandardMaterial color="#D6AD80" roughness={0.6} />
          </mesh>
          <mesh castShadow position={[0.1, 0.33, 0]} rotation={[0, 0, -0.65]}>
            <coneGeometry args={[0.125, 0.165, 20]} />
            <meshStandardMaterial
              color="#E7BA78"
              emissive={nightMode ? "#FFAE34" : "#000000"}
              emissiveIntensity={nightMode ? 0.6 : 0}
              roughness={0.42}
            />
          </mesh>
          <mesh position={[0.12, 0.28, 0]}>
            <sphereGeometry args={[0.048, 14, 14]} />
            <meshStandardMaterial
              color="#FFF2C2"
              emissive="#FFBE42"
              emissiveIntensity={nightMode ? 2.6 : 0.45}
            />
          </mesh>
          {/* Warm translucent light cone when Night Lamp is active */}
          {nightMode && (
            <mesh position={[0.24, 0.14, 0]} rotation={[0, 0, -0.65]}>
              <coneGeometry args={[0.34, 0.55, 20, 1, true]} />
              <meshBasicMaterial
                color="#FFD074"
                transparent
                opacity={0.14}
                side={THREE.DoubleSide}
                depthWrite={false}
              />
            </mesh>
          )}
          {hoveredItem === "lamp" && (
            <Html position={[0.08, 0.54, 0]} center distanceFactor={6}>
              <div className="pointer-events-none whitespace-nowrap rounded-full bg-[#1B2436] px-3 py-1 text-[11px] font-bold text-[#F8BE43] shadow-lg">
                {nightMode ? "Switch to Day Studio ☀️" : "Switch to Night Lamp 💡"}
              </div>
            </Html>
          )}
        </group>

        {/* ── Clickable Orange Mini Speaker + Animated Woofer + Floating Music Notes ── */}
        <group
          position={[1.48, 1.13, 0.12]}
          rotation={[0, -0.35, 0]}
          onPointerOver={() => {
            setHoveredItem("speaker");
            document.body.style.cursor = "pointer";
          }}
          onPointerOut={() => {
            setHoveredItem(null);
            document.body.style.cursor = "auto";
          }}
          onClick={(e) => {
            e.stopPropagation();
            onDiscoverProp("speaker");
            onToggleMusic();
          }}
        >
          <RoundedBox castShadow args={[0.25, 0.29, 0.21]} radius={0.048}>
            <meshStandardMaterial color="#F29B38" roughness={0.46} />
          </RoundedBox>
          <RoundedBox
            position={[0, 0, 0.092]}
            args={[0.185, 0.225, 0.036]}
            radius={0.025}
          >
            <meshStandardMaterial color="#FAF4E8" roughness={0.48} />
          </RoundedBox>
          <mesh
            ref={wooferRef}
            position={[0, -0.025, 0.115]}
            rotation={[Math.PI / 2, 0, 0]}
          >
            <cylinderGeometry args={[0.062, 0.062, 0.022, 20]} />
            <meshStandardMaterial color="#38404F" roughness={0.45} />
          </mesh>
          <mesh position={[0, 0.068, 0.115]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.024, 0.024, 0.022, 16]} />
            <meshStandardMaterial color="#38404F" roughness={0.45} />
          </mesh>
          <MusicNotes active={musicPlaying} position={[0.08, 0.22, 0]} />
          {hoveredItem === "speaker" && (
            <Html position={[0, 0.35, 0]} center distanceFactor={6}>
              <div className="pointer-events-none whitespace-nowrap rounded-full bg-[#F58216] px-3 py-1 text-[11px] font-bold text-white shadow-lg">
                {musicPlaying ? "Pause Studio Lo-Fi ❚❚" : "Play Studio Lo-Fi ♫"}
              </div>
            </Html>
          )}
        </group>

        {/* ── Wall Shelf (Books, Clickable Gold Trophy, Mini Plant) ── */}
        <group position={[-0.78, 2.08, -1.36]}>
          <RoundedBox castShadow args={[0.98, 0.075, 0.3]} radius={0.025}>
            <meshStandardMaterial color="#DBB68A" roughness={0.66} />
          </RoundedBox>
          {[
            { x: -0.34, h: 0.36, col: "#5D8CE0" },
            { x: -0.24, h: 0.33, col: "#F6BE54" },
            { x: -0.14, h: 0.38, col: "#EE765E" },
          ].map((b, i) => (
            <RoundedBox
              key={i}
              castShadow
              position={[b.x, 0.04 + b.h / 2, 0]}
              args={[0.086, b.h, 0.22]}
              radius={0.018}
            >
              <meshStandardMaterial color={b.col} roughness={0.52} />
            </RoundedBox>
          ))}
          {/* Clickable Gold Trophy */}
          <group
            ref={trophyRef}
            position={[0.1, 0.05, 0]}
            onPointerOver={() => {
              setHoveredItem("trophy");
              document.body.style.cursor = "pointer";
            }}
            onPointerOut={() => {
              setHoveredItem(null);
              document.body.style.cursor = "auto";
            }}
            onClick={(e) => {
              e.stopPropagation();
              trophySpinRef.current = 1;
              soundEngine.playTrophyChime();
              onDiscoverProp("trophy");
              onNotify("BS IT Builder ★ Shipping clean, interactive web apps!");
            }}
          >
            <mesh castShadow position={[0, 0.03, 0]}>
              <boxGeometry args={[0.14, 0.06, 0.14]} />
              <meshStandardMaterial color="#8A5E3B" roughness={0.65} />
            </mesh>
            <mesh castShadow position={[0, 0.12, 0]}>
              <cylinderGeometry args={[0.024, 0.036, 0.12, 12]} />
              <meshStandardMaterial color="#F6BE3D" metalness={0.48} roughness={0.26} />
            </mesh>
            <mesh castShadow position={[0, 0.23, 0]}>
              <cylinderGeometry args={[0.098, 0.052, 0.155, 18]} />
              <meshStandardMaterial color="#F6BE3D" metalness={0.48} roughness={0.26} />
            </mesh>
            {/* Trophy handles */}
            <mesh position={[-0.095, 0.23, 0]} rotation={[0, 0, Math.PI / 2]}>
              <torusGeometry args={[0.036, 0.01, 8, 14, Math.PI]} />
              <meshStandardMaterial color="#F6BE3D" metalness={0.48} roughness={0.26} />
            </mesh>
            <mesh position={[0.095, 0.23, 0]} rotation={[0, 0, -Math.PI / 2]}>
              <torusGeometry args={[0.036, 0.01, 8, 14, Math.PI]} />
              <meshStandardMaterial color="#F6BE3D" metalness={0.48} roughness={0.26} />
            </mesh>
            {hoveredItem === "trophy" && (
              <Html position={[0, 0.44, 0]} center distanceFactor={6}>
                <div className="pointer-events-none whitespace-nowrap rounded-full bg-[#1B2436] px-2.5 py-0.5 text-[10px] font-bold text-[#F8BE43]">
                  Spin Trophy ★
                </div>
              </Html>
            )}
          </group>
          {/* Mini shelf cactus */}
          <group position={[0.35, 0.1, 0]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.066, 0.056, 0.11, 14]} />
              <meshStandardMaterial color="#F3EFE6" roughness={0.48} />
            </mesh>
            <mesh castShadow position={[0, 0.095, 0]}>
              <sphereGeometry args={[0.07, 12, 12]} />
              <meshStandardMaterial color="#67B36E" roughness={0.58} />
            </mesh>
          </group>
        </group>

        {/* ── Wall Corkboard with Clickable GitHub, Discord & Sticky Notes ── */}
        <group position={[0.82, 2.38, -1.46]}>
          <RoundedBox castShadow args={[1.94, 1.2, 0.09]} radius={0.06}>
            <meshStandardMaterial color="#D5B184" roughness={0.66} />
          </RoundedBox>
          <RoundedBox position={[0, 0, 0.025]} args={[1.78, 1.04, 0.06]} radius={0.03}>
            <meshStandardMaterial color="#C59A6C" roughness={0.92} />
          </RoundedBox>

          {/* Wireframe Sketch + Pin */}
          <mesh position={[-0.48, 0.12, 0.062]} rotation={[0, 0, 0.05]}>
            <planeGeometry args={[0.42, 0.46]} />
            <meshStandardMaterial map={wireframeTex} roughness={0.75} />
          </mesh>
          <mesh position={[-0.48, 0.32, 0.08]}>
            <sphereGeometry args={[0.03, 12, 12]} />
            <meshStandardMaterial color="#F5B82E" roughness={0.35} />
          </mesh>

          {/* Interactive Live Guestbook Sticky Note */}
          <mesh
            position={[0.16, 0.18, 0.064]}
            rotation={[0, 0, -0.06]}
            onClick={(e) => {
              e.stopPropagation();
              soundEngine.playPop(580);
              onDiscoverProp("corkboard");
              onOpenGuestbook();
            }}
            onPointerOver={() => {
              setHoveredItem("sticky-note");
              document.body.style.cursor = "pointer";
            }}
            onPointerOut={() => {
              setHoveredItem(null);
              document.body.style.cursor = "auto";
            }}
          >
            <planeGeometry args={[0.35, 0.35]} />
            <meshStandardMaterial map={noteTex} roughness={0.75} />
            {hoveredItem === "sticky-note" && (
              <Html position={[0, 0.25, 0.05]} center distanceFactor={6}>
                <div className="pointer-events-none whitespace-nowrap rounded-full bg-[#1B2436] px-2.5 py-0.5 text-[10px] font-bold text-[#F8BE43]">
                  Pin a Note 📌
                </div>
              </Html>
            )}
          </mesh>
          <mesh position={[0.16, 0.33, 0.08]}>
            <sphereGeometry args={[0.028, 12, 12]} />
            <meshStandardMaterial color="#EF6B5B" roughness={0.35} />
          </mesh>

          {/* Coral Sticky Note */}
          <mesh position={[-0.14, -0.22, 0.062]} rotation={[0, 0, 0.08]}>
            <planeGeometry args={[0.31, 0.29]} />
            <meshStandardMaterial color="#F7B385" roughness={0.78} />
          </mesh>

          {/* Clickable GitHub Octocat Sticker */}
          <mesh
            position={[-0.56, -0.22, 0.068]}
            rotation={[0, 0, -0.08]}
            onPointerOver={() => {
              setHoveredItem("github-pin");
              document.body.style.cursor = "pointer";
            }}
            onPointerOut={() => {
              setHoveredItem(null);
              document.body.style.cursor = "auto";
            }}
            onClick={(e) => {
              e.stopPropagation();
              soundEngine.playPop(640);
              onDiscoverProp("corkboard");
              window.open(CONTACT_INFO.github, "_blank", "noopener,noreferrer");
            }}
          >
            <planeGeometry args={[0.35, 0.35]} />
            <meshStandardMaterial map={githubTex} roughness={0.4} />
            {hoveredItem === "github-pin" && (
              <Html position={[0, 0.24, 0.05]} center distanceFactor={6}>
                <div className="pointer-events-none whitespace-nowrap rounded-full bg-[#1B2436] px-2.5 py-0.5 text-[10px] font-bold text-white">
                  GitHub ↗
                </div>
              </Html>
            )}
          </mesh>

          {/* Clickable Discord Sticker */}
          <mesh
            position={[0.62, 0.16, 0.068]}
            rotation={[0, 0, 0.07]}
            onPointerOver={() => {
              setHoveredItem("discord-pin");
              document.body.style.cursor = "pointer";
            }}
            onPointerOut={() => {
              setHoveredItem(null);
              document.body.style.cursor = "auto";
            }}
            onClick={(e) => {
              e.stopPropagation();
              soundEngine.playPop(660);
              onDiscoverProp("corkboard");
              window.open(CONTACT_INFO.discord, "_blank", "noopener,noreferrer");
            }}
          >
            <planeGeometry args={[0.33, 0.33]} />
            <meshStandardMaterial map={discordTex} roughness={0.4} />
            {hoveredItem === "discord-pin" && (
              <Html position={[0, 0.24, 0.05]} center distanceFactor={6}>
                <div className="pointer-events-none whitespace-nowrap rounded-full bg-[#5865F2] px-2.5 py-0.5 text-[10px] font-bold text-white">
                  Discord ↗
                </div>
              </Html>
            )}
          </mesh>
        </group>

        {/* ── Framed Sky Painting on Right Wall ── */}
        <group position={[3.18, 1.75, 0.28]} rotation={[0, -Math.PI / 2, 0]}>
          <RoundedBox castShadow args={[0.96, 0.74, 0.08]} radius={0.06}>
            <meshStandardMaterial color="#8FB4E6" roughness={0.44} />
          </RoundedBox>
          <mesh position={[0, 0, 0.044]}>
            <planeGeometry args={[0.78, 0.56]} />
            <meshStandardMaterial color="#D4E6FA" roughness={0.7} />
          </mesh>
          <mesh position={[0.18, 0.12, 0.048]}>
            <circleGeometry args={[0.082, 16]} />
            <meshStandardMaterial color="#F8C64B" roughness={0.4} />
          </mesh>
          <mesh position={[-0.12, -0.1, 0.049]} rotation={[0, 0, Math.PI / 4]}>
            <planeGeometry args={[0.32, 0.32]} />
            <meshStandardMaterial color="#F7F4ED" roughness={0.75} />
          </mesh>
          <mesh position={[0.14, -0.13, 0.05]} rotation={[0, 0, Math.PI / 4]}>
            <planeGeometry args={[0.25, 0.25]} />
            <meshStandardMaterial color="#EDF2FA" roughness={0.75} />
          </mesh>
        </group>

        {/* ── Lush Monstera Plant in Ceramic Pot (Bottom Right) ── */}
        <group position={[2.22, 0, 0.88]}>
          <mesh castShadow position={[0, 0.24, 0]}>
            <cylinderGeometry args={[0.33, 0.26, 0.48, 22]} />
            <meshStandardMaterial color="#EFE5D5" roughness={0.54} />
          </mesh>
          <mesh castShadow position={[0, 0.11, 0]}>
            <cylinderGeometry args={[0.3, 0.26, 0.22, 22]} />
            <meshStandardMaterial color="#C89E76" roughness={0.68} />
          </mesh>
          <Float speed={1.5} rotationIntensity={0.08} floatIntensity={0.06}>
            {[
              { pos: [-0.14, 0.84, 0.08], rot: [0.25, 0.5, 0.35], s: 1.08 },
              { pos: [0.16, 0.94, -0.05], rot: [-0.2, -0.4, -0.3], s: 1.18 },
              { pos: [0.02, 0.72, 0.24], rot: [0.55, 0.1, 0.08], s: 0.96 },
              { pos: [-0.25, 0.64, -0.1], rot: [-0.15, 0.8, 0.45], s: 0.92 },
              { pos: [0.25, 0.68, 0.16], rot: [0.35, -0.7, -0.45], s: 0.94 },
            ].map((leaf, i) => (
              <group
                key={i}
                position={leaf.pos as [number, number, number]}
                rotation={leaf.rot as [number, number, number]}
                scale={leaf.s}
              >
                <mesh castShadow position={[0, -0.22, 0]}>
                  <cylinderGeometry args={[0.015, 0.02, 0.42, 8]} />
                  <meshStandardMaterial color="#4D8E52" roughness={0.6} />
                </mesh>
                <mesh castShadow scale={[1.02, 1.28, 0.18]}>
                  <sphereGeometry args={[0.21, 16, 16]} />
                  <meshStandardMaterial
                    color={i % 2 === 0 ? "#66B46C" : "#55A05B"}
                    roughness={0.5}
                  />
                </mesh>
              </group>
            ))}
          </Float>
        </group>

        <ContactShadows
          position={[0.45, 0.012, 0.2]}
          opacity={nightMode ? 0.56 : 0.34}
          scale={8.5}
          blur={2.0}
          far={4}
          color={nightMode ? "#060912" : "#8F6D45"}
        />
      </group>

      <OrbitControls
        ref={controlsRef}
        target={[0.35, 1.12, -0.06]}
        enablePan={false}
        enableZoom={false}
        minPolarAngle={Math.PI / 4.2}
        maxPolarAngle={Math.PI / 2.25}
        minAzimuthAngle={-0.95}
        maxAzimuthAngle={0.18}
        dampingFactor={0.07}
      />
    </>
  );
}

export function DeskStudio3D(props: DeskStudio3DProps) {
  return (
    <div className="studio-canvas-blend relative h-[520px] w-full max-w-full select-none overflow-hidden rounded-[2.5rem] sm:h-[580px] lg:h-[640px] xl:h-[710px]">
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [-4.25, 3.05, 6.05], fov: 31 }}
        gl={{ antialias: true, alpha: true }}
      >
        <ClayStudioScene {...props} />
      </Canvas>

      {/* Studio Discovery Counter Badge (Top-Right) */}
      <div className="pointer-events-none absolute top-5 right-6 flex items-center gap-2">
        <span className="clay-surface flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11px] font-extrabold text-[var(--studio-ink)]">
          <span className="h-2 w-2 animate-pulse rounded-full bg-[#F58216]" />
          {props.discoveredCount}/{props.totalSecrets} Studio Props Found
        </span>
      </div>
    </div>
  );
}
