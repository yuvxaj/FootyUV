"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
export function useApi(url: string | null) {
  const [d, setD] = useState<any>(null); const [e, setE] = useState("");
  useEffect(() => { if (!url) return; setD(null); setE("");
    fetch(url).then(async r => { const j = await r.json(); if (!r.ok) throw new Error(j.error || "Request failed."); setD(j); }).catch(x => setE(x.message)); }, [url]);
  return { d, e };
}
import { supabase } from "@/lib/supabase";
export function useUser() {
  const [user, setU] = useState<any>(null); const [ready, setReady] = useState(false);
  useEffect(() => { if (!supabase) { setReady(true); return; }
    supabase.auth.getSession().then(({ data }) => { setU(data.session?.user ?? null); setReady(true); });
    const { data: s } = supabase.auth.onAuthStateChange((_e, sess) => setU(sess?.user ?? null)); return () => s.subscription.unsubscribe(); }, []);
  return { user, ready };
}
const KIND: Record<string, string> = { "rl-teams": "team", "rl-comps": "league", "rl-players": "player" };
// Signed in: follows live in Supabase (local ones are merged in once). Guest: localStorage.
export function useFollows(key: string): [number[], (id: number) => void] {
  const [ids, setIds] = useState<number[]>([]); const { user } = useUser(); const kind = KIND[key];
  useEffect(() => { let local: number[] = []; try { local = JSON.parse(localStorage.getItem(key) ?? "[]"); } catch {}
    if (!user || !supabase) { setIds(local); return; }
    (async () => { const { data } = await supabase!.from("follows").select("ref_id").eq("kind", kind);
      const remote = (data ?? []).map((r: any) => Number(r.ref_id)), merged = Array.from(new Set([...remote, ...local])), add = merged.filter(i => !remote.includes(i));
      if (add.length) await supabase!.from("follows").upsert(add.map(i => ({ user_id: user.id, kind, ref_id: i })));
      try { localStorage.setItem(key, "[]"); } catch {} setIds(merged); })(); }, [key, user?.id]);
  const toggle = (id: number) => { const on = ids.includes(id), n = on ? ids.filter(x => x !== id) : [...ids, id]; setIds(n);
    if (user && supabase) { (on ? supabase.from("follows").delete().eq("user_id", user.id).eq("kind", kind).eq("ref_id", id) : supabase.from("follows").upsert({ user_id: user.id, kind, ref_id: id })).then(() => {}); }
    else { try { localStorage.setItem(key, JSON.stringify(n)); } catch {} } };
  return [ids, toggle];
}
export const Wait = ({ d, e }: { d: any; e: string }) => e ? <div className="state">{e}</div> : !d ? <div className="skel" /> : null;
export const Tabs = ({ tabs, v, set }: { tabs: string[]; v: string; set: (t: string) => void }) =>
  <div className="tabs">{tabs.map(t => <button key={t} className={v === t ? "on" : ""} onClick={() => set(t)}>{t}</button>)}</div>;
export const Empty = ({ children }: { children: React.ReactNode }) => <div className="state">{children}</div>;
export function Mini({ m }: { m: any }) {
  const s = m.score.fullTime, live = m.status === "IN_PLAY" || m.status === "PAUSED";
  return <Link href={`/match/${m.id}`} className="mini"><span className="muted w">{new Date(m.utcDate).toLocaleDateString([], { day: "numeric", month: "short" })}{s.home === null ? " " + new Date(m.utcDate).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : ""}</span>
    <span className="mt"><img src={m.homeTeam.crest} alt="" />{m.homeTeam.name}</span><b className={live ? "live" : ""}>{s.home !== null ? `${s.home} - ${s.away}` : "vs"}</b><span className="mt r">{m.awayTeam.name}<img src={m.awayTeam.crest} alt="" /></span></Link>;
}
export const List = ({ ms, none }: { ms: any[]; none: string }) => ms.length ? <div className="card">{ms.map(m => <Mini key={m.id} m={m} />)}</div> : <Empty>{none}</Empty>;
export function Table({ rows, domestic }: { rows: any[]; domestic: boolean }) {
  return <div className="card scroll"><table><thead><tr><th>#</th><th>Team</th>{["P", "W", "D", "L", "GF", "GA", "GD", "Pts"].map(h => <th key={h}>{h}</th>)}</tr></thead><tbody>
    {rows.map((r, i) => <tr key={r.team.id} className={domestic ? (i < 2 ? "q" : i === rows.length - 1 ? "rel" : "") : ""}><td>{r.pos}</td>
      <td><Link href={`/team/${r.team.id}`} className="mt"><img src={r.team.crest} alt="" />{r.team.name}</Link></td>
      {[r.played, r.won, r.draw, r.lost, r.gf, r.ga, r.gd, r.pts].map((v, k) => <td key={k}>{k === 7 ? <b>{v}</b> : v}</td>)}</tr>)}</tbody></table></div>;
}
export const Leaders = ({ rows, k, label }: { rows: any[]; k: string; label: string }) => !rows.length ? <Empty>Not provided by the current data source or plan.</Empty> : <div className="card">{rows.map((p, i) =>
  <Link href={`/player/${p.id}`} className="mini" key={p.id}><span className="muted w">{i + 1}</span><span className="mt"><img src={p.crest} alt="" />{p.name}<span className="muted">{p.team}</span></span><b>{p[k]}</b><span className="muted w">{label}</span></Link>)}</div>;
