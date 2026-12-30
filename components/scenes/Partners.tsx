import type { Sector } from "@/formations/sectors";
import type { Dict } from "@/locales";
import { PartnerLink } from "../PartnerLink";
import { Still } from "../Still";

/** The same list as the sectors: what we do together in each. Works with radio buttons and CSS alone. */
export function Partners({ t, names }: { t: Dict["partners"]; names: Dict["sectors"]["names"] }) {
  const all = Object.entries(names) as [Sector, string][];
  return (
    <section id="collaborazioni" className="partners wrap grid-345 gap-y-6 pt-28 lg:gap-y-12 lg:pt-40">
      <style>{all.map(([key]) => `.partners:has(#p-${key}:checked) [data-panel=${key}]`).join() + "{display:block}"}</style>
      <h2 id="partners-title" className="max-w-[17em] text-title lg:col-span-12 lg:text-[4.2vw]">{t.title}</h2>
      <fieldset aria-labelledby="partners-title" className="lg:col-span-5">
        <div className="sector-rail">
          {all.map(([key, name], i) => (
            <label key={key} className="sector-choice">
              <input type="radio" name="who" id={`p-${key}`} value={key} defaultChecked={i === 0} className="sr-only" />
              <Still name={key} className="w-10 shrink-0 xl:w-11" />
              <span>{name}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="lg:col-span-6 lg:col-start-7">
        {all.map(([key, name]) => (
          <div key={key} data-panel={key} className="partner-panel">
            <Still name={`sector-${key}`} scene={`sector-${key}`} className="mx-auto w-72 lg:-mt-12 lg:w-88" />
            <h3 className="text-name">{name}</h3>
            <div className="mt-5 grid gap-6 lg:gap-8 lg:grid-cols-2">
              <div>
                <h4 className="font-display text-xl font-semibold tracking-tight text-ink">{t.together}</h4>
                <p className="mt-2">{t.types[key]}</p>
              </div>
              <div>
                <h4 className="font-display text-xl font-semibold tracking-tight text-ink">{t.gain}</h4>
                <p className="mt-2">{t.gainText}</p>
              </div>
            </div>
            <PartnerLink type={key}>{t.cta}</PartnerLink>
          </div>
        ))}
      </div>
    </section>
  );
}
