"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useFollows } from "@/lib/client";
import CompetitionMark from "@/components/CompetitionMark";
import { useEffect, useMemo, useState, useCallback } from "react";

type Team = { id: number; name: string; shortName?: string; crest?: string };
type Match = { id: number; utcDate: string; status: string; minute?: number; competition: { id: number; name: string; emblem?: string; area?: { name: string } };
  homeTeam: Team; awayTeam: Team; score: { fullTime: { home: number | null; away: number | null } } };
type News = { title: string; link: string; published: string; image: string; source: string };

const LIVE = ["IN_PLAY", "PAUSED", "LIVE"];
const OFF: Record<string, string> = { POSTPONED: "Postponed", SUSPENDED: "Abandoned", CANCELLED: "Cancelled" };
const UPCOMING = ["SCHEDULED", "TIMED"];
// All date keys use the same timezone as match grouping and the football provider.
const iso = (d: Date) => {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(d);
  const part = (type: string) => parts.find(p => p.type === type)?.value ?? "";
  return `${part("year")}-${part("month")}-${part("day")}`;
};
// Match dates are grouped in the app's chosen display timezone, not the browser/server default.
const matchDateKey = (value: string | Date) => {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date(value));
  const part = (type: string) => parts.find(p => p.type === type)?.value ?? "";
  return `${part("year")}-${part("month")}-${part("day")}`;
};
const timeInIndia = (value: string) => new Date(value).toLocaleTimeString("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit" });
const shift = (d: Date, n: number) => {
  const [y, m, day] = iso(d).split("-").map(Number);
  const x = new Date(Date.UTC(y, m - 1, day + n, 12));
  return x;
};
const ago = (s: string) => { const m = Math.round((Date.now() - new Date(s).getTime()) / 60000);
  return m < 60 ? `${Math.max(m, 1)}m ago` : m < 1440 ? `${Math.round(m / 60)}h ago` : `${Math.round(m / 1440)}d ago`; };

export default function Home() {
  const router = useRouter();
  const [day, setDay] = useState(() => new Date());
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [calendarMonth, setCalendarMonth] = useState(() => new Date());
  const [matches, setMatches] = useState<Match[]>([]);
  const [err, setErr] = useState(""); const [loading, setLoading] = useState(true);
  const [liveOnly, setLiveOnly] = useState(false); const [followedOnly, setFollowedOnly] = useState(false);
  const [compId, setCompId] = useState<number | null>(null); const [collapsed, setCollapsed] = useState<number[]>([]);
  const [favTeams, toggleTeam] = useFollows("rl-teams"); const [favComps, toggleComp] = useFollows("rl-comps");
  const [news, setNews] = useState<News[] | null>(null); const [newsErr, setNewsErr] = useState("");
  const [mounted, setMounted] = useState(false); useEffect(() => setMounted(true), []);

  const load = useCallback(async (quiet = false) => {
    if (!quiet) setLoading(true);
    try {
      const r = await fetch(`/api/matches?from=${iso(shift(day, -1))}&to=${iso(shift(day, 1))}`);
      const d = await r.json(); if (!r.ok) throw new Error(d.error);
      setMatches(d.matches); setErr("");
    } catch (e: any) { setErr(e.message || "Could not load matches."); }
    setLoading(false);
  }, [day]);
  useEffect(() => { load(); const t = setInterval(() => load(true), 60000); return () => clearInterval(t); }, [load]);
  const loadNews = useCallback(() => { setNews(null); setNewsErr("");
    fetch("/api/news").then(r => r.json()).then(d => d.error ? setNewsErr(d.error) : setNews(d.items)).catch(() => setNewsErr("News is unavailable right now.")); }, []);
  useEffect(() => { loadNews(); const timer = setInterval(loadNews, 300000); return () => clearInterval(timer); }, [loadNews]);

  const isFav = (m: Match) => favTeams.includes(m.homeTeam.id) || favTeams.includes(m.awayTeam.id);
  // Everything on the selected calendar date, before any filter chips.
  const dayAll = useMemo(() => matches.filter(m => matchDateKey(m.utcDate) === iso(day)).sort((a, b) => +new Date(a.utcDate) - +new Date(b.utcDate)), [matches, day]);
  const comps = useMemo(() => { const m = new Map<number, Match["competition"]>(); dayAll.forEach(x => m.set(x.competition.id, x.competition)); return [...m.values()]; }, [dayAll]);
  const activeComp = comps.some(c => c.id === compId) ? compId : null;
  const visible = useMemo(() => dayAll
    .filter(m => !liveOnly || LIVE.includes(m.status))
    .filter(m => !followedOnly || isFav(m) || favComps.includes(m.competition.id))
    .filter(m => activeComp === null || m.competition.id === activeComp), [dayAll, liveOnly, followedOnly, activeComp, favTeams, favComps]);
  const groups = useMemo(() => {
    const byComp = new Map<number, Match[]>();
    visible.forEach(m => byComp.set(m.competition.id, [...(byComp.get(m.competition.id) ?? []), m]));
    return [...byComp.values()].sort((a, b) => Number(favComps.includes(b[0].competition.id)) - Number(favComps.includes(a[0].competition.id)));
  }, [visible, favComps]);
  const teams = useMemo(() => { const m = new Map<number, Team>(); matches.forEach(x => { m.set(x.homeTeam.id, x.homeTeam); m.set(x.awayTeam.id, x.awayTeam); }); return m; }, [matches]);

  // The match worth looking at first: your live game, any live game, your next game, the next kickoff, else the latest result.
  const featured = useMemo(() => dayAll.find(m => LIVE.includes(m.status) && isFav(m)) ?? dayAll.find(m => LIVE.includes(m.status))
    ?? dayAll.find(m => UPCOMING.includes(m.status) && isFav(m)) ?? dayAll.find(m => UPCOMING.includes(m.status)) ?? dayAll[dayAll.length - 1] ?? null, [dayAll, favTeams]);

  const today = new Date();
  const isToday = iso(day) === iso(today);
  const monthStart = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth(), 1);
  const monthDays = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 0).getDate();
  const calendarCells = [...Array(monthStart.getDay()).fill(null), ...Array.from({ length: monthDays }, (_, i) => i + 1)];
  while (calendarCells.length % 7) calendarCells.push(null);
  const chooseCalendarDate = (date: Date) => { setDay(new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12)); setCalendarOpen(false); };
  const liveN = dayAll.filter(m => LIVE.includes(m.status)).length;
  const tla = (t: Team) => (t.shortName ?? t.name).slice(0, 3).toUpperCase();
  const nm = (t: Team) => t.shortName ?? t.name;
  const crest = (t: Team) => t.crest ? <img src={t.crest} alt="" /> : <span className="crest-fallback">{tla(t)}</span>;
  const title = !mounted || isToday ? "Matchday" : iso(day) < iso(new Date()) ? "Full time" : "Coming up";
  const dateLabel = mounted ? day.toLocaleDateString("en-GB", { timeZone: "Asia/Kolkata", weekday: "long", day: "numeric", month: "long" }) : "\u00a0";
  const strip = [-3, -2, -1, 0, 1, 2, 3].map(n => shift(day, n));
  const clock = (m: Match) => LIVE.includes(m.status) ? (m.status === "PAUSED" ? "HT" : m.minute ? `${m.minute}'` : "Live") : m.status === "FINISHED" ? "FT" : OFF[m.status] ?? timeInIndia(m.utcDate);
  const open = (id: number) => ({ role: "link" as const, tabIndex: 0, onClick: () => router.push(`/match/${id}`),
    onKeyDown: (e: React.KeyboardEvent) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); router.push(`/match/${id}`); } } });
  const clearFilters = () => { setLiveOnly(false); setFollowedOnly(false); setCompId(null); };
  const filtered = liveOnly || followedOnly || activeComp !== null;

  return (<div className="page">
    <section className="today">
      <div>
        <p className="today-date">{dateLabel}</p>
        <h1>{title}</h1>
        <div className="tally">{liveN > 0 && <span className="tag red is-live">{liveN} live now</span>}<span className="tag">{dayAll.length} {dayAll.length === 1 ? "game" : "games"}</span></div>
      </div>
      {featured ? (() => { const m = featured, s = m.score.fullTime, live = LIVE.includes(m.status), started = s.home !== null; return (
        <Link href={`/match/${m.id}`} className="feature">
          <div className="f-top"><span>{m.competition.name}</span><span className={live ? "tag red is-live" : "tag"}>{live ? (m.status === "PAUSED" ? "Half time" : m.minute ? `Live ${m.minute}'` : "Live") : m.status === "FINISHED" ? "Full time" : OFF[m.status] ?? `Kicks off ${timeInIndia(m.utcDate)}`}</span></div>
          <div className="f-body">
            <div className="f-team">{crest(m.homeTeam)}<b>{nm(m.homeTeam)}</b></div>
            <div className={`f-score ${started ? "" : "vs"}`}>{started ? `${s.home} - ${s.away}` : "vs"}</div>
            <div className="f-team">{crest(m.awayTeam)}<b>{nm(m.awayTeam)}</b></div>
          </div>
          {isFav(m) && <p className="f-foot">One of your teams</p>}
        </Link>); })()
        : <div className="f-empty"><div><b>{loading ? "Loading games" : "No games today"}</b>{!loading && "Flip to another day above."}</div></div>}
    </section>

    <div className="dates">
      <div className="strip" role="group" aria-label="Choose match date">
        {strip.map((d, i) => { const on = i === 3, t = iso(d) === iso(today); return (
          <button key={iso(d)} className={`dchip ${on ? "on" : ""}`} onClick={() => setDay(d)} aria-pressed={on}>
            <small>{t ? "Today" : d.toLocaleDateString("en-GB", { timeZone: "Asia/Kolkata", weekday: "short" })}</small>
            <b>{d.toLocaleDateString("en-GB", { timeZone: "Asia/Kolkata", day: "numeric" })}</b>
          </button>); })}
      </div>
      <button className={`cal-btn ${calendarOpen ? "on" : ""}`} onClick={() => { setCalendarMonth(new Date(day.getFullYear(), day.getMonth(), 1)); setCalendarOpen(!calendarOpen); }} aria-label="Pick a date" aria-expanded={calendarOpen}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></svg>
      </button>
      {calendarOpen && <div className="cal-pop">
        <div className="cal-head"><button onClick={() => setCalendarMonth(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() - 1, 1))} aria-label="Previous month">‹</button><b>{calendarMonth.toLocaleDateString("en-GB", { timeZone: "Asia/Kolkata", month: "long", year: "numeric" })}</b><button onClick={() => setCalendarMonth(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 1))} aria-label="Next month">›</button></div>
        <div className="cal-grid">{["S", "M", "T", "W", "T", "F", "S"].map((d, i) => <span className="cal-wd" key={i}>{d}</span>)}
          {calendarCells.map((date, i) => date === null ? <span className="cal-blank" key={`b${i}`} /> : <button key={date} className={`cal-day ${iso(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth(), date)) === iso(day) ? "selected" : ""} ${iso(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth(), date)) === iso(new Date()) ? "is-today" : ""}`} onClick={() => chooseCalendarDate(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth(), date))}>{date}</button>)}
        </div>
        <button className="cal-jump" onClick={() => { setDay(new Date()); setCalendarOpen(false); }}>Jump to today</button>
      </div>}
    </div>

    <div className="chips" role="group" aria-label="Filter matches">
      <button className={`chip ${!filtered ? "on" : ""}`} onClick={clearFilters}>All</button>
      <button className={`chip hot ${liveOnly ? "on" : ""}`} onClick={() => setLiveOnly(!liveOnly)}>Live</button>
      <button className={`chip ${followedOnly ? "on" : ""}`} onClick={() => setFollowedOnly(!followedOnly)}>My teams</button>
      {comps.length > 0 && <span className="sep" />}
      {comps.map(c => <button key={c.id} className={`chip ${activeComp === c.id ? "on" : ""}`} onClick={() => setCompId(activeComp === c.id ? null : c.id)}>{c.emblem && <img src={c.emblem} alt="" />}{c.name}</button>)}
    </div>

    <div className="cols">
      <main>
        {loading && <div className="skel" />}
        {err && <div className="state">{err} <button className="pill" onClick={() => load()}>Retry</button></div>}
        {!loading && !err && visible.length === 0 && <div className="state">{filtered ? "Nothing matches those filters." : "No games on this day."} {filtered && <button className="pill" onClick={clearFilters}>Clear filters</button>}</div>}
        {!loading && !err && groups.map(g => { const c = g[0].competition, shut = collapsed.includes(c.id); return (
          <section className="comp" key={c.id}>
            <div className="comp-head">
              <Link className="comp-id" href={`/league/${c.id}`}>{c.emblem ? <img src={c.emblem} alt="" /> : <span className="crest-fallback">{c.name.slice(0, 2).toUpperCase()}</span>}<b>{c.name}</b>{c.area?.name && <span>{c.area.name}</span>}</Link>
              <button className={`star ${favComps.includes(c.id) ? "on" : ""}`} onClick={() => toggleComp(c.id)} aria-label={`Follow ${c.name}`}>★</button>
              <button className="fold" onClick={() => setCollapsed(shut ? collapsed.filter(x => x !== c.id) : [...collapsed, c.id])} aria-expanded={!shut}>{shut ? `Show ${g.length}` : "Hide"}</button>
            </div>
            {!shut && g.map(m => { const live = LIVE.includes(m.status), s = m.score.fullTime, started = s.home !== null; return (
              <div className={`match ${live ? "is-live" : ""}`} key={m.id} {...open(m.id)}>
                <span className={`when ${live ? "live" : ""}`}>{clock(m)}</span>
                <span className="sides">{[m.homeTeam, m.awayTeam].map((t, i) => <span className="side-t" key={t.id}>{crest(t)}<Link href={`/team/${t.id}`} onClick={e => e.stopPropagation()}>{nm(t)}</Link>
                  <button className={`star ${favTeams.includes(t.id) ? "on" : ""}`} onClick={e => { e.stopPropagation(); toggleTeam(t.id); }} aria-label={`Follow ${t.name}`}>★</button>
                  <b className={`sc ${live ? "live" : ""} ${m.status === "FINISHED" && (i ? s.away! < s.home! : s.home! < s.away!) ? "dim" : ""}`}>{started ? (i ? s.away : s.home) : ""}</b></span>)}</span>
              </div>); })}
          </section>); })}
      </main>

      <aside className="rail">
        <section>
          <div className="mod-h"><h2>Your squad</h2></div>
          {favTeams.some(id => teams.has(id)) ? <div className="squad">{favTeams.map(id => { const t = teams.get(id); return t && <Link key={id} href={`/team/${id}`} title={t.name}>{t.crest ? <img src={t.crest} alt={t.name} /> : <span className="crest-fallback">{tla(t)}</span>}</Link>; })}</div>
            : <p className="squad-tip">Tap ★ next to any team to pin their games here.</p>}
        </section>
        <section id="competitions">
          <div className="mod-h"><h2>Leagues</h2></div>
          <div className="lg">{([[2021, "Premier League"], [2014, "LaLiga"], [2002, "Bundesliga"], [2019, "Serie A"], [2015, "Ligue 1"], [2001, "Champions League"]] as [number, string][]).map(([id, name]) =>
            <Link href={`/league/${id}`} key={id}><CompetitionMark id={id} name={name} />{name}</Link>)}</div>
        </section>
        <section>
          <div className="mod-h"><h2>Headlines</h2><Link href="/news">All news</Link></div>
          {!news && !newsErr && <div className="skel" />}
          {newsErr && <div className="state">{newsErr}</div>}
          {news?.slice(0, 5).map((n, i) => <a className={`hl ${i === 0 ? "lead" : ""}`} href={n.link} target="_blank" rel="noopener noreferrer" key={n.link}>
            {i === 0 && n.image && <img src={n.image} alt="" />}<p>{n.title}</p><small>{n.source} · {ago(n.published)}</small></a>)}
        </section>
      </aside>
    </div>
  </div>);
}
