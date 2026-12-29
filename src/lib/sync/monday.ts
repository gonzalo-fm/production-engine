import { supabaseAdmin } from "@/lib/supabase-admin";

const BOARDS = {
  sprints: 5102524761,
  subitems: 5102524766,
  creators: 5102520278,
};

const HAIBARA_ID = "114680668";

type MondayItem = {
  id: string;
  name: string;
  created_at?: string;
  parent_item?: { id?: string } | null;
  group?: { title?: string };
  column_values?: { id: string; text?: string | null; value?: string | null }[];
  subitems?: MondayItem[];
  updates?: { id: string; body?: string | null; created_at?: string; creator?: { id?: string; name?: string } }[];
};

function col(item: MondayItem, id: string) {
  return item.column_values?.find((c) => c.id === id)?.text || null;
}

function editorIdFromName(name: string | null) {
  if (!name) return null;
  const value = name.toLowerCase();
  if (value.includes("monika")) return "monika";
  if (value.includes("rita")) return "rita";
  if (value.includes("anna")) return "anna";
  if (value.includes("rawan")) return "rawan";
  if (value.includes("haibara")) return "haibara";
  return null;
}

function contentType(format: string | null) {
  const value = (format || "").toLowerCase();
  if (!value) return null;
  if (value.includes("ai") || value.includes("anime")) return "AI video";
  if (value.includes("aroll") || value.includes("a-roll") || value.includes("ugc") || value.includes("drama") || value.includes("skit")) {
    return "A-roll / UGC";
  }
  return "B-roll / Mashup";
}

function isRevision(body: string) {
  return /\b(revis|change|fix|redo|caption|audio|hook|footage|please)\b/i.test(body);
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

async function pageBoard(boardId: number, fields: string) {
  const items: MondayItem[] = [];
  let cursor: string | null = null;
  for (let page = 0; page < 30; page += 1) {
    const cursorArg = cursor ? `, cursor: "${cursor.replace(/\\/g, "\\\\").replace(/"/g, "\\\"")}"` : "";
    const data = await mondayQuery(`{
      boards(ids: [${boardId}]) {
        items_page(limit: 100${cursorArg}) {
          cursor
          items { ${fields} }
        }
      }
    }`);
    const pageData = data.boards?.[0]?.items_page;
    items.push(...(pageData?.items ?? []));
    cursor = pageData?.cursor ?? null;
    if (!cursor) break;
  }
  return items;
}

export async function syncMonday() {
  const sprints = await pageBoard(
    BOARDS.sprints,
    "id name created_at group { title } column_values { id text value }",
  );
  const subitems = await pageBoard(
    BOARDS.subitems,
    `id name created_at parent_item { id } column_values { id text value }
     updates(limit: 20) { id body created_at creator { id name } }`,
  );
  const creators = await pageBoard(
    BOARDS.creators,
    "id name column_values { id text value }",
  );

  const db = supabaseAdmin();
  let rows = 0;
  if (db) {
    for (const item of sprints) {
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
    }

    for (const sub of subitems) {
      const format = col(sub, "dropdown_mm8k4vvv");
      const editorName = col(sub, "person");
      const haibara = (sub.updates ?? []).filter((update) => {
        const author = `${update.creator?.id ?? ""} ${update.creator?.name ?? ""}`.toLowerCase();
        return author.includes(HAIBARA_ID) || author.includes("haibara");
      });
      const revisions = haibara.filter((update) => isRevision(update.body || ""));
      await db.from("subtasks").upsert({
        id: sub.id,
        task_id: sub.parent_item?.id ?? null,
        name: sub.name,
        format,
        content_type: contentType(format),
        style: col(sub, "color_mma5nna6"),
        status: col(sub, "status"),
        creator: col(sub, "dropdown_mm6q9ged"),
        editor_id: editorIdFromName(editorName),
        deadline: col(sub, "date0"),
        brief_assigned: col(sub, "date_mm6q4pmk"),
        brief_done: col(sub, "date_mm6qqs7w"),
        created_at: sub.created_at ?? null,
        revision_rounds: revisions.length,
      });
      rows += 1;
      for (const [index, update] of haibara.entries()) {
        await db.from("qc_comments").upsert({
          id: update.id,
          subtask_id: sub.id,
          author_id: update.creator?.id ?? HAIBARA_ID,
          body: update.body ?? "",
          posted_at: update.created_at ?? null,
          is_revision: isRevision(update.body || ""),
          round_no: index + 1,
        });
        rows += 1;
      }
    }

    for (const deal of creators) {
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
    await db.from("app_meta").upsert({ key: "monday_synced_at", value: new Date().toISOString() });
  }
  return { rows, detail: { boards: BOARDS, sprints: sprints.length, subitems: subitems.length, creators: creators.length } };
}
