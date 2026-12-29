import { parseEditorFromAdName } from "@/lib/editor-parse";
import { supabaseAdmin } from "@/lib/supabase-admin";

/** Meta Marketing API adapter. Used once META_ACCESS_TOKEN and META_AD_ACCOUNT_ID are set. */
export async function syncMeta() {
  const token = process.env.META_ACCESS_TOKEN;
  const account = process.env.META_AD_ACCOUNT_ID;
  if (!token || !account) {
    throw new Error("META_ACCESS_TOKEN and META_AD_ACCOUNT_ID are not set. Use Atria until the Marketing API token is available.");
  }
  const act = account.startsWith("act_") ? account : `act_${account}`;
  const url = new URL(`https://graph.facebook.com/v21.0/${act}/insights`);
  url.searchParams.set("access_token", token);
  url.searchParams.set("level", "ad");
  url.searchParams.set("fields", "ad_id,ad_name,spend,impressions,actions,action_values,date_start");
  url.searchParams.set("time_increment", "1");
  url.searchParams.set("date_preset", "last_30d");
  url.searchParams.set("limit", "500");

  const res = await fetch(url);
  const json = await res.json();
  if (!res.ok || json.error) throw new Error(json.error?.message || `Meta HTTP ${res.status}`);

  const db = supabaseAdmin();
  let rows = 0;
  for (const row of json.data ?? []) {
    const parsed = parseEditorFromAdName(row.ad_name || "");
    const purchases = Number((row.actions || []).find((a: { action_type: string }) => a.action_type === "purchase")?.value || 0);
    const revenue = Number((row.action_values || []).find((a: { action_type: string }) => a.action_type === "purchase")?.value || 0);
    if (db) {
      await db.from("ads").upsert({
        ad_id: row.ad_id,
        account_id: act,
        ad_name: row.ad_name,
        creative_key: parsed.creativeKey,
        editor_id: parsed.editorId,
        match_method: parsed.method,
        source: "meta",
      });
      await db.from("ads_daily").upsert({
        ad_id: row.ad_id,
        date: row.date_start,
        spend: Number(row.spend || 0),
        spend_eur: Number(row.spend || 0),
        purchases,
        revenue,
        impressions: Number(row.impressions || 0),
      });
    }
    rows += 1;
  }
  return { rows, detail: { account: act } };
}
