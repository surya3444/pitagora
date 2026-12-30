import type { Dict } from "@/locales";
import { Photo } from "../Photo";
import { Bridge } from "./Bridge";

export function Programmes({ t }: { t: Dict["programmes"] }) {
  const { immigrants, materials } = t;
  return (
    <section id="programmi" className="programmes overflow-clip pt-24 lg:pt-40">
      <Bridge title={t.title} t={immigrants} />

      <article className="grid-345 mt-28 items-end gap-y-8 lg:mt-36">
        <div aria-hidden data-scene="materials" className="materials lg:col-span-8">
          <div className="live-frame"><Photo name="materials" across="60vw" /><Photo name="materials-still" across="60vw" className="live-still" /></div>
        </div>
        <div className="px-[clamp(1.25rem,5vw,4.5rem)] lg:col-span-4 lg:pb-10 lg:pl-0">
          <h3 className="text-name">{materials.name}</h3>
          <p className="mt-5 max-w-[30rem]">{materials.text}</p>
        </div>
      </article>
    </section>
  );
}
