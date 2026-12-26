import type { Dict } from "@/locales";
import { Photo } from "../Photo";
import { Still } from "../Still";

export function Programmes({ t }: { t: Dict["programmes"] }) {
  const { immigrants, teachers, materials, corporate } = t;
  return (
    <section id="programmi" className="overflow-hidden pt-24 lg:pt-40">
      <h2 className="wrap font-display text-2xl tracking-tight lg:text-3xl">{t.title}</h2>

      <article className="mt-8">
        <div className="wrap grid-345 items-end">
          <h3 className="text-huge lg:col-span-12">{immigrants.name}</h3>
        </div>
        <div className="framed mt-8 lg:mt-10">
          <Photo name="milan" across="100vw" className="h-[62vw] w-full lg:ml-[14vw] lg:h-[40vw] lg:w-[86vw]" />
          <Still name="bridge" scene="bridge" className="-mb-[1vw] -ml-[4vw] w-[108vw] max-w-none self-end lg:ml-[3vw] lg:w-[84vw]" />
        </div>
        <div className="wrap grid-345 mt-16 gap-y-10 lg:mt-24">
          <div className="lg:col-span-5">
            <p className="max-w-[34rem] text-2xl leading-[1.35] text-ink">{immigrants.lead}</p>
            <p className="mt-8 max-w-[26rem]">{immigrants.candidates}</p>
            <a className="tile-button mt-4" href="https://www.pitagoraforimmigrants.com">{immigrants.link}</a>
          </div>
          <dl className="space-y-7 lg:col-span-6 lg:col-start-7">
            {immigrants.facts.map((f) => (
              <div key={f.term} className="lg:grid lg:grid-cols-[3fr_5fr] lg:gap-6">
                <dt className="font-display font-semibold text-ink">{f.term}</dt>
                <dd className="mt-1 lg:mt-0">{f.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </article>

      <article className="wrap grid-345 mt-28 items-center gap-y-8 lg:mt-36">
        <div className="framed lg:order-2 lg:col-span-6 lg:col-start-7">
          <Photo name="teachers" across="(min-width: 64rem) 45vw, 90vw" className="ml-[12%] h-[70vw] w-[88%] lg:h-[34vw]" />
          <Still name="speech" scene="speech" className="-mb-8 w-[62%] self-end" />
        </div>
        <div className="lg:order-1 lg:col-span-6 lg:pr-10">
          <h3 className="text-title">{teachers.name}</h3>
          <p className="mt-6 max-w-[34rem] text-xl">{teachers.text}</p>
          <ul aria-label={teachers.languagesLabel} className="mt-8 flex flex-wrap gap-x-8 gap-y-1 font-display text-2xl font-semibold tracking-tight text-deep lg:text-3xl">
            {teachers.languages.map((l) => <li key={l}>{l}</li>)}
          </ul>
        </div>
      </article>

      <article className="grid-345 mt-28 items-end gap-y-8 lg:mt-36">
        <div className="framed lg:col-span-8">
          <Photo name="materials" across="(min-width: 64rem) 52vw, 86vw" className="h-[60vw] w-[86vw] lg:h-[36vw] lg:w-[52vw]" />
          <Still name="book" scene="book" className="-mb-[8vw] ml-[14vw] w-[84vw] max-w-none self-end lg:-mb-[4vw] lg:ml-[19vw] lg:w-[44vw]" />
        </div>
        <div className="px-[clamp(1.25rem,5vw,4.5rem)] lg:col-span-4 lg:pb-10 lg:pl-0">
          <h3 className="text-name">{materials.name}</h3>
          <p className="mt-5 max-w-[30rem]">{materials.text}</p>
        </div>
      </article>

      <article className="wrap grid-345 mt-28 gap-y-8 lg:mt-36">
        <div className="lg:col-span-4 lg:pt-10">
          <h3 className="text-name">{corporate.name}</h3>
          <p className="mt-5 max-w-[30rem] text-xl">{corporate.text}</p>
        </div>
        <div className="framed lg:col-span-7 lg:col-start-6">
          <Photo name="corporate" across="(min-width: 64rem) 50vw, 90vw" className="h-[64vw] w-full lg:h-[34vw]" />
          <Still name="steps" scene="steps" className="-mb-10 -ml-[4%] w-[74%] self-end lg:-ml-[12%]" />
        </div>
      </article>
    </section>
  );
}
