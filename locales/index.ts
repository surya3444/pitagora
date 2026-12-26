import it from "./it";
import en from "./en";

export type Dict = typeof it;
export type Lang = "it" | "en";
export type PartnerType = keyof Dict["partners"]["types"];

export const langs: Lang[] = ["it", "en"];
export const dict: Record<Lang, Dict> = { it, en };
/** Public path: Italian has no prefix. */
export const href = (lang: Lang, path = "") => (lang === "it" ? path || "/" : `/en${path}`);

export const site = "https://www.pitagoraculturaeformazione.com";
export const company = {
  name: "Pitagora Cultura & Formazione S.r.l.",
  street: "Via Philips 12",
  city: "20900 Monza (MB)",
  phone: "+39 346 622 4197",
  email: "pitagoraculturaeformazionesrl@gmail.com",
  pec: "pitagoraculturaeformazionesrl@pec.it",
  vat: "IT11674150963",
  rea: "MB-2662694",
};
