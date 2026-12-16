"use client";
import { useEffect, useId, useRef, useState, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { ChevronDown, ImagePlus, Trash2 } from "lucide-react";
import { isHex, normalizeHex } from "@/lib/color";
import { readImageFile } from "@/lib/image";

const cx = (...parts: Array<string | false | undefined>) => parts.filter(Boolean).join(" ");

/* ------------------------------------------------------------------ field shell */

export function Field({ label, hint, htmlFor, children }: { label: string; hint?: string; htmlFor?: string; children: ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={htmlFor} className="block text-[13px] font-medium text-ink">
        {label}
      </label>
      {children}
      {hint && <p className="text-xs text-muted">{hint}</p>}
    </div>
  );
}

const inputBase =
  "block w-full rounded-lg border border-line-strong bg-panel px-3 py-2 text-[13px] text-ink placeholder:text-faint shadow-[0_1px_0_rgb(16_24_40/0.03)] transition-[border-color,box-shadow] duration-150 hover:border-[#b6bcc4] focus:border-accent focus:outline-none focus:ring-3 focus:ring-accent/15";

export function TextInput(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={cx(inputBase, props.className)} />;
}
export function TextArea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={cx(inputBase, "resize-y leading-relaxed", props.className)} />;
}
export function SelectInput({ children, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className="relative">
      <select {...props} className={cx(inputBase, "appearance-none pr-9")}>
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-faint" aria-hidden />
    </div>
  );
}

/* ------------------------------------------------------------------ buttons */

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
const variants: Record<ButtonVariant, string> = {
  primary: "bg-accent text-white hover:bg-accent-hover shadow-[0_1px_2px_rgb(16_24_40/0.2)]",
  secondary: "bg-panel text-ink border border-line-strong hover:bg-panel-alt shadow-[0_1px_0_rgb(16_24_40/0.04)]",
  ghost: "text-muted hover:bg-black/5 hover:text-ink",
  danger: "bg-danger text-white hover:bg-[#912018] shadow-[0_1px_2px_rgb(16_24_40/0.2)]",
};

export function Button({ variant = "secondary", className, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant }) {
  return (
    <button
      type="button"
      {...props}
      className={cx(
        "inline-flex h-8 items-center justify-center gap-1.5 rounded-lg px-3 text-[13px] font-medium whitespace-nowrap transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-45",
        variants[variant],
        className,
      )}
    />
  );
}

export function IconButton({ label, className, children, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      {...props}
      className={cx(
        "inline-flex size-8 items-center justify-center rounded-lg text-muted transition-colors duration-150 hover:bg-black/5 hover:text-ink disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent",
        className,
      )}
    >
      {children}
    </button>
  );
}

/* ------------------------------------------------------------------ segmented control */

export function Segmented<T extends string>({
  value,
  onChange,
  options,
  label,
}: {
  value: T;
  onChange: (value: T) => void;
  options: Array<{ value: T; label: string; icon?: ReactNode }>;
  label: string;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex rounded-lg bg-black/[0.06] p-0.5">
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(o.value)}
            className={cx(
              "inline-flex h-7 items-center gap-1.5 rounded-md px-3 text-[13px] font-medium transition-[background-color,color,box-shadow] duration-200",
              active ? "bg-panel text-ink shadow-[0_1px_2px_rgb(16_24_40/0.14)]" : "text-muted hover:text-ink",
            )}
          >
            {o.icon}
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

/** A row of equal buttons for picking one of a few options. */
export function Choice({ value, onChange, options, label }: { value: string; onChange: (value: string) => void; options: Array<{ value: string; label: string }>; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex gap-1.5">
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(o.value)}
            className={cx(
              "h-9 min-w-0 flex-1 truncate rounded-lg border px-2 text-[13px] font-medium transition-[border-color,background-color,color] duration-150",
              active ? "border-accent bg-accent-soft text-accent" : "border-line-strong bg-panel text-muted hover:text-ink",
            )}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ number */

/** Lets the field be empty or half-typed while editing; only valid numbers reach the store. */
export function NumberInput({ value, onChange, min, max, step, id }: { value: number; onChange: (v: number) => void; min?: number; max?: number; step?: number; id?: string }) {
  const [draft, setDraft] = useState(String(value));
  useEffect(() => setDraft((d) => (d !== "" && Number(d) === value ? d : String(value))), [value]);
  const inRange = (n: number) => Number.isFinite(n) && n >= (min ?? -Infinity) && n <= (max ?? Infinity);
  return (
    <TextInput
      id={id}
      type="number"
      inputMode="decimal"
      min={min}
      max={max}
      step={step ?? 1}
      value={draft}
      onChange={(e) => {
        setDraft(e.target.value);
        if (e.target.value !== "" && inRange(Number(e.target.value))) onChange(Number(e.target.value));
      }}
      onBlur={() => setDraft(String(value))}
      className="tabular-nums"
    />
  );
}

/* ------------------------------------------------------------------ switch */

export function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cx("relative h-5 w-9 shrink-0 rounded-full transition-colors duration-200", checked ? "bg-accent" : "bg-[#b8bec7]")}
    >
      <span
        className={cx(
          "absolute top-0.5 left-0.5 size-4 rounded-full bg-white shadow-[0_1px_2px_rgb(16_24_40/0.3)] transition-transform duration-200 ease-[var(--ease-out-expo)]",
          checked && "translate-x-4",
        )}
      />
    </button>
  );
}

export function ToggleRow({ label, hint, checked, onChange }: { label: string; hint?: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-lg border border-line bg-panel-alt px-3 py-2.5">
      <div className="min-w-0">
        <p className="text-[13px] font-medium text-ink">{label}</p>
        {hint && <p className="text-xs text-muted">{hint}</p>}
      </div>
      <Switch checked={checked} onChange={onChange} label={label} />
    </div>
  );
}

/* ------------------------------------------------------------------ color */

export function ColorInput({ value, onChange, label }: { value: string; onChange: (v: string) => void; label: string }) {
  const id = useId();
  const [draft, setDraft] = useState(value);
  useEffect(() => setDraft(value), [value]);
  const invalid = draft !== value && !isHex(draft);

  const commit = (next: string) => {
    setDraft(next);
    const hex = normalizeHex(next);
    if (hex) onChange(hex);
  };

  return (
    <div>
      <div className="flex items-center gap-2">
        <label
          className="relative size-9 shrink-0 cursor-pointer overflow-hidden rounded-lg border border-line-strong shadow-[0_1px_0_rgb(16_24_40/0.04)] transition hover:border-[#b6bcc4]"
          style={{ backgroundColor: normalizeHex(value) ?? "#000" }}
        >
          <span className="sr-only">{label} picker</span>
          <input type="color" value={normalizeHex(value) ?? "#000000"} onChange={(e) => commit(e.target.value)} className="absolute inset-0 size-full cursor-pointer opacity-0" />
        </label>
        <TextInput
          id={id}
          aria-label={`${label} hex value`}
          aria-invalid={invalid}
          value={draft}
          spellCheck={false}
          maxLength={7}
          onChange={(e) => commit(e.target.value.startsWith("#") ? e.target.value : `#${e.target.value}`)}
          onBlur={() => setDraft(value)}
          className={cx("font-mono uppercase tabular-nums", invalid && "border-danger focus:border-danger focus:ring-danger/15")}
        />
      </div>
      {invalid && <p className="mt-1 text-xs text-danger">Enter a hex color like #0f766e.</p>}
    </div>
  );
}

/* ------------------------------------------------------------------ range */

export function RangeInput({ value, min, max, onChange, label }: { value: number; min: number; max: number; onChange: (v: number) => void; label: string }) {
  const fill = ((value - min) / (max - min)) * 100;
  return (
    <div className="flex items-center gap-3">
      <input
        type="range"
        className="range"
        aria-label={label}
        min={min}
        max={max}
        value={value}
        style={{ ["--fill" as string]: `${fill}%` }}
        onChange={(e) => onChange(Number(e.target.value))}
      />
      <output className="w-8 shrink-0 rounded-md bg-panel-alt py-1 text-center text-[13px] font-medium tabular-nums text-ink ring-1 ring-line">{value}</output>
    </div>
  );
}

/* ------------------------------------------------------------------ image */

export function ImageInput({ value, onChange, onType, label, maxDimension, keepAlpha }: { value: string; onChange: (v: string) => void; onType: (v: string) => void; label: string; maxDimension: number; keepAlpha?: boolean }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const urlId = useId();
  const isUpload = value.startsWith("data:");

  const accept = async (file: File | undefined) => {
    if (!file) return;
    try {
      setError(null);
      onChange(await readImageFile(file, { maxDimension, keepAlpha }));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load that image.");
    }
  };

  return (
    <div className="space-y-2.5">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          void accept(e.dataTransfer.files[0]);
        }}
        className={cx(
          "relative flex h-28 items-center justify-center overflow-hidden rounded-lg border border-dashed bg-panel-alt transition-colors duration-150",
          dragging ? "border-accent bg-accent-soft" : "border-line-strong",
        )}
      >
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value} alt={`${label} preview`} className="size-full object-contain" onError={() => setError("This image URL could not be loaded.")} onLoad={() => setError(null)} />
        ) : (
          <button type="button" onClick={() => inputRef.current?.click()} className="flex flex-col items-center gap-1 text-muted transition-colors hover:text-ink">
            <ImagePlus className="size-5" aria-hidden />
            <span className="text-xs font-medium">Drop an image or browse</span>
          </button>
        )}
      </div>

      <div className="flex gap-2">
        <Button className="flex-1" onClick={() => inputRef.current?.click()}>
          <ImagePlus className="size-4" aria-hidden />
          {value ? "Replace image" : "Upload image"}
        </Button>
        {value && (
          <Button variant="secondary" aria-label={`Remove ${label}`} title="Remove image" onClick={() => { setError(null); onChange(""); }}>
            <Trash2 className="size-4" aria-hidden />
          </Button>
        )}
      </div>
      <input ref={inputRef} type="file" accept="image/*" className="sr-only" tabIndex={-1} aria-label={`Upload ${label}`} onChange={(e) => { void accept(e.target.files?.[0]); e.target.value = ""; }} />

      <div>
        <label htmlFor={urlId} className="mb-1 block text-xs text-muted">
          Or paste an image URL
        </label>
        <TextInput id={urlId} value={isUpload ? "" : value} placeholder={isUpload ? "Using an uploaded file" : "https://…"} onChange={(e) => onType(e.target.value)} />
      </div>
      {error && (
        <p role="alert" className="text-xs text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
