"use client";
import { AlertCircle, Check, ExternalLink, Loader2, Monitor, Redo2, RotateCcw, Smartphone, Undo2 } from "lucide-react";
import { useTheme, type SaveStatus } from "@/context/ThemeContext";
import type { PreviewMode } from "@/types/theme.types";
import { Button, IconButton, Segmented } from "@/components/ui/controls";

function SaveIndicator({ status }: { status: SaveStatus }) {
  const map = {
    idle: { icon: null, text: "", tone: "text-muted" },
    saving: { icon: <Loader2 className="size-3.5 animate-spin" aria-hidden />, text: "Saving…", tone: "text-muted" },
    saved: { icon: <Check className="size-3.5" aria-hidden />, text: "Saved to this browser", tone: "text-success" },
    error: { icon: <AlertCircle className="size-3.5" aria-hidden />, text: "Couldn’t save (storage full)", tone: "text-danger" },
  }[status];
  return (
    // A failed save must be seen on every screen size; the calmer states only where there is room.
    <span className={`items-center gap-1.5 text-xs font-medium ${status === "error" ? "inline-flex" : "hidden xl:inline-flex"} ${map.tone}`} role="status" aria-live="polite">
      {map.icon}
      <span className={status === "error" ? "max-lg:sr-only" : ""}>{map.text}</span>
    </span>
  );
}

interface Props {
  mode: PreviewMode;
  onModeChange: (m: PreviewMode) => void;
  onRequestReset: () => void;
}

export function TopBar({ mode, onModeChange, onRequestReset }: Props) {
  const { settings, undo, redo, canUndo, canRedo, isDirty, saveStatus } = useTheme();
  return (
    <header className="relative z-20 flex h-14 shrink-0 items-center gap-3 border-b border-line bg-panel px-3 sm:px-4">
      <div className="flex min-w-0 items-center gap-3">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-ink text-[13px] font-bold text-white" aria-hidden>
          Q
        </span>
        <div className="min-w-0 leading-tight">
          <h1 className="truncate text-[13px] font-semibold">Theme editor</h1>
          <p className="truncate text-xs text-muted">{settings.general.storeName || "Untitled store"}</p>
        </div>
      </div>

      <div className="absolute left-1/2 hidden -translate-x-1/2 sm:block">
        <Segmented
          label="Preview device"
          value={mode}
          onChange={onModeChange}
          options={[
            { value: "desktop", label: "Desktop", icon: <Monitor className="size-4" aria-hidden /> },
            { value: "mobile", label: "Mobile", icon: <Smartphone className="size-4" aria-hidden /> },
          ]}
        />
      </div>

      <div className="ml-auto flex items-center gap-1">
        <SaveIndicator status={saveStatus} />
        <span className="mx-1.5 hidden h-5 w-px bg-line xl:block" aria-hidden />
        <IconButton label="Undo (Ctrl+Z)" onClick={undo} disabled={!canUndo}>
          <Undo2 className="size-4" />
        </IconButton>
        <IconButton label="Redo (Ctrl+Shift+Z)" onClick={redo} disabled={!canRedo}>
          <Redo2 className="size-4" />
        </IconButton>
        <Button className="ml-1" onClick={onRequestReset} disabled={!isDirty}>
          <RotateCcw className="size-3.5" aria-hidden />
          <span className="hidden lg:inline">Discard changes</span>
          <span className="sr-only lg:hidden">Discard changes</span>
        </Button>
        <a href="/store" target="_blank" rel="noopener" className="ml-1 inline-flex h-8 items-center justify-center gap-1.5 rounded-lg bg-accent px-3 text-[13px] font-medium whitespace-nowrap text-white shadow-[0_1px_2px_rgb(16_24_40/0.2)] transition-colors duration-150 hover:bg-accent-hover">
          <ExternalLink className="size-3.5" aria-hidden />
          <span className="max-sm:sr-only">View store</span>
        </a>
      </div>
    </header>
  );
}
