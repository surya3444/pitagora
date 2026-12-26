import type { Metadata, Viewport } from "next";
import { company, dict, href, langs, site, type Lang } from "@/locales";
import { introScript } from "@/components/intro";
import { fonts } from "../fonts";
import "../globals.css";

type Props = { params: Promise<{ lang: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => langs.map((lang) => ({ lang }));
export const viewport: Viewport = { themeColor: "#ffffff" };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = (await params).lang as Lang;
  const { title, description } = dict[lang].meta;
  return {
    metadataBase: new URL(site),
    title,
    description,
    openGraph: { title, description, siteName: "Pitagora Cultura & Formazione", type: "website", locale: lang === "it" ? "it_IT" : "en_GB", url: href(lang) },
  };
}

const organisation = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: company.name,
  url: site,
  logo: `${site}/pitagora-mark.svg`,
  foundingDate: "2021",
  email: company.email,
  telephone: company.phone,
  vatID: company.vat,
  address: { "@type": "PostalAddress", streetAddress: company.street, postalCode: "20900", addressLocality: "Monza", addressRegion: "MB", addressCountry: "IT" },
};

export default async function Layout({ children, params }: Props & { children: React.ReactNode }) {
  const lang = (await params).lang as Lang;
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
