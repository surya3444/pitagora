"use client";

/** Pauses everything that moves on its own (WCAG 2.2.2). The 3D scene reads the same attribute. */
export function MotionToggle({ pause, play }: { pause: string; play: string }) {
  return (
    <button
      type="button"
      className="motion-toggle"
      onClick={() => {
        const { dataset } = document.documentElement;
        if (dataset.motion === "off") delete dataset.motion; else dataset.motion = "off";
      }}
    >
      <svg viewBox="0 0 20 20" aria-hidden className="size-5" fill="currentColor"><path className="if-moving" d="M4 3h4v14H4zM12 3h4v14h-4z" /><path className="if-paused" d="M5 3l12 7-12 7z" /></svg>
      <span className="sr-only if-moving">{pause}</span>
      <span className="sr-only if-paused">{play}</span>
    </button>
  );
}
