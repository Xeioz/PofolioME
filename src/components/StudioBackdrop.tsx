interface StudioBackdropProps {
  nightMode: boolean;
}

/**
 * Lightweight Architectural Blueprint Grid Backdrop.
 * Zero heavy canvas/blur loops so Intel HD 4600 & mobile GPUs reserve full frame budget for Three.js.
 */
export function StudioBackdrop({ nightMode }: StudioBackdropProps) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: nightMode
            ? "linear-gradient(to right, rgba(242, 239, 233, 0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(242, 239, 233, 0.04) 1px, transparent 1px)"
            : "linear-gradient(to right, rgba(22, 22, 20, 0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(22, 22, 20, 0.045) 1px, transparent 1px)",
          backgroundSize: "36px 36px",
        }}
      />
      {/* Crisp vertical architectural registration lines */}
      <div
        className="mx-auto h-full max-w-[1600px] border-x"
        style={{
          borderColor: nightMode
            ? "rgba(242, 239, 233, 0.06)"
            : "rgba(22, 22, 20, 0.07)",
        }}
      />
    </div>
  );
}
