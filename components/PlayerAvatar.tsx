"use client";
import { useEffect, useState } from "react";
const initials = (n: string) => n.split(/\s+/).filter(Boolean).slice(-2).map(w => w[0]).join("").toUpperCase() || "?";
// Round avatar: shows initials, and swaps in a real photo when `team` is given and one is found.
export default function PlayerAvatar({ name, size = 36, team }: { name: string; size?: number; team?: string }) {
  const [src, setSrc] = useState("");
  useEffect(() => { if (!team) return; let live = true;
    fetch(`/api/photo?name=${encodeURIComponent(name)}&team=${encodeURIComponent(team)}`).then(r => r.json()).then(d => { if (live && d.url) setSrc(d.url); }).catch(() => {});
    return () => { live = false; }; }, [name, team]);
  return <span className="pav" style={{ width: size, height: size, fontSize: size * 0.42 }} aria-hidden="true">{src ? <img src={src} alt="" onError={() => setSrc("")} /> : initials(name)}</span>;
}
