// Clearly-labelled DEMO data, used only while FOOTBALL_DATA_TOKEN is not set. Players are fictional.
const DAY = 864e5;
export const dayOf = (t: number) => Math.floor(t / DAY);
const rnd = (n: number) => { const x = Math.sin(n * 9301 + 49297) * 233280; return x - Math.floor(x); };
const hue = (s: string) => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 360; return h; };
export const crest = (n: string) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'><rect width='40' height='40' rx='10' fill='hsl(${hue(n)},55%,32%)'/><text x='20' y='26' font-size='14' font-weight='700' text-anchor='middle' fill='#fff' font-family='sans-serif'>${n.slice(0, 3).toUpperCase()}</text></svg>`)}`;
const L: [number, string, string, string[]][] = [
  [2021, "Premier League", "England", ["Arsenal", "Chelsea", "Liverpool", "Man City", "Man United", "Tottenham"]],
  [2014, "LaLiga", "Spain", ["Barcelona", "Real Madrid", "Atlético", "Sevilla", "Valencia", "Villarreal"]],
  [2002, "Bundesliga", "Germany", ["Bayern", "Dortmund", "Leverkusen", "Leipzig", "Frankfurt", "Stuttgart"]],
  [2019, "Serie A", "Italy", ["Inter", "Milan", "Juventus", "Napoli", "Roma", "Lazio"]],
  [2015, "Ligue 1", "France", ["PSG", "Marseille", "Lyon", "Monaco", "Lille", "Nice"]],
  [2001, "Champions League", "Europe", ["Porto", "Benfica", "Ajax", "Celtic", "Galatasaray", "Dinamo Zagreb"]],
];
export const leagues = () => L.map(([id, name, area]) => ({ id, name, area: { name: area }, emblem: crest(name) }));
export const teams = () => L.flatMap(([lid, name, area, ts]) => ts.map((n, i) => ({ id: lid * 10 + i, name: n, shortName: n, crest: crest(n), lid, league: name, country: area })));
export const team = (id: number) => teams().find(t => t.id === id);
export const league = (id: number) => leagues().find(l => l.id === id);

export function matchesOn(day: number) {
  const now = Date.now(); const out: any[] = [];
  L.forEach(([lid, name, area, ts], li) => {
    const ord = [0, 1, 2, 3, 4, 5].sort((a, b) => rnd(day * 7 + li * 13 + a) - rnd(day * 7 + li * 13 + b));
    for (let i = 0; i < 3; i++) {
      const id = day * 100 + li * 10 + i, kick = day * DAY + [13, 16, 19][(i + li) % 3] * 36e5, el = (now - kick) / 6e4;
      const fh = Math.floor(rnd(id) * 4), fa = Math.floor(rnd(id + 1) * 3);
      let status = "TIMED", minute: number | undefined, sh: number | null = null, sa: number | null = null;
      if (el > 115) { status = "FINISHED"; sh = fh; sa = fa; }
      else if (el >= 0) {
        status = el >= 47 && el < 62 ? "PAUSED" : "IN_PLAY";
        minute = el < 47 ? Math.floor(el) + 1 : el < 62 ? 45 : Math.min(90, Math.floor(el) - 15);
        const f = Math.min(1, minute / 90); sh = Math.floor(fh * f); sa = Math.floor(fa * f);
      }
      const h = ts[ord[i * 2]], a = ts[ord[i * 2 + 1]];
      out.push({ id, utcDate: new Date(kick).toISOString(), status, minute,
        competition: { id: lid, name, area: { name: area }, emblem: crest(name) },
        homeTeam: { id: lid * 10 + ord[i * 2], name: h, shortName: h, crest: crest(h) },
        awayTeam: { id: lid * 10 + ord[i * 2 + 1], name: a, shortName: a, crest: crest(a) },
        score: { fullTime: { home: sh, away: sa } } });
    }
  });
  return out;
}
export const span = (a: number, b: number) => { let m: any[] = []; for (let d = a; d <= b; d++) m = m.concat(matchesOn(d)); return m; };
export const range = (from: string, to: string) => span(dayOf(Date.parse(from)), dayOf(Date.parse(to)));
export const matchById = (id: number) => matchesOn(Math.floor(id / 100)).find(m => m.id === id);

export function standings(lid: number) {
  const ts = teams().filter(t => t.lid === lid);
  return ts.map(t => { const w = 2 + Math.floor(rnd(t.id) * 8), d = Math.floor(rnd(t.id + 5) * 4), l = Math.floor(rnd(t.id + 9) * 5);
    const gf = w * 2 + d + Math.floor(rnd(t.id + 2) * 6), ga = l * 2 + d + 3 + Math.floor(rnd(t.id + 3) * 5);
    return { team: t, played: w + d + l, won: w, draw: d, lost: l, gf, ga, gd: gf - ga, pts: w * 3 + d }; })
    .sort((a, b) => b.pts - a.pts || b.gd - a.gd).map((r, i) => ({ ...r, pos: i + 1 }));
}
const F = ["Luca", "Mateo", "Jonas", "Idris", "Tomás", "Kofi", "Rafael", "Elias", "Niko", "Samir"];
const S = ["Varga", "Okafor", "Lindqvist", "Moretti", "Duarte", "Haas", "Petrov", "Silva", "Brandt", "Keita"];
const POS = ["GK", "DF", "DF", "DF", "MF", "MF", "FW", "FW"], NUM = [1, 4, 5, 6, 8, 10, 9, 11];
export const players = (tid: number) => POS.map((pos, k) => { const id = tid * 100 + k, t = team(tid)!;
  return { id, teamId: tid, team: t.name, crest: t.crest, name: `${F[Math.floor(rnd(id + 4) * 10)]} ${S[Math.floor(rnd(id + 8) * 10)]}`, pos, number: NUM[k],
    age: 19 + Math.floor(rnd(id + 2) * 16), nat: ["England", "Spain", "Germany", "Italy", "France", "Brazil"][Math.floor(rnd(id + 6) * 6)],
    apps: 12 + Math.floor(rnd(id + 7) * 5), minutes: 900 + Math.floor(rnd(id + 11) * 500),
    goals: pos === "FW" ? 3 + Math.floor(rnd(id) * 12) : pos === "MF" ? Math.floor(rnd(id) * 6) : pos === "DF" ? Math.floor(rnd(id) * 3) : 0,
    assists: Math.floor(rnd(id + 3) * (pos === "FW" || pos === "MF" ? 8 : 3)), yellow: Math.floor(rnd(id + 9) * 5), red: rnd(id + 10) > .9 ? 1 : 0,
    cleanSheets: pos === "GK" ? 3 + Math.floor(rnd(id + 12) * 6) : 0 }; });
export const allPlayers = () => teams().flatMap(t => players(t.id));
export const player = (id: number) => players(Math.floor(id / 100)).find(p => p.id === id);

export function matchDetail(m: any) {
  const s = m.score.fullTime; if (s.home === null) return { events: [], stats: [] };
  const max = m.minute ?? 90, ev: any[] = [];
  ([["home", s.home], ["away", s.away]] as const).forEach(([side, n]) => {
    const pl = players(side === "home" ? m.homeTeam.id : m.awayTeam.id).filter(p => p.pos === "FW" || p.pos === "MF");
    for (let k = 0; k < n; k++) ev.push({ min: 1 + Math.floor(rnd(m.id * 3 + k + (side === "home" ? 0 : 50)) * (max - 1)), type: "Goal", side, player: pl[Math.floor(rnd(m.id + k) * pl.length)].name });
    if (rnd(m.id + (side === "home" ? 7 : 8)) > .4) ev.push({ min: 1 + Math.floor(rnd(m.id + 9) * (max - 1)), type: "Yellow card", side, player: pl[0].name });
  });
  const ph = 40 + Math.floor(rnd(m.id + 20) * 20), sh = 5 + Math.floor(rnd(m.id + 21) * 10), sa = 4 + Math.floor(rnd(m.id + 22) * 9);
  return { events: ev.sort((a, b) => a.min - b.min), stats: [
    { label: "Possession %", h: ph, a: 100 - ph }, { label: "Shots", h: sh, a: sa },
    { label: "Shots on target", h: Math.min(sh, s.home + 2), a: Math.min(sa, s.away + 2) },
    { label: "Corners", h: 2 + Math.floor(rnd(m.id + 23) * 7), a: 2 + Math.floor(rnd(m.id + 24) * 6) },
    { label: "Fouls", h: 7 + Math.floor(rnd(m.id + 25) * 8), a: 7 + Math.floor(rnd(m.id + 26) * 8) }] };
}
