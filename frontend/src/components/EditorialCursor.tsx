import React, { useEffect, useRef, useState } from "react";

/**
 * EditorialCursor renders a subtle ambient sage/burgundy spotlight and a
 * smooth-interpolated courtroom reticle ring matching the VeriDesk palette.
 * Automatically disables on touch devices or when prefers-reduced-motion is set.
 */
export const EditorialCursor: React.FC = () => {
  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const [interactive, setInteractive] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    if (reduced || coarse) return;

    setEnabled(true);

    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let currentX = targetX;
    let currentY = targetY;
    let rafId = 0;

    const onMove = (e: MouseEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${targetX}px, ${targetY}px, 0)`;
      }
      if (glowRef.current) {
        glowRef.current.style.background = `radial-gradient(420px circle at ${targetX}px ${targetY}px, rgba(232, 210, 181, 0.28), rgba(89, 9, 7, 0.08) 45%, transparent 75%)`;
      }

      const el = e.target as HTMLElement | null;
      const isClickable = Boolean(
        el?.closest("button, a, select, input, [role='button']")
      );
      setInteractive(isClickable);
    };

    const onDown = () => setPressed(true);
    const onUp = () => setPressed(false);

    const tick = () => {
      currentX += (targetX - currentX) * 0.18;
      currentY += (targetY - currentY) * 0.18;
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("mousedown", onDown);
    window.addEventListener("mouseup", onUp);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("mouseup", onUp);
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  if (!enabled) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      {/* Ambient background spotlight */}
      <div ref={glowRef} className="fixed inset-0 transition-opacity duration-300" />

      {/* Trailing editorial reticle ring */}
      <div
        ref={ringRef}
        className="fixed top-0 left-0 -ml-4 -mt-4 transition-[width,height,margin,border-color,background-color] duration-150 ease-out"
        style={{
          width: interactive ? 40 : 32,
          height: interactive ? 40 : 32,
          marginLeft: interactive ? -20 : -16,
          marginTop: interactive ? -20 : -16,
          borderRadius: "9999px",
          border: interactive ? "2px solid #590907" : "1.5px solid rgba(28, 25, 23, 0.65)",
          backgroundColor: interactive ? "rgba(89, 9, 7, 0.08)" : "transparent",
          scale: pressed ? "0.85" : "1",
        }}
      />

      {/* Crisp center precision dot */}
      <div
        ref={dotRef}
        className="fixed top-0 left-0 -ml-1 -mt-1 w-2 h-2 rounded-full"
        style={{
          backgroundColor: interactive ? "#590907" : "#1C1917",
        }}
      />
    </div>
  );
};
