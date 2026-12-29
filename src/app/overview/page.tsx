import { Shell, Filters } from "@/components/Shell";
import { Donut, Spark, StackedWeeks } from "@/components/Charts";
import { loadDashboard } from "@/lib/dashboard";

export const dynamic = "force-dynamic";

export default async function OverviewPage() {
  const { overview, sample, sourceNote } = await loadDashboard();
  return (
    <Shell title="Production Overview" subtitle="How the creative team is performing at a glance" sample={sample} sourceNote={sourceNote}>
      <Filters items={[
        ["Date range", "16 Nov – 27 Dec 2026"],
        ["Week", "All 6 weeks"],
        ["Editor", "All editors"],
        ["Content type", "All video types"],
        ["Sprint", "All sprints"],
      ]} />

      <section className="hero">
        <div className="hero-dark">
          <div className="card-head">
            <div className="kpi-label">Hit rate · December 2026</div>
            <span className="badge sample">Sample</span>
          </div>
          <div className="kpi-value">{overview.hitRate}</div>
          <div className="kpi-note">{overview.hits} hits / {overview.launched} launched videos</div>
          <p className="kpi-note">A hit averages at least €1,000 a day in Meta spend at a CPA of €40 or less.</p>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginTop: 16 }}>
            <div><div className="kpi-label">Hits</div><b>0</b></div>
            <div><div className="kpi-label">Launched</div><b>89</b></div>
            <div><div className="kpi-label">Spend / hit</div><b>—</b></div>
          </div>
        </div>
        <div className="card">
          <div className="card-head">
            <div>
              <h2>Hit rate trend</h2>
              <p className="hint">Videos launched by the week they launched. Daily spend vs €1,000/day.</p>
            </div>
            <span className="badge sample">Sample · Atria</span>
          </div>
          <Spark values={overview.hitTrend.map((p) => p.value + 0.2)} />
          <div className="legend">{overview.hitTrend.map((p) => <span key={p.label}>{p.label}: {p.value}%</span>)}</div>
        </div>
      </section>

      <section className="grid two" style={{ marginBottom: 12 }}>
        <div className="card">
          <div className="card-head">
            <div>
              <h2>Hit videos</h2>
              <p className="hint">No video launched this month cleared €1,000/day at CPA ≤ €40.</p>
            </div>
            <span className="badge sample">Sample</span>
          </div>
          <table>
            <thead><tr><th>VIDEO</th><th>EDITOR</th><th>SPEND / DAY</th><th>CPA</th><th>ROAS</th></tr></thead>
            <tbody><tr><td colSpan={5}>No hits in this window.</td></tr></tbody>
          </table>
        </div>
        <div className="card">
          <div className="card-head"><h2>Hit rate by editor</h2><span className="badge sample">Sample</span></div>
          <table>
            <thead><tr><th>EDITOR</th><th>LAUNCHED</th><th>HITS</th><th>RATE</th></tr></thead>
            <tbody>
              {overview.hitByEditor.map((r) => (
                <tr key={r.editor}><td>{r.editor}</td><td>{r.launched}</td><td>{r.hits}</td><td>{r.rate}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="grid two" style={{ marginBottom: 12 }}>
        <div className="card">
          <div className="card-head">
            <div>
              <h2>ROAS, CPA and spend per video</h2>
              <p className="hint">Spend per video produced = Meta spend in the period ÷ videos finished.</p>
            </div>
            <span className="badge sample">Sample</span>
          </div>
          <div className="grid three" style={{ marginBottom: 10 }}>
            <div><div className="kpi-label">Spend / video</div><div className="kpi-value" style={{ fontSize: 22 }}>{overview.spendPerVideo}</div></div>
            <div><div className="kpi-label">Account ROAS</div><div className="kpi-value" style={{ fontSize: 22 }}>1.00</div></div>
            <div><div className="kpi-label">Account CPA</div><div className="kpi-value" style={{ fontSize: 22 }}>€55.6</div></div>
          </div>
          <table>
            <thead><tr><th>EDITOR</th><th>SPEND</th><th>ROAS</th><th>CPA</th><th>PURCHASES</th></tr></thead>
            <tbody>
              {overview.roas.map((r) => (
                <tr key={r.editor}><td>{r.editor}</td><td>{r.spend}</td><td>{r.roas}</td><td>{r.cpa}</td><td>{r.purchases}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="card">
          <div className="card-head">
            <div>
              <h2>Total cost per creative</h2>
              <p className="hint">(all salaries + all tool costs) / total video output</p>
            </div>
            <span className="badge sample">Managers</span>
          </div>
          <div className="kpi-value">{overview.costPerCreative}</div>
          <p className="kpi-note">{overview.costNote}</p>
          <div className="grid two-eq" style={{ marginTop: 12 }}>
            {overview.costParts.map((p) => (
              <div key={p.label}><div className="kpi-label">{p.label}</div><b>{p.value}</b></div>
            ))}
          </div>
          <p className="hint" style={{ marginTop: 10 }}>Salaries and tools are editable in the Supabase cost_lines table. Mercury and Wise sync tool spend when those tokens are set.</p>
        </div>
      </section>

      <section className="card" style={{ marginBottom: 12 }}>
        <div className="card-head">
          <div>
            <h2>Brief-to-launch time</h2>
            <p className="hint">{overview.briefNote}</p>
          </div>
          <span className="badge sample">Sample · Monday</span>
        </div>
        <div className="grid" style={{ gridTemplateColumns: "160px 1fr", alignItems: "center" }}>
          <div className="kpi-value">{overview.briefToLaunch}</div>
          <div className="grid three">
            {overview.briefSplit.map((s) => (
              <div key={s.label}><div className="kpi-label">{s.label}</div><b>{s.value}</b></div>
            ))}
          </div>
        </div>
      </section>

      <section className="grid kpis" style={{ marginBottom: 12 }}>
        {[
          ["Videos finished", overview.videosFinished, overview.videosNote],
          ["Last full week", overview.lastWeek, overview.lastWeekNote],
          ["Median cycle time", overview.cycle, overview.cycleNote],
          ["Revision rounds / job", overview.rounds, overview.roundsNote],
          ["Meta spend · 30 days", overview.metaSpend, overview.metaNote],
        ].map(([label, value, note]) => (
          <div className="card" key={label}>
            <div className="kpi-label">{label}</div>
            <div className="kpi-value">{value}</div>
            <div className="kpi-note">{note}</div>
          </div>
        ))}
      </section>

      <section className="grid two" style={{ marginBottom: 12 }}>
        <div className="card">
          <div className="card-head">
            <div><h2>Videos finished per week</h2><p className="hint">Open Creative Output for batch detail</p></div>
            <span className="badge sample">Sample · Monday</span>
          </div>
          <StackedWeeks rows={overview.weeks} />
          <div className="legend">
            <span><i className="swatch" style={{ background: "#1f8a78" }} />A-roll / UGC</span>
            <span><i className="swatch" style={{ background: "#3d6fd8" }} />B-roll / Mashup</span>
            <span><i className="swatch" style={{ background: "#6d5bd0" }} />AI video</span>
            <span><i className="swatch" style={{ background: "#c8bfb0" }} />Not tagged</span>
          </div>
        </div>
        <div className="card">
          <div className="card-head"><h2>Needs attention</h2><span className="badge sample">Sample · Monday</span></div>
          <div style={{ display: "grid", gap: 8 }}>
            {overview.attention.map((a) => (
              <div key={a.tag} style={{ display: "grid", gridTemplateColumns: "78px 1fr", gap: 8, alignItems: "start" }}>
                <span className={`badge ${a.tone}`}>{a.tag}</span>
                <span style={{ fontSize: 13 }}>{a.text}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="card" style={{ marginBottom: 12 }}>
        <div className="card-head">
          <div>
            <h2>Pipeline right now</h2>
            <p className="hint">Open videos created since 16 Nov and the median time they have spent in their current stage</p>
          </div>
          <span className="badge sample">Sample · Monday</span>
        </div>
        <div className="grid" style={{ gridTemplateColumns: "repeat(7, minmax(0, 1fr))" }}>
          {overview.pipeline.map((p) => (
            <div key={p.stage}>
              <div className="kpi-label">{p.stage}</div>
              <div className="kpi-value" style={{ fontSize: 24 }}>{p.count}</div>
              <div className="kpi-note">{p.wait}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="grid two" style={{ marginBottom: 12 }}>
        <div className="card">
          <div className="card-head"><h2>Editor leaderboard</h2><span className="badge sample">Sample · Monday + Atria</span></div>
          <table>
            <thead><tr><th>#</th><th>EDITOR</th><th>SPEND</th><th>VIDS/WK</th><th>ROUNDS</th><th>SCORE</th></tr></thead>
            <tbody>
              {overview.editors.map((e) => (
                <tr key={e.name}>
                  <td>#{e.rank}</td><td>{e.name}</td><td>{e.spend}</td><td>{e.vids}</td><td>{e.rounds}</td>
                  <td><div className="bar"><span style={{ width: `${e.score}%` }} /></div> {e.score}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="hint">{overview.editorNote}</p>
        </div>
        <div className="card">
          <div className="card-head">
            <div><h2>Cycle time by content type</h2><p className="hint">Median to the right, bar shows average days by stage</p></div>
            <span className="badge sample">Sample · Monday</span>
          </div>
          {overview.cycleTypes.map((c) => (
            <div key={c.label} style={{ marginBottom: 10 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12 }}><span>{c.label}</span><b>{c.median}</b></div>
              <div style={{ display: "flex", height: 10, borderRadius: 99, overflow: "hidden", marginTop: 4 }}>
                {c.parts.map((p, i) => (
                  <span key={i} style={{ width: `${p}%`, background: ["#c4b49a", "#e0a15a", "#d8c15a", "#7aa0d8", "#1f8a78", "#c44536", "#d9d3c7"][i] }} />
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="grid two">
        <div className="card">
          <div className="card-head"><h2>Recently finished batches</h2><span className="badge sample">Sample · Monday</span></div>
          <table>
            <thead><tr><th>BATCH</th><th>EDITORS</th><th>TYPE</th><th>DONE</th><th>DATE</th></tr></thead>
            <tbody>
              {overview.batches.map((b) => (
                <tr key={b.batch}><td>{b.batch}</td><td>{b.editors}</td><td>{b.type}</td><td>{b.done}</td><td>{b.date}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="card">
          <div className="card-head">
            <div><h2>AI spend (Higgsfield)</h2><p className="hint">Team plan returns credits, not a dollar rate</p></div>
            <span className="badge sample">Sample</span>
          </div>
          <div className="grid three">
            <div><div className="kpi-label">Credits / finished AI video</div><b>{overview.ai.costPerVideo}</b></div>
            <div><div className="kpi-label">Credits left</div><b>{overview.ai.creditsLeft}</b></div>
            <div><div className="kpi-label">Failed</div><b>{overview.ai.failed}</b></div>
          </div>
          <div style={{ marginTop: 12 }}>
            <Donut
              caption="GENS"
              center="1,954"
              slices={[
                { name: "Anna", pct: 49, color: "#1f8a78" },
                { name: "Rita", pct: 41, color: "#6d5bd0" },
                { name: "Rawan", pct: 12, color: "#e0a15a" },
              ]}
            />
          </div>
        </div>
      </section>

      <p className="footer-note">
        Source: Monday board Creative Sprints (5102524761) and its subitems (5102524766). One subitem with Style = Video counts as one video, finished the first time it reaches Ready to Launch or Launched. Weeks run Monday to Sunday, ICT. Sample snapshot 29 Dec 2026. Meta figures cover 29 Nov–28 Dec and currently come from Atria until a Meta Marketing API token is available.
      </p>
    </Shell>
  );
}
