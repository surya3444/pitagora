import type { Metadata, Viewport } from "next";
import { company, lang, site, t } from "@/locales";
import { introScript } from "@/components/intro";
import { fonts } from "./fonts";
import "./globals.css";

export const viewport: Viewport = { themeColor: "#ffffff" };

const { title, description } = t.meta;
export const metadata: Metadata = {
  metadataBase: new URL(site),
  title,
  description,
  openGraph: { title, description, siteName: "Pitagora Cultura & Formazione", type: "website", locale: lang === "it" ? "it_IT" : "en_GB", url: "/" },
};

const organisation = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: company.name,
  url: site,
  logo: `${site}/pitagora-mark.svg`,
  foundingDate: "2021",
  email: company.emails,
  telephone: company.phones,
  vatID: company.vat,
  address: { "@type": "PostalAddress", streetAddress: company.street, postalCode: "71121", addressLocality: "Foggia", addressRegion: "FG", addressCountry: "IT" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang={lang} className={fonts} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: introScript }} />
      </head>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organisation) }} />
        {children}
      </body>
    </html>
  );
}
