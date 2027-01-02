import type { Metadata } from "next";
import { StageLoader } from "@/components/stage/StageLoader";
import { Shell } from "@/components/Shell";
import { Contact } from "@/components/scenes/Contact";
import { Flight } from "@/components/scenes/Flight";
import { Founder } from "@/components/scenes/Founder";
import { Gateway } from "@/components/scenes/Gateway";
import { Hero } from "@/components/scenes/Hero";
import { Partners } from "@/components/scenes/Partners";
import { Programmes } from "@/components/scenes/Programmes";
import { Sectors } from "@/components/scenes/Sectors";
import { Theorem } from "@/components/scenes/Theorem";
import { alternates, t } from "@/locales";

export const metadata: Metadata = { alternates: alternates() };

export default function Page() {
  return (
    <Shell>
      <StageLoader />
      <Hero t={t.hero} />
      <Theorem t={t.theorem} />
      <Gateway t={t.gateway} />
      <Flight t={t.flight} />
      <Programmes t={t.programmes} />
      <Sectors t={t.sectors} />
      <Partners t={t.partners} names={t.sectors.names} />
      <Founder t={t.founder} />
      <Contact />
    </Shell>
  );
}
