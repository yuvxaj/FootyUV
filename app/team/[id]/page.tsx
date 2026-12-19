"use client";
import { useState } from "react";
import Link from "next/link";
import PlayerAvatar from "@/components/PlayerAvatar";
import { useApi, useFollows, Wait, Tabs, List, Table, Mini, Empty } from "@/lib/client";
const T = ["Overview", "Fixtures", "Results", "Squad", "Statistics", "Standings"];
export default function Team({ params }: { params: { id: string } }) {
  const { d, e } = useApi(`/api/data?t=team&id=${params.id}`); const [tab, setTab] = useState("Overview"); const [ft, tog] = useFollows("rl-teams");
  if (!d) return <div className="wrap"><Wait d={d} e={e} /></div>;
  const t = d.team, on = ft.includes(t.id), st = d.standing;
  const form = d.results.slice(0, 5).map((m: any) => { const h = m.homeTeam.id === t.id, s = m.score.fullTime, f = h ? s.home : s.away, a = h ? s.away : s.home; return f > a ? "W" : f < a ? "L" : "D"; });
  return <div className="wrap">
    <div className="hero"><img className="big" src={t.crest} alt="" /><div><h1>{t.name}</h1><p className="muted">{t.country} · {t.lid ? <Link href={`/league/${t.lid}`}>{t.league}</Link> : null}</p><p className="muted">{t.venue || t.coach ? `Stadium: ${t.venue ?? "n/a"} · Manager: ${t.coach ?? "n/a"}` : "Stadium and manager: not provided by the current data source."}</p></div>
      <button className={`pill ${on ? "on" : ""}`} onClick={() => tog(t.id)}>{on ? "Following" : "Follow"}</button></div>
    <Tabs tabs={T} v={tab} set={setTab} />
    {tab === "Overview" && <><h3>Recent form</h3><div className="form">{form.length ? form.map((f: string, i: number) => <span key={i} className={f}>{f}</span>) : <span className="muted">No recent results.</span>}</div>
      {d.live.map((m: any) => <Mini key={m.id} m={m} />)}<h3>Next match</h3><List ms={d.fixtures.slice(0, 1)} none="No upcoming match." /><h3>Last result</h3><List ms={d.results.slice(0, 1)} none="No recent result." /></>}
    {tab === "Fixtures" && <List ms={d.fixtures} none="No upcoming fixtures." />}
    {tab === "Results" && <List ms={d.results} none="No recent results." />}
    {tab === "Squad" && <div className="card">{d.squad.map((p: any) => <Link href={`/player/${p.id}`} className="mini" key={p.id}><PlayerAvatar name={p.name} /><span className="mt">{p.name}</span><span className="muted">{p.number ? `#${p.number} · ` : ""}{p.pos}</span><span className="muted">{p.nat}</span></Link>)}</div>}
    {tab === "Statistics" && !st && <Empty>Team statistics are not available.</Empty>}
    {tab === "Statistics" && st && <div className="stats">{[["Position", st.pos], ["Played", st.played], ["Won", st.won], ["Drawn", st.draw], ["Lost", st.lost], ["Goals for", st.gf], ["Goals against", st.ga], ["Points", st.pts]].map(([k, v]) => <div className="card pad" key={k as string}><small className="muted">{k}</small><h2>{v}</h2></div>)}</div>}
    {tab === "Standings" && <Table rows={d.table} domestic={d.league?.area?.name !== "Europe"} />}
  </div>;
}
