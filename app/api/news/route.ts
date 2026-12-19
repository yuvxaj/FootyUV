import { NextResponse } from "next/server";

const FEEDS = [
  "https://feeds.bbci.co.uk/sport/football/rss.xml",
  "https://feeds.bbci.co.uk/sport/football/premier-league/rss.xml",
  "https://feeds.bbci.co.uk/sport/football/european/rss.xml",
  "https://feeds.bbci.co.uk/sport/football/champions-league/rss.xml",
];
const clean = (s: string) => s
  .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
  .replace(/<[^>]+>/g, " ")
  .replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'")
  .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
  .replace(/\s+/g, " ").trim();
const tag = (s: string, name: string) => {
  const m = s.match(new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`, "i"));
  return m ? clean(m[1]) : "";
};
const attr = (tagText: string, name: string) =>
  tagText.match(new RegExp(`${name}=["']([^"']+)["']`, "i"))?.[1] ?? "";
const image = (s: string) => {
  // Prefer the largest media rendition advertised by the feed.
  const mediaTags = [...s.matchAll(/<(?:media:content|media:thumbnail|enclosure)\b[^>]*>/gi)].map(m => m[0]);
  const mediaCandidates = mediaTags
    .map(t => ({ url: attr(t, "url"), width: Number(attr(t, "width")) || 0 }))
    .filter(x => x.url && /^https?:\/\//i.test(x.url))
    .sort((a, b) => b.width - a.width);
  const htmlImage = s.match(/<img\b[^>]*>/i)?.[0] ?? "";
  const htmlUrl = attr(htmlImage, "src") || attr(htmlImage, "data-src");
  let url = mediaCandidates[0]?.url || htmlUrl;
  if (!url) return "";
  // BBC's image CDN supports width-based renditions; request a sharper card image.
  if (/ichef\.bbci\.co\.uk/i.test(url)) {
    url = url.replace(/\/standard\/(?:\d+\/)?/i, "/standard/1200/");
  }
  return url;
};
export async function GET() {
  try {
    const feeds = await Promise.all(FEEDS.map(async url => {
      const r = await fetch(url, { next: { revalidate: 300 } });
      if (!r.ok) return "";
      return r.text();
    }));
    const items = feeds.flatMap(xml => xml.split("<item>").slice(1).map(item => ({
      title: tag(item, "title"),
      link: tag(item, "link"),
      published: tag(item, "pubDate"),
      summary: tag(item, "description") || tag(item, "content:encoded"),
      image: image(item),
      source: "BBC Sport",
    }))).filter(x => x.title && x.link);
    const unique = [...new Map(items.map(x => [x.link, x])).values()]
      .sort((a, b) => Date.parse(b.published || "") - Date.parse(a.published || ""))
      .slice(0, 60);
    if (!unique.length) throw new Error("No headlines returned");
    return NextResponse.json({ items: unique, updatedAt: new Date().toISOString() });
  } catch {
    return NextResponse.json({ error: "Football news is temporarily unavailable. Please refresh in a moment." }, { status: 502 });
  }
}
