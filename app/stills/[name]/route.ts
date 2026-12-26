import { stills, type StillName } from "@/formations/stills";

export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(stills).map((name) => ({ name: `${name}.svg` }));

export async function GET(_: Request, { params }: { params: Promise<{ name: string }> }) {
  const name = (await params).name.replace(".svg", "") as StillName;
  return new Response(stills[name].svg, { headers: { "Content-Type": "image/svg+xml" } });
}
