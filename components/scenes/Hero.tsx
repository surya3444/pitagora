import type { Dict } from "@/locales";
import { Still } from "../Still";

export function Hero({ t }: { t: Dict["hero"] }) {
  return (
    <section data-hero data-drag className="relative flex touch-pan-y touch-pinch-zoom flex-col overflow-hidden lg:block lg:min-h-[calc(100svh-4.5rem)]">
      <div className="-mr-[16vw] ml-[8vw] lg:absolute lg:-right-[10vw] lg:-top-[3vw] lg:m-0 lg:w-[max(58vw,46rem)]">
        <Still name="hero" eager scene="hero" className="intro-still w-full" />
      </div>
      <div className="wrap relative flex flex-col justify-end pb-16 pt-6 lg:min-h-[calc(100svh-4.5rem)] lg:pb-14">
        <h1 className="text-huge">
          {t.title.map((line) => <span key={line} className="block">{line} </span>)}
        </h1>
        <div className="mt-7 space-y-8">
          <p className="max-w-[31rem] text-xl lg:text-2xl lg:leading-[1.35]">{t.text}</p>
          <div className="flex flex-wrap gap-4">
            <a href="#contatti" className="tile-button">{t.primary}</a>
            <a href="#percorso" className="tile-button" data-plain>{t.secondary}</a>
          </div>
        </div>
      </div>
    </section>
  );
}
