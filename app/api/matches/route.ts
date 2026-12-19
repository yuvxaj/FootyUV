import { NextRequest, NextResponse } from "next/server";
import { range } from "@/lib/demo";
export const dynamic = "force-dynamic";
export async function GET(req: NextRequest) {
  const p = req.nextUrl.searchParams, re = /^\d{4}-\d{2}-\d{2}$/;
  const from = p.get("from") ?? "", to = p.get("to") ?? "";
  if (!re.test(from) || !re.test(to)) return NextResponse.json({ error: "from/to must be YYYY-MM-DD." }, { status: 400 });
  const token = process.env.FOOTBALL_DATA_TOKEN?.trim();
  if (!token) return NextResponse.json({ matches: range(from, to), demo: true });
  for (let i = 0; i < 3; i++) {
    const r = await fetch(`https://api.football-data.org/v4/matches?dateFrom=${from}&dateTo=${to}`, { headers: { "X-Auth-Token": token }, next: { revalidate: 30 } });
    if (r.status === 429) { await new Promise(s => setTimeout(s, 1500 * (i + 1))); continue; }
    if (!r.ok) {
      // Pass the provider's own explanation through so plan/date limits are visible in the UI instead of a bare 502.
      let why = ""; try { why = (await r.json())?.message ?? ""; } catch {}
      return NextResponse.json({ error: `Football provider returned ${r.status}${why ? `: ${why}` : "."}`, requestedRange: { from, to } }, { status: r.status === 403 || r.status === 400 ? r.status : 502 });
    }
    const payload = await r.json();
    const matches = Array.isArray(payload.matches) ? payload.matches : [];
    return NextResponse.json({ matches, requestedRange: { from, to }, source: "football-data.org", count: matches.length });
  }
  return NextResponse.json({ error: "Rate limit reached. Try again in a minute." }, { status: 429 });
}
