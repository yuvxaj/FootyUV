"use client";
import { useEffect, useState, useCallback } from "react";
const CATS: Record<string, RegExp | null> = { "Latest News": null, Transfers: /transfer|sign|deal|loan|bid|fee/i, "Premier League": /premier league|arsenal|chelsea|liverpool|man city|man utd|united|spurs|tottenham/i,
  "Champions League": /champions league/i, LaLiga: /la ?liga|barcelona|real madrid|atl[eé]tico/i, "International Football": /world cup|england|nations league|international|euro/i,
  "Match Reports": /win|beat|draw|defeat|goal|score/i, "Injuries & Team Updates": /injur|ruled out|fitness|doubt|return/i };
const ago = (s: string) => new Date(s).toLocaleString([], { dateStyle: "medium", timeStyle: "short" });
export default function News() {
  const [items, setItems] = useState<any[] | null>(null), [err, setErr] = useState(""), [cat, setCat] = useState("Latest News"), [q, setQ] = useState("");
  const load = useCallback(() => { setItems(null); setErr(""); fetch("/api/news").then(r => r.json()).then(d => d.error ? setErr(d.error) : setItems(d.items)).catch(() => setErr("News is unavailable right now.")); }, []);
  useEffect(() => { load(); const timer = setInterval(load, 300000); return () => clearInterval(timer); }, [load]);
  const list = (items ?? []).filter(n => (!CATS[cat] || CATS[cat]!.test(n.title)) && (!q || `${n.title} ${n.summary ?? ""} ${n.source ?? ""}`.toLowerCase().includes(q.toLowerCase())));
  return <div className="wrap"><h1>Football news</h1><p className="news-intro">Transfers, match reports and everything else happening in the game.</p>
    <div className="filters"><input className="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Search headlines, e.g. Arsenal or transfer" /><button className="pill" onClick={load}>Refresh</button></div>
    <div className="tabs">{Object.keys(CATS).map(c => <button key={c} className={cat === c ? "on" : ""} onClick={() => setCat(c)}>{c}</button>)}</div>
    {!items && !err && <div className="skel" />}{err && <div className="state">{err}</div>}
    {items && list.length === 0 && <div className="state">No stories match this filter.</div>}
    <div className="ngrid">{list.map((n, i) => <a key={n.link} className={`story ${i === 0 ? "big" : ""}`} href={n.link} target="_blank" rel="noopener noreferrer">{n.image ? <div className="story-image"><img src={n.image} alt="" loading={i === 0 ? "eager" : "lazy"} decoding="async" onError={e => { e.currentTarget.parentElement?.classList.add("image-unavailable"); e.currentTarget.remove(); }} /></div> : <div className="story-image image-unavailable" aria-hidden="true"><span>FOOTY<span>UV</span></span></div>}<div><p>{n.title}</p>{n.summary && <span className="story-summary">{n.summary}</span>}<small>{n.source} · {ago(n.published)}</small></div></a>)}</div></div>;
}
