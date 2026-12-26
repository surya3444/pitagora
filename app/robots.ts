import type { MetadataRoute } from "next";
import { site } from "@/locales";

export default (): MetadataRoute.Robots => ({ rules: { userAgent: "*", allow: "/" }, sitemap: `${site}/sitemap.xml` });
