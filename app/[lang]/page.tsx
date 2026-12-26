import type { Metadata } from "next";
import { StageLoader } from "@/components/stage/StageLoader";
import { Shell } from "@/components/Shell";
import { Contact } from "@/components/scenes/Contact";
import { Flight } from "@/components/scenes/Flight";
import { Gateway } from "@/components/scenes/Gateway";
import { Hero } from "@/components/scenes/Hero";
import { Partners } from "@/components/scenes/Partners";
import { Programmes } from "@/components/scenes/Programmes";
import { Sectors } from "@/components/scenes/Sectors";
import { Theorem } from "@/components/scenes/Theorem";
import { dict, type Lang } from "@/locales";
import { alternates } from "@/locales/alternates";

type Props = { params: Promise<{ lang: string }> };

export const generateMetadata = async ({ params }: Props): Promise<Metadata> => ({
  alternates: alternates((await params).lang as Lang),
});

export default async function Page({ params }: Props) {
  const lang = (await params).lang as Lang;
  const t = dict[lang];
  return (
    <Shell lang={lang}>
      <StageLoader />
      <Hero t={t.hero} />
      <Theorem t={t.theorem} />
      <Gateway t={t.gateway} />
      <Flight t={t.flight} />
      <Programmes t={t.programmes} />
      <Sectors t={t.sectors} />
      <Partners t={t.partners} />
      <Contact t={t} lang={lang} />
    </Shell>
  );
}
