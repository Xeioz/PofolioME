import { Component, type ErrorInfo, type ReactNode } from "react";
import { Code2, LampDesk, Music, Sparkles } from "lucide-react";

interface Props {
  children: ReactNode;
  nightMode: boolean;
  onToggleNightMode: () => void;
  onInspectCode: () => void;
  onToggleMusic: () => void;
}

interface State {
  hasError: boolean;
}

export class SceneErrorBoundary extends Component<Props, State> {
  public state: State = { hasError: false };

  public static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  public componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Gracefully fall back to the interactive 2D clay studio card
  }

  public render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="clay-surface-lg flex h-[360px] w-full flex-col items-center justify-center rounded-[2rem] p-8 text-center sm:h-[440px]">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F8BE43]/20 text-[#F58216]">
          <Sparkles className="h-8 w-8" />
        </div>
        <h3 className="font-display text-xl font-extrabold text-[var(--studio-ink)]">
          Darren&apos;s Interactive Studio
        </h3>
        <p className="mt-2 max-w-sm text-sm text-[var(--studio-muted)]">
          WebGL 3D preview is unavailable on this device, but you can still
          interact with the studio controls below.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2.5">
          <button
            type="button"
            onClick={this.props.onToggleNightMode}
            className="clay-surface flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-xs font-bold text-[var(--studio-ink)]"
          >
            <LampDesk className="h-4 w-4 text-[#F58216]" />
            {this.props.nightMode ? "Day Studio" : "Night Lamp"}
          </button>
          <button
            type="button"
            onClick={this.props.onInspectCode}
            className="clay-surface flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-xs font-bold text-[var(--studio-ink)]"
          >
            <Code2 className="h-4 w-4 text-[#2E52B2]" />
            Inspect portfolio.js
          </button>
          <button
            type="button"
            onClick={this.props.onToggleMusic}
            className="clay-surface flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-xs font-bold text-[var(--studio-ink)]"
          >
            <Music className="h-4 w-4 text-[#F58216]" />
            Toggle Lo-Fi
          </button>
        </div>
      </div>
    );
  }
}
