import { Shell, Filters } from "@/components/Shell";
import { StackedWeeks } from "@/components/Charts";
import { loadDashboard } from "@/lib/dashboard";

export const dynamic = "force-dynamic";

export default async function CreativeOutputPage() {
  const { creativeOutput, sample, sourceNote } = await loadDashboard();
  return (
    <Shell title="Creative Output" subtitle="Videos produced per week, per batch and per subitem" sample={sample} sourceNote={sourceNote}>
      <Filters items={[
        ["Date range", "16 Nov – 27 Dec 2026"],
        ["Week", "All 6 weeks"],
        ["Editor", "All editors"],
        ["Content type", "All video types"],
        ["Sprint", "All sprints"],
      ]} />
      <section className="grid kpis-4" style={{ marginBottom: 12 }}>
        <div className="card"><div className="kpi-label">Videos finished</div><div className="kpi-value">124</div><div className="kpi-note">Style = Video, first Ready to Launch or Launched</div></div>
        <div className="card"><div className="kpi-label">Batches touched</div><div className="kpi-value">38</div><div className="kpi-note">Creative Sprints items with finished subitems</div></div>
        <div className="card"><div className="kpi-label">Format tagged</div><div className="kpi-value">35%</div><div className="kpi-note">81 of 124 finished videos have no Format</div></div>
        <div className="card"><div className="kpi-label">Last full week</div><div className="kpi-value">15</div><div className="kpi-note">-35% vs prior week</div></div>
      </section>
      <section className="card" style={{ marginBottom: 12 }}>
        <div className="card-head"><div><h2>Videos finished per week</h2><p className="hint">Monday to Sunday, ICT</p></div><span className="badge sample">Sample · Monday</span></div>
        <StackedWeeks rows={creativeOutput.weeks} />
      </section>
      <section className="grid two" style={{ marginBottom: 12 }}>
        <div className="card">
          <div className="card-head"><h2>Output by content type</h2><span className="badge sample">Sample</span></div>
          <table>
            <thead><tr><th>TYPE</th><th>VIDEOS</th></tr></thead>
            <tbody>{creativeOutput.byType.map((r) => <tr key={r.type}><td>{r.type}</td><td>{r.n}</td></tr>)}</tbody>
          </table>
        </div>
        <div className="card">
          <div className="card-head"><h2>Output by editor</h2><span className="badge sample">Sample</span></div>
          <table>
            <thead><tr><th>EDITOR</th><th>VIDEOS</th><th>PER WEEK</th></tr></thead>
            <tbody>{creativeOutput.byEditor.map((r) => <tr key={r.editor}><td>{r.editor}</td><td>{r.n}</td><td>{r.perWeek}</td></tr>)}</tbody>
          </table>
        </div>
      </section>
      <section className="card" style={{ marginBottom: 12 }}>
        <div className="card-head">
          <div><h2>Videos per item</h2><p className="hint">Creative Sprints board 5102524761 · Batch Status, Type, Ad Result</p></div>
          <span className="badge sample">Sample · Monday</span>
        </div>
        <table>
          <thead><tr><th>BATCH</th><th>SPRINT</th><th>TYPE</th><th>STATUS</th><th>SUBITEMS</th><th>FINISHED</th></tr></thead>
          <tbody>
            {creativeOutput.batches.map((b) => (
              <tr key={b.batch}><td>{b.batch}</td><td>{b.sprint}</td><td>{b.type}</td><td>{b.status}</td><td>{b.videos}</td><td>{b.finished}</td></tr>
            ))}
          </tbody>
        </table>
      </section>
      <section className="card">
        <div className="card-head">
          <div><h2>Subitems</h2><p className="hint">Board 5102524766 · Editor, Format, Style, External Creator, brief dates</p></div>
          <span className="badge sample">Sample · Monday</span>
        </div>
        <table>
          <thead><tr><th>KEY</th><th>NAME</th><th>EDITOR</th><th>FORMAT</th><th>CREATOR</th><th>STATUS</th></tr></thead>
          <tbody>
            {creativeOutput.subitems.map((s) => (
              <tr key={s.key}><td>{s.key}</td><td>{s.name}</td><td>{s.editor}</td><td>{s.format}</td><td>{s.creator}</td><td>{s.status}</td></tr>
            ))}
          </tbody>
        </table>
      </section>
      <p className="footer-note">Creators board 5102520278 supplies due date, posted date and on-time result for A-roll / UGC waits.</p>
    </Shell>
  );
}
