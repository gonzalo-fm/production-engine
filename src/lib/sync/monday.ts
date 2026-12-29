import { supabaseAdmin } from "@/lib/supabase-admin";

const BOARDS = {
  sprints: 5102524761,
  subitems: 5102524766,
  creators: 5102520278,
};

type MondayItem = {
  id: string;
  name: string;
  created_at?: string;
  group?: { title?: string };
  column_values?: { id: string; text?: string | null; value?: string | null }[];
  subitems?: MondayItem[];
};

function col(item: MondayItem, id: string) {
  return item.column_values?.find((c) => c.id === id)?.text || null;
}

async function mondayQuery(query: string) {
  const token = process.env.MONDAY_API_TOKEN;
  if (!token) throw new Error("MONDAY_API_TOKEN is not set");
  const res = await fetch("https://api.monday.com/v2", {
    method: "POST",
    headers: { "content-type": "application/json", authorization: token },
    body: JSON.stringify({ query }),
  });
  const json = await res.json();
  if (!res.ok || json.errors) throw new Error(json.errors?.[0]?.message || `Monday HTTP ${res.status}`);
  return json.data;
}

export async function syncMonday() {
  const data = await mondayQuery(`{
    sprints: boards(ids: [${BOARDS.sprints}]) {
      items_page(limit: 100) {
        items {
          id name created_at
          group { title }
          column_values { id text value }
          subitems { id name created_at column_values { id text value } }
        }
      }
    }
    creators: boards(ids: [${BOARDS.creators}]) {
      items_page(limit: 100) {
        items { id name column_values { id text value } }
      }
    }
  }`);

  const db = supabaseAdmin();
  const items: MondayItem[] = data.sprints?.[0]?.items_page?.items ?? [];
  let rows = 0;
  if (db) {
    for (const item of items) {
      await db.from("tasks").upsert({
        id: item.id,
        name: item.name,
        sprint: item.group?.title ?? null,
        batch_status: col(item, "color_mm6q3npy"),
        type: col(item, "color_mm6q2bfg"),
        ad_result: col(item, "color_mm8xz5r2"),
        created_at: item.created_at ?? null,
        batch_no: item.name.match(/\d+/)?.[0] ?? null,
      });
      rows += 1;
      for (const sub of item.subitems ?? []) {
        await db.from("subtasks").upsert({
          id: sub.id,
          task_id: item.id,
          name: sub.name,
          format: col(sub, "dropdown_mm8k4vvv"),
          style: col(sub, "color_mma5nna6"),
          status: col(sub, "status"),
          creator: col(sub, "dropdown_mm6q9ged"),
          deadline: col(sub, "date0"),
          brief_assigned: col(sub, "date_mm6q4pmk"),
          brief_done: col(sub, "date_mm6qqs7w"),
          created_at: sub.created_at ?? null,
        });
        rows += 1;
      }
    }
    for (const deal of data.creators?.[0]?.items_page?.items ?? []) {
      await db.from("creator_deals").upsert({
        id: deal.id,
        creator: deal.name,
        status: col(deal, "color_mm5vyr06"),
        assigned_on: col(deal, "date_mm6cbff7"),
        due_on: col(deal, "date_mm5vzv0p"),
        posted_on: col(deal, "date_mm6csvgg"),
        result: col(deal, "color_mm6mw1w8"),
      });
      rows += 1;
    }
    await db.from("app_meta").upsert({ key: "data_mode", value: "live" });
  }
  return { rows, detail: { boards: BOARDS, items: items.length } };
}
