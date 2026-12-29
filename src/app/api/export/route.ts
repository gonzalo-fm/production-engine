import { overview } from "@/lib/sample-data";

export async function GET() {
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
