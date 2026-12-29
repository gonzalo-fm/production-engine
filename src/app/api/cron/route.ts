import { NextResponse } from "next/server";
import { requireCron, withSyncLog } from "@/lib/sync/log";
import { syncMonday } from "@/lib/sync/monday";
import { syncAtria } from "@/lib/sync/atria";
import { syncMeta } from "@/lib/sync/meta";
import { syncHiggsfield } from "@/lib/sync/higgsfield";
import { syncCosts } from "@/lib/sync/costs";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function GET(request: Request) {
  if (!requireCron(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const results = [];
  results.push(await withSyncLog("monday", syncMonday));

  if (process.env.META_ACCESS_TOKEN && process.env.META_AD_ACCOUNT_ID) {
    results.push(await withSyncLog("meta", syncMeta));
  } else if (process.env.ATRIA_API_KEY) {
    results.push(await withSyncLog("atria", syncAtria));
  } else {
    results.push({ ok: false, source: "ads", rows: 0, error: "No ATRIA_API_KEY or Meta token. Dashboard stays on sample ad data." });
  }

  if (process.env.HIGGSFIELD_ORG_KEY || process.env.HIGGSFIELD_API_KEY) {
    results.push(await withSyncLog("higgsfield", syncHiggsfield));
  } else {
    results.push({ ok: false, source: "higgsfield", rows: 0, error: "HIGGSFIELD_ORG_KEY is not set." });
  }

  results.push(await withSyncLog("costs", syncCosts));
  const failed = results.filter((r) => !r.ok);
  return NextResponse.json({ ok: failed.length === 0, results }, { status: failed.length ? 207 : 200 });
}
