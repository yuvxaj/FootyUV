"use client";
import { useState } from "react";
import { useApi, useFollows, Wait, Tabs, List, Table, Leaders } from "@/lib/client";
const T = ["Overview", "Standings", "Fixtures", "Results", "Top Scorers", "Top Assists", "Statistics"];
export default function League({ params }: { params: { id: string } }) {
  const { d, e } = useApi(`/api/data?t=league&id=${params.id}`); const [tab, setTab] = useState("Overview"); const [fl, tog] = useFollows("rl-comps");
  if (!d) return <div className="wrap"><Wait d={d} e={e} /></div>;
  const l = d.league, dom = l.area.name !== "Europe", on = fl.includes(l.id);
  return <div className="wrap">
    <div className="hero"><img className="big" src={l.emblem} alt="" /><div><h1>{l.name}</h1><p className="muted">{l.area.name} · Current season</p></div>
      <button className={`pill ${on ? "on" : ""}`} onClick={() => tog(l.id)}>{on ? "Following" : "Follow"}</button></div>
    <Tabs tabs={T} v={tab} set={setTab} />
    {tab === "Overview" && <><h3>Table</h3><Table rows={d.standings.slice(0, 4)} domestic={dom} /><h3>Next fixtures</h3><List ms={d.fixtures.slice(0, 3)} none="No upcoming fixtures." /><h3>Top scorers</h3><Leaders rows={d.scorers.slice(0, 3)} k="goals" label="goals" /></>}
    {tab === "Standings" && <Table rows={d.standings} domestic={dom} />}
    {tab === "Fixtures" && <List ms={d.fixtures} none="No upcoming fixtures." />}
    {tab === "Results" && <List ms={d.results} none="No recent results." />}
    {tab === "Top Scorers" && <Leaders rows={d.scorers} k="goals" label="goals" />}
    {tab === "Top Assists" && <Leaders rows={d.assists} k="assists" label="assists" />}
    {tab === "Statistics" && <><h3>Most appearances</h3><Leaders rows={d.appearances} k="apps" label="apps" /><h3>Clean sheets</h3><Leaders rows={d.cleanSheets} k="cleanSheets" label="clean sheets" /></>}
  </div>;
}
