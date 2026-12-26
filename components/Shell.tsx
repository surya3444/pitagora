import Link from "next/link";
import { company, dict, href, type Lang } from "@/locales";
import { Logo } from "./Logo";
import { MotionToggle } from "./MotionToggle";
import { MobileMenu } from "./MobileMenu";

/** Header, main and footer around every page. */
export function Shell({ lang, path = "", children }: { lang: Lang; path?: string; children: React.ReactNode }) {
  const t = dict[lang];
  const home = path ? href(lang) : "";
  const other: Lang = lang === "it" ? "en" : "it";
  const links = [
    [t.nav.how, `${home}#percorso`],
    [t.nav.programmes, `${home}#programmi`],
    [t.nav.sectors, `${home}#settori`],
    [t.nav.partners, `${home}#collaborazioni`],
  ] as const;
  const contact = `${home}#contatti`;
  const language = (
    <Link href={href(other, path)} hrefLang={other} lang={other} className="inline-flex min-h-11 items-center font-semibold text-ink underline-offset-4 hover:underline">
      {t.nav.otherLanguage}
    </Link>
  );

  return (
    <>
      <a href="#main" className="tile-button fixed left-4 top-3 z-50 -translate-y-24 focus:translate-y-0">{t.skip}</a>
      <header className="sticky top-0 z-40 bg-paper">
        <div className="wrap flex h-18 items-center gap-8">
          <Link href={href(lang)} prefetch={path ? false : null} className="brand mr-auto w-44 shrink-0 lg:w-52"><Logo title={t.nav.home} intro={!path} /></Link>
          <nav aria-label={t.nav.label} className="hidden lg:block">
            <ul className="flex gap-7">
              {links.map(([label, to]) => (
                <li key={to}><a href={to} className="inline-flex min-h-11 items-center text-ink underline-offset-4 hover:underline">{label}</a></li>
              ))}
            </ul>
          </nav>
          <div className="hidden lg:block">{language}</div>
          <a href={contact} className="tile-button hidden min-h-11! px-4! py-2! lg:inline-flex">{t.nav.contact}</a>
          <MobileMenu open={t.nav.menu} close={t.nav.close}>
            <nav aria-label={t.nav.label}>
              <ul className="space-y-2">
                {[...links, [t.nav.contact, contact] as const].map(([label, to]) => (
                  <li key={to}><a href={to} className="block py-2 font-display text-3xl font-semibold tracking-tight text-ink">{label}</a></li>
                ))}
              </ul>
            </nav>
            <div className="mt-8 text-xl">{language}</div>
          </MobileMenu>
        </div>
      </header>
      <main id="main" tabIndex={-1} className="outline-none">{children}</main>
      {!path && <MotionToggle pause={t.nav.pause} play={t.nav.play} />}
      <footer className="wrap flex flex-col gap-x-10 gap-y-3 border-t border-line py-8 text-base lg:flex-row">
        <p className="mr-auto">{company.name} · P.IVA/C.F. {company.vat} · REA {company.rea}</p>
        <nav aria-label={t.footer.legal} className="flex gap-6">
          <Link className="link" href={href(lang, "/privacy")}>{t.footer.privacy}</Link>
          <Link className="link" href={href(lang, "/cookie")}>{t.footer.cookie}</Link>
        </nav>
      </footer>
    </>
  );
}
