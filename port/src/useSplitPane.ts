import { useState } from "react";
import type { KeyboardEvent as ReactKeyboardEvent, PointerEvent as ReactPointerEvent } from "react";

type SplitPaneOptions = {
  initialPx: number;
  minPx?: number;
  gutterPx?: number;
  minSiblingPx?: number;
  narrowBreakpoint?: string;
};

export function useSplitPane({
  initialPx,
  minPx = 140,
  gutterPx = 12,
  minSiblingPx = 200,
  narrowBreakpoint,
}: SplitPaneOptions) {
  const [sizePx, setSizePx] = useState(initialPx);

  function isNarrow(): boolean {
    return Boolean(narrowBreakpoint && window.matchMedia(narrowBreakpoint).matches);
  }

  function onPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    const handle = event.currentTarget;
    const parent = handle.parentElement;
    if (!parent) return;
    const stage = parent;
    const narrow = isNarrow();
    const startPos = narrow ? event.clientY : event.clientX;
    const startSize = sizePx;
    try {
      handle.setPointerCapture(event.pointerId);
    } catch {
      /* Synthetic pointer has no capture. */
    }
    function move(ev: PointerEvent) {
      const delta = (narrow ? ev.clientY : ev.clientX) - startPos;
      const room = (narrow ? stage.clientHeight : stage.clientWidth) - gutterPx - minSiblingPx;
      setSizePx(Math.max(minPx, Math.min(room, startSize + delta)));
    }
    function up() {
      handle.removeEventListener("pointermove", move);
      handle.removeEventListener("pointerup", up);
    }
    handle.addEventListener("pointermove", move);
    handle.addEventListener("pointerup", up);
  }

  function onKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
    const narrow = isNarrow();
    const delta = narrow
      ? event.key === "ArrowUp" ? -16 : event.key === "ArrowDown" ? 16 : 0
      : event.key === "ArrowLeft" ? -16 : event.key === "ArrowRight" ? 16 : 0;
    if (!delta) return;
    event.preventDefault();
    event.stopPropagation();
    const stage = event.currentTarget.parentElement;
    const max = stage
      ? (narrow ? stage.clientHeight : stage.clientWidth) - gutterPx - minSiblingPx
      : Number.POSITIVE_INFINITY;
    setSizePx((width) => Math.max(minPx, Math.min(max, width + delta)));
  }

  return { sizePx, onPointerDown, onKeyDown };
}
