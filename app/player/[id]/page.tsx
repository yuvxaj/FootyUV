"use client";
import { useState } from "react";
import Link from "next/link";
import PlayerAvatar from "@/components/PlayerAvatar";
import { useApi, useFollows, Wait, Tabs, List, Empty } from "@/lib/client";
export default function Player({ params }: { params: { id: string } }) {
  const { d, e } = useApi(`/api/data?t=player&id=${params.id}`); const [tab, setTab] = useState("Overview"); const [fp, togP] = useFollows("rl-players");
  if (!d) return <div className="wrap"><Wait d={d} e={e} /></div>;
  const p = d.player, gk = /goal|GK/i.test(p.pos);
  const rows: [string, any][] = [["Appearances", p.apps], ["Goals", p.goals], ["Assists", p.assists], ["Minutes played", p.minutes], ["Yellow cards", p.yellow], ["Red cards", p.red]];
  if (gk) rows.push(["Clean sheets", p.cleanSheets]);
  return <div className="wrap">
    <div className="hero"><PlayerAvatar name={p.name} size={92} team={p.team} /><div><h1>{p.name}</h1><p className="muted">{p.nat} · {p.age ?? "?"} years · {p.pos} · #{p.number}</p>
      <p><Link href={`/team/${p.teamId}`} className="mt"><img src={p.crest} alt="" />{p.team}</Link></p></div><button className={`pill ${fp.includes(p.id) ? "on" : ""}`} onClick={() => togP(p.id)}>{fp.includes(p.id) ? "Favourited" : "Favourite"}</button></div>
    <Tabs tabs={["Overview", "Statistics", "Matches", "Career"]} v={tab} set={setTab} />
    {p.apps == null && <Empty>Season statistics are not provided by your data plan.</Empty>}
    {(tab === "Overview" || tab === "Statistics") && <div className="stats">{rows.map(([k, v]) => <div className="card pad" key={k}><small className="muted">{k}</small><h2>{v ?? "n/a"}</h2></div>)}</div>}
    {tab === "Matches" && <List ms={d.results} none="No recent matches for this player's team." />}
    {tab === "Career" && <Empty>Career history is not provided by the current data source.</Empty>}
  </div>;
}
