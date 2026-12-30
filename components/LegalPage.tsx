import type { Metadata } from "next";
import Link from "next/link";
import { alternates, company, t as dict } from "@/locales";
import { Shell } from "./Shell";

type Page = "privacy" | "cookie";

export const legalMetadata = (page: Page): Metadata => ({
  title: `${dict.legalPages[page]} | Pitagora`,
  alternates: alternates(`/${page}`),
  robots: { index: false }, // until the approved text is in place
});

export function LegalPage({ page }: { page: Page }) {
  const t = dict.legalPages;
  return (
    <Shell path={`/${page}`}>
      <div className="wrap grid-345 py-24 lg:py-40">
        <h1 className="text-title lg:col-span-9">{t[page]}</h1>
        <div className="mt-10 max-w-[34rem] space-y-6 text-xl lg:col-span-5 lg:col-start-4">
          <p>{t.pending}</p>
          <p>
            {t.questions} <a className="link break-words" href={`mailto:${company.email}`}>{company.email}</a>.
          </p>
          <p><Link className="link" href="/" prefetch={false}>{t.back}</Link></p>
        </div>
      </div>
    </Shell>
  );
}
