import it from "./it";
import en from "./en";

export type Dict = typeof it;
export type Lang = "it" | "en";

/** One language per build, each on its own domain: `npm run build:it` or `npm run build:en`. */
export const lang: Lang = process.env.NEXT_PUBLIC_LANG === "en" ? "en" : "it";
export const other: Lang = lang === "it" ? "en" : "it";
export const t: Dict = { it, en }[lang];

export const sites: Record<Lang, string> = { it: "https://pitagoraitalia.com", en: "https://pitagoraindia.com" };
export const site = sites[lang];
/** Canonical and hreflang links. Both sites have the same paths. */
export const alternates = (path = "/") => ({
  canonical: site + path,
  languages: { it: sites.it + path, en: sites.en + path, "x-default": sites.it + path },
});

export const company = {
  name: "Pitagora Cultura & Formazione S.r.l.",
  street: "Via Trento, 57",
  city: "71121 Foggia",
  phones: ["+39 346 622 4197", "+39 389 218 8389"],
  emails: ["contact@pitagoraitalia.com", "contact@pitagoraindia.com"],
  /** This site's own address, where only one fits. */
  email: `contact@${new URL(site).hostname}`,
  pec: "pitagoraculturaeformazionesrl@pec.it",
  vat: "IT11674150963",
  rea: "MB-2662694",
};
