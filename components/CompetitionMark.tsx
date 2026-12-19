import React from "react";

type Competition = { id: number; name: string };

// Competition identities are loaded from their original vector logo files.
// Keep these as plain <img> elements so SVGs are rendered crisply at any size
// without requiring remote image-host configuration in next.config.js.
const logos: Record<number, { src: string; alt: string; fit?: "contain" | "cover" }> = {
  2021: {
    src: "https://commons.wikimedia.org/wiki/Special:FilePath/Premier_League.svg",
    alt: "Premier League official logo",
  },
  2014: {
    src: "https://commons.wikimedia.org/wiki/Special:FilePath/LaLiga_logo_(2023).svg",
    alt: "LaLiga official logo",
  },
  2002: {
    src: "https://commons.wikimedia.org/wiki/Special:FilePath/Bundesliga_logo.svg",
    alt: "Bundesliga official logo",
  },
  2019: {
    src: "https://commons.wikimedia.org/wiki/Special:FilePath/Serie_A.svg",
    alt: "Serie A official logo",
  },
  2015: {
    src: "https://commons.wikimedia.org/wiki/Special:FilePath/Ligue_1_McDonald's_logo.svg",
    alt: "Ligue 1 official logo",
  },
  2001: {
    src: "https://commons.wikimedia.org/wiki/Special:FilePath/UEFA_Champions_League_logo.svg",
    alt: "UEFA Champions League official logo",
  },
};

export default function CompetitionMark({ id, name }: Competition) {
  const logo = logos[id];
  if (!logo) {
    return <span className="competition-mark-fallback" role="img" aria-label={`${name} logo`}>{name.slice(0, 3).toUpperCase()}</span>;
  }
  return (
    <span className="competition-logo" role="img" aria-label={logo.alt}>
      <img src={logo.src} alt={logo.alt} loading="lazy" decoding="async" />
    </span>
  );
}
