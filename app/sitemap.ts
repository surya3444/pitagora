import type { MetadataRoute } from "next";
import { alternates, site } from "@/locales";

export default (): MetadataRoute.Sitemap => [{ url: `${site}/`, alternates: { languages: alternates().languages } }];
