import Image from "next/image";
import Link from "next/link";

const socials = [
  { name: "LinkedIn", href: process.env.NEXT_PUBLIC_LINKEDIN_URL, icon: "linkedin" },
  { name: "GitHub", href: process.env.NEXT_PUBLIC_GITHUB_URL, icon: "github" },
  { name: "Instagram", href: process.env.NEXT_PUBLIC_INSTAGRAM_URL, icon: "instagram" },
] as const;

function SocialIcon({ type }: { type: string }) {
  if (type === "linkedin") return <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M5.2 3.5a2.2 2.2 0 1 0 0 4.4 2.2 2.2 0 0 0 0-4.4ZM3.4 9.5H7v11H3.4v-11Zm5.8 0h3.5V11h.1c.5-.9 1.7-1.9 3.6-1.9 3.8 0 4.5 2.4 4.5 5.5v5.9h-3.7v-5.2c0-1.3 0-3-1.9-3s-2.2 1.4-2.2 2.9v5.3H9.2v-11Z"/></svg>;
  if (type === "github") return <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 .9a11.1 11.1 0 0 0-3.5 21.6c.6.1.8-.3.8-.6v-2.1c-3.2.7-3.9-1.4-3.9-1.4-.5-1.3-1.3-1.6-1.3-1.6-1-.7.1-.7.1-.7 1.1.1 1.7 1.1 1.7 1.1 1 1.7 2.5 1.2 3.1.9.1-.7.4-1.2.7-1.5-2.6-.3-5.3-1.3-5.3-5.7 0-1.3.5-2.3 1.2-3.1-.1-.3-.5-1.5.1-3.1 0 0 1-.3 3.2 1.2a11 11 0 0 1 5.8 0c2.2-1.5 3.2-1.2 3.2-1.2.6 1.6.2 2.8.1 3.1.8.8 1.2 1.8 1.2 3.1 0 4.4-2.7 5.4-5.3 5.7.4.3.8 1 .8 2v3.2c0 .3.2.7.8.6A11.1 11.1 0 0 0 12 .9Z"/></svg>;
  return <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" strokeWidth="2"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="2"/><circle cx="17.6" cy="6.7" r="1.2" fill="currentColor"/></svg>;
}

export default function Footer() {
  return <footer className="foot">
    <div className="foot-in">
      <Link href="/" aria-label="FootyUV home"><Image src="/footyuv-orbit-logo.webp" alt="FootyUV" width={360} height={180} className="foot-logo" /></Link>
      <nav className="foot-nav" aria-label="Site">
        <Link href="/">Scores</Link>
        <Link href="/#competitions">Leagues</Link>
        <Link href="/news">News</Link>
        <Link href="/profile">Profile</Link>
        <Link href="/about">About</Link>
      </nav>
      <div className="foot-me">
        <span>Built by <b>Yuvraj Singh Dodiya</b></span>
        <nav className="foot-socials" aria-label="Social profiles">
          {socials.map((social) => social.href ? <a key={social.name} href={social.href} target="_blank" rel="noopener noreferrer" aria-label={social.name} title={social.name}><SocialIcon type={social.icon}/></a> : <span key={social.name} className="is-unset" aria-label={`${social.name} link not configured`} title={`${social.name}: add URL in environment variables`}><SocialIcon type={social.icon}/></span>)}
        </nav>
      </div>
    </div>
    <p className="foot-copy">© 2026 FootyUV. Independent fan project, not affiliated with any league or club.</p>
  </footer>;
}
