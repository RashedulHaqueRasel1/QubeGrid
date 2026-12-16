"use client";
import { AlertCircle, Check, Loader2, Monitor, Redo2, RotateCcw, Smartphone, Undo2 } from "lucide-react";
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
    <span className={`hidden items-center gap-1.5 text-xs font-medium md:inline-flex ${map.tone}`} role="status" aria-live="polite">
      {map.icon}
      {map.text}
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
        <span className="mx-1.5 hidden h-5 w-px bg-line md:block" aria-hidden />
        <IconButton label="Undo (Ctrl+Z)" onClick={undo} disabled={!canUndo}>
          <Undo2 className="size-4" />
        </IconButton>
        <IconButton label="Redo (Ctrl+Shift+Z)" onClick={redo} disabled={!canRedo}>
          <Redo2 className="size-4" />
        </IconButton>
        <Button className="ml-1" onClick={onRequestReset} disabled={!isDirty}>
          <RotateCcw className="size-3.5" aria-hidden />
          <span className="hidden sm:inline">Discard changes</span>
          <span className="sm:hidden">Reset</span>
        </Button>
      </div>
    </header>
  );
}
