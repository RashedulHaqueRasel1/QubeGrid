"use client";
import { useEffect, useId, useRef, useState, type AnchorHTMLAttributes, type MouseEvent, type ReactNode } from "react";
import { Image as ImageIcon, Minus, Plus, Star } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { resolveLink } from "@/lib/store-router";

/** Small building blocks shared by every storefront page. */

type LinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & { to: string };

/** Links inside the store navigate in place; links to other sites open in a new tab. */
export function StoreLink({ to, onClick, children, ...props }: LinkProps) {
  const { navigate, hrefFor } = useStore();
  const link = resolveLink(to);
  if (link.external) {
    return (
      <a {...props} href={link.to} target="_blank" rel="noopener noreferrer" onClick={onClick}>
        {children}
      </a>
    );
  }
  const go = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    navigate(link.to);
  };
  return (
    <a {...props} href={hrefFor(link.to)} onClick={go}>
      {children}
    </a>
  );
}

/** An image that never leaves a broken icon behind: an empty or dead URL shows a quiet placeholder instead. */
export function Photo({ src, alt, className = "", eager = false }: { src: string; alt: string; className?: string; eager?: boolean }) {
  const [failed, setFailed] = useState("");
  if (!src || failed === src) {
    return (
      <span role={alt ? "img" : undefined} aria-label={alt || undefined} className={`flex items-center justify-center bg-(--shade) text-(--muted) ${className}`}>
        <ImageIcon className="size-7 opacity-60" aria-hidden />
      </span>
    );
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} loading={eager ? "eager" : "lazy"} onError={() => setFailed(src)} className={`object-cover ${className}`} />;
}

export function PageHead({ title, text, children }: { title: string; text?: string; children?: ReactNode }) {
  return (
    <div className="sf-wrap pt-10 pb-8 @4xl:pt-14 @4xl:pb-10">
      {children}
      <h1 className="sf-h1">{title}</h1>
      {text && <p className="mt-3 max-w-[38rem] text-base text-(--muted) @4xl:text-lg">{text}</p>}
    </div>
  );
}

export function EmptyState({ title, text, action, to }: { title: string; text?: string; action: string; to: string }) {
  return (
    <div className="flex flex-col items-center rounded-(--radius-card) border border-(--line) bg-(--surface) px-6 py-16 text-center">
      <p className="text-lg font-semibold">{title}</p>
      {text && <p className="mt-1.5 max-w-sm text-(--muted)">{text}</p>}
      <StoreLink to={to} className="sf-btn mt-6">
        {action}
      </StoreLink>
    </div>
  );
}

export function Rating({ value }: { value: number }) {
  return (
    <span className="inline-flex shrink-0 items-center gap-1 text-[13px] text-(--muted)">
      <Star className="size-3.5 fill-(--secondary) text-(--secondary)" aria-hidden />
      <span className="tabular-nums">
        {value.toFixed(1)}
        <span className="sr-only"> out of 5</span>
      </span>
    </span>
  );
}

export function QtyStepper({ value, max, onChange, label, small = false }: { value: number; max: number; onChange: (qty: number) => void; label: string; small?: boolean }) {
  const button = `flex ${small ? "size-9" : "size-11"} items-center justify-center transition-colors hover:bg-(--shade) disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent`;
  return (
    <div role="group" aria-label={label} className="inline-flex shrink-0 items-center overflow-hidden rounded-(--radius-control) border border-(--line-strong)">
      <button type="button" className={button} aria-label="One less" disabled={value <= 1} onClick={() => onChange(value - 1)}>
        <Minus className="size-4" aria-hidden />
      </button>
      <span className="w-8 text-center text-[15px] font-semibold tabular-nums" aria-live="polite">
        {value}
      </span>
      <button type="button" className={button} aria-label="One more" disabled={value >= max} onClick={() => onChange(value + 1)}>
        <Plus className="size-4" aria-hidden />
      </button>
    </div>
  );
}

interface FormFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  optional?: boolean;
  multiline?: boolean;
  type?: "text" | "email" | "tel";
  autoComplete?: string;
}

export function FormField({ label, value, onChange, error, optional, multiline, type = "text", autoComplete }: FormFieldProps) {
  const id = useId();
  const shared = {
    id,
    value,
    className: "sf-input",
    required: !optional,
    "aria-invalid": Boolean(error),
    "aria-describedby": error ? `${id}-error` : undefined,
  };
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">
        {label}
        {optional && <span className="font-normal text-(--muted)"> (optional)</span>}
      </label>
      {multiline ? (
        <textarea {...shared} rows={5} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input {...shared} type={type} autoComplete={autoComplete} onChange={(e) => onChange(e.target.value)} />
      )}
      {error && (
        <p id={`${id}-error`} className="sf-error">
          {error}
        </p>
      )}
    </div>
  );
}

export const isEmail = (value: string): boolean => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());

/** Moves focus to the first field with an error after a failed submit. */
export const focusFirstError = (form: HTMLFormElement): void => {
  requestAnimationFrame(() => form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
};

/** Keeps an input responsive while the value it drives (the URL) updates a moment later. */
export function useDraft<T>(value: T, commit: (value: T) => void, delay = 180) {
  const [draft, setDraft] = useState(value);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const latest = useRef(commit);
  useEffect(() => {
    latest.current = commit;
  });
  useEffect(() => {
    if (timer.current === undefined) setDraft(value);
  }, [value]);
  useEffect(() => () => clearTimeout(timer.current), []);
  const change = (next: T) => {
    setDraft(next);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      timer.current = undefined;
      latest.current(next);
    }, delay);
  };
  return [draft, change] as const;
}
