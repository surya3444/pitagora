"use client";

import { useEffect, useState, type ComponentType } from "react";

/** Loads the 3D scene after first paint. Without WebGL, or with reduced motion, the stills stay. */
export function StageLoader() {
  const [Stage, setStage] = useState<ComponentType>();

  useEffect(() => {
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    let live = true;
    const update = () => {
      if (still.matches || !hasWebGL()) return setStage(undefined);
      import("./Stage").then(({ Stage }) => live && !still.matches && setStage(() => Stage), () => {});
    };
    const frame = requestAnimationFrame(() => requestAnimationFrame(update));
    still.addEventListener("change", update);
    return () => {
      live = false;
      cancelAnimationFrame(frame);
      still.removeEventListener("change", update);
    };
  }, []);

  return Stage ? <Stage /> : null;
}

function hasWebGL() {
  const gl = document.createElement("canvas").getContext("webgl2");
  gl?.getExtension("WEBGL_lose_context")?.loseContext();
  return !!gl;
}
