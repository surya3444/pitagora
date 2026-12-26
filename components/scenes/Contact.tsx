import { company, href, type Dict, type Lang } from "@/locales";
import { LOGO_CENTRE, LOGO_UNIT } from "@/formations";
import { ContactForm } from "../ContactForm";
import { Logo } from "../Logo";

const LOGO_SLOT = JSON.stringify({ across: 313 / LOGO_UNIT, origin: [(LOGO_CENTRE[0] - 37) / 313, (LOGO_CENTRE[1] - 119) / 274] });

export function Contact({ t, lang }: { t: Dict; lang: Lang }) {
  const c = t.contact;
  const partners = Object.entries(t.partners.types).map(([value, { name }]) => [value, name] as const);
  return (
    <section id="contatti" className="wrap grid-345 gap-y-14 py-28 lg:py-48">
      <div className="lg:col-span-5">
        <div className="w-52 lg:w-80" data-scene="contact" data-slot={LOGO_SLOT}><Logo markOnly /></div>
        <h2 className="mt-10 text-title lg:text-[4.2vw]">{c.title}</h2>
        <p className="mt-6 max-w-[28rem] text-xl">{c.text}</p>
        <dl className="mt-10 grid gap-x-6 gap-y-3 sm:grid-cols-[auto_1fr]">
          <dt className="font-semibold text-ink">{c.address}</dt>
          <dd className="-mt-3 sm:mt-0">{company.street}, {company.city}</dd>
          <dt className="font-semibold text-ink">{c.phone}</dt>
          <dd className="-mt-3 sm:mt-0"><a className="link" href={`tel:${company.phone.replaceAll(" ", "")}`}>{company.phone}</a></dd>
          <dt className="font-semibold text-ink">{c.email}</dt>
          <dd className="-mt-3 wrap-anywhere sm:mt-0"><a className="link" href={`mailto:${company.email}`}>{company.email}</a></dd>
          <dt className="font-semibold text-ink">{c.pec}</dt>
          <dd className="-mt-3 wrap-anywhere sm:mt-0"><a className="link" href={`mailto:${company.pec}`}>{company.pec}</a></dd>
        </dl>
      </div>
      <div className="lg:col-span-6 lg:col-start-7">
        <ContactForm t={c.form} partners={partners} privacy={href(lang, "/privacy")} email={company.email} lang={lang} />
      </div>
    </section>
  );
}
