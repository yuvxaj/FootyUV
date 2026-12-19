import { NextRequest, NextResponse } from "next/server";
// Looks up a player photo on TheSportsDB (free key). Only returns a photo when the club name matches, so we never show the wrong person.
const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\b(fc|cf|afc|sc|ac|club|the)\b/g, "").replace(/[^a-z0-9]/g, "");
export async function GET(req: NextRequest) {
  const p = req.nextUrl.searchParams, name = (p.get("name") ?? "").trim(), team = norm(p.get("team") ?? "");
  if (name.length < 3 || !team) return NextResponse.json({ url: null });
  try {
    const r = await fetch(`https://www.thesportsdb.com/api/v1/json/3/searchplayers.php?p=${encodeURIComponent(name)}`, { next: { revalidate: 86400 } });
    if (!r.ok) return NextResponse.json({ url: null });
    const list: any[] = (await r.json())?.player ?? [];
    const hit = list.find(x => x.strSport === "Soccer" && x.strTeam && (norm(x.strTeam).includes(team) || team.includes(norm(x.strTeam))));
    return NextResponse.json({ url: hit?.strCutout || hit?.strThumb || null });
  } catch { return NextResponse.json({ url: null }); }
}
