import { href, type Lang } from ".";

export const alternates = (lang: Lang, path = "") => ({
  canonical: href(lang, path),
  languages: { it: href("it", path), en: href("en", path), "x-default": href("it", path) },
});
