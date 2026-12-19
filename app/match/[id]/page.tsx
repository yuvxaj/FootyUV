"use client";
import Link from "next/link";
import PlayerAvatar from "@/components/PlayerAvatar";
import { useApi, Wait, List } from "@/lib/client";
const NAME: Record<string, string> = { TIMED: "Not started", SCHEDULED: "Not started", IN_PLAY: "Live", LIVE: "Live", PAUSED: "Half time", FINISHED: "Full time", POSTPONED: "Postponed", SUSPENDED: "Abandoned", CANCELLED: "Cancelled" };
const ICON: Record<string, string> = { Goal: "⚽", "Yellow card": "🟨", "Red card": "🟥", Substitution: "🔁" };
const when = (v: string) => new Date(v).toLocaleString("en-GB", { timeZone: "Asia/Kolkata", weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
export default function Match({ params }: { params: { id: string } }) {
  const { d, e } = useApi(`/api/data?t=match&id=${params.id}`);
  if (!d) return <div className="wrap"><Wait d={d} e={e} /></div>;
  const m = d.match, s = m.score.fullTime, ht = m.score.halfTime, live = ["IN_PLAY", "PAUSED", "LIVE"].includes(m.status), done = m.status === "FINISHED";
  const ev = (d.events ?? []) as any[], goals = ev.filter(x => x.type === "Goal"), stats = (d.stats ?? []) as any[];
  const lineups = [d.home, d.away] as any[][], hasLineups = lineups.some(l => l.length > 0);
  const meetings = (d.h2h ?? []).filter((x: any) => x.id !== m.id);
  const venue = d.info?.venue, ref = d.info?.referee;
  const status = live ? (m.status === "PAUSED" ? "Half time" : `Live${m.minute ? " " + m.minute + "'" : ""}`) : NAME[m.status] ?? m.status;
  const side = (t: any, k: "home" | "away") => <div className="side-col">
    <Link href={`/team/${t.id}`} className="tm"><img className="big" src={t.crest} alt="" />{t.name}</Link>
    {goals.filter(g => g.side === k).length > 0 && <ul className="scorers">{goals.filter(g => g.side === k).map((g, i) => <li key={i}>{g.player} <span>{g.min}'</span></li>)}</ul>}
  </div>;
  // Why a section is empty depends on whether the game has been played.
  const missing = done || live ? "Not included in the data plan for this match." : "Appears once the match starts.";
  const gaps = [ev.length === 0 && "timeline", stats.length === 0 && "team stats", !hasLineups && "lineups"].filter(Boolean) as string[];
  return <div className="wrap">
    <p className="muted"><Link href={`/league/${m.competition.id}`}>{m.competition.name}</Link> · {when(m.utcDate)} IST</p>
    <div className="hero score">{side(m.homeTeam, "home")}<div><h1 className={live ? "live" : ""}>{s.home !== null ? `${s.home} - ${s.away}` : "vs"}</h1><p className={live ? "live" : "muted"}>{status}</p>
      {ht?.home != null && s.home !== null && <p className="muted ht">Half time {ht.home} - {ht.away}</p>}</div>{side(m.awayTeam, "away")}</div>

    {ev.length > 0 && <><h3>Timeline</h3><div className="card">{ev.map((x, i) => <div className={`mini ev ${x.side}`} key={i}><span className="muted w">{x.min}'</span><span>{ICON[x.type] ?? "•"} {x.player} <small className="muted">{x.type}</small></span></div>)}</div></>}
    {stats.length > 0 && <><h3>Team stats</h3><div className="card pad">{stats.map((x: any) => <div key={x.label} className="bar"><div className="bl"><b>{x.h}</b><span className="muted">{x.label}</span><b>{x.a}</b></div><div className="track"><i style={{ width: `${(x.h / (x.h + x.a || 1)) * 100}%` }} /></div></div>)}</div></>}
    {hasLineups && <><h3>Lineups</h3><div className="two">{lineups.map((sq, k) => <div className="card" key={k}>{sq.map(p => <Link className="mini" href={`/player/${p.id}`} key={p.id}><PlayerAvatar name={p.name} /><span className="mt">{p.name}</span><span className="muted">{p.number ? `#${p.number} · ` : ""}{p.pos}</span></Link>)}</div>)}</div></>}
    {gaps.length > 0 && <p className="gap-note">{gaps.length === 3 ? "Timeline, team stats and lineups" : gaps.join(" and ").replace(/^./, c => c.toUpperCase())} {gaps.length > 1 ? "are" : "is"} unavailable. {missing}</p>}

    {meetings.length > 0 && <><h3>Previous meetings</h3><List ms={meetings} none="" /></>}

    <h3>Match info</h3>
    <div className="card facts">
      <div><small>Competition</small><b>{m.competition?.name}{(m.competition?.area?.name ?? m.area?.name) ? ` (${m.competition?.area?.name ?? m.area?.name})` : ""}</b></div>
      <div><small>Kickoff</small><b>{when(m.utcDate)} IST</b></div>
      <div><small>Status</small><b>{NAME[m.status] ?? m.status}</b></div>
      {venue && <div><small>Venue</small><b>{venue}</b></div>}
      {ref && <div><small>Referee</small><b>{ref}</b></div>}
    </div>
  </div>;
}
