"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useUser } from "@/lib/client";
import { supabase } from "@/lib/supabase";
type R = { type: string; name: string; sub: string; img: string; href: string };
export default function Nav() {
  const { user } = useUser(), router = useRouter(), path = usePathname(), inp = useRef<HTMLInputElement>(null);
  const [q, setQ] = useState(""), [res, setRes] = useState<R[]>([]), [open, setOpen] = useState(false), [sel, setSel] = useState(0), [menu, setMenu] = useState(false), [demo, setDemo] = useState(false);
  useEffect(() => { fetch("/api/data?t=status").then(r => r.json()).then(d => setDemo(!!d.demo)).catch(() => {}); }, []);
  useEffect(() => { const k = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); inp.current?.focus(); } };
    addEventListener("keydown", k); return () => removeEventListener("keydown", k); }, []);
  useEffect(() => { if (q.trim().length < 2) { setRes([]); return; }
    const t = setTimeout(() => fetch(`/api/data?t=search&q=${encodeURIComponent(q)}`).then(r => r.json()).then(d => { setRes(d.results ?? []); setSel(0); }), 250); return () => clearTimeout(t); }, [q]);
  useEffect(() => { setOpen(false); setMenu(false); setQ(""); }, [path]);
  const key = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setSel(s => Math.min(s + 1, res.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setSel(s => Math.max(s - 1, 0)); }
    else if (e.key === "Enter" && res[sel]) router.push(res[sel].href);
    else if (e.key === "Escape") { setOpen(false); inp.current?.blur(); } };
  return <>
    {demo && <div className="demo">Demo data. Add your football-data.org token to see real fixtures.</div>}
    <header className="nav">
      <Link href="/" className="logo" aria-label="FootyUV home"><img className="brand-logo" src="/footyuv-logo.webp" alt="FootyUV" /></Link>
      <div className="sbox"><input ref={inp} className="search" value={q} onChange={e => { setQ(e.target.value); setOpen(true); }} onFocus={() => setOpen(true)} onBlur={() => setTimeout(() => setOpen(false), 150)} onKeyDown={key} placeholder="Search teams, leagues, players" aria-label="Search" /><kbd>Ctrl K</kbd>
        {open && q.trim().length >= 2 && <div className="drop">{res.length === 0 ? <p className="muted pad">No results for “{q}”.</p> : res.map((r, i) =>
          <Link key={r.href} href={r.href} className={`hit ${i === sel ? "on" : ""}`}><img src={r.img} alt="" /><span>{r.name}<small>{r.type}{r.sub ? ` · ${r.sub}` : ""}</small></span></Link>)}</div>}</div>
      <nav className="links"><Link href="/" className={path === "/" ? "on" : ""}>Scores</Link><Link href="/news" className={path === "/news" ? "on" : ""}>News</Link></nav>
      <div className="pm"><button className="avatar" onClick={() => setMenu(!menu)} aria-label="Profile menu">{(user?.user_metadata?.username || user?.email || "R")[0].toUpperCase()}</button>
        {menu && <div className="drop right">{[["My profile", "/profile"], ["Following", "/profile#teams"], ["Favourite players", "/profile#players"], ["Alerts", "/profile#notifications"]].map(([n, h]) => <Link key={n} href={h} className="hit">{n}</Link>)}{user ? <button className="hit" onClick={() => supabase?.auth.signOut()}>Sign out</button> : <Link href="/auth" className="hit">Sign in or sign up</Link>}</div>}</div>
    </header>
  </>;
}
