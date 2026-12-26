import type { MetadataRoute } from "next";
import { href, langs, site } from "@/locales";

export default (): MetadataRoute.Sitemap =>
  langs.map((lang) => ({
    url: new URL(href(lang), site).href,
    alternates: { languages: { it: `${site}/`, en: `${site}/en` } },
  }));
