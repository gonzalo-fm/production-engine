import { Shell, Filters } from "@/components/Shell";
import { CreditBars, Donut } from "@/components/Charts";
import { loadDashboard } from "@/lib/dashboard";

const colors = ["#1f8a78", "#6d5bd0", "#e0a15a", "#3d6fd8", "#c8bfb0"];

export const dynamic = "force-dynamic";

export default async function AiUsagePage() {
  const { aiUsage, sample, sourceNote } = await loadDashboard();
  return (
    <Shell title="AI Usage & Cost" subtitle="Higgsfield credit usage across the org, by user, model and day" sample={sample} sourceNote={sourceNote}>
      <Filters items={[
        ["Date range", "30 Nov – 29 Dec 2026"],
        ["Week", "Last 30 days"],
        ["Editor", "All editors"],
        ["Content type", "AI video"],
      ]} />
      <section className="card" style={{ marginBottom: 12 }}>
        <div className="card-head">
          <div><h2>AI output on Monday</h2><p className="hint">Videos tagged with an AI format, 16 Nov – 27 Dec</p></div>
          <span className="badge sample">Sample · Monday</span>
        </div>
        <div className="grid" style={{ gridTemplateColumns: "1fr 1fr 1fr 1.2fr" }}>
          <div><div className="kpi-label">Finished AI videos · 6 weeks</div><div className="kpi-value">{aiUsage.finished}</div><div className="kpi-note">{aiUsage.finishedNote}</div></div>
          <div><div className="kpi-label">AI videos in progress</div><div className="kpi-value">{aiUsage.inProgress}</div><div className="kpi-note">Tagged with an AI format</div></div>
          <div><div className="kpi-label">Median AI cycle time</div><div className="kpi-value">{aiUsage.cycle}</div><div className="kpi-note">Created to approved</div></div>
          <div>
            <div className="kpi-label">BY FORMAT</div>
            {aiUsage.formats.map((f) => (
              <div key={f.name} style={{ display: "grid", gridTemplateColumns: "1fr 80px 24px", gap: 6, alignItems: "center", fontSize: 12, marginTop: 4 }}>
                <span>{f.name}</span>
                <div className="bar"><span style={{ width: `${(f.n / 14) * 100}%`, background: "#6d5bd0" }} /></div>
                <b>{f.n}</b>
              </div>
            ))}
          </div>
        </div>
      </section>
      <div className="banner">
        Sample Higgsfield figures for 30 Nov – 29 Dec 2026 (UTC). Spend is in credits. This team plan returns team totals; per-user and per-model panels show completed generations. Live sync uses the Higgsfield organization usage API when HIGGSFIELD_ORG_KEY is set, otherwise CSV import.
      </div>
      <section className="grid kpis" style={{ marginBottom: 12 }}>
        {[
          ["AI spend", aiUsage.credits, aiUsage.creditsNote],
          ["Cost / finished AI video", aiUsage.costPerVideo, "20,493.7 credits ÷ 641 videos"],
          ["Generations", aiUsage.generations, "1,934 completed"],
          ["Not completed", aiUsage.failed, "20 of 1,954 not completed"],
          ["Credits remaining", aiUsage.remaining, "Tobio's team workspace"],
        ].map(([l, v, n]) => (
          <div className="card" key={l}><div className="kpi-label">{l}</div><div className="kpi-value" style={{ fontSize: 24 }}>{v}</div><div className="kpi-note">{n}</div></div>
        ))}
      </section>
      <section className="grid two-eq" style={{ marginBottom: 12 }}>
        <div className="card">
          <div className="card-head"><h2>Generations by user</h2><span className="badge sample">Sample · Higgsfield</span></div>
          <Donut caption="COMPLETED" center="1,954" slices={aiUsage.byUser.map((u, i) => ({ name: u.name, pct: Number(u.pct.replace("%", "")), color: colors[i] }))} />
        </div>
        <div className="card">
          <div className="card-head"><h2>Generations by model</h2><span className="badge sample">Sample · Higgsfield</span></div>
          <Donut caption="COMPLETED" center="1,954" slices={aiUsage.byModel.map((u, i) => ({ name: u.name, pct: Number(u.pct.replace("%", "")), color: colors[i] }))} />
        </div>
      </section>
      <section className="grid two" style={{ marginBottom: 12 }}>
        <div className="card">
          <div className="card-head"><div><h2>Spend per day</h2><p className="hint">Team credits per UTC day</p></div><span className="badge sample">Sample · Higgsfield</span></div>
          <CreditBars rows={aiUsage.days} />
        </div>
        <div className="card">
          <div className="card-head"><h2>Credit balance</h2><span className="badge sample">Sample · Higgsfield</span></div>
          <div className="kpi-value">{aiUsage.remaining}</div>
          <p className="kpi-note">credits remaining in Tobio&apos;s workspace</p>
          <table>
            <tbody>
              <tr><td>Burn rate</td><td>{aiUsage.burn}</td></tr>
              <tr><td>Runway at this rate</td><td>{aiUsage.runway}</td></tr>
              <tr><td>Credits per generation</td><td>{aiUsage.perGen}</td></tr>
              <tr><td>Generations per video</td><td>{aiUsage.gensPerVideo}</td></tr>
              <tr><td>Finished AI videos</td><td>{aiUsage.finishedAi}</td></tr>
            </tbody>
          </table>
        </div>
      </section>
      <section className="card" style={{ marginBottom: 12 }}>
        <div className="card-head"><h2>Usage by user</h2><span className="badge sample">Sample · Higgsfield</span></div>
        <table>
          <thead><tr><th>USER</th><th>GENERATIONS</th><th>FAILED</th><th>FINISHED VIDEOS</th><th>SHARE</th></tr></thead>
          <tbody>{aiUsage.users.map((u) => <tr key={u.name}><td>{u.name}</td><td>{u.gens}</td><td>{u.failed}</td><td>{u.videos}</td><td>{u.share}</td></tr>)}</tbody>
        </table>
      </section>
      <section className="grid two">
        <div className="card">
          <div className="card-head"><div><h2>Usage by model</h2><p className="hint">Credits per model are not exposed on this plan</p></div><span className="badge sample">Sample</span></div>
          <table>
            <thead><tr><th>MODEL</th><th>TYPE</th><th>GENS</th><th>CREDITS</th><th>SHARE</th></tr></thead>
            <tbody>{aiUsage.models.map((m) => <tr key={m.name}><td>{m.name}</td><td>{m.type}</td><td>{m.gens}</td><td>{m.credits}</td><td>{m.share}</td></tr>)}</tbody>
          </table>
        </div>
        <div className="card">
          <div className="card-head"><h2>Most expensive videos</h2><span className="badge sample">Example data</span></div>
          <p className="hint">Example only. Higgsfield has no per-video cost on this plan.</p>
          <table>
            <thead><tr><th>VIDEO</th><th>USER</th><th>GENS</th><th>COST</th></tr></thead>
            <tbody>
              <tr><td>Example AI drama 01</td><td>Anna</td><td>96</td><td>$42</td></tr>
              <tr><td>Example AI drama 02</td><td>Monika</td><td>80</td><td>$36</td></tr>
              <tr><td>Example AI B-roll 03</td><td>Rawan</td><td>54</td><td>$24</td></tr>
              <tr><td>Example AI song 04</td><td>Monika</td><td>40</td><td>$18</td></tr>
            </tbody>
          </table>
        </div>
      </section>
    </Shell>
  );
}
