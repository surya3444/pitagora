import type { Metadata } from "next";
import { Logo } from "@/components/Logo";
import { Still } from "@/components/Still";
import { fonts } from "./fonts";
import "./globals.css";

export const metadata: Metadata = { title: "404 | Pitagora Cultura & Formazione" };

// Unmatched addresses carry no language, so this page speaks both.
export default function NotFound() {
  return (
    <html lang="it" className={fonts}>
      <body>
        <main className="wrap grid-345 min-h-svh content-center items-center gap-y-10 py-12">
          <a href="/" className="w-56 lg:col-span-12"><Logo title="Pitagora Cultura & Formazione" /></a>
          <div className="lg:col-span-5">
            <h1 className="text-title">Questa porta non esiste.</h1>
            <p className="mt-6 text-xl"><a className="link" href="/">Torna alla pagina iniziale</a></p>
            <div lang="en" className="mt-10">
              <p className="font-display text-2xl font-semibold text-ink">This gateway does not exist.</p>
              <p className="mt-2 text-xl"><a className="link" href="/en">Back to the home page</a></p>
            </div>
          </div>
          <Still name="cube" className="w-full max-w-md lg:col-span-5 lg:col-start-8" />
        </main>
      </body>
    </html>
  );
}
