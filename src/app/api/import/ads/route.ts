import { NextResponse } from "next/server";
import { parseEditorFromAdName } from "@/lib/editor-parse";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { requireCron, withSyncLog } from "@/lib/sync/log";

export const dynamic = "force-dynamic";

type Row = {
  ad_id?: string;
  ad_name?: string;
  date?: string;
  spend?: number;
  purchases?: number;
  revenue?: number;
  impressions?: number;
};

function parseCsv(text: string): Row[] {
  const lines = text.trim().split(/\r?\n/);
  const headers = lines[0].split(",").map((h) => h.trim().toLowerCase());
  return lines.slice(1).map((line) => {
    const cells = line.split(",");
    const row: Record<string, string> = {};
    headers.forEach((h, i) => { row[h] = (cells[i] || "").trim(); });
    return {
      ad_id: row.ad_id || row.id,
      ad_name: row.ad_name || row.name,
      date: row.date,
      spend: Number(row.spend || 0),
      purchases: Number(row.purchases || 0),
      revenue: Number(row.revenue || 0),
      impressions: Number(row.impressions || 0),
    };
  });
}

export async function POST(request: Request) {
  if (!requireCron(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const contentType = request.headers.get("content-type") || "";
  const raw = await request.text();
  const rows: Row[] = contentType.includes("json") ? (JSON.parse(raw).rows ?? JSON.parse(raw)) : parseCsv(raw);

  const result = await withSyncLog("ads-import", async () => {
    const db = supabaseAdmin();
    let count = 0;
    for (const row of rows) {
      if (!row.ad_name) continue;
      const adId = row.ad_id || row.ad_name;
      const parsed = parseEditorFromAdName(row.ad_name);
      if (db) {
        await db.from("ads").upsert({
          ad_id: adId,
          ad_name: row.ad_name,
          creative_key: parsed.creativeKey,
          editor_id: parsed.editorId,
          match_method: parsed.method,
          source: "import",
        });
        await db.from("ads_daily").upsert({
          ad_id: adId,
          date: row.date || new Date().toISOString().slice(0, 10),
          spend: row.spend || 0,
          spend_eur: row.spend || 0,
          purchases: row.purchases || 0,
          revenue: row.revenue || 0,
          impressions: row.impressions || 0,
        });
      }
      count += 1;
    }
    return { rows: count };
  });
  return NextResponse.json(result, { status: result.ok ? 200 : 500 });
}
