import type { StillName } from "@/formations/stills";
import type { Dict, PartnerType } from "@/locales";
import { PartnerLink } from "../PartnerLink";
import { Still } from "../Still";

const pattern: Record<PartnerType, StillName> = {
  institute: "gear", university: "temple", language: "voice", publisher: "shelf", employer: "plinth",
};

export function Partners({ t }: { t: Dict["partners"] }) {
  const types = Object.entries(t.types) as [PartnerType, Dict["partners"]["types"][PartnerType]][];
  return (
    <section id="collaborazioni" className="partners wrap grid-345 gap-y-12 pt-28 lg:pt-48">
      <fieldset className="lg:col-span-5">
        <legend className="contents"><h2 className="text-title">{t.title}</h2></legend>
        <p className="mt-5 max-w-[26rem] text-xl">{t.text}</p>
        <div className="mt-8 border-t border-line">
          {types.map(([key, { name }], i) => (
            <label key={key} className="group flex cursor-pointer items-center gap-4 border-b border-line py-4 font-display text-xl font-semibold leading-tight tracking-tight text-ink lg:text-2xl">
              <input type="radio" name="who" id={`p-${key}`} value={key} defaultChecked={i === 0} className="size-6 shrink-0 cursor-pointer appearance-none border-2 border-[#7d8279] bg-paper transition-shadow checked:border-deep checked:bg-green checked:shadow-[0.2rem_0.2rem_0_#26500f]" />
              {name}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="lg:col-span-6 lg:col-start-7">
        {types.map(([key, type]) => (
          <div key={key} data-panel={key} className="partner-panel">
            <div className="flex h-64 items-end lg:h-88">
              <Still name={pattern[key]} scene={pattern[key]} className="max-h-full w-auto max-w-full" />
            </div>
            <h3 className="sr-only">{type.name}</h3>
            <div className="mt-10 grid gap-8 lg:grid-cols-2">
              <div>
                <h4 className="font-display text-xl font-semibold tracking-tight text-ink">{t.together}</h4>
                <p className="mt-2">{type.together}</p>
              </div>
              <div>
                <h4 className="font-display text-xl font-semibold tracking-tight text-ink">{t.gain}</h4>
                <p className="mt-2">{type.gain}</p>
              </div>
            </div>
            <PartnerLink type={key}>{t.cta}</PartnerLink>
          </div>
        ))}
      </div>
    </section>
  );
}
