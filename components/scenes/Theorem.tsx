import type { Dict } from "@/locales";
import { Still } from "../Still";

const images = ["formazione", "lavoro", "integrazione"] as const;
/** The proof is drawn in a box of 11 × 10.2 tiles around the triangle. */
const SLOT = JSON.stringify({ across: 11, origin: [5.83 / 11, 0.5] });

// As a drawing, columns are 4, 3 and 5 tiles wide (plus a margin for the shadow), so every tile
// in the equation has the same size and the areas really do add up. With 3D the section is
// pinned and the 16 + 9 tiles build the 25.
export function Theorem({ t }: { t: Dict["theorem"] }) {
  return (
    <section data-pin className="theorem">
      <div className="theorem-head wrap grid-345 items-end pt-24 lg:pt-40">
        <h2 className="text-title lg:col-span-8">{t.title}</h2>
        <p className="mt-6 max-w-[30rem] text-xl lg:col-span-4 lg:mt-0">{t.text}</p>
      </div>
      <div className="theorem-pin wrap pb-24 pt-14 lg:pb-40 lg:pt-20">
        <ol className="theorem-beats grid grid-cols-[4.6fr_3.6fr] items-end gap-y-12 lg:grid-cols-[4.6fr_3.6fr_5.6fr]">
          {t.beats.map((beat, i) => (
            <li key={beat.name} className="grid h-full grid-rows-[1fr_auto] last:col-span-2 lg:last:col-span-1">
              <Still name={images[i]!} className={`theorem-still self-end ${i === 2 ? "w-[68.3%] lg:w-full" : "w-full"}`} />
              <div className="theorem-text pl-[6.5%] pr-4 pt-3 lg:min-h-52">
                <h3 className="text-[clamp(1.3rem,3.4vw,3.3rem)]">
                  {beat.sign && <span className="mr-[0.25em]">{beat.sign}</span>}
                  {beat.name}<sup aria-hidden className="ml-[0.05em] text-[0.55em]">2</sup><span className="sr-only"> {t.squared}</span>
                </h3>
                <p className="mt-3 max-w-[24rem]">{beat.text}</p>
              </div>
            </li>
          ))}
        </ol>
        <div aria-hidden className="theorem-slot" data-scene="theorem" data-slot={SLOT}>
          <svg viewBox="-5.83 -5.1 11 10.2"><path d="M0-2.5-2.4.7 0 2.5Z" /></svg>
          {t.beats.map((beat) => <span key={beat.name}>{beat.name}<sup>2</sup></span>)}
        </div>
      </div>
    </section>
  );
}
