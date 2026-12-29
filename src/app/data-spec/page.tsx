import { Shell } from "@/components/Shell";

const kpis = [
  ["Creative Output", "Videos finished", "Approved videos in the period", "COUNT(subtasks) WHERE style='Video' AND finished_at IN range", "Monday 5102524766 · style color_mma5nna6", "15 min"],
  ["Creative Output", "Videos per week", "Finished videos grouped by week", "COUNT(*) GROUP BY week(finished_at, ICT Mon–Sun)", "stage_events.changed_at", "15 min"],
  ["Creative Output", "Videos per item", "Finished subitems inside each batch", "COUNT(*) GROUP BY task_id", "Monday 5102524761", "15 min"],
  ["Production Speed", "Cycle time", "Task created until video approved", "MEDIAN(finished_at − created_at)", "Monday created_at + status log", "15 min"],
  ["Production Speed", "Creator wait", "Time waiting for creator footage", "SUM(duration) WHERE stage='creator'", "Ready For Creator, Filming", "15 min"],
  ["Editor Leaderboard", "Meta spend per editor", "Ad spend credited to an editor", "SUM(spend) GROUP BY editor_id", "Meta via Atria · ad_name parsed", "Hourly"],
  ["Editor Leaderboard", "ROAS / CPA", "Return and cost per purchase", "SUM(revenue)/SUM(spend) · SUM(spend)/SUM(purchases)", "Meta via Atria", "Hourly"],
  ["Editor Leaderboard", "Revision rounds", "Change requests from Haibara after delivery", "SUM(rounds) / COUNT(videos)", "Monday updates by Haibara", "15 min"],
  ["AI Usage & Cost", "Finished AI videos", "Approved videos with AI content type", "COUNT(*) WHERE content_type='AI'", "Format dropdown_mm8k4vvv", "15 min"],
  ["AI Usage & Cost", "Credits remaining", "Org balance and days left", "balance / avg_daily_burn", "Higgsfield org credit balance", "Hourly"],
  ["Overview", "Hit rate", "% of launched videos averaging ≥ €1,000/day at CPA ≤ €40", "hits / launched", "ads_daily + score_config", "Hourly"],
  ["Overview", "Total cost per creative", "(salaries + tool costs) / video output", "SUM(cost_lines) / finished videos", "cost_lines, Mercury, Wise", "Daily"],
];

const tables = [
  ["editors", "id pk / name / email / role / monday_user_id / higgsfield_user_id / ad_name_tokens[] / weekly_target / active_from"],
  ["tasks", "id pk (monday item) / batch_no / name / sprint / batch_status / type / ad_result / created_at"],
  ["subtasks", "id pk / task_id / creative_key / editor_id / creator / format, content_type / style, status / brief dates / finished_at"],
  ["stage_events", "id pk / subtask_id / from_status, to_status / stage / changed_at / duration_s"],
  ["qc_comments", "id pk / subtask_id / author_id / body / posted_at / is_revision / round_no / reason"],
  ["creator_deals", "id pk / creator / status / assigned_on, due_on / posted_on / price_usd / result"],
  ["ads", "ad_id pk / account_id / ad_name / creative_key / editor_id / match_method / format"],
  ["ads_daily", "ad_id / date / spend, spend_eur / purchases / revenue / impressions"],
  ["ai_generations", "id pk / user_id / model / media_type / status / credits / created_at"],
  ["cost_lines", "salaries and tool costs, manual or synced from Mercury and Wise"],
  ["sync_runs", "source / started_at, ended_at / rows / status, error"],
];

export default function DataSpecPage() {
  return (
    <Shell title="Data Spec" subtitle="Definitions, sources and the Supabase schema behind every number">
      <section className="card" style={{ marginBottom: 12 }}>
        <div className="card-head"><h2>Data flow</h2></div>
        <div className="grid kpis-4">
          <div><b>Sources</b><p className="hint">Monday boards 5102524761, 5102524766, 5102520278 · Meta via Atria · Higgsfield org · Mercury · Wise</p></div>
          <div><b>Ingest</b><p className="hint">Vercel Cron calls sync functions and records each run in sync_runs</p></div>
          <div><b>Supabase</b><p className="hint">Postgres schema production_engine, plus public read views</p></div>
          <div><b>Vercel app</b><p className="hint">Dashboards behind @tobioshop.com Google login</p></div>
        </div>
      </section>
      <section className="card" style={{ marginBottom: 12 }}>
        <div className="card-head"><h2>KPI definitions</h2></div>
        <table>
          <thead><tr><th>GROUP</th><th>KPI</th><th>DEFINITION</th><th>FORMULA</th><th>SOURCE</th><th>REFRESH</th></tr></thead>
          <tbody>
            {kpis.map((r) => (
              <tr key={r[1]}>{r.map((c) => <td key={c}>{c}</td>)}</tr>
            ))}
          </tbody>
        </table>
      </section>
      <section className="card" style={{ marginBottom: 12 }}>
        <div className="card-head"><h2>Matching Meta ads to editors</h2></div>
        <table>
          <thead><tr><th>PATTERN</th><th>EXAMPLE</th><th>RULE</th></tr></thead>
          <tbody>
            <tr><td>New underscore format</td><td>S29_726_03_V1_Video_AIDrama_…_MonikaN_…</td><td>4th token from the end = editor</td></tr>
            <tr><td>Legacy dash format</td><td>1 - W - EN - B040 - COUPLE - SEMI - LUIS - MONIKA</td><td>Last name token = editor</td></tr>
            <tr><td>Legacy pipe format</td><td>510|3|Single video|1|VAR|5/18/2026|GON|MON|</td><td>8th field = editor code</td></tr>
            <tr><td>Batch prefix</td><td>662 - Tab 5 - BAB - Emotional Story</td><td>Look up batch-variation on Monday</td></tr>
            <tr><td>Kris ads</td><td>1103_GIFTING_ARTIST-FRIEND_FORMAT2_OF3-H0</td><td>Matched to the Kris Ads group</td></tr>
          </tbody>
        </table>
      </section>
      <section className="card">
        <div className="card-head"><h2>Supabase tables</h2><p className="hint">Schema production_engine. Existing public tables in this project are left untouched.</p></div>
        <div className="grid two-eq">
          {tables.map(([name, cols]) => (
            <div key={name} className="card"><b>{name}</b><p className="hint">{cols}</p></div>
          ))}
        </div>
      </section>
    </Shell>
  );
}
