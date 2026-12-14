// PDC Pro IA – Worker de Cloudflare (página + API)
// La base de datos D1 "DB" la crea y enlaza Cloudflare automáticamente al publicar.
import { handle } from "./api-core.mjs";

let ready = null;
function d1Store(DB) {
  const init = () =>
    (ready ||= DB.prepare("CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY, v TEXT NOT NULL, t TEXT)").run().catch((e) => { ready = null; throw e; }));
  return {
    async get(k) {
      await init();
      const r = await DB.prepare("SELECT v FROM kv WHERE k = ?").bind(k).first();
      return r ? JSON.parse(r.v) : null;
    },
    async setJSON(k, v) {
      await init();
      await DB.prepare("INSERT INTO kv (k, v, t) VALUES (?, ?, datetime('now')) ON CONFLICT(k) DO UPDATE SET v = excluded.v, t = excluded.t").bind(k, JSON.stringify(v)).run();
    },
    async delete(k) {
      await init();
      await DB.prepare("DELETE FROM kv WHERE k = ?").bind(k).run();
    },
    async list({ prefix = "" } = {}) {
      await init();
      const r = await DB.prepare("SELECT k FROM kv WHERE k >= ? AND k < ? ORDER BY k").bind(prefix, prefix + "￿").all();
      return { blobs: (r.results || []).map((x) => ({ key: x.k })) };
    },
  };
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/api/")) {
      if (!env.DB) {
        return new Response(JSON.stringify({ error: "La base de datos D1 (DB) no está enlazada." }), { status: 500, headers: { "content-type": "application/json; charset=utf-8" } });
      }
      return handle(request, d1Store(env.DB), env);
    }
    return env.ASSETS.fetch(request);
  },
};
