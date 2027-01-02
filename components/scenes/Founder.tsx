import type { Dict } from "@/locales";
import { Still } from "../Still";

const FOUNDER = "Avv. Vincenzo Chirolli", DIRECTOR = "Dott. Mag. Raavi Prabhukumar";

/** The founder in front of the 25 tiles: the wall is 3D, the portrait a cut-out above the canvas. Then the director, the other way round. */
export function Founder({ t }: { t: Dict["founder"] }) {
  return (
    <section id="messaggio" aria-labelledby="founder-title" className="founder">
      <div className="founder-main">
        <Still name="integrazione" scene="founder" className="founder-wall" />
        <img
          src="/photos/founder-1920.avif" srcSet="/photos/founder-960.avif 960w, /photos/founder-1920.avif 1920w" sizes="(min-width: 64rem) 56vw, 100vw"
          width={1920} height={1920} alt={FOUNDER} loading="lazy" decoding="async" className="founder-portrait"
        />
        <div className="founder-words">
          <h2 id="founder-title">{t.title}</h2>
          <blockquote>
            <p className="founder-lead">{t.lead}</p>
            {t.text.map((p) => <p key={p}>{p}</p>)}
          </blockquote>
          <p className="founder-name"><b>{FOUNDER}</b>{t.role}</p>
        </div>
      </div>
      <div className="founder-director">
        <span><img src="/photos/director-900.avif" srcSet="/photos/director-450.avif 450w, /photos/director-900.avif 900w" sizes="(min-width: 64rem) 26rem, 17rem" width={900} height={1218} alt={DIRECTOR} loading="lazy" decoding="async" /></span>
        <div>
          <h3>{t.director.title}</h3>
          <blockquote>
            <p className="founder-lead">{t.director.lead}</p>
            <p>{t.director.text}</p>
          </blockquote>
          <p className="founder-name"><b>{DIRECTOR}</b>{t.director.role}</p>
        </div>
      </div>
    </section>
  );
}
