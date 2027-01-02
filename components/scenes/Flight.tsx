import type { Dict } from "@/locales";
import { Photo } from "../Photo";

/** The tiles that were gateways become an airliner. With 3D it is pinned and flies the route. */
export function Flight({ t }: { t: Dict["flight"] }) {
  return (
    <section data-pin className="flight">
      <div aria-hidden className="sky">
        <Photo name="sky" across="120vw" size={[2200, 1473, 1000]} />
        <div className="cloud cloud-far" />
      </div>
      <div className="flight-pin wrap grid-345 items-center gap-y-10 py-24 lg:py-36" data-scene="flight">
        <div className="flight-text lg:col-span-5">
          <h2 className="text-title">{t.title}</h2>
          <p className="mt-6 max-w-[28rem] text-xl text-ink">{t.text}</p>
        </div>
        <img src="/photos/plane.webp" width={1200} height={342} alt="" loading="lazy" decoding="async" className="flight-still h-auto w-full lg:col-span-7" />
        <div aria-hidden className="cloud cloud-near" />
        <div aria-hidden className="flight-route">
          <svg><path /><path /><path /><path /></svg>
          <span className="flight-from">{t.from}</span>
          <span className="flight-to">{t.to}</span>
        </div>
      </div>
    </section>
  );
}
