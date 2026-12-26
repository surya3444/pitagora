import type { Sector } from "@/formations/sectors";
import { SECTOR_FRAME } from "@/formations/views";
import type { Dict } from "@/locales";
import { Photo } from "../Photo";
import { Still } from "../Still";

const SLOT = JSON.stringify({ across: SECTOR_FRAME, origin: [0.5, 0.5] });

// Radio buttons in a form: arrow keys work, the browser can reset them, and without 3D the
// matching drawing appears with CSS alone.
export function Sectors({ t }: { t: Dict["sectors"] }) {
  const names = Object.entries(t.names) as [Sector, string][];
  return (
    <section id="settori" className="sectors wrap grid-345 items-center gap-y-8 pt-28 lg:min-h-svh lg:pb-24 lg:pt-32">
      <form className="lg:col-span-5">
        <fieldset>
          <legend className="contents"><h2 className="text-title">{t.title}</h2></legend>
          <p className="mt-5 max-w-[27rem] text-xl">{t.text}</p>
          <div className="mt-7 grid grid-cols-2 gap-3 lg:gap-x-4">
            {names.map(([key, name]) => (
              <label key={key} className="sector-choice">
                <input type="radio" name="sector" value={key} id={`s-${key}`} className="sr-only" />
                <Still name={key} className="w-11 shrink-0 lg:w-14" />
                <span>{name}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <button type="reset" className="link sectors-close mt-5 min-h-11 cursor-pointer font-semibold">{t.close}</button>
      </form>
      <div data-scene="sectors" data-slot={SLOT} data-drag className="sector-stage relative mx-auto lg:mx-0 aspect-square w-full max-w-[min(100%,74svh)] order-first touch-pan-y touch-pinch-zoom lg:col-span-7">
        <Still name="cube" className="sector-still w-full" />
        {names.map(([key]) => <Still key={key} name={`sector-${key}`} className="sector-still w-full" />)}
        {names.map(([key]) => <Photo key={key} name={key} across="(min-width: 64rem) 50vw, 90vw" className={`sector-photo sector-photo-${key}`} />)}
      </div>
    </section>
  );
}
