export default function About() {
  const B = ({ t, children }: { t: string; children: React.ReactNode }) => <section className="card about-card"><h3>{t}</h3>{children}</section>;
  return <div className="wrap">
    <h1>About FootyUV</h1>
    <p className="about-lead">Scores, tables and football news in one fast place. Follow your teams, skip the clutter.</p>
    <div className="about-grid">
      <B t="What you get"><p>Live scores and fixtures, league tables, team and player pages, and headlines from BBC Sport. Star a team and its games get pinned to the top.</p></B>
      <B t="Where the data comes from"><p>Matches and competitions come from football-data.org. Without an API token the site shows clearly labelled demo data, which is not real. News links go to the original publisher.</p></B>
      <B t="Good to know"><p>Search covers the teams, leagues and fixtures your data plan includes, not every player in the world. Scores refresh about every minute while the page is open.</p></B>
    </div>
    <p className="about-foot">Always check the official competition or club source to confirm anything important.</p>
  </div>;
}
