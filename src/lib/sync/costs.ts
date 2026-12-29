import { supabaseAdmin } from "@/lib/supabase-admin";

async function syncMercury() {
  const token = process.env.MERCURY_API_TOKEN;
  if (!token) return { rows: 0, skipped: "MERCURY_API_TOKEN is not set" };
  const res = await fetch("https://api.mercury.com/api/v1/transactions?limit=100", {
    headers: { authorization: `Bearer ${token}`, accept: "application/json" },
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || `Mercury HTTP ${res.status}`);
  const db = supabaseAdmin();
  let rows = 0;
  for (const tx of json.transactions ?? []) {
    const amount = Math.abs(Number(tx.amount || 0));
    if (!amount) continue;
    if (db) {
      await db.from("cost_lines").upsert({
        id: `mercury-${tx.id}`,
        kind: "tool",
        name: tx.counterpartyName || tx.bankDescription || "Mercury transaction",
        vendor: tx.counterpartyName || "Mercury",
        amount_eur: amount,
        source: "mercury",
        notes: tx.postedAt || tx.createdAt || null,
      });
    }
    rows += 1;
  }
  return { rows, skipped: null };
}

async function syncWise() {
  const token = process.env.WISE_API_TOKEN;
  if (!token) return { rows: 0, skipped: "WISE_API_TOKEN is not set" };
  const profilesRes = await fetch("https://api.wise.com/v1/profiles", {
    headers: { authorization: `Bearer ${token}` },
  });
  const profiles = await profilesRes.json();
  if (!profilesRes.ok) throw new Error(`Wise HTTP ${profilesRes.status}`);
  const db = supabaseAdmin();
  let rows = 0;
  for (const profile of profiles ?? []) {
    const res = await fetch(`https://api.wise.com/v1/transfers?profile=${profile.id}&limit=50`, {
      headers: { authorization: `Bearer ${token}` },
    });
    const transfers = await res.json();
    if (!res.ok) continue;
    for (const tx of transfers ?? []) {
      if (db) {
        await db.from("cost_lines").upsert({
          id: `wise-${tx.id}`,
          kind: "tool",
          name: tx.reference || `Wise transfer ${tx.id}`,
          vendor: "Wise",
          amount_eur: Number(tx.sourceValue || tx.targetValue || 0),
          source: "wise",
        });
      }
      rows += 1;
    }
  }
  return { rows, skipped: null };
}

export async function syncCosts() {
  const mercury = await syncMercury();
  const wise = await syncWise();
  return { rows: mercury.rows + wise.rows, detail: { mercury, wise } };
}
