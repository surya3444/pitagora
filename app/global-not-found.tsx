import type { Metadata } from "next";
import { Logo } from "@/components/Logo";
import { Still } from "@/components/Still";
import { lang, t } from "@/locales";
import { fonts } from "./fonts";
import "./globals.css";

export const metadata: Metadata = { title: "404 | Pitagora Cultura & Formazione" };

export default function NotFound() {
  return (
    <html lang={lang} className={fonts}>
      <body>
        <main className="wrap grid-345 min-h-svh content-center items-center gap-y-10 py-12">
          <a href="/" className="w-56 lg:col-span-12"><Logo title="Pitagora Cultura & Formazione" /></a>
          <div className="lg:col-span-5">
            <h1 className="text-title">{t.notFound}</h1>
            <p className="mt-6 text-xl"><a className="link" href="/">{t.legalPages.back}</a></p>
          </div>
          <Still name="cube" className="w-full max-w-md lg:col-span-5 lg:col-start-8" />
        </main>
      </body>
    </html>
  );
}
