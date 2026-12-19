import { NextRequest, NextResponse } from "next/server";
import * as D from "@/lib/demo";
import * as P from "@/lib/provider";
export const dynamic = "force-dynamic";
// One entry point for league/team/player/match/search data. Demo-backed until a provider token is added.
export async function GET(req: NextRequest) {
  const p = req.nextUrl.searchParams, t = p.get("t"), id = Number(p.get("id")), J = (x: any, s = 200) => NextResponse.json(x, { status: s });
  const today = D.dayOf(Date.now()), nf = () => J({ error: "Not found." }, 404);
  if (t === "status") {
    const tok = process.env.FOOTBALL_DATA_TOKEN, body: any = { demo: !tok?.trim() };
    // ?debug=1 reports presence only (never values) so deploy/env problems can be diagnosed from the live site.
    if (p.get("debug")) Object.assign(body, { tokenPresent: tok !== undefined, tokenLength: tok?.length ?? 0, tokenHasEdgeWhitespace: !!tok && tok !== tok.trim(),
      supabaseUrlPresent: !!process.env.NEXT_PUBLIC_SUPABASE_URL, netlify: !!process.env.NETLIFY, context: process.env.CONTEXT ?? null, node: process.version });
    return NextResponse.json(body, { headers: { "Cache-Control": "no-store" } });
  }
  if (process.env.FOOTBALL_DATA_TOKEN?.trim() && t) { try { return J(await P.handle(t, id, p.get("q") ?? "")); } catch (e: any) { return J({ error: e.message }, e.status ?? 502); } }
  if (t === "catalog") return J({ leagues: D.leagues(), teams: D.teams() });
  if (t === "search") {
    const q = (p.get("q") ?? "").toLowerCase().trim(), has = (s: string) => s.toLowerCase().includes(q), r: any[] = [];
    D.leagues().filter(l => has(l.name)).forEach(l => r.push({ type: "League", name: l.name, sub: l.area.name, img: l.emblem, href: `/league/${l.id}` }));
    D.teams().filter(x => has(x.name)).forEach(x => r.push({ type: "Team", name: x.name, sub: x.league, img: x.crest, href: `/team/${x.id}` }));
    D.allPlayers().filter(x => has(x.name)).slice(0, 4).forEach(x => r.push({ type: "Player", name: x.name, sub: x.team, img: x.crest, href: `/player/${x.id}` }));
    D.span(today, today + 3).filter(m => has(m.homeTeam.name) || has(m.awayTeam.name)).slice(0, 3).forEach(m => r.push({ type: "Fixture", name: `${m.homeTeam.name} v ${m.awayTeam.name}`, sub: new Date(m.utcDate).toLocaleDateString(), img: m.competition.emblem, href: `/match/${m.id}` }));
    return J({ results: r.slice(0, 12) });
  }
  if (t === "league") { const l = D.league(id); if (!l) return nf();
    const pl = D.teams().filter(x => x.lid === id).flatMap(x => D.players(x.id)), ms = D.span(today - 7, today + 7).filter(m => m.competition.id === id);
    return J({ league: l, standings: D.standings(id), scorers: [...pl].sort((a, b) => b.goals - a.goals).slice(0, 10), assists: [...pl].sort((a, b) => b.assists - a.assists).slice(0, 10),
      cleanSheets: [...pl].sort((a, b) => b.cleanSheets - a.cleanSheets).slice(0, 5), appearances: [...pl].sort((a, b) => b.apps - a.apps).slice(0, 5),
      fixtures: ms.filter(m => m.status === "TIMED"), results: ms.filter(m => m.status === "FINISHED").reverse() }); }
  if (t === "team") { const x = D.team(id); if (!x) return nf();
    const ms = D.span(today - 10, today + 10).filter(m => m.homeTeam.id === id || m.awayTeam.id === id), st = D.standings(x.lid).find(r => r.team.id === id);
    return J({ team: x, league: D.league(x.lid), squad: D.players(id), standing: st, table: D.standings(x.lid), fixtures: ms.filter(m => m.status === "TIMED"), results: ms.filter(m => m.status === "FINISHED").reverse(), live: ms.filter(m => m.status === "IN_PLAY" || m.status === "PAUSED") }); }
  if (t === "player") { const x = D.player(id); if (!x) return nf();
    return J({ player: x, results: D.span(today - 10, today).filter(m => m.status === "FINISHED" && (m.homeTeam.id === x.teamId || m.awayTeam.id === x.teamId)).reverse() }); }
  if (t === "match") { const m = D.matchById(id); if (!m) return nf();
    return J({ match: m, ...D.matchDetail(m), home: D.players(m.homeTeam.id), away: D.players(m.awayTeam.id) }); }
  return J({ error: "Unknown request." }, 400);
}
