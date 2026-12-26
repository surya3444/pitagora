import type { Dict } from "@/locales";
import { Still } from "../Still";

const indent = ["lg:ml-0", "lg:ml-[8%]", "lg:ml-[16%]", "lg:ml-[24%]"];

// As a drawing: a list beside the nested gateways. With 3D: pinned, and the visitor flies
// through, while each stage is a sign on its own gateway (placed by stage/director.ts).
export function Gateway({ t }: { t: Dict["gateway"] }) {
  return (
    <section id="percorso" data-pin className="gateway bg-green text-ink">
      <div className="gateway-pin wrap grid-345 py-20 lg:py-32" data-scene="gateway">
        <div className="gateway-head lg:col-span-5">
          <div className="lg:sticky lg:top-28">
            <h2 className="text-title">{t.title}</h2>
            <p className="mt-5 max-w-[26rem] text-xl">{t.text}</p>
            <Still name="gateway" className="gateway-still mt-10 w-full lg:w-[min(100%,48svh)]" />
          </div>
        </div>
        <ol className="gateway-stages mt-16 space-y-16 lg:col-span-7 lg:mt-0 lg:space-y-28 lg:pl-10">
          {t.stages.map((stage, i) => (
            <li key={stage.title} className={`grid grid-cols-[3.75rem_1fr] lg:grid-cols-[7rem_1fr] ${indent[i]}`}>
              <span aria-hidden className="gateway-number font-display text-[4rem] font-semibold leading-[0.8] tracking-tighter lg:text-[9rem]">{i + 1}</span>
              <div className="lg:pt-1">
                <h3 className="text-name">{stage.title}</h3>
                <p className="mt-4 max-w-[32rem] text-xl">{stage.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
