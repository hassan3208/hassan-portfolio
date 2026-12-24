import { portfolio } from "@/lib/content";
import { allowsEmbedding } from "@/lib/embed";

/** Tells the hover preview whether a project's live site can be framed. Only checks links saved in the portfolio. */
export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const url = portfolio.projects.find((p) => p.slug === slug)?.liveUrl;
  if (!url) return Response.json({ embed: false }, { status: 404 });

  let embed = false;
  try {
    const site = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(6000) });
    void site.body?.cancel();
    // An https page cannot show an http frame.
    embed = site.ok && site.url.startsWith("https://") && allowsEmbedding(site.headers);
  } catch {
    // Unreachable right now: keep the normal cover.
  }
  return Response.json({ embed }, { headers: { "Cache-Control": `public, s-maxage=${embed ? 86400 : 600}` } });
}
