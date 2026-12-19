"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
export default function Auth() {
  const r = useRouter(); const [mode, setMode] = useState<"in" | "up" | "forgot">("in");
  const [email, setEmail] = useState(""), [pw, setPw] = useState(""), [name, setName] = useState(""), [msg, setMsg] = useState(""), [busy, setBusy] = useState(false);
  if (!supabase) return <div className="wrap"><div className="state">Supabase isn't configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local and restart the server.</div></div>;
  const go = async (e: React.FormEvent) => { e.preventDefault(); setBusy(true); setMsg("");
    try {
      if (mode === "in") { const { error } = await supabase!.auth.signInWithPassword({ email, password: pw }); if (error) throw error; r.push("/profile"); }
      else if (mode === "up") { const { data, error } = await supabase!.auth.signUp({ email, password: pw, options: { data: { username: name } } }); if (error) throw error;
        if (data.session) r.push("/profile"); else setMsg("Check your email to confirm your account, then sign in."); }
      else { const { error } = await supabase!.auth.resetPasswordForEmail(email, { redirectTo: `${location.origin}/auth/reset` }); if (error) throw error; setMsg("Password reset email sent."); }
    } catch (x: any) { setMsg(x.message); }
    setBusy(false); };
  return <div className="wrap" style={{ maxWidth: 420 }}><h1>{mode === "in" ? "Welcome back" : mode === "up" ? "Join the squad" : "Reset password"}</h1>
    <form onSubmit={go} className="card pad authform">
      {mode === "up" && <input className="search" placeholder="Username" value={name} onChange={e => setName(e.target.value)} required />}
      <input className="search" type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} required />
      {mode !== "forgot" && <input className="search" type="password" placeholder="Password (6+ characters)" minLength={6} value={pw} onChange={e => setPw(e.target.value)} required />}
      <button className="pill on" disabled={busy}>{busy ? "Please wait..." : mode === "in" ? "Sign in" : mode === "up" ? "Sign up" : "Send reset email"}</button>
      {msg && <p className="muted">{msg}</p>}
      <p className="muted">{mode !== "in" && <button type="button" className="lnk" onClick={() => setMode("in")}>Sign in</button>}{mode !== "up" && <button type="button" className="lnk" onClick={() => setMode("up")}>Create account</button>}{mode !== "forgot" && <button type="button" className="lnk" onClick={() => setMode("forgot")}>Forgot password?</button>}</p>
    </form></div>;
}
