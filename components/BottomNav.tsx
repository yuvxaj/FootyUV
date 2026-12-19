"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
const I = {
  scores: <path d="M13 2 4 14h7l-1 8 9-12h-7z" />,
  news: <><path d="M5 4h14v16H5z" /><path d="M8 9h8M8 13h8M8 17h5" /></>,
  you: <><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 4-6 8-6s8 2 8 6" /></>,
};
const TABS: [string, string, keyof typeof I][] = [["Scores", "/", "scores"], ["News", "/news", "news"], ["You", "/profile", "you"]];
export default function BottomNav() {
  const path = usePathname();
  return <nav className="bottom">{TABS.map(([n, h, i]) => <Link key={n} href={h} className={(h === "/" ? path === "/" : path.startsWith(h)) ? "on" : ""}>
    <svg viewBox="0 0 24 24">{I[i]}</svg>{n}</Link>)}</nav>;
}
