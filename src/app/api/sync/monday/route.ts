import { NextResponse } from "next/server";
import { requireCron, withSyncLog } from "@/lib/sync/log";
import { syncMonday } from "@/lib/sync/monday";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!requireCron(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const result = await withSyncLog("monday", syncMonday);
  return NextResponse.json(result, { status: result.ok ? 200 : 500 });
}
