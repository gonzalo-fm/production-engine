import {
  aiUsage,
  creativeOutput,
  leaderboard,
  overview,
  speed,
  suggested,
} from "@/lib/sample-data";
import { supabaseAdmin, supabaseAnon } from "@/lib/supabase-admin";

export type DashboardData = {
  sample: boolean;
  sourceNote: string;
  overview: typeof overview;
  speed: typeof speed;
  leaderboard: typeof leaderboard;
  aiUsage: typeof aiUsage;
  creativeOutput: typeof creativeOutput;
  suggested: typeof suggested;
};

const LOCAL: DashboardData = {
  sample: true,
  sourceNote: "Sample data matching the 29 Dec 2026 spec. Figures stay labeled until a live sync writes real rows into Supabase.",
  overview,
  speed,
  leaderboard,
  aiUsage,
  creativeOutput,
  suggested,
};

type MetaRow = { key: string; value: string };

function fromRows(rows: MetaRow[] | null): DashboardData | null {
  if (!rows?.length) return null;
  const map = Object.fromEntries(rows.map((row) => [row.key, row.value]));
  if (!map.dashboard_snapshot) return null;
  try {
    const parsed = JSON.parse(map.dashboard_snapshot) as Partial<DashboardData>;
    const sample = map.data_mode !== "live";
    return {
      sample,
      sourceNote: sample
        ? "Sample data read from Supabase, matching the 29 Dec 2026 spec. Figures stay labeled until a live sync writes real rows."
        : "Live figures read from Supabase.",
      overview: parsed.overview ?? overview,
      speed: parsed.speed ?? speed,
      leaderboard: parsed.leaderboard ?? leaderboard,
      aiUsage: parsed.aiUsage ?? aiUsage,
      creativeOutput: parsed.creativeOutput ?? creativeOutput,
      suggested: parsed.suggested ?? suggested,
    };
  } catch {
    return null;
  }
}

export async function loadDashboard(): Promise<DashboardData> {
  const admin = supabaseAdmin();
  if (admin) {
    const { data } = await admin.from("app_meta").select("key,value").in("key", ["data_mode", "dashboard_snapshot"]);
    const loaded = fromRows(data);
    if (loaded) return loaded;
  }

  const anon = supabaseAnon();
  if (anon) {
    const { data } = await anon.from("pe_app_meta").select("key,value").in("key", ["data_mode", "dashboard_snapshot"]);
    const loaded = fromRows(data);
    if (loaded) return loaded;
  }

  return LOCAL;
}
