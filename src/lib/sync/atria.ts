import { parseEditorFromAdName } from "@/lib/editor-parse";
import { supabaseAdmin } from "@/lib/supabase-admin";

const BASE = "https://api.tryatria.com/open/v1";

async function atriaGet(path: string) {
  const key = process.env.ATRIA_API_KEY;
  if (!key) throw new Error("ATRIA_API_KEY is not set");
  const res = await fetch(`${BASE}${path}`, { headers: { "X-API-Key": key, accept: "application/json" } });
  const json = await res.json();
  if (!res.ok || json.code !== 0) throw new Error(json.message || `Atria HTTP ${res.status}`);
  return json.data;
}

function metric(metrics: Record<string, number | null> | undefined, id: string) {
  const value = metrics?.[id];
  return typeof value === "number" ? value : 0;
}

export async function syncAtria() {
  const accounts = await atriaGet("/ad-accounts");
  const list = accounts.items ?? accounts ?? [];
  const db = supabaseAdmin();
  let rows = 0;
  const stop = new Date();
  stop.setUTCDate(stop.getUTCDate() - 1);
  const start = new Date(stop);
  start.setUTCDate(start.getUTCDate() - 29);
  const dateStart = start.toISOString().slice(0, 10);
  const dateStop = stop.toISOString().slice(0, 10);

  for (const account of list) {
    if (account.platform && account.platform !== "facebook") continue;
    let offset = 0;
    for (;;) {
      const page = await atriaGet(
        `/ad-accounts/${account.id}/ads?period=custom&date_start=${dateStart}&date_stop=${dateStop}&sort_by=spend&limit=50&offset=${offset}`,
      );
      const items = page.items ?? [];
      for (const ad of items) {
        const adId = String(ad.platform_ad_id || ad.id);
        const adName = String(ad.name || ad.ad_name || adId);
        const parsed = parseEditorFromAdName(adName);
        const spend = metric(ad.metrics, "spend");
        const purchases = metric(ad.metrics, "purchases");
        const revenue = metric(ad.metrics, "purchase_value") || spend * metric(ad.metrics, "roas");
        if (db) {
          await db.from("ads").upsert({
            ad_id: adId,
            account_id: account.ad_account_id || account.id,
            ad_name: adName,
            creative_key: parsed.creativeKey,
            editor_id: parsed.editorId,
            match_method: parsed.method,
            source: "atria",
          });
          await db.from("ads_daily").upsert({
            ad_id: adId,
            date: dateStop,
            spend,
            spend_eur: account.currency === "EUR" ? spend : spend,
            purchases,
            revenue,
            impressions: metric(ad.metrics, "impressions"),
          });
        }
        rows += 1;
      }
      if (items.length < 50) break;
      offset += 50;
      if (offset > 2000) break;
    }
  }
  return { rows, detail: { accounts: list.length, dateStart, dateStop } };
}
