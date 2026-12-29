export function StackedWeeks({
  rows,
}: {
  rows: { label: string; aroll: number; broll: number; ai: number; untagged: number; total: number }[];
}) {
  const max = Math.max(...rows.map((r) => r.total), 1);
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 14, height: 180, paddingTop: 8 }}>
      {rows.map((row) => (
        <div key={row.label} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
          <div style={{ fontSize: 11, color: "#6d746f" }}>{row.total}</div>
          <div style={{ width: "100%", height: 130, display: "flex", flexDirection: "column-reverse", borderRadius: 8, overflow: "hidden", background: "#f3eee6" }}>
            <div style={{ height: `${(row.aroll / max) * 100}%`, background: "#1f8a78" }} />
            <div style={{ height: `${(row.broll / max) * 100}%`, background: "#3d6fd8" }} />
            <div style={{ height: `${(row.ai / max) * 100}%`, background: "#6d5bd0" }} />
            <div style={{ height: `${(row.untagged / max) * 100}%`, background: "#c8bfb0" }} />
          </div>
          <div style={{ fontSize: 11, color: "#6d746f" }}>{row.label}</div>
        </div>
      ))}
    </div>
  );
}

export function CreditBars({ rows }: { rows: { label: string; credits: number }[] }) {
  const max = Math.max(...rows.map((r) => r.credits), 1);
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 8, height: 180 }}>
      {rows.map((row) => (
        <div key={row.label} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
          <div style={{ fontSize: 10, color: "#6d746f" }}>{row.credits ? row.credits.toLocaleString() : ""}</div>
          <div style={{ width: "100%", height: `${Math.max(4, (row.credits / max) * 130)}px`, background: row.credits ? "#1f8a78" : "#efe8dc", borderRadius: 6 }} />
          <div style={{ fontSize: 10, color: "#6d746f", transform: "rotate(-40deg)", whiteSpace: "nowrap" }}>{row.label}</div>
        </div>
      ))}
    </div>
  );
}

export function Donut({
  slices,
  center,
  caption,
}: {
  slices: { name: string; pct: number; color: string }[];
  center: string;
  caption: string;
}) {
  let acc = 0;
  const stops = slices
    .map((s) => {
      const start = acc;
      acc += s.pct;
      return `${s.color} ${start}% ${acc}%`;
    })
    .join(", ");
  return (
    <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
      <div
        style={{
          width: 132,
          height: 132,
          borderRadius: "50%",
          background: `conic-gradient(${stops})`,
          display: "grid",
          placeItems: "center",
          flex: "0 0 auto",
        }}
      >
        <div style={{ width: 84, height: 84, borderRadius: "50%", background: "#fffdf9", display: "grid", placeItems: "center", textAlign: "center" }}>
          <div>
            <div style={{ fontSize: 10, color: "#6d746f" }}>{caption}</div>
            <div style={{ fontWeight: 700 }}>{center}</div>
          </div>
        </div>
      </div>
      <div style={{ display: "grid", gap: 6, fontSize: 12 }}>
        {slices.map((s) => (
          <div key={s.name} style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
            <span><i className="swatch" style={{ background: s.color }} />{s.name}</span>
            <b>{s.pct}%</b>
          </div>
        ))}
      </div>
    </div>
  );
}

export function Spark({ values }: { values: number[] }) {
  const max = Math.max(...values, 1);
  const points = values
    .map((v, i) => `${(i / Math.max(values.length - 1, 1)) * 100},${40 - (v / max) * 32}`)
    .join(" ");
  return (
    <svg viewBox="0 0 100 44" width="100%" height="72" preserveAspectRatio="none">
      <polyline fill="none" stroke="#1f8a78" strokeWidth="2" points={points} />
    </svg>
  );
}
