import type { Metadata } from "next";
import Link from "next/link";
import { company, dict, href, type Lang } from "@/locales";
import { alternates } from "@/locales/alternates";
import { Shell } from "./Shell";

export type LegalProps = { params: Promise<{ lang: string }> };
type Page = "privacy" | "cookie";

export async function legalMetadata({ params }: LegalProps, page: Page): Promise<Metadata> {
  const lang = (await params).lang as Lang;
  return {
    title: `${dict[lang].legalPages[page]} | Pitagora`,
    alternates: alternates(lang, `/${page}`),
    robots: { index: false }, // until the approved text is in place
  };
}

export async function LegalPage({ params, page }: LegalProps & { page: Page }) {
  const lang = (await params).lang as Lang;
  const t = dict[lang].legalPages;
  return (
    <Shell lang={lang} path={`/${page}`}>
      <div className="wrap grid-345 py-24 lg:py-40">
        <h1 className="text-title lg:col-span-9">{t[page]}</h1>
        <div className="mt-10 max-w-[34rem] space-y-6 text-xl lg:col-span-5 lg:col-start-4">
          <p>{t.pending}</p>
          <p>
            {t.questions} <a className="link break-words" href={`mailto:${company.email}`}>{company.email}</a>.
          </p>
          <p><Link className="link" href={href(lang)} prefetch={false}>{t.back}</Link></p>
        </div>
      </div>
    </Shell>
  );
}
