"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
export default function Reset() {
  const r = useRouter(); const [pw, setPw] = useState(""), [msg, setMsg] = useState("");
  const go = async (e: React.FormEvent) => { e.preventDefault(); const { error } = await supabase!.auth.updateUser({ password: pw }); if (error) setMsg(error.message); else r.push("/profile"); };
  return <div className="wrap" style={{ maxWidth: 420 }}><h1>Choose a new password</h1><form onSubmit={go} className="card pad authform">
    <input className="search" type="password" minLength={6} placeholder="New password" value={pw} onChange={e => setPw(e.target.value)} required /><button className="pill on">Update password</button>{msg && <p className="muted">{msg}</p>}</form></div>;
}
