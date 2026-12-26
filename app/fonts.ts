import { Montserrat, Source_Sans_3 } from "next/font/google";

// Downloaded at build time and served from our own domain. `subsets` only picks what is
// preloaded: Latin Extended ships too, and the browser fetches it when a page needs it.
const montserrat = Montserrat({ subsets: ["latin"], weight: "600", variable: "--font-montserrat" });
const sourceSans = Source_Sans_3({ subsets: ["latin"], variable: "--font-source-sans" });

export const fonts = `${montserrat.variable} ${sourceSans.variable}`;
