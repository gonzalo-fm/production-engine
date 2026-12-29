import { supabaseAdmin } from "@/lib/supabase-admin";

export async function withSyncLog<T>(source: string, fn: () => Promise<{ rows: number; detail?: T }>) {
  const db = supabaseAdmin();
  const started = new Date().toISOString();
  let runId: number | null = null;
  if (db) {
    const { data } = await db.from("sync_runs").insert({ source, started_at: started, status: "running" }).select("id").single();
    runId = data?.id ?? null;
  }
  try {
    const result = await fn();
    if (db && runId) {
      await db.from("sync_runs").update({ ended_at: new Date().toISOString(), rows: result.rows, status: "ok" }).eq("id", runId);
    }
    return { ok: true as const, source, rows: result.rows, detail: result.detail ?? null };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown sync error";
    if (db) {
      if (runId) {
        await db.from("sync_runs").update({ ended_at: new Date().toISOString(), status: "error", error: message }).eq("id", runId);
      }
      await db.from("sync_alerts").insert({ source, message });
    }
    if (process.env.ALERT_WEBHOOK_URL) {
      await fetch(process.env.ALERT_WEBHOOK_URL, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ source, message, at: new Date().toISOString() }),
      }).catch(() => undefined);
    }
    return { ok: false as const, source, rows: 0, error: message };
  }
}

export function requireCron(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const header = request.headers.get("authorization");
  return header === `Bearer ${secret}`;
}
