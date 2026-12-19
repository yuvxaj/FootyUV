// football-data.org v4 adapter. Normalises responses to the same shapes the pages already use. Server-side only.
const BASE = "https://api.football-data.org/v4", TOP = [2021, 2014, 2002, 2019, 2015, 2001], LIVE = ["IN_PLAY", "PAUSED", "LIVE"];
class PErr extends Error { constructor(m: string, public status: number) { super(m); } }
async function fd(path: string, ttl: number): Promise<any> {
  const r = await fetch(BASE + path, { headers: { "X-Auth-Token": process.env.FOOTBALL_DATA_TOKEN!.trim() }, next: { revalidate: ttl } });
  if (r.status === 429) throw new PErr("Rate limit reached (free plan: 10 requests/min). Try again shortly.", 429);
  if (r.status === 403) throw new PErr("This isn't included in your football-data.org plan.", 403);
  if (r.status === 404) throw new PErr("Not found.", 404);
  if (!r.ok) throw new PErr(`Football provider returned ${r.status}.`, 502);
  return r.json();
}
const soft = (p: Promise<any>) => p.catch(() => null);
const day = (n: number) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);
const short = (t: any) => ({ id: t.id, name: t.shortName || t.name, crest: t.crest });
const age = (d?: string) => d ? Math.floor((Date.now() - Date.parse(d)) / 315576e5) : null;
const tbl = (st: any) => (st?.standings ?? []).filter((s: any) => s.type === "TOTAL").flatMap((s: any) => s.table).map((r: any) => ({ pos: r.position, team: short(r.team), played: r.playedGames, won: r.won, draw: r.draw, lost: r.lost, gf: r.goalsFor, ga: r.goalsAgainst, gd: r.goalDifference, pts: r.points }));
const split = (ms: any[]) => ({ fixtures: ms.filter(m => ["TIMED", "SCHEDULED"].includes(m.status)), results: ms.filter(m => m.status === "FINISHED").reverse() });

async function index() {
  const cs = await soft(fd("/competitions", 86400));
  const leagues = (cs?.competitions ?? []).map((c: any) => ({ id: c.id, name: c.name, area: { name: c.area?.name ?? "" }, emblem: c.emblem }));
  const tl = await Promise.all(TOP.map(c => soft(fd(`/competitions/${c}/teams`, 86400))));
  const seen = new Map<number, any>();
  tl.forEach((r, i) => (r?.teams ?? []).forEach((x: any) => { if (!seen.has(x.id)) seen.set(x.id, { id: x.id, name: x.shortName || x.name, crest: x.crest, league: r.competition?.name ?? "", lid: TOP[i] }); }));
  return { leagues, teams: [...seen.values()] };
}

export async function handle(t: string, id: number, q: string): Promise<any> {
  if (t === "catalog") return index();
  if (t === "search") {
    const s = q.toLowerCase().trim(), has = (x: string) => x.toLowerCase().includes(s), { leagues, teams } = await index(), r: any[] = [];
    leagues.filter((l: any) => has(l.name)).forEach((l: any) => r.push({ type: "League", name: l.name, sub: l.area.name, img: l.emblem, href: `/league/${l.id}` }));
    teams.filter((x: any) => has(x.name)).forEach((x: any) => r.push({ type: "Team", name: x.name, sub: x.league, img: x.crest, href: `/team/${x.id}` }));
    const fx = await soft(fd(`/matches?dateFrom=${day(0)}&dateTo=${day(3)}`, 120));
    (fx?.matches ?? []).filter((m: any) => has(m.homeTeam.name) || has(m.awayTeam.name)).slice(0, 3).forEach((m: any) =>
      r.push({ type: "Fixture", name: `${m.homeTeam.shortName || m.homeTeam.name} v ${m.awayTeam.shortName || m.awayTeam.name}`, sub: new Date(m.utcDate).toLocaleDateString(), img: m.competition.emblem, href: `/match/${m.id}` }));
    return { results: r.slice(0, 12) };
  }
  if (t === "league") {
    const [c, st, sc, ms] = await Promise.all([fd(`/competitions/${id}`, 3600), fd(`/competitions/${id}/standings`, 300),
      soft(fd(`/competitions/${id}/scorers?limit=10`, 600)), soft(fd(`/competitions/${id}/matches?dateFrom=${day(-7)}&dateTo=${day(7)}`, 120))]);
    const sc2 = (sc?.scorers ?? []).map((s: any) => ({ id: s.player.id, name: s.player.name, team: s.team.shortName || s.team.name, crest: s.team.crest, goals: s.goals ?? 0, assists: s.assists ?? 0 }));
    return { league: { id: c.id, name: c.name, area: { name: c.area?.name ?? "" }, emblem: c.emblem }, standings: tbl(st), scorers: sc2,
      assists: sc2.filter((p: any) => p.assists > 0).sort((a: any, b: any) => b.assists - a.assists), cleanSheets: [], appearances: [], ...split(ms?.matches ?? []) };
  }
  if (t === "team") {
    const x = await fd(`/teams/${id}`, 3600), comp = (x.runningCompetitions ?? []).find((c: any) => c.type === "LEAGUE") ?? (x.runningCompetitions ?? [])[0];
    const [ms, st] = await Promise.all([soft(fd(`/teams/${id}/matches?dateFrom=${day(-30)}&dateTo=${day(30)}`, 120)), comp ? soft(fd(`/competitions/${comp.id}/standings`, 300)) : null]);
    const table = tbl(st), all = ms?.matches ?? [];
    return { team: { id: x.id, name: x.shortName || x.name, crest: x.crest, country: x.area?.name ?? "", league: comp?.name, lid: comp?.id, venue: x.venue, coach: x.coach?.name },
      league: comp ? { id: comp.id, name: comp.name, area: { name: comp.type === "LEAGUE" ? x.area?.name ?? "" : "Europe" } } : null,
      squad: (x.squad ?? []).map((p: any) => ({ id: p.id, name: p.name, pos: p.position ?? "", nat: p.nationality, number: null })),
      standing: table.find((r: any) => r.team.id === id) ?? null, table, ...split(all), live: all.filter((m: any) => LIVE.includes(m.status)) };
  }
  if (t === "player") {
    const [p, ms] = await Promise.all([fd(`/persons/${id}`, 3600), soft(fd(`/persons/${id}/matches?limit=10`, 300))]), ct = p.currentTeam ?? {};
    return { player: { id: p.id, name: p.name, pos: p.position ?? "", number: p.shirtNumber, age: age(p.dateOfBirth), nat: p.nationality, teamId: ct.id, team: ct.shortName || ct.name || "", crest: ct.crest,
      apps: null, goals: null, assists: null, minutes: null, yellow: null, red: null, cleanSheets: null }, results: (ms?.matches ?? []).filter((m: any) => m.status === "FINISHED").reverse() };
  }
  if (t === "match") {
    const [m, h] = await Promise.all([fd(`/matches/${id}`, 30), soft(fd(`/matches/${id}/head2head?limit=5`, 3600))]), side = (tid: number) => tid === m.homeTeam.id ? "home" : "away";
    const events = [...(m.goals ?? []).map((g: any) => ({ min: g.minute, type: "Goal", side: side(g.team.id), player: g.scorer?.name ?? "" })),
      ...(m.bookings ?? []).map((b: any) => ({ min: b.minute, type: b.card === "RED" ? "Red card" : "Yellow card", side: side(b.team.id), player: b.player?.name ?? "" })),
      ...(m.substitutions ?? []).map((s: any) => ({ min: s.minute, type: "Substitution", side: side(s.team.id), player: `${s.playerIn?.name} for ${s.playerOut?.name}` }))].sort((a, b) => a.min - b.min);
    const hs = m.homeTeam.statistics, as = m.awayTeam.statistics;
    const K: [string, string][] = [["ball_possession", "Possession %"], ["shots", "Shots"], ["shots_on_goal", "Shots on target"], ["corner_kicks", "Corners"], ["fouls", "Fouls"]];
    const stats = hs && as ? K.filter(([k]) => hs[k] != null && as[k] != null).map(([k, l]) => ({ label: l, h: hs[k], a: as[k] })) : [];
    const lu = (x: any) => (x.lineup ?? []).map((p: any) => ({ id: p.id, name: p.name, pos: p.position, number: p.shirtNumber }));
    return { match: m, events, stats, home: lu(m.homeTeam), away: lu(m.awayTeam), info: { venue: m.venue, referee: m.referees?.[0]?.name }, h2h: h?.matches ?? [] };
  }
  throw new PErr("Unknown request.", 400);
}
