import { Shell } from "@/components/Shell";
import { loadDashboard } from "@/lib/dashboard";

export const dynamic = "force-dynamic";

export default async function SuggestedPage() {
  const { suggested, sample, sourceNote } = await loadDashboard();
  return (
    <Shell title="Suggested KPIs" subtitle="22 suggested measures. Five are now adopted and marked in purple." sample={sample} sourceNote={sourceNote}>
      <section className="grid kpis-4" style={{ marginBottom: 16 }}>
        {suggested.startHere.map((c) => (
          <div key={c.title} className="hero-dark">
            <div className="kpi-label">START HERE</div>
            <h2 style={{ margin: "6px 0" }}>{c.title}</h2>
            <p className="kpi-note">{c.text}</p>
          </div>
        ))}
      </section>
      {suggested.groups.map((g) => (
        <section key={g.title} style={{ marginBottom: 18 }}>
          <h2 style={{ marginBottom: 2 }}>{g.title}</h2>
          <p className="hint" style={{ marginBottom: 10 }}>{g.note}</p>
          <div className="grid three">
            {g.cards.map((c) => (
              <div key={c.title} className="card" style={c.adopted ? { borderColor: "#6d5bd0" } : undefined}>
                <div className="card-head">
                  <h3>{c.title}</h3>
                  <span className="badge" style={{ background: c.adopted ? "#efeaff" : "#f3eee6", color: c.adopted ? "#6d5bd0" : "#6d746f" }}>{c.status}</span>
                </div>
                <p style={{ fontSize: 13, margin: "0 0 8px" }}>{c.text}</p>
                <p className="hint">{c.source}</p>
              </div>
            ))}
          </div>
        </section>
      ))}
      <p className="footer-note">Figures next to a source are early readings from current data. Thresholds and targets are proposals to agree with Haibara.</p>
    </Shell>
  );
}
