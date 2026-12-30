"use client";

import { useEffect, useRef } from "react";
import { sites, t as all, type Dict } from "@/locales";

/**
 * A traveller walks from India to Italy as the page scrolls. The picture is a finished frame of the
 * scene: it stays without WebGL, with reduced motion and on very small screens. Along the way the
 * programme is told in six steps; without 3D they stand below the picture.
 */
export function Bridge({ title, t }: { title: string; t: Dict["programmes"]["immigrants"] }) {
  const section = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = section.current!, root = document.documentElement;
    let stop: (() => void) | undefined, started = false, gone = false, near = false;
    const end = () => { delete el.dataset.live; stop?.(); stop = undefined; };
    const start = async () => {
      if (started || !near || !("scenes" in root.dataset)) return;
      started = true;
      try {
        const { createWorld } = await import("../bridge/world");
        if (gone) return;
        stop = await createWorld(canvas.current!, canvas.current!.parentElement!);
        if (gone) return end();
        el.dataset.live = "";
      } catch { /* the picture stays */ }
    };
    const eye = new IntersectionObserver(([e]) => { near = e!.isIntersecting; void start(); }, { rootMargin: "200% 0px" });
    const mode = new MutationObserver(() => void start());
    eye.observe(el);
    mode.observe(root, { attributeFilter: ["data-scenes"] });
    canvas.current!.addEventListener("webglcontextlost", end);
    return () => { gone = true; eye.disconnect(); mode.disconnect(); end(); };
  }, []);

  const { worker, company } = t.gains;
  const beats = [
    ...t.facts.map((f) => ({ ...f, label: t.name, action: null })),
    { ...worker, label: t.gainsLabel, action: <a className="tile-button" href={sites.en}>{t.link}</a> },
    { ...company, label: t.gainsLabel, action: <a className="tile-button" href="#contatti">{all.nav.contact}</a> },
  ];
  const steps = (done: number) => <span aria-hidden className="bridge-steps">{Array.from({ length: beats.length + 1 }, (_, i) => <i key={i} data-done={i <= done || undefined} />)}</span>;
  return (
    <div ref={section} data-pin className="bridge">
      <div className="bridge-view" data-scene="bridge">
        <img src="/bridge/still-2000.avif" srcSet="/bridge/still-1000.avif 1000w, /bridge/still-2000.avif 2000w" sizes="max(100vw, 52rem)" width={2000} height={1000} alt="" loading="lazy" decoding="async" className="photo bridge-still" />
        <canvas ref={canvas} aria-hidden />
      </div>
      <div className="bridge-text wrap">
        <div className="bridge-beat">
          <div>
            {steps(0)}
            <h2 className="bridge-label">{title}</h2>
            <h3 className="text-name">{t.name}</h3>
          </div>
          <p>{t.lead}</p>
        </div>
        {beats.map(({ term, text, label, action }, i) => (
          <div key={term} className="bridge-beat">
            <div>
              {steps(i + 1)}
              <p className="bridge-label">{label}</p>
              <h4 className="text-name">{term}</h4>
            </div>
            <div>
              <p>{text}</p>
              {action}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
