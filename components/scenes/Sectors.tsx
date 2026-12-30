import type { Sector } from "@/formations/sectors";
import type { Dict } from "@/locales";
import { FOCUS } from "../focus";
import { Photo } from "../Photo";

const SECTORS = 6; // the first six names are sectors, the rest single professions

// Radio buttons: arrow keys work, and the matching photo and roles appear with CSS alone.
// With 3D, the 25 tiles carry the photo (components/stage/gallery.ts) and this one waits, dimmed, behind them.
export function Sectors({ t }: { t: Dict["sectors"] }) {
  const names = Object.entries(t.names) as [Sector, string][], roles: Partial<Record<Sector, string[]>> = t.roles;
  return (
    <section id="settori" className="sectors">
      <style>{names.map(([key]) => `.sectors:has(#s-${key}:checked) [data-sector=${key}]`).join() + "{display:block}"}</style>
      <div aria-hidden data-scene="sectors" className="sector-photos">
        {names.map(([key]) => <Photo key={key} name={key} across="max(100vw, 150vh)" size={[2880, 1920, 1440]} sector={key} style={{ objectPosition: FOCUS[key].map((v) => `${v * 100}%`).join(" ") }} />)}
      </div>
      <div aria-hidden className="sector-veil" />
      <div className="sectors-head">
        <h2 id="sectors-title">{t.title}</h2>
        <p>{t.text}</p>
      </div>
      <form className="trades">
        <fieldset aria-labelledby="sectors-title">
          {t.groups.map((group, g) => (
            <div key={group} className="trade-group">
              <h3>{group}</h3>
              <div className="trade-list">
                {(g ? names.slice(SECTORS) : names.slice(0, SECTORS)).map(([key, name], i) => (
                  <label key={key} className="trade">
                    <input type="radio" name="sector" value={key} id={`s-${key}`} defaultChecked={!g && !i} className="sr-only" />
                    <span>{name}</span>
                  </label>
                ))}
              </div>
            </div>
          ))}
        </fieldset>
      </form>
      <div aria-live="polite" className="sector-panels">
        {names.map(([key, name]) => (
          <div key={key} data-sector={key} className="sector-panel">
            <h3>{name}</h3>
            {roles[key] && <ul aria-label={t.rolesLabel}>{roles[key].map((r) => <li key={r}>{r}</li>)}</ul>}
          </div>
        ))}
      </div>
    </section>
  );
}
