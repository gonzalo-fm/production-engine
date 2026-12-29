import { supabaseAdmin } from "@/lib/supabase-admin";

const ENDPOINT = "https://fnf-api-gw.higgsfield.ai/fnf/v1/organization/generation_usage_report";

export async function syncHiggsfield() {
  const key = process.env.HIGGSFIELD_ORG_KEY || process.env.HIGGSFIELD_API_KEY;
  if (!key) throw new Error("HIGGSFIELD_ORG_KEY is not set. Import a usage CSV until the organization key is available.");

  const ending = new Date();
  const starting = new Date(ending);
  starting.setUTCDate(starting.getUTCDate() - 30);
  const db = supabaseAdmin();
  let rows = 0;
  let page: string | null = null;

  for (;;) {
    const params = new URLSearchParams({
      starting_at: starting.toISOString(),
      ending_at: ending.toISOString(),
      limit: "1000",
    });
    if (page) params.set("page", page);
    const res = await fetch(`${ENDPOINT}?${params}`, {
      headers: { "x-api-key": key, "User-Agent": "tobio-production-engine/1.0" },
    });
    const body = await res.text();
    if (!res.ok) throw new Error(`Higgsfield HTTP ${res.status}: ${body.slice(0, 240)}`);
    const json = JSON.parse(body);
    for (const row of json.data ?? []) {
      if (row.type && row.type !== "generation") continue;
      if (db) {
        await db.from("ai_generations").upsert({
          id: row.id,
          user_id: row.actor?.user_id ?? null,
          user_name: row.actor?.name ?? null,
          model: row.model_name || row.model,
          media_type: row.output_type ?? null,
          status: row.state || row.status,
          credits: Number(row.credits || 0),
          created_at: row.created_at,
        });
      }
      rows += 1;
    }
    if (!json.has_more) break;
    page = json.next_page;
  }
  return { rows, detail: { starting: starting.toISOString(), ending: ending.toISOString() } };
}
