"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useApi, useFollows, useUser, Wait } from "@/lib/client";
import { supabase } from "@/lib/supabase";
const NOTIF = ["Match kickoff", "Goals", "Red cards", "Half-time", "Full-time", "Favourite team matches"];
function PlayerName({ id }: { id: number }) {
  const [n, setN] = useState(`Player ${id}`);
  useEffect(() => { fetch(`/api/data?t=player&id=${id}`).then(r => r.json()).then(d => d.player && setN(d.player.name)).catch(() => {}); }, [id]);
  return <Link href={`/player/${id}`} className="mt">{n}</Link>;
}
export default function Profile() {
  const { d, e } = useApi("/api/data?t=catalog"); const { user, ready } = useUser();
  const [ft, tt] = useFollows("rl-teams"), [fl, tl] = useFollows("rl-comps"), [fp, tp] = useFollows("rl-players");
  const [name, setName] = useState(""), [n, setN] = useState<string[]>([]), [perm, setPerm] = useState(""), [note, setNote] = useState("");
  useEffect(() => { if (!ready) return;
    if (user) { setName(user.user_metadata?.username ?? ""); setN(user.user_metadata?.notif ?? []); }
    else { try { setName(localStorage.getItem("rl-name") ?? ""); setN(JSON.parse(localStorage.getItem("rl-notif") ?? "[]")); } catch {} }
    if ("Notification" in window) setPerm(Notification.permission); }, [ready, user?.id]);
  const persist = async (data: any) => { if (user && supabase) { const { error } = await supabase.auth.updateUser({ data }); setNote(error ? error.message : "Saved."); }
    else { try { if (data.notif) localStorage.setItem("rl-notif", JSON.stringify(data.notif)); if (data.username !== undefined) localStorage.setItem("rl-name", data.username); } catch {} setNote("Saved on this device."); } };
  const flip = (x: string) => { const v = n.includes(x) ? n.filter(i => i !== x) : [...n, x]; setN(v); persist({ notif: v }); };
  const ask = async () => { if ("Notification" in window) setPerm(await Notification.requestPermission()); };
  if (!d || !ready) return <div className="wrap"><Wait d={d && ready ? d : null} e={e} /></div>;
  const teams = ft.map(id => d.teams.find((t: any) => t.id === id) ?? { id, name: `Team ${id}`, crest: "" }), comps = fl.map(id => d.leagues.find((l: any) => l.id === id) ?? { id, name: `League ${id}`, emblem: "" });
  const label = name || user?.email || "Guest";
  return <div className="wrap"><div className="hero"><div className="avatar big">{label[0].toUpperCase()}</div><div><h1>{label}</h1>
    <p className="muted">{user ? `${user.email} · follows are saved to your account` : "Guest. Sign in to save follows across devices."}</p></div>
    {!user && <Link href="/auth" className="pill on">Sign in / Sign up</Link>}</div>
    <h3 id="teams">Followed teams</h3>{teams.length ? <div className="card">{teams.map((t: any) => <div className="mini" key={t.id}><Link href={`/team/${t.id}`} className="mt">{t.crest && <img src={t.crest} alt="" />}{t.name}</Link><button className="pill" onClick={() => tt(t.id)}>Unfollow</button></div>)}</div> : <div className="state">No teams yet. Star a team on the home page.</div>}
    <h3 id="leagues">Followed leagues</h3>{comps.length ? <div className="card">{comps.map((l: any) => <div className="mini" key={l.id}><Link href={`/league/${l.id}`} className="mt">{l.emblem && <img src={l.emblem} alt="" />}{l.name}</Link><button className="pill" onClick={() => tl(l.id)}>Unfollow</button></div>)}</div> : <div className="state">No leagues yet. Star one in the sidebar or on a league page.</div>}
    <h3 id="players">Favourite players</h3>{fp.length ? <div className="card">{fp.map(id => <div className="mini" key={id}><PlayerName id={id} /><button className="pill" onClick={() => tp(id)}>Remove</button></div>)}</div> : <div className="state">No favourites yet. Open a player page and tap Favourite.</div>}
    <h3 id="notifications">Notifications</h3><div className="card pad">{NOTIF.map(x => <label className="chk" key={x}><input type="checkbox" checked={n.includes(x)} onChange={() => flip(x)} />{x}</label>)}
      <p className="muted">Browser permission: {perm || "unsupported"} {perm === "default" && <button className="pill" onClick={ask}>Allow notifications</button>}</p>
      <p className="muted">Your preferences are saved. Alerts will fire once live-score notifications are switched on.</p></div>
    <h3 id="account">Account</h3><div className="card pad"><label className="chk">Username <input className="search" value={name} onChange={e => setName(e.target.value)} /></label>
      <button className="pill" onClick={() => persist({ username: name })}>Save</button> {note && <span className="muted">{note}</span>}
      {user && <p><button className="pill" onClick={() => supabase?.auth.signOut()}>Sign out</button></p>}</div></div>;
}
