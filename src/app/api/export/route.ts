import { loadDashboard } from "@/lib/dashboard";

export const dynamic = "force-dynamic";

export async function GET() {
  const { overview } = await loadDashboard();
  const lines = [
    "metric,value",
    `hit_rate,${overview.hitRate}`,
    `videos_finished,${overview.videosFinished}`,
    `meta_spend,${overview.metaSpend}`,
    `cost_per_creative,${overview.costPerCreative}`,
    `brief_to_launch,${overview.briefToLaunch}`,
  ];
  return new Response(lines.join("\n"), {
    headers: {
      "content-type": "text/csv",
      "content-disposition": "attachment; filename=production-engine.csv",
    },
  });
}
