import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { requireCron, withSyncLog } from "@/lib/sync/log";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!requireCron(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const payload = await request.json();
  const rows = payload.rows ?? payload;
  const result = await withSyncLog("higgsfield-import", async () => {
    const db = supabaseAdmin();
    let count = 0;
    for (const row of rows) {
      if (db) {
        await db.from("ai_generations").upsert({
          id: String(row.id || `${row.created_at}-${count}`),
          user_name: row.user || row.user_name || null,
          model: row.model || null,
          media_type: row.media_type || row.type || null,
          status: row.status || "succeeded",
          credits: Number(row.credits || 0),
          created_at: row.created_at || new Date().toISOString(),
        });
      }
      count += 1;
    }
    return { rows: count };
  });
  return NextResponse.json(result, { status: result.ok ? 200 : 500 });
}
