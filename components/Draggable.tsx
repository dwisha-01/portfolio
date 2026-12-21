"use client";

import { useRef, type CSSProperties, type PointerEvent, type ReactNode } from "react";

let zCounter = 20;

type Props = {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  rotate?: number;
  as?: "div" | "span";
};

/**
 * Lets a mouse user pick something up and move it. It stays inside the nearest
 * ancestor marked data-bound. Touch is ignored on purpose so phones can still scroll.
 */
export default function Draggable({ children, className = "", style, rotate = 0 }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const pos = useRef({ x: 0, y: 0 });

  const apply = () => {
    if (ref.current) {
      ref.current.style.transform = `translate(${pos.current.x}px, ${pos.current.y}px) rotate(${rotate}deg)`;
    }
  };

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    const el = ref.current;
    if (!el) return;
    const bound = el.closest("[data-bound]") as HTMLElement | null;
    const r = el.getBoundingClientRect();
    const b = bound?.getBoundingClientRect();
    const start = { px: e.clientX, py: e.clientY, ox: pos.current.x, oy: pos.current.y };
    const minX = b ? start.ox + (b.left - r.left) : -Infinity;
    const maxX = b ? start.ox + (b.right - r.right) : Infinity;
    const minY = b ? start.oy + (b.top - r.top) : -Infinity;
    const maxY = b ? start.oy + (b.bottom - r.bottom) : Infinity;

    el.setPointerCapture(e.pointerId);
    el.classList.add("dragging");
    el.style.zIndex = String(++zCounter);

    const move = (ev: globalThis.PointerEvent) => {
      pos.current.x = Math.min(maxX, Math.max(minX, start.ox + ev.clientX - start.px));
      pos.current.y = Math.min(maxY, Math.max(minY, start.oy + ev.clientY - start.py));
      apply();
    };
    const up = () => {
      el.classList.remove("dragging");
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
  };

  return (
    <div
      ref={ref}
      className={`draggable ${className}`}
      style={{ ...style, transform: `rotate(${rotate}deg)` }}
      onPointerDown={onDown}
    >
      {children}
    </div>
  );
}
