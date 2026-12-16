"use client";
import { useEffect, useRef, useState } from "react";
import { Lock } from "lucide-react";
import { useTheme } from "@/context/ThemeContext";
import type { PreviewMode } from "@/types/theme.types";
import StorefrontPreview from "@/components/preview/StorefrontPreview";

/** Virtual viewport sizes. The storefront is laid out at these widths, then scaled to fit the stage. */
const DESKTOP_WIDTH = 1280;
const MOBILE = { width: 390, height: 800 };
const BAR = 40; // browser chrome height
const PAD = 24; // breathing room around the frame
const EASE = "cubic-bezier(0.16, 1, 0.3, 1)";

function useElementSize<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const read = () => setSize({ w: el.clientWidth, h: el.clientHeight });
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, size] as const;
}

function PreviewSkeleton() {
  return (
    <div className="animate-pulse space-y-4 p-6" aria-hidden>
      <div className="h-6 rounded bg-slate-200" />
      <div className="h-72 rounded-xl bg-slate-200" />
      <div className="grid grid-cols-4 gap-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="aspect-[4/5] rounded-xl bg-slate-200" />
        ))}
      </div>
    </div>
  );
}

export function PreviewStage({ mode }: { mode: PreviewMode }) {
  const { settings, hydrated } = useTheme();
  const [stageRef, stage] = useElementSize<HTMLDivElement>();
  const mobile = mode === "mobile";
  const slug = (settings.general.storeName || "store").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "store";

  let frame: { width: number; height: number; scale: number } | null = null;
  if (stage) {
    const availW = Math.max(0, stage.w - PAD * 2);
    const availH = Math.max(0, stage.h - PAD * 2);
    if (mobile) {
      const scale = Math.min(1, availW / (MOBILE.width + 24), availH / (MOBILE.height + 24));
      frame = { width: MOBILE.width + 24, height: MOBILE.height + 24, scale };
    } else {
      const scale = Math.min(1, availW / DESKTOP_WIDTH);
      frame = { width: DESKTOP_WIDTH, height: availH / scale, scale };
    }
  }

  return (
    <div ref={stageRef} className="relative min-h-0 flex-1 overflow-hidden" style={{ padding: PAD }}>
      {frame && (
        <div
          className="mx-auto"
          style={{ width: frame.width * frame.scale, height: frame.height * frame.scale, transition: `width 520ms ${EASE}, height 520ms ${EASE}` }}
        >
          <div
            className={`origin-top-left overflow-hidden shadow-frame ${mobile ? "rounded-[2.75rem] bg-[#15181d] p-3" : "rounded-xl bg-panel ring-1 ring-black/10"}`}
            style={{ width: frame.width, height: frame.height, transform: `scale(${frame.scale})`, transition: `width 520ms ${EASE}, height 520ms ${EASE}, transform 520ms ${EASE}, border-radius 520ms ${EASE}, padding 520ms ${EASE}` }}
          >
            {!mobile && (
              <div className="flex items-center gap-3 border-b border-line bg-panel-alt px-4" style={{ height: BAR }}>
                <div className="flex gap-1.5" aria-hidden>
                  <span className="size-3 rounded-full bg-[#ff5f57]" />
                  <span className="size-3 rounded-full bg-[#febc2e]" />
                  <span className="size-3 rounded-full bg-[#28c840]" />
                </div>
                <div className="mx-auto flex h-7 w-[28rem] max-w-[60%] items-center justify-center gap-1.5 rounded-md bg-white text-[12px] text-muted ring-1 ring-line">
                  <Lock className="size-3" aria-hidden />
                  <span className="truncate">{slug}.qubegrid.com</span>
                </div>
                <div className="w-[54px]" aria-hidden />
              </div>
            )}
            <div
              className={`overflow-y-auto overflow-x-hidden bg-white ${mobile ? "no-scrollbar rounded-[2rem]" : "scroll-thin"}`}
              style={{ height: mobile ? MOBILE.height : frame.height - BAR }}
              aria-label="Storefront preview"
              role="region"
              tabIndex={0}
            >
              {hydrated ? <StorefrontPreview /> : <PreviewSkeleton />}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
