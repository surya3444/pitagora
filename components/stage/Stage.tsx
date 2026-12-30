"use client";

import { advance, Canvas, useFrame, useThree } from "@react-three/fiber";
import { gsap } from "gsap";
import Lenis from "lenis";
import { useEffect, useRef } from "react";
import { createDirector } from "./director";

/** The one canvas, behind the page. GSAP's ticker drives it and the scroll, in one loop. */
export function Stage() {
  const dpr = matchMedia("(pointer: coarse)").matches ? 1.5 : 2;
  return (
    <div aria-hidden className="stage pointer-events-none fixed inset-x-0 top-0 -z-10 h-lvh">
      <Canvas frameloop="never" flat dpr={[1, dpr]} gl={{ alpha: true, antialias: true, stencil: false }} resize={{ scroll: false }}>
        <Director />
      </Canvas>
    </div>
  );
}

function Director() {
  const gl = useThree((s) => s.gl), setDpr = useThree((s) => s.setDpr), { width, height } = useThree((s) => s.size);
  const director = useRef<ReturnType<typeof createDirector>>(null);

  useEffect(() => {
    const lenis = new Lenis({ autoRaf: false, anchors: true, prevent: (node) => node.id === "menu" });
    const d = (director.current = createDirector(lenis, gl.domElement));
    // A device that cannot keep up gets fewer pixels instead of fewer frames.
    let sharp = gl.getPixelRatio(), frames = 0, spent = 0;
    const tick = (time: number, delta: number) => {
      lenis.raf(time * 1000);
      if (!d.tick(delta / 1000)) return void (frames = spent = 0);
      advance(time);
      spent += delta;
      if (++frames < 40) return;
      if (spent / frames > 24 && sharp > 1) setDpr((sharp = Math.max(1, sharp * 0.75)));
      frames = spent = 0;
    };
    void d.warm(gl);
    gsap.ticker.add(tick);
    // If the browser takes the context away, the drawings come back.
    const lost = () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      d.dispose();
      director.current = null;
    };
    gl.domElement.addEventListener("webglcontextlost", lost);
    return () => {
      gl.domElement.removeEventListener("webglcontextlost", lost);
      if (director.current) lost();
    };
  }, [gl, setDpr]);

  useEffect(() => director.current?.resize(width, height), [width, height, gl]);
  useFrame(() => director.current?.render(gl), 1);
  return null;
}
