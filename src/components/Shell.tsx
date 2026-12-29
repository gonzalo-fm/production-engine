"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const dashboards = [
  ["/overview", "Overview"],
  ["/creative-output", "Creative Output"],
  ["/production-speed", "Production Speed"],
  ["/editor-leaderboard", "Editor Leaderboard"],
  ["/ai-usage", "AI Usage & Cost"],
] as const;

const spec = [
  ["/suggested-kpis", "Suggested KPIs"],
  ["/data-spec", "Data Spec"],
] as const;

export function Shell({
  title,
  subtitle,
  children,
  sample = true,
  sourceNote,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  sample?: boolean;
  sourceNote?: string;
}) {
  const path = usePathname();
  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="logo">tobio<span>&apos;s</span></div>
        <div className="eyebrow">PRODUCTION ENGINE</div>
        <nav className="nav">
          <div className="nav-label">DASHBOARDS</div>
          {dashboards.map(([href, label]) => (
            <Link key={href} href={href} className={path === href ? "active" : ""}>{label}</Link>
          ))}
          <div className="nav-label">SPEC</div>
          {spec.map(([href, label]) => (
            <Link key={href} href={href} className={path === href ? "active" : ""}>{label}</Link>
          ))}
        </nav>
        <div className="sources">
          <div className="nav-label">DATA SOURCES</div>
          <div className="source-row"><span><i className="dot on" />Monday</span><span>Sample</span></div>
          <div className="source-row"><span><i className="dot on" />Meta via Atria</span><span>Sample</span></div>
          <div className="source-row"><span><i className="dot off" />Higgsfield</span><span>Not connected</span></div>
        </div>
        <div className="userchip">
          <div className="avatar">G</div>
          <div>
            <div style={{ fontSize: 13 }}>Gonzalo</div>
            <div style={{ fontSize: 11, color: "#9bb5ad" }}>Founder</div>
          </div>
        </div>
      </aside>
      <main className="main">
        <div className="topbar">
          <div>
            <h1>{title}</h1>
            <p className="sub">{subtitle}</p>
          </div>
          <a className="btn" href="/api/export">Export CSV</a>
        </div>
        {sample ? (
          <div className="banner">
            {sourceNote || "Sample data matching the 29 Dec 2026 spec. Figures stay labeled until a live sync writes real rows into Supabase."}
          </div>
        ) : null}
        {children}
      </main>
    </div>
  );
}

export function Filters({ items }: { items: [string, string][] }) {
  return (
    <div className="filters">
      {items.map(([k, v]) => (
        <div className="chip" key={k}>{k} · <b>{v}</b></div>
      ))}
    </div>
  );
}
