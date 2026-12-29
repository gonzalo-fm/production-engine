import { Shell, Filters } from "@/components/Shell";
import { loadDashboard } from "@/lib/dashboard";

export const dynamic = "force-dynamic";

export default async function LeaderboardPage() {
  const { leaderboard, sample, sourceNote } = await loadDashboard();
  return (
    <Shell title="Editor Leaderboard" subtitle="Ad spend, ROAS and CPA per editor, parsed from the ad name" sample={sample} sourceNote={sourceNote}>
      <Filters items={[
        ["Date range", "16 Nov – 27 Dec 2026"],
        ["Week", "All 6 weeks"],
        ["Editor", "All editors"],
        ["Content type", "All video types"],
        ["Sprint", "All sprints"],
      ]} />
      <section className="grid kpis" style={{ marginBottom: 12 }}>
        {[
          ["Meta spend", leaderboard.spend, "29 Nov – 28 Dec"],
          ["Spend tied to an editor", leaderboard.tied, "Name or Monday match"],
          ["Editors active", leaderboard.active, "Monika, Rita, Anna, Rawan"],
          ["Revision rounds / job", leaderboard.rounds, "Haibara QC"],
          ["First-pass approval", leaderboard.firstPass, "No revision requested"],
        ].map(([l, v, n]) => (
          <div className="card" key={l}><div className="kpi-label">{l}</div><div className="kpi-value">{v}</div><div className="kpi-note">{n}</div></div>
        ))}
      </section>
      <section className="card" style={{ marginBottom: 12 }}>
        <div className="card-head"><div><h2>Rankings</h2><p className="hint">Composite score out of 100, using the proposed weights from the spec</p></div><span className="badge sample">Sample · Monday + Atria</span></div>
        <table>
          <thead><tr><th>#</th><th>EDITOR</th><th>META SPEND</th><th>ROAS</th><th>CPA</th><th>VIDS/WK</th><th>ROUNDS</th><th>FIRST PASS</th><th>SCORE</th></tr></thead>
          <tbody>
            {leaderboard.rows.map((r) => (
              <tr key={r.name}>
                <td>{r.rank}</td><td>{r.name}</td><td>{r.spend}</td><td>{r.roas}</td><td>{r.cpa}</td><td>{r.vids}</td><td>{r.rounds}</td><td>{r.first}</td>
                <td>{r.score ? <><div className="bar"><span style={{ width: `${r.score}%` }} /></div> {r.score}</> : "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <section className="card" style={{ marginBottom: 12 }}>
        <div className="card-head"><h2>Other people with Meta spend · not ranked</h2></div>
        <table>
          <thead><tr><th>NAME</th><th>SPEND</th><th>NOTE</th></tr></thead>
          <tbody>{leaderboard.others.map((o) => <tr key={o.name}><td>{o.name}</td><td>{o.spend}</td><td>{o.note}</td></tr>)}</tbody>
        </table>
      </section>
      <section className="card" style={{ marginBottom: 12 }}>
        <div className="card-head"><div><h2>ROAS and CPA by editor</h2><p className="hint">Account ROAS 1.00 · CPA €55.6. Best ROAS {leaderboard.bestRoas}. Lowest CPA {leaderboard.lowestCpa}.</p></div><span className="badge sample">Sample · Atria</span></div>
        <div className="grid kpis-4">
          <div><div className="kpi-label">Account ROAS</div><div className="kpi-value">{leaderboard.accountRoas}</div></div>
          <div><div className="kpi-label">Account CPA</div><div className="kpi-value">{leaderboard.accountCpa}</div></div>
          <div><div className="kpi-label">Best ROAS</div><div className="kpi-value">{leaderboard.bestRoas}</div></div>
          <div><div className="kpi-label">Lowest CPA</div><div className="kpi-value">{leaderboard.lowestCpa}</div></div>
        </div>
      </section>
      <section className="card">
        <div className="card-head"><h2>Top ads by spend</h2><span className="badge sample">Sample</span></div>
        <table>
          <thead><tr><th>AD NAME</th><th>EDITOR</th><th>SPEND</th><th>ROAS</th></tr></thead>
          <tbody>{leaderboard.ads.map((a) => <tr key={a.name}><td>{a.name}</td><td>{a.editor}</td><td>{a.spend}</td><td>{a.roas}</td></tr>)}</tbody>
        </table>
        <p className="footer-note">Editor is parsed from the ad naming convention: underscore format uses the 4th token from the end, legacy dash format uses the last name token, pipe format uses the 8th field. “ - Copy N” is stripped first.</p>
      </section>
    </Shell>
  );
}
