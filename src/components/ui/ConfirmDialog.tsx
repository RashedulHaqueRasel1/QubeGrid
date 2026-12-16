"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { Button } from "@/components/ui/controls";

interface Props {
  open: boolean;
  title: string;
  description: ReactNode;
  confirmLabel: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

/** Native <dialog>: focus trapping, Escape handling and the backdrop come from the browser. */
export function ConfirmDialog({ open, title, description, confirmLabel, cancelLabel = "Keep editing", onConfirm, onCancel }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        onCancel();
      }}
      onClick={(e) => e.target === ref.current && onCancel()}
      aria-labelledby="confirm-title"
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl bg-panel p-0 text-ink shadow-pop open:animate-[dialog-in_220ms_var(--ease-out-expo)]"
    >
      <div className="p-6">
        <h2 id="confirm-title" className="text-base font-semibold">
          {title}
        </h2>
        <div className="mt-2 text-[13px] leading-relaxed text-muted">{description}</div>
      </div>
      <div className="flex justify-end gap-2 rounded-b-2xl border-t border-line bg-panel-alt px-6 py-3.5">
        <Button onClick={onCancel} autoFocus>
          {cancelLabel}
        </Button>
        <Button variant="danger" onClick={onConfirm}>
          {confirmLabel}
        </Button>
      </div>
    </dialog>
  );
}
