// Cloudflare Pages Function: POST /api/track
// Adds 1 to a daily count in the D1 database bound as DB.
// Stores only: kind ("open" or "nosearch"), the book id or search words, the date, and a count.
let tableReady = false;

export async function onRequestPost({ request, env }) {
  if (!env.DB) return new Response(null, { status: 204 });
  let data;
  try {
    data = await request.json();
  } catch {
    return new Response(null, { status: 400 });
  }

  let item;
  if (data.kind === "open") {
    const id = Number(data.item);
    if (!Number.isInteger(id) || id < 1 || id > 100000) return new Response(null, { status: 400 });
    item = String(id);
  } else if (data.kind === "nosearch") {
    item = String(data.item || "").toLowerCase().replace(/\s+/g, " ").trim().slice(0, 60);
    if (item.length < 2) return new Response(null, { status: 400 });
  } else {
    return new Response(null, { status: 400 });
  }

  const day = new Date().toISOString().slice(0, 10);
  try {
    if (!tableReady) {
      await env.DB.prepare(
        "CREATE TABLE IF NOT EXISTS counts (kind TEXT NOT NULL, item TEXT NOT NULL, day TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (kind, item, day))"
      ).run();
      tableReady = true;
    }
    await env.DB.prepare(
      "INSERT INTO counts (kind, item, day, n) VALUES (?1, ?2, ?3, 1) ON CONFLICT (kind, item, day) DO UPDATE SET n = n + 1"
    ).bind(data.kind, item, day).run();
  } catch {
    return new Response(null, { status: 500 });
  }
  return new Response(null, { status: 204 });
}
