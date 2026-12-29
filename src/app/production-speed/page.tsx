import { Shell, Filters } from "@/components/Shell";
import { loadDashboard } from "@/lib/dashboard";

export const dynamic = "force-dynamic";

export default async function SpeedPage() {
  const { speed, sample, sourceNote } = await loadDashboard();
  return (
    <Shell title="Production Speed" subtitle="Task created to finished, split by content type and stage" sample={sample} sourceNote={sourceNote}>
      <Filters items={[
        ["Date range", "16 Nov – 27 Dec 2026"],
        ["Week", "All 6 weeks"],
        ["Editor", "All editors"],
        ["Content type", "All video types"],
        ["Sprint", "All sprints"],
      ]} />
      <section className="grid kpis" style={{ marginBottom: 12 }}>
        {[
          ["Median cycle time", speed.median, "Created to approved"],
          ["Average cycle time", speed.average, "Same window"],
          ["A-roll vs B-roll", speed.split, "Median days"],
          ["Revision rounds / job", speed.rounds, "Haibara QC comments"],
          ["Launch lag", speed.launchLag, "Ready to Launch → live"],
        ].map(([l, v, n]) => (
          <div className="card" key={l}><div className="kpi-label">{l}</div><div className="kpi-value">{v}</div><div className="kpi-note">{n}</div></div>
        ))}
      </section>
      <section className="card" style={{ marginBottom: 12 }}>
        <div className="card-head">
          <div><h2>Brief-to-launch time</h2><p className="hint">Selected days from Brief Assigned to the first Launched status</p></div>
          <span className="badge sample">Sample · Monday</span>
        </div>
        <div className="grid kpis-4">
          <div><div className="kpi-label">Median</div><div className="kpi-value">7d</div></div>
          <div><div className="kpi-label">Copy & brief</div><div className="kpi-value">{speed.brief}</div></div>
          <div><div className="kpi-label">Creator wait</div><div className="kpi-value">{speed.creator}</div></div>
          <div><div className="kpi-label">Edit + QC</div><div className="kpi-value">{speed.qc}</div></div>
        </div>
      </section>
      <section className="card" style={{ marginBottom: 12 }}>
        <div className="card-head"><div><h2>Average journey by content type</h2><p className="hint">B-roll skips the creator wait. A-roll / UGC includes waiting on creator delivery.</p></div><span className="badge sample">Sample · Monday</span></div>
        {speed.journeys.map((j) => (
          <div key={j.label} style={{ display: "grid", gridTemplateColumns: "160px 1fr 70px", gap: 10, alignItems: "center", marginBottom: 8 }}>
            <span>{j.label}</span>
            <div className="bar"><span style={{ width: `${Math.min(100, (parseFloat(j.median) / 8) * 100)}%` }} /></div>
            <b>{j.median}</b>
          </div>
        ))}
      </section>
      <section className="card" style={{ marginBottom: 12 }}>
        <div className="card-head"><div><h2>Stage by stage</h2><p className="hint">Copy, waiting for creator, waiting for edit, and revision rounds from Haibara QC comments</p></div><span className="badge sample">Sample · Monday</span></div>
        <table>
          <thead><tr><th>STAGE</th><th>MEDIAN</th><th>OPEN</th><th>SLA</th><th>FLAG</th></tr></thead>
          <tbody>
            {speed.stages.map((s) => (
              <tr key={s.stage}><td>{s.stage}</td><td>{s.median}</td><td>{s.open}</td><td>{s.sla}</td><td>{s.flag}</td></tr>
            ))}
          </tbody>
        </table>
      </section>
      <section className="grid three" style={{ marginBottom: 12 }}>
        <div className="card"><div className="kpi-label">Brief assigned to complete</div><div className="kpi-value">{speed.briefAssigned}</div></div>
        <div className="card"><div className="kpi-label">Creator turnaround</div><div className="kpi-value">{speed.creatorTurnaround}</div></div>
        <div className="card"><div className="kpi-label">Creators on time</div><div className="kpi-value">{speed.creatorsOnTime}</div></div>
      </section>
      <section className="card">
        <div className="card-head"><h2>Stuck the longest</h2><span className="badge sample">Sample · Monday</span></div>
        <table>
          <thead><tr><th>VIDEO</th><th>EDITOR</th><th>STAGE</th><th>DAYS</th></tr></thead>
          <tbody>
            {speed.stuck.map((s) => (
              <tr key={s.name}><td>{s.name}</td><td>{s.editor}</td><td>{s.stage}</td><td>{s.days}</td></tr>
            ))}
          </tbody>
        </table>
      </section>
    </Shell>
  );
}
