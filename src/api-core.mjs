// =====================================================================
//  PDC Pro IA – API (Netlify Functions v2 + Netlify Blobs)
//  Una sola función atiende todas las rutas /api/*
// =====================================================================

const STORE = "pdc-pro-ia";
const enc = new TextEncoder();

// ---------------------------------------------------------------------
//  Utilidades generales
// ---------------------------------------------------------------------
let STORE_IMPL = null, ENV = {};
const db = () => STORE_IMPL;
const ITER = 25000; // Cloudflare Workers admite como máximo 100.000 iteraciones PBKDF2

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
const err = (msg, status = 400) => json({ error: msg }, status);

const nowISO = () => new Date().toISOString();
const uid = (n = 10) => {
  const a = crypto.getRandomValues(new Uint8Array(n));
  return Array.from(a, (b) => "abcdefghijkmnpqrstuvwxyz23456789"[b % 32]).join("");
};
const b64u = (buf) => {
  const u8 = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  let bin = "";
  for (let i = 0; i < u8.length; i++) bin += String.fromCharCode(u8[i]);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};
const fromB64u = (s) => {
  const b = s.replace(/-/g, "+").replace(/_/g, "/");
  return new TextDecoder().decode(Uint8Array.from(atob(b + "===".slice((b.length + 3) % 4)), (c) => c.charCodeAt(0)));
};

async function hashPass(pass, salt, iter = ITER) {
  const key = await crypto.subtle.importKey("raw", enc.encode(pass), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt: enc.encode(salt), iterations: Math.min(iter, 100000) },
    key,
    256
  );
  return b64u(bits);
}
async function hmac(secret, data) {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return b64u(await crypto.subtle.sign("HMAC", key, enc.encode(data)));
}
const fromB64uBytes = (s) => {
  const b = s.replace(/-/g, "+").replace(/_/g, "/");
  return Uint8Array.from(atob(b + "===".slice((b.length + 3) % 4)), (c) => c.charCodeAt(0));
};
// Contraseñas cifradas (AES-GCM) para que el administrador pueda verlas
async function aesKey(cfg) {
  const h = await crypto.subtle.digest("SHA-256", enc.encode(cfg.secret + "|claves"));
  return crypto.subtle.importKey("raw", h, "AES-GCM", false, ["encrypt", "decrypt"]);
}
async function encClave(cfg, txt) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await aesKey(cfg), enc.encode(txt));
  return b64u(iv) + "." + b64u(ct);
}
async function decClave(cfg, s) {
  if (!s) return "";
  try {
    const [a, b] = s.split(".");
    const pt = await crypto.subtle.decrypt({ name: "AES-GCM", iv: fromB64uBytes(a) }, await aesKey(cfg), fromB64uBytes(b));
    return new TextDecoder().decode(pt);
  } catch {
    return "";
  }
}

async function makeToken(cfg, payload) {
  const body = b64u(enc.encode(JSON.stringify({ ...payload, exp: Date.now() + 7 * 864e5 })));
  return body + "." + (await hmac(cfg.secret, body));
}
async function readToken(cfg, req) {
  const h = req.headers.get("authorization") || "";
  const t = h.startsWith("Bearer ") ? h.slice(7) : "";
  if (!t || !cfg?.secret) return null;
  const [body, sig] = t.split(".");
  if (!body || !sig || (await hmac(cfg.secret, body)) !== sig) return null;
  try {
    const p = JSON.parse(fromB64u(body));
    if (p.exp < Date.now()) return null;
    return p;
  } catch {
    return null;
  }
}

// Contraseñas legibles para enviar por WhatsApp (sin 0/O, 1/l)
function genPassword() {
  const L = "abcdefghjkmnpqrstuvwxyz", U = "ABCDEFGHJKLMNPQRSTUVWXYZ", D = "23456789";
  const pick = (s) => s[crypto.getRandomValues(new Uint8Array(1))[0] % s.length];
  return pick(U) + pick(L) + pick(L) + pick(L) + pick(D) + pick(D) + pick(D) + pick(U);
}
function slugUser(nombre) {
  const p = (nombre || "docente")
    .normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
    .replace(/[^a-z\s]/g, "").trim().split(/\s+/).filter(Boolean);
  const base = p.length >= 2 ? p[0][0] + p[1] : p[0] || "docente";
  return base.slice(0, 12);
}

// ---------------------------------------------------------------------
//  Configuración
// ---------------------------------------------------------------------
const DEFAULT_CFG = {
  nombreSistema: "PDC Pro IA",
  pieSistema: "Desarrollado por: Msc. Ing. Marcelo Flores V.",
  whatsappAdmin: "",
  moneda: "Bs",
  precioCredito: 20,
  regenGratis: 2,
  ia: { proveedor: "gemini", modelo: "gemini-3.1-flash-lite", claves: {}, rapido: true },
  meses: {
    1: ["Febrero", "Marzo", "Abril"],
    2: ["Mayo", "Junio", "Julio - Agosto"],
    3: ["Septiembre", "Octubre", "Noviembre"],
  },
  // Texto de "Tiempo" de cada plan mensual (el maestro lo puede cambiar al generar)
  tiempos: {
    1: ["Del 2 de febrero al 27 de febrero", "Del 2 de marzo al 3 de abril", "Del 6 de abril al 8 de mayo"],
    2: ["", "", ""],
    3: ["", "", ""],
  },
  // Objetivo holístico de nivel (texto oficial). Si queda vacío, la IA lo redacta.
  objetivosNivel: {
    Secundaria: "Formamos integralmente a las y los estudiantes con identidad cultural, valores sociocomunitarios, espiritualidad y consciencia crítica, articulando la educación científica, humanística, técnica, tecnológica y artística a través de procesos productivos de acuerdo a las vocaciones y potencialidades de las regiones en el marco de la descolonización, interculturalidad, y plurilingüismo, para que contribuyan a la conservación, protección de la Madre Tierra y salud comunitaria, la construcción de una sociedad democrática, inclusiva y libre de violencia.",
    Primaria: "",
    Inicial: "",
  },
};
async function getCfg() {
  const c = await db().get("config", { type: "json" });
  if (!c) return null;
  return {
    ...DEFAULT_CFG, ...c, ia: { ...DEFAULT_CFG.ia, ...(c.ia || {}) }, meses: { ...DEFAULT_CFG.meses, ...(c.meses || {}) },
    tiempos: { ...DEFAULT_CFG.tiempos, ...(c.tiempos || {}) }, objetivosNivel: { ...DEFAULT_CFG.objetivosNivel, ...(c.objetivosNivel || {}) },
  };
}
const saveCfg = (c) => db().setJSON("config", c);
function publicCfg(c) {
  return {
    nombreSistema: c.nombreSistema, pieSistema: c.pieSistema, whatsappAdmin: c.whatsappAdmin,
    moneda: c.moneda, precioCredito: c.precioCredito, regenGratis: c.regenGratis, meses: c.meses,
    tiempos: c.tiempos, objetivosNivel: c.objetivosNivel,
  };
}
function claveIA(cfg) {
  const p = cfg.ia.proveedor;
  const env = { gemini: "GEMINI_API_KEY", groq: "GROQ_API_KEY", anthropic: "ANTHROPIC_API_KEY" }[p];
  return (cfg.ia.claves || {})[p] || (env && ENV[env]) || "";
}

// ---------------------------------------------------------------------
//  Datos: maestros, ventas, consumos, trabajos
// ---------------------------------------------------------------------
const userKey = (u) => `users/${u}`;
const getUser = (u) => db().get(userKey(u), { type: "json" });
const saveUser = (u) => db().setJSON(userKey(u.username), u);
async function listUsers() {
  const { blobs } = await db().list({ prefix: "users/" });
  const all = await Promise.all(blobs.map((b) => db().get(b.key, { type: "json" })));
  return all.filter(Boolean);
}
const adminKey = (u) => `admins/${u}`;
const getAdmin = (u) => db().get(adminKey(u), { type: "json" });
async function listAdmins() {
  const { blobs } = await db().list({ prefix: "admins/" });
  return (await Promise.all(blobs.map((b) => db().get(b.key, { type: "json" })))).filter(Boolean);
}
async function usuarioOcupado(cfg, u) {
  return u === cfg.admin.usuario || !!(await getUser(u)) || !!(await getAdmin(u));
}
const pubUser = (u) => {
  const { hash, salt, claveEnc, ...r } = u;
  return r;
};

const mesKey = (iso) => iso.slice(0, 7); // AAAA-MM
async function pushMonthly(prefix, rec) {
  const k = `${prefix}/${mesKey(rec.fecha)}`;
  const arr = (await db().get(k, { type: "json" })) || [];
  arr.push(rec);
  await db().setJSON(k, arr);
}
async function readMonthly(prefix, desde, hasta) {
  const { blobs } = await db().list({ prefix: prefix + "/" });
  const keys = blobs.map((b) => b.key).filter((k) => {
    const m = k.split("/")[1];
    return (!desde || m >= desde.slice(0, 7)) && (!hasta || m <= hasta.slice(0, 7));
  });
  const arrs = await Promise.all(keys.map((k) => db().get(k, { type: "json" })));
  return arrs.flat().filter(Boolean).filter((r) => {
    const d = r.fecha.slice(0, 10);
    return (!desde || d >= desde) && (!hasta || d <= hasta);
  });
}

const jobKey = (u, id) => `jobs/${u}/${id}`;
const idxKey = (u) => `jobsidx/${u}`;
async function updateIdx(u, entry) {
  const idx = (await db().get(idxKey(u), { type: "json" })) || [];
  const i = idx.findIndex((x) => x.id === entry.id);
  if (i >= 0) idx[i] = { ...idx[i], ...entry };
  else idx.unshift(entry);
  await db().setJSON(idxKey(u), idx.slice(0, 300));
}

// ---------------------------------------------------------------------
//  IA: llamadas con streaming (Gemini, Groq, Claude) + modo demostración
// ---------------------------------------------------------------------
async function* sseData(res) {
  const reader = res.body.getReader();
  const dec = new TextDecoder();
  let buf = "";
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buf += dec.decode(value, { stream: true });
    let i;
    while ((i = buf.indexOf("\n")) >= 0) {
      const line = buf.slice(0, i).trim();
      buf = buf.slice(i + 1);
      if (line.startsWith("data:")) yield line.slice(5).trim();
    }
  }
  if (buf.trim().startsWith("data:")) yield buf.trim().slice(5).trim();
}

async function* iaStream(cfg, { system, prompt, pdfBase64, maxTokens = 8192 }) {
  const prov = cfg.ia.proveedor;
  const model = cfg.ia.modelo;
  if (prov === "demo") {
    yield* demoStream(prompt);
    return;
  }
  const key = claveIA(cfg);
  if (!key) throw new Error("El administrador aún no configuró la clave de la IA.");

  if (prov === "gemini") {
    const parts = [];
    if (pdfBase64) parts.push({ inlineData: { mimeType: "application/pdf", data: pdfBase64 } });
    parts.push({ text: prompt });
    const gen = { temperature: 0.85, maxOutputTokens: maxTokens, responseMimeType: "application/json" };
    if (cfg.ia.rapido) gen.thinkingConfig = /2\.5/.test(model) ? { thinkingBudget: /pro/.test(model) ? 128 : 0 } : { thinkingLevel: "low" };
    const call = (g) =>
      fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:streamGenerateContent?alt=sse`, {
        method: "POST",
        headers: { "content-type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify({ systemInstruction: { parts: [{ text: system }] }, contents: [{ role: "user", parts }], generationConfig: g }),
      });
    let res = await call(gen);
    if (res.status === 400 && gen.thinkingConfig) {
      delete gen.thinkingConfig; // el modelo no admite ese ajuste: reintenta sin él
      res = await call(gen);
    }
    if (!res.ok) throw new Error(await provError(res, "Gemini"));
    for await (const d of sseData(res)) {
      try {
        const j = JSON.parse(d);
        const ps = j.candidates?.[0]?.content?.parts || [];
        for (const p of ps) if (p.text && !p.thought) yield p.text;
      } catch {}
    }
    return;
  }

  if (prov === "groq") {
    const content = pdfBase64 ? prompt + "\n\n(El PDF se envió como texto extraído arriba.)" : prompt;
    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
      body: JSON.stringify({
        model, stream: true, temperature: 0.85, max_tokens: maxTokens,
        response_format: { type: "json_object" },
        messages: [{ role: "system", content: system }, { role: "user", content }],
      }),
    });
    if (!res.ok) throw new Error(await provError(res, "Groq"));
    for await (const d of sseData(res)) {
      if (d === "[DONE]") break;
      try {
        const t = JSON.parse(d).choices?.[0]?.delta?.content;
        if (t) yield t;
      } catch {}
    }
    return;
  }

  if (prov === "anthropic") {
    const content = [];
    if (pdfBase64) content.push({ type: "document", source: { type: "base64", media_type: "application/pdf", data: pdfBase64 } });
    content.push({ type: "text", text: prompt });
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "content-type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({ model, max_tokens: maxTokens, stream: true, system, messages: [{ role: "user", content }] }),
    });
    if (!res.ok) throw new Error(await provError(res, "Claude"));
    for await (const d of sseData(res)) {
      try {
        const j = JSON.parse(d);
        if (j.type === "content_block_delta" && j.delta?.text) yield j.delta.text;
      } catch {}
    }
    return;
  }
  throw new Error("Proveedor de IA no reconocido.");
}
async function provError(res, name) {
  let t = "";
  try { t = await res.text(); } catch {}
  let msg = t;
  try { const j = JSON.parse(t); msg = j.error?.message || j.message || t; } catch {}
  if (res.status === 429) return `${name}: se alcanzó el límite de uso de la IA. Espera un minuto e inténtalo otra vez.`;
  if (res.status === 401 || res.status === 403) return `${name}: la clave de la IA no es válida. Avisa al administrador.`;
  return `${name} (${res.status}): ${String(msg).slice(0, 300)}`;
}

function parseJSONLoose(txt) {
  let t = String(txt || "").trim().replace(/^```(?:json)?/i, "").replace(/```$/, "").trim();
  const a = t.indexOf("{"), b = t.lastIndexOf("}");
  if (a < 0 || b < a) throw new Error("La IA no devolvió un JSON.");
  t = t.slice(a, b + 1);
  try { return JSON.parse(t); } catch {}
  return JSON.parse(t.replace(/,\s*([}\]])/g, "$1").replace(/[\u0000-\u0019]+/g, " "));
}

// Respuesta en streaming NDJSON: {t:"p",n} progreso, {t:"done",...}, {t:"err",msg}
function streamResponse(run) {
  const body = new ReadableStream({
    async start(ctrl) {
      const send = (o) => ctrl.enqueue(enc.encode(JSON.stringify(o) + "\n"));
      try {
        await run(send);
      } catch (e) {
        send({ t: "err", msg: e.message || String(e) });
      }
      ctrl.close();
    },
  });
  return new Response(body, { headers: { "content-type": "application/x-ndjson; charset=utf-8", "cache-control": "no-store", "x-accel-buffering": "no" } });
}
async function collect(cfg, opts, send) {
  let txt = "", last = 0;
  for await (const chunk of iaStream(cfg, opts)) {
    txt += chunk;
    if (txt.length - last > 400) { last = txt.length; send({ t: "p", n: txt.length }); }
  }
  return txt;
}

// ---------------------------------------------------------------------
//  Prompts
// ---------------------------------------------------------------------
const SYSTEM_PDC = `Eres un asesor pedagógico experto del Sistema Educativo Plurinacional de Bolivia. Elaboras Planes de Desarrollo Curricular (PDC) mensuales de acuerdo con la Ley 070 "Avelino Siñani – Elizardo Pérez", el Modelo Educativo Sociocomunitario Productivo (MESCP) y el currículo actualizado del Subsistema de Educación Regular (Planes y Programas del Ministerio de Educación, 2023 en adelante).
Reglas obligatorias:
1. Escribe en español claro de Bolivia, sin modismos de otros países. Usa ejemplos, lugares, productos y situaciones de Bolivia y, si se indican, del departamento o municipio del maestro.
2. Momentos del proceso de aprendizaje: PRÁCTICA, TEORÍA, PRODUCCIÓN y VALORACIÓN. Cada momento es UNA actividad redactada en primera persona del plural (Realizamos, Construimos, Elaboramos, Reflexionamos...), concreta, viable en aula, con el nombre de la dinámica o técnica cuando corresponda y propia de los contenidos de esa semana. La valoración suele ser una reflexión con preguntas (¿qué aprendimos...?, ¿para qué nos sirve...?).
3. Criterios de evaluación en las dimensiones SER, SABER y HACER, con verbos en tercera persona (Demuestra, Explica, Elabora...), observables y relacionados con los contenidos del mes.
4. PROHIBIDO repetir: ninguna actividad, estrategia, recurso, criterio o adaptación puede repetirse ni aparecer con otra redacción equivalente, ni dentro del mes, ni entre filas, ni respecto a lo ya usado en meses anteriores. Cada elemento debe nombrar o referirse al contenido concreto que trabaja.
5. ADAPTACIONES CURRICULARES (no significativas): estrategias de acceso y de metodología (fichas simplificadas, glosarios, organizadores gráficos guiados, tiempo adicional, tutoría entre pares, apoyos visuales o concretos, consignas por pasos) que MANTIENEN los mismos contenidos. Cada estrategia nombra el contenido o producto concreto del mes al que apoya; ninguna se repite.
6. ADAPTACIONES CURRICULARES SIGNIFICATIVAS: para cada estudiante con discapacidad, talento extraordinario u otra necesidad, se adapta UN contenido del mes: la adaptación metodológica y los criterios SER, SABER y HACER ajustados a su necesidad. Cada fila usa un contenido distinto y una adaptación distinta.
7. No inventes nombres de estudiantes. No incluyas datos personales.
8. Responde ÚNICAMENTE con un objeto JSON válido, sin texto antes ni después y sin bloques de código.`;

function describeNEE(p) {
  const t = (p.nee || []).join(", ");
  const d = (p.neeDetalle || "").trim();
  if (!t && !d) return "Necesidades educativas: no se especificaron; en las adaptaciones significativas usa 3 filas con necesidades distintas y frecuentes en aula (por ejemplo TDAH, TEA, talento extraordinario o dificultades de aprendizaje).";
  return `Necesidades educativas del curso: ${t || "—"}.${d ? " Detalle del maestro: " + d : ""} En las adaptaciones significativas haz una fila por cada necesidad indicada.`;
}

function contextoComun(job, cfg) {
  const p = job.params, d = p.datos || {};
  const mesesTri = cfg.meses[job.trimestre] || [];
  return [
    `NIVEL: ${p.nivel}`,
    `AÑO DE ESCOLARIDAD: ${job.curso}`,
    `CAMPO DE SABERES Y CONOCIMIENTOS: ${p.campo || "(según el área)"}`,
    `ÁREA: ${p.area}`,
    `TRIMESTRE: ${job.trimestre}° (meses: ${mesesTri.join(", ")})`,
    `GESTIÓN: ${d.gestion || ""}`,
    `UNIDAD EDUCATIVA: ${d.unidad_educativa || ""} – Distrito: ${d.distrito || ""} – ${d.municipio || ""} ${d.departamento || ""}`.trim(),
    `CARGA HORARIA: ${d.carga_horaria || "no indicada"}`,
    `SEMANAS POR MES: ${p.semanas || 4}`,
    p.psp ? `PROYECTO SOCIOPRODUCTIVO (PSP) de la U.E.: ${p.psp}` : `PROYECTO SOCIOPRODUCTIVO: no indicado; propone uno breve y realista para el contexto.`,
    p.enfoque ? `INDICACIONES DEL MAESTRO: ${p.enfoque}` : "",
  ].filter(Boolean).join("\n");
}

function contenidosDelMaestro(job) {
  const c = (job.params.contenidos || {})[`${job.curso}|${job.trimestre}`];
  return c && c.trim() ? c.trim() : "";
}

const txtList = (x) => [].concat(x || []).filter(Boolean);
function resumenPrevio(job) {
  const out = [];
  job.meses.forEach((m, i) => {
    if (!m) return;
    const cont = [...(m.semanas || []).flatMap((s) => txtList(s.contenidos || s.contenido)), ...txtList(m.contenidos_mes)];
    const act = (m.semanas || []).flatMap((s) => [s.practica, s.teoria, s.produccion, s.valoracion].flatMap(txtList)).slice(0, 16);
    const ad = txtList(m.adaptaciones).map((x) => (typeof x === "string" ? x : JSON.stringify(x))).slice(0, 6);
    const ads = (m.adaptaciones_significativas || []).map((a) => `${a.discapacidad || ""}: ${a.adaptacion || ""}`).slice(0, 6);
    const gen = m.bloques ? JSON.stringify(m.bloques).slice(0, 1200) : "";
    out.push(`Mes ${i + 1} ya elaborado. Contenidos: ${cont.join("; ")}. Actividades usadas: ${act.join(" | ")}. Adaptaciones usadas: ${ad.join(" | ")}. Adaptaciones significativas usadas: ${ads.join(" | ")}. ${gen}`);
  });
  return out.join("\n");
}

function promptMes(job, m, cfg) {
  const p = job.params;
  const mesNombre = (cfg.meses[job.trimestre] || [])[m] || `Mes ${m + 1}`;
  const sem = Number(p.semanas) || 4;
  const ac = !!p.ac, acs = !!p.acs;
  const contMaestro = contenidosDelMaestro(job);
  const dist = job.comun?.distribucion;
  const parts = [contextoComun(job, cfg), `\nMES A PLANIFICAR: ${mesNombre} (mes ${m + 1} de 3 del trimestre).`];

  if (m === 0) {
    parts.push(
      contMaestro
        ? `CONTENIDOS DEL TRIMESTRE indicados por el maestro (respétalos y distribúyelos en los 3 meses en orden lógico):\n${contMaestro}`
        : `CONTENIDOS: usa los contenidos de los Planes y Programas vigentes del Ministerio de Educación de Bolivia para ${job.curso} de ${p.nivel}, área ${p.area}, ${job.trimestre}° trimestre. Distribúyelos en los 3 meses en orden lógico y progresivo.`
    );
  } else {
    parts.push(`CONTENIDOS ASIGNADOS A ESTE MES: ${(dist?.[m] || []).join("; ") || "continúa la secuencia lógica del trimestre"}.`);
    if (job.comun?.perfil_salida) parts.push(`PERFIL DE SALIDA (ya definido): ${job.comun.perfil_salida}`);
    parts.push(`LO YA PLANIFICADO (no lo repitas):\n${resumenPrevio(job)}`);
  }

  parts.push(ac || acs ? describeNEE(p) : "");

  const objNivelCfg = (cfg.objetivosNivel || {})[p.nivel] || "";
  const esquemaComun = m === 0
    ? `"distribucion": [["contenidos del mes 1"],["contenidos del mes 2"],["contenidos del mes 3"]],${objNivelCfg ? "" : `
  "objetivo_nivel": "objetivo holístico del nivel ${p.nivel} según el currículo del Ministerio de Educación (un párrafo)",`}`
    : "";
  const esquemaAC = ac
    ? `"adaptaciones": ["3 o 4 estrategias de adaptación curricular, cada una ligada a un contenido o producto concreto de este mes"]`
    : "";
  const esquemaACS = acs
    ? `"adaptaciones_significativas": [ { "contenido": "un contenido del mes (distinto en cada fila)", "discapacidad": "NECESIDAD EN MAYÚSCULAS (ej.: TDAH, TEA, TALENTO EXTRAORDINARIO, DISCAPACIDAD AUDITIVA)", "adaptacion": "adaptación metodológica concreta en primera persona del plural", "ser": "criterio SER adaptado", "saber": "criterio SABER adaptado", "hacer": "criterio HACER adaptado" } ]`
    : "";

  if (job.formato && job.formato.tipo === "personalizado") {
    const f = job.formato.schema;
    const bloques = (f.bloques || []).map((b) => {
      if (b.tipo === "tabla") {
        const cols = (b.columnas || []).map((c) => `"${c.id}": "${c.titulo}${c.descripcion ? " – " + c.descripcion : ""}"`).join(", ");
        const filas = b.filas === "unica" ? "una sola fila" : b.filas === "por_contenido" ? "una fila por contenido del mes" : `una fila por semana (${sem} filas)`;
        return `"${b.id}": [ { ${cols} } ]   // ${b.titulo}: tabla con ${filas}; cada celda es texto (usa "\\n" y "• " para listas)`;
      }
      if (b.tipo === "lista") return `"${b.id}": ["elementos"]   // ${b.titulo}${b.descripcion ? " – " + b.descripcion : ""}`;
      return `"${b.id}": "texto"   // ${b.titulo}${b.descripcion ? " – " + b.descripcion : ""}`;
    }).join(",\n  ");
    const otros = (f.datos || []).filter((x) => x.clave === "otro").map((x) => `"${x.etiqueta}": "valor"`).join(", ");
    parts.push(`\nEl maestro usa SU PROPIO FORMATO de PDC. Llena cada sección respetando su intención.${f.notas ? " Notas del formato: " + f.notas : ""}
Devuelve este JSON:
{
  ${esquemaComun}
  "objetivo": "objetivo de aprendizaje del mes",
  "contenidos_mes": ["contenidos trabajados este mes"],
  "datos_extra": { ${otros} },
  "bloques": {
  ${bloques}
  }${esquemaAC ? ",\n  " + esquemaAC : ""}${esquemaACS ? ",\n  " + esquemaACS : ""}
}`);
  } else {
    parts.push(`\nDevuelve este JSON (formato oficial del PDC):
{
  ${esquemaComun}
  "objetivo": "objetivo de aprendizaje del mes en tercera persona (Comprende..., analiza..., relaciona... con situaciones de su contexto), que abarque todos los contenidos del mes",
  "semanas": [   // exactamente ${sem} elementos, uno por semana
    { "contenidos": ["2 a 4 contenidos o subtemas de la semana, como en los Planes y Programas"],
      "practica": "una actividad de práctica", "teoria": "una actividad de teoría", "produccion": "una actividad de producción", "valoracion": "una actividad de valoración (reflexión con preguntas)",
      "recursos": ["4 a 6 recursos o materiales concretos de esa semana"] }
  ],
  "criterios": { "ser": ["2 criterios"], "saber": ["3 criterios"], "hacer": ["3 criterios"] }${esquemaAC ? ",\n  " + esquemaAC : ""}${esquemaACS ? ",\n  " + esquemaACS : ""}
}`);
  }
  parts.push("Recuerda: nada repetido, todo ligado al contenido de cada semana. Solo JSON.");
  return parts.filter(Boolean).join("\n");
}

const SYSTEM_FORMATO = `Eres experto en documentos de planificación curricular de Bolivia. Analizas el formato de PDC (Plan de Desarrollo Curricular) que sube un maestro y describes su estructura para poder reproducirla. Responde SOLO con JSON válido.`;
function promptFormato(texto) {
  return `Analiza este formato de PDC y devuelve su estructura en JSON. Ignora el contenido de ejemplo de una materia concreta: describe las SECCIONES, CAMPOS y COLUMNAS.
Reglas:
- "datos": los campos de datos referenciales/informativos en el orden del documento. "clave" debe ser una de: unidad_educativa, distrito, director, maestro, nivel, anio, area, campo, trimestre, mes, gestion, turno, departamento, municipio, carga_horaria, fechas, psp, otro.
- "bloques": las secciones de contenido en orden (por ejemplo perfil de salida, objetivo, tabla de desarrollo, producto, bibliografía). Tipo "texto", "lista" o "tabla". Para tablas indica las columnas exactamente como aparecen (id corto sin espacios, titulo tal cual) y "filas": "por_semana", "por_contenido" o "unica".
- NO incluyas en "bloques" las secciones de adaptaciones curriculares; si existen, indícalo en "titulos_adaptaciones".
- "firmas": textos de las firmas al pie, si existen.
Devuelve:
{
  "nombre_formato": "nombre corto",
  "titulo": "título principal tal como aparece",
  "subtitulo": "subtítulo o nivel si existe, si no vacío",
  "orientacion": "horizontal" o "vertical",
  "datos": [ { "etiqueta": "Unidad Educativa", "clave": "unidad_educativa" } ],
  "bloques": [ { "id": "b1", "titulo": "...", "tipo": "texto|lista|tabla", "descripcion": "qué se escribe aquí", "columnas": [ { "id": "c1", "titulo": "...", "descripcion": "..." } ], "filas": "por_semana" } ],
  "titulos_adaptaciones": { "ac": "título si existe o vacío", "acs": "título si existe o vacío" },
  "firmas": ["Maestro(a)", "Director(a)"],
  "notas": "otras características importantes del formato"
}
DOCUMENTO (texto extraído; las tablas aparecen en HTML si las hay):
${String(texto || "").slice(0, 30000)}`;
}

// ---------------------------------------------------------------------
//  Detección de repeticiones en adaptaciones y actividades
// ---------------------------------------------------------------------
const norm = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-zñ0-9\s]/g, " ").split(/\s+/).filter((w) => w.length > 3);
function sim(a, b) {
  const A = new Set(norm(a)), B = new Set(norm(b));
  if (!A.size || !B.size) return 0;
  let i = 0;
  for (const x of A) if (B.has(x)) i++;
  return i / (A.size + B.size - i);
}
function esRepetitivo(data) {
  const grupos = [];
  const filas = (arr, campos) => (arr || []).map((r) => (typeof r === "string" ? [r] : campos.flatMap((c) => [].concat(r[c] || []))));
  grupos.push(filas(data.adaptaciones, ["estrategias", "evaluacion"]));
  grupos.push(filas(data.adaptaciones_significativas, ["adaptacion", "actividades"]));
  grupos.push(filas(data.semanas, ["practica", "teoria", "valoracion", "produccion"]));
  for (const g of grupos) {
    for (let i = 0; i < g.length; i++)
      for (let j = i + 1; j < g.length; j++)
        for (const a of g[i]) for (const b of g[j]) if (sim(a, b) > 0.72) return true;
  }
  return false;
}

// ---------------------------------------------------------------------
//  Modo demostración (sin clave de IA) – para probar el sistema
// ---------------------------------------------------------------------
async function* demoStream(prompt) {
  const mes = (prompt.match(/MES A PLANIFICAR: ([^(]+)/) || [])[1]?.trim() || "Mes";
  const area = (prompt.match(/ÁREA: (.+)/) || [])[1] || "Área";
  const sem = Number((prompt.match(/SEMANAS POR MES: (\d)/) || [])[1] || 4);
  const ac = prompt.includes('"adaptaciones"'), acs = prompt.includes('"adaptaciones_significativas"');
  const primero = prompt.includes('"distribucion"');
  const temas = ["La comunidad y su entorno", "Recursos naturales de Bolivia", "Trabajo cooperativo en la U.E.", "Producción local y cuidado del medio ambiente", "Saberes de nuestros abuelos", "La feria comunitaria"];
  const t = (i) => `${temas[(i + mes.length) % temas.length]} (${area.split(":")[0]})`;
  const V = (arr, i) => arr[i % arr.length];
  const pr = ["Observamos fotografías de {t} y anotamos lo que más llama la atención", "Recorremos el patio identificando ejemplos de {t}", "Escuchamos el relato de un vecino sobre {t}", "Clasificamos objetos traídos de casa según {t}", "Medimos y registramos datos reales relacionados con {t}", "Dramatizamos una situación cotidiana sobre {t}"];
  const te = ["Leemos un texto guía y subrayamos las ideas centrales de {t}", "Construimos un mapa conceptual sobre {t}", "Comparamos en un cuadro de doble entrada los rasgos de {t}", "Explicamos con ejemplos del municipio los conceptos de {t}", "Resolvemos una guía de preguntas sobre {t}", "Elaboramos un glosario ilustrado de {t}"];
  const va = ["Debatimos cómo {t} influye en la vida de nuestras familias", "Valoramos el aporte de la comunidad a {t}", "Reflexionamos sobre actitudes de cuidado frente a {t}", "Analizamos ventajas y desventajas de {t}"];
  const pd = ["Diseñamos un afiche sobre {t}", "Grabamos un audio informativo acerca de {t}", "Armamos una maqueta que represente {t}", "Redactamos un tríptico de {t}", "Preparamos una exposición breve de {t}"];
  const es = ["Presentamos {t} con láminas y palabras clave", "Dividimos la tarea de {t} en pasos cortos con verificación", "Asignamos un compañero tutor para el trabajo de {t}", "Usamos material concreto manipulable para {t}", "Damos consignas orales y escritas simplificadas sobre {t}", "Ampliamos el tiempo para completar la actividad de {t}"];
  const ev = ["Lista de cotejo con indicadores básicos de {t}", "Preguntas orales de respuesta corta sobre {t}", "Portafolio con evidencias de {t}", "Rúbrica simplificada para {t}"];
  const fx = (arr, i, tt) => V(arr, i).replace("{t}", tt.toLowerCase());
  const out = {
    objetivo: `Comprende ${t(0).toLowerCase()} y ${t(1).toLowerCase()}, analiza sus características y las relaciona con situaciones de su contexto (${mes}).`,
    semanas: Array.from({ length: sem }, (_, i) => ({
      contenidos: [t(i), `Características de ${t(i).toLowerCase()}`, `Importancia de ${t(i).toLowerCase()} en el municipio`],
      practica: fx(pr, i, t(i)),
      teoria: fx(te, i, t(i)),
      produccion: fx(pd, i, t(i)),
      valoracion: fx(va, i, t(i)) + ": ¿qué aprendimos y para qué nos sirve?",
      recursos: [`Fotografías de ${t(i).toLowerCase()}`, "Papelógrafo", ["Texto guía", "Fichas de trabajo", "Proyector", "Cartulinas"][i % 4], ["Marcadores", "Mapas", "Video corto", "Material reciclado"][i % 4]],
    })),
    criterios: {
      ser: ["Demuestra responsabilidad y respeto al trabajar en equipo.", "Valora los saberes de su comunidad al analizar los temas del mes."],
      saber: ["Explica las características principales de los contenidos del mes.", "Identifica ejemplos del contexto relacionados con los temas.", "Describe la importancia de los temas para su comunidad."],
      hacer: ["Elabora organizadores gráficos con información pertinente.", "Analiza situaciones del contexto vinculándolas con lo aprendido.", "Presenta productos con argumentos claros y trabajo colaborativo."],
    },
  };
  if (primero) Object.assign(out, { distribucion: [[t(0), t(1)], [t(2), t(3)], [t(4), t(5)]] });
  if (primero && prompt.includes('"objetivo_nivel"')) out.objetivo_nivel = "Objetivo holístico de nivel de demostración: formamos integralmente a las y los estudiantes con valores sociocomunitarios.";
  if (ac) out.adaptaciones = Array.from({ length: 3 }, (_, i) => fx(es, i * 2 + mes.length, t(i)) + ".");
  if (acs) {
    const nee = ["TALENTO EXTRAORDINARIO", "TDAH", "TEA"];
    out.adaptaciones_significativas = nee.map((n, i) => ({ contenido: t(i + 1), discapacidad: n, adaptacion: fx(es, i + 1, t(i + 1)) + ".", ser: `Participa con respeto en las actividades de ${t(i + 1).toLowerCase()}.`, saber: `Reconoce ideas básicas de ${t(i + 1).toLowerCase()} con apoyo.`, hacer: `Completa un organizador sobre ${t(i + 1).toLowerCase()} por partes.` }));
  }
  const base = out;
  if (prompt.includes("SU PROPIO FORMATO")) {
    const ids = [...prompt.matchAll(/^\s*"(b\d+|[a-z_0-9]+)": (\[|")/gm)].map((x) => x[1]).filter((x) => !["distribucion", "perfil_salida", "psp", "objetivo", "objetivo_nivel", "contenidos_mes", "datos_extra", "adaptaciones", "adaptaciones_significativas"].includes(x));
    const bloques = {};
    for (const id of ids) {
      const line = prompt.split("\n").find((l) => l.includes(`"${id}":`)) || "";
      if (line.includes("[ {")) {
        const cols = [...line.matchAll(/"(c[^"]*)": "/g)].map((x) => x[1]);
        bloques[id] = Array.from({ length: sem }, (_, i) => Object.fromEntries(cols.map((c, k) => [c, `• ${t(i)} – ${c} ${k + 1}\n• Actividad demostrativa ${i + 1}.${k + 1}`])));
      } else if (line.includes('["')) bloques[id] = [`${t(0)}: elemento 1`, `${t(1)}: elemento 2`];
      else bloques[id] = `Texto de demostración para ${mes} – ${t(2)}.`;
    }
    const out2 = { objetivo: `Objetivo de demostración de ${mes}`, contenidos_mes: [t(0), t(1)], datos_extra: {}, bloques };
    const out = out2;
    if (primero) Object.assign(out, { distribucion: [[t(0)], [t(1)], [t(2)]], perfil_salida: "Perfil de demostración", psp: "Huertos escolares sostenibles" });
    if (ac) out.adaptaciones = base.adaptaciones;
    if (acs) out.adaptaciones_significativas = base.adaptaciones_significativas;
    yield JSON.stringify(out);
    return;
  }
  const s = JSON.stringify(out);
  for (let i = 0; i < s.length; i += 300) {
    await new Promise((r) => setTimeout(r, 15));
    yield s.slice(i, i + 300);
  }
}

// ---------------------------------------------------------------------
//  Rutas
// ---------------------------------------------------------------------
export async function handle(req, store, env = {}) {
  STORE_IMPL = store;
  ENV = env || {};
  return route(req);
}

async function route(req) {
  const url = new URL(req.url);
  const path = url.pathname.replace(/^\/api/, "").replace(/\/+$/, "") || "/";
  const seg = path.split("/").filter(Boolean);
  const M = req.method;
  let body = {};
  if (M !== "GET" && M !== "DELETE") {
    try { body = await req.json(); } catch { body = {}; }
  }

  try {
    let cfg = await getCfg();

    // ---------- públicas ----------
    if (path === "/estado" && M === "GET") {
      return json({ instalado: !!cfg, cfg: cfg ? publicCfg(cfg) : publicCfg(DEFAULT_CFG) });
    }
    if (path === "/instalar" && M === "POST") {
      if (cfg) return err("El sistema ya fue instalado.", 403);
      const { usuario, clave } = body;
      if (!usuario || !clave || clave.length < 6) return err("Usuario y contraseña (mínimo 6 caracteres) son obligatorios.");
      const salt = uid(16);
      cfg = { ...DEFAULT_CFG, secret: uid(40), admin: { usuario: usuario.trim().toLowerCase(), salt, hash: await hashPass(clave, salt) }, creado: nowISO() };
      await saveCfg(cfg);
      return json({ ok: true, token: await makeToken(cfg, { u: cfg.admin.usuario, r: "admin", p: 1 }), rol: "admin" });
    }
    if (path === "/login" && M === "POST") {
      if (!cfg) return err("El sistema aún no fue instalado.", 400);
      const usuario = String(body.usuario || "").trim().toLowerCase();
      const clave = String(body.clave || "");
      if (usuario === cfg.admin.usuario && (await hashPass(clave, cfg.admin.salt)) === cfg.admin.hash)
        return json({ token: await makeToken(cfg, { u: usuario, r: "admin", p: 1 }), rol: "admin" });
      const ad = await getAdmin(usuario);
      if (ad) {
        if ((await hashPass(clave, ad.salt)) !== ad.hash) return err("Usuario o contraseña incorrectos.", 401);
        if (!ad.activo) return err("Tu cuenta de administrador está suspendida.", 403);
        ad.ultimoAcceso = nowISO();
        await db().setJSON(adminKey(usuario), ad);
        return json({ token: await makeToken(cfg, { u: usuario, r: "admin", p: 0 }), rol: "admin" });
      }
      const u = await getUser(usuario);
      if (!u || (await hashPass(clave, u.salt)) !== u.hash) return err("Usuario o contraseña incorrectos.", 401);
      if (!u.activo) return err("Tu cuenta está suspendida. Comunícate con el administrador.", 403);
      u.ultimoAcceso = nowISO();
      await saveUser(u);
      return json({ token: await makeToken(cfg, { u: usuario, r: "maestro" }), rol: "maestro" });
    }

    if (!cfg) return err("Sistema no instalado.", 400);
    const tok = await readToken(cfg, req);
    if (!tok) return err("Sesión vencida. Vuelve a ingresar.", 401);

    // =================================================================
    //  ADMINISTRADOR
    // =================================================================
    if (seg[0] === "admin") {
      if (tok.r !== "admin") return err("Acceso solo para el administrador.", 403);
      const principal = tok.u === cfg.admin.usuario;
      let yoAdmin = null;
      if (!principal) {
        yoAdmin = await getAdmin(tok.u);
        if (!yoAdmin || !yoAdmin.activo) return err("Tu cuenta de administrador no está activa.", 401);
      }
      const soloPrincipal = () => err("Solo el administrador principal puede hacer esto.", 403);

      if (path === "/admin/yo" && M === "GET") {
        return json({ usuario: tok.u, nombre: principal ? cfg.admin.nombre || "Administrador principal" : yoAdmin.nombre, principal });
      }

      // ----- Administradores (solo el principal) -----
      if (seg[1] === "admins") {
        if (!principal) return soloPrincipal();
        if (!seg[2] && M === "GET") {
          const list = await listAdmins();
          const out = await Promise.all(list.map(async (a) => ({ ...pubUser(a), clave: await decClave(cfg, a.claveEnc) })));
          return json({ admins: out.sort((a, b) => (b.creado || "").localeCompare(a.creado || "")), principal: { usuario: cfg.admin.usuario, nombre: cfg.admin.nombre || "Administrador principal" } });
        }
        if (!seg[2] && M === "POST") {
          const nombre = String(body.nombre || "").trim();
          if (!nombre) return err("El nombre es obligatorio.");
          let base = (body.usuario || "").trim().toLowerCase().replace(/[^a-z0-9._]/g, "") || "adm." + slugUser(nombre);
          let usuario = base, n = 1;
          while (await usuarioOcupado(cfg, usuario)) usuario = base + ++n;
          const clave = genPassword(), salt = uid(16);
          const a = { usuario, nombre, celular: String(body.celular || "").replace(/\D/g, ""), salt, hash: await hashPass(clave, salt), claveEnc: await encClave(cfg, clave), activo: true, creado: nowISO(), ultimoAcceso: null };
          await db().setJSON(adminKey(usuario), a);
          return json({ admin: { ...pubUser(a), clave }, clave });
        }
        const a = seg[2] ? await getAdmin(seg[2]) : null;
        if (!a) return err("Administrador no encontrado.", 404);
        if (seg[3] === "reset" && M === "POST") {
          const clave = genPassword();
          a.salt = uid(16);
          a.hash = await hashPass(clave, a.salt);
          a.claveEnc = await encClave(cfg, clave);
          await db().setJSON(adminKey(a.usuario), a);
          return json({ admin: { ...pubUser(a), clave }, clave });
        }
        if (!seg[3] && M === "PUT") {
          if (typeof body.nombre === "string" && body.nombre.trim()) a.nombre = body.nombre.trim();
          if (typeof body.celular === "string") a.celular = body.celular.replace(/\D/g, "");
          if (body.activo !== undefined) a.activo = !!body.activo;
          await db().setJSON(adminKey(a.usuario), a);
          return json({ admin: { ...pubUser(a), clave: await decClave(cfg, a.claveEnc) } });
        }
        if (!seg[3] && M === "DELETE") {
          await db().delete(adminKey(a.usuario));
          return json({ ok: true });
        }
        return err("Ruta no encontrada.", 404);
      }

      if (path === "/admin/config" && M === "GET") {
        const ia = { ...cfg.ia, claves: Object.fromEntries(Object.entries(cfg.ia.claves || {}).map(([k, v]) => [k, v ? "••••" + String(v).slice(-4) : ""])) };
        return json({ ...publicCfg(cfg), ia: principal ? ia : { proveedor: cfg.ia.proveedor, modelo: cfg.ia.modelo, claves: {} }, adminUsuario: tok.u, principal, iaLista: cfg.ia.proveedor === "demo" || !!claveIA(cfg) });
      }
      if (path === "/admin/config" && M === "PUT") {
        if (!principal) return soloPrincipal();
        const b = body;
        for (const k of ["nombreSistema", "pieSistema", "whatsappAdmin", "moneda"]) if (typeof b[k] === "string") cfg[k] = b[k].trim();
        if (b.precioCredito !== undefined) cfg.precioCredito = Math.max(0, Number(b.precioCredito) || 0);
        if (b.regenGratis !== undefined) cfg.regenGratis = Math.max(0, Math.min(20, parseInt(b.regenGratis) || 0));
        if (b.meses) for (const t of [1, 2, 3]) if (Array.isArray(b.meses[t]) && b.meses[t].length === 3) cfg.meses[t] = b.meses[t].map((x) => String(x).trim() || "Mes");
        if (b.tiempos) { cfg.tiempos = { ...cfg.tiempos }; for (const t of [1, 2, 3]) if (Array.isArray(b.tiempos[t]) && b.tiempos[t].length === 3) cfg.tiempos[t] = b.tiempos[t].map((x) => String(x || "").trim()); }
        if (b.objetivosNivel) { cfg.objetivosNivel = { ...cfg.objetivosNivel }; for (const n of ["Inicial", "Primaria", "Secundaria"]) if (typeof b.objetivosNivel[n] === "string") cfg.objetivosNivel[n] = b.objetivosNivel[n].trim(); }
        if (b.ia) {
          cfg.ia.proveedor = b.ia.proveedor || cfg.ia.proveedor;
          cfg.ia.modelo = (b.ia.modelo || cfg.ia.modelo).trim();
          cfg.ia.rapido = b.ia.rapido !== undefined ? !!b.ia.rapido : cfg.ia.rapido;
          cfg.ia.claves = cfg.ia.claves || {};
          for (const [k, v] of Object.entries(b.ia.claves || {})) if (v && !String(v).startsWith("••••")) cfg.ia.claves[k] = String(v).trim();
        }
        await saveCfg(cfg);
        return json({ ok: true });
      }
      if (path === "/admin/clave" && M === "POST") {
        const rec = principal ? cfg.admin : yoAdmin;
        if ((await hashPass(body.actual || "", rec.salt)) !== rec.hash) return err("La contraseña actual no es correcta.");
        if (!body.nueva || body.nueva.length < 6) return err("La nueva contraseña debe tener al menos 6 caracteres.");
        rec.salt = uid(16);
        rec.hash = await hashPass(body.nueva, rec.salt);
        if (principal) await saveCfg(cfg);
        else { rec.claveEnc = await encClave(cfg, body.nueva); await db().setJSON(adminKey(rec.usuario), rec); }
        return json({ ok: true });
      }
      if (path === "/admin/ia/probar" && M === "POST") {
        if (!principal) return soloPrincipal();
        const prov = body.proveedor || cfg.ia.proveedor;
        const test = { ...cfg, ia: { ...cfg.ia, proveedor: prov, modelo: body.modelo || cfg.ia.modelo, claves: { ...cfg.ia.claves } } };
        if (body.clave && !body.clave.startsWith("••••")) test.ia.claves[prov] = body.clave.trim();
        let modelos = [];
        const key = claveIA(test);
        try {
          if (prov === "gemini" && key) {
            const r = await fetch("https://generativelanguage.googleapis.com/v1beta/models?pageSize=200", { headers: { "x-goog-api-key": key } });
            if (r.ok) modelos = ((await r.json()).models || []).filter((m) => (m.supportedGenerationMethods || []).includes("generateContent")).map((m) => m.name.replace("models/", "")).filter((n) => /gemini/.test(n) && !/(image|tts|audio|live|embedding)/.test(n));
          } else if (prov === "groq" && key) {
            const r = await fetch("https://api.groq.com/openai/v1/models", { headers: { authorization: `Bearer ${key}` } });
            if (r.ok) modelos = ((await r.json()).data || []).map((m) => m.id).filter((n) => !/(whisper|tts|guard)/.test(n));
          } else if (prov === "anthropic" && key) {
            const r = await fetch("https://api.anthropic.com/v1/models", { headers: { "x-api-key": key, "anthropic-version": "2023-06-01" } });
            if (r.ok) modelos = ((await r.json()).data || []).map((m) => m.id);
          }
        } catch {}
        const t0 = Date.now();
        let txt = "";
        try {
          for await (const c of iaStream(test, { system: "Responde solo JSON.", prompt: 'Devuelve exactamente {"ok":true,"saludo":"Hola desde Bolivia"}', maxTokens: 200 })) txt += c;
          const j = parseJSONLoose(txt);
          return json({ ok: true, respuesta: j, ms: Date.now() - t0, modelos });
        } catch (e) {
          return json({ ok: false, error: e.message, modelos });
        }
      }

      // ----- Maestros -----
      if (path === "/admin/maestros" && M === "GET") {
        const list = await listUsers();
        const us = await Promise.all(list.map(async (u) => ({ ...pubUser(u), clave: await decClave(cfg, u.claveEnc) })));
        return json({ maestros: us.sort((a, b) => (b.creado || "").localeCompare(a.creado || "")) });
      }
      if (path === "/admin/maestros" && M === "POST") {
        const nombre = String(body.nombre || "").trim();
        if (!nombre) return err("El nombre del maestro es obligatorio.");
        let base = (body.usuario || "").trim().toLowerCase().replace(/[^a-z0-9._]/g, "") || slugUser(nombre);
        let username = base, n = 1;
        while (await usuarioOcupado(cfg, username)) username = base + (++n > 1 ? n : "");
        const clave = genPassword();
        const salt = uid(16);
        const u = {
          username, nombre, celular: String(body.celular || "").replace(/\D/g, ""), ue: String(body.ue || "").trim(),
          salt, hash: await hashPass(clave, salt), claveEnc: await encClave(cfg, clave), creditos: 0, activo: true, creado: nowISO(), ultimoAcceso: null, creadoPor: tok.u,
          generados: 0, perfil: { maestro: nombre, unidad_educativa: String(body.ue || "").trim() },
        };
        await saveUser(u);
        const cred = parseInt(body.creditos) || 0;
        if (cred > 0) {
          const monto = body.monto !== undefined && body.monto !== "" ? Number(body.monto) : cred * cfg.precioCredito;
          u.creditos += cred;
          await saveUser(u);
          await pushMonthly("ventas", { id: uid(), fecha: nowISO(), username, nombre, creditos: cred, monto, metodo: body.metodo || "Efectivo", nota: "Créditos iniciales", tipo: monto > 0 ? "venta" : "bonificacion", admin: tok.u });
        }
        return json({ maestro: { ...pubUser(u), clave }, clave });
      }
      if (seg[1] === "maestros" && seg[2]) {
        const u = await getUser(seg[2]);
        if (!u) return err("Maestro no encontrado.", 404);
        if (seg[3] === "reset" && M === "POST") {
          const clave = genPassword();
          u.salt = uid(16);
          u.hash = await hashPass(clave, u.salt);
          u.claveEnc = await encClave(cfg, clave);
          await saveUser(u);
          return json({ maestro: { ...pubUser(u), clave }, clave });
        }
        if (!seg[3] && M === "PUT") {
          for (const k of ["nombre", "ue"]) if (typeof body[k] === "string") u[k] = body[k].trim();
          if (typeof body.celular === "string") u.celular = body.celular.replace(/\D/g, "");
          if (body.activo !== undefined) u.activo = !!body.activo;
          await saveUser(u);
          return json({ maestro: pubUser(u) });
        }
        if (!seg[3] && M === "DELETE") {
          await db().delete(userKey(u.username));
          return json({ ok: true });
        }
        if (seg[3] === "historial" && M === "GET") {
          return json({ historial: (await db().get(idxKey(u.username), { type: "json" })) || [] });
        }
      }

      // ----- Créditos y ventas -----
      if (path === "/admin/creditos" && M === "POST") {
        const u = await getUser(String(body.username || ""));
        if (!u) return err("Maestro no encontrado.", 404);
        const cred = parseInt(body.creditos) || 0;
        if (!cred) return err("Indica la cantidad de créditos.");
        const tipo = cred < 0 ? "ajuste" : body.tipo === "bonificacion" ? "bonificacion" : "venta";
        const monto = tipo === "venta" ? (body.monto !== undefined && body.monto !== "" ? Number(body.monto) : cred * cfg.precioCredito) : 0;
        if (u.creditos + cred < 0) return err(`El maestro solo tiene ${u.creditos} créditos.`);
        u.creditos += cred;
        await saveUser(u);
        const rec = { id: uid(), fecha: nowISO(), username: u.username, nombre: u.nombre, creditos: cred, monto, metodo: tipo === "venta" ? body.metodo || "Efectivo" : "—", nota: String(body.nota || "").slice(0, 200), tipo, admin: tok.u };
        await pushMonthly("ventas", rec);
        return json({ maestro: pubUser(u), venta: rec });
      }
      if (path === "/admin/ventas" && M === "GET") {
        const desde = url.searchParams.get("desde") || "", hasta = url.searchParams.get("hasta") || "";
        const [ventas, consumos] = await Promise.all([readMonthly("ventas", desde, hasta), readMonthly("consumos", desde, hasta)]);
        return json({ ventas: ventas.sort((a, b) => b.fecha.localeCompare(a.fecha)), consumos: consumos.sort((a, b) => b.fecha.localeCompare(a.fecha)) });
      }
      if (seg[1] === "ventas" && seg[2] && seg[3] === "anular" && M === "POST") {
        const { blobs } = await db().list({ prefix: "ventas/" });
        for (const b of blobs) {
          const arr = (await db().get(b.key, { type: "json" })) || [];
          const v = arr.find((x) => x.id === seg[2]);
          if (!v) continue;
          if (v.anulada) return err("La venta ya estaba anulada.");
          const u = await getUser(v.username);
          if (u) {
            u.creditos = Math.max(0, u.creditos - v.creditos);
            await saveUser(u);
          }
          v.anulada = true;
          v.anuladaFecha = nowISO();
          await db().setJSON(b.key, arr);
          return json({ ok: true });
        }
        return err("Venta no encontrada.", 404);
      }
      if (path === "/admin/resumen" && M === "GET") {
        const hoy = nowISO().slice(0, 10), mes = hoy.slice(0, 7) + "-01";
        const [us, ventas, consumos] = await Promise.all([listUsers(), readMonthly("ventas", "", ""), readMonthly("consumos", "", "")]);
        const val = ventas.filter((v) => !v.anulada);
        return json({
          maestros: us.length, activos: us.filter((u) => u.activo).length,
          creditosCirculando: us.reduce((s, u) => s + (u.creditos || 0), 0),
          ingresosMes: val.filter((v) => v.fecha >= mes).reduce((s, v) => s + (v.monto || 0), 0),
          ingresosTotal: val.reduce((s, v) => s + (v.monto || 0), 0),
          creditosVendidos: val.filter((v) => v.creditos > 0).reduce((s, v) => s + v.creditos, 0),
          pdcMes: consumos.filter((c) => c.fecha >= mes).length,
          pdcTotal: consumos.length,
          ultimasVentas: val.sort((a, b) => b.fecha.localeCompare(a.fecha)).slice(0, 6),
        });
      }
      return err("Ruta no encontrada.", 404);
    }

    // =================================================================
    //  MAESTRO
    // =================================================================
    if (tok.r !== "maestro") return err("Esta sección es para maestros.", 403);
    const me = await getUser(tok.u);
    if (!me) return err("Cuenta no encontrada.", 401);
    if (!me.activo) return err("Tu cuenta está suspendida. Comunícate con el administrador.", 403);

    if (path === "/yo" && M === "GET") return json({ maestro: pubUser(me), cfg: publicCfg(cfg), iaLista: cfg.ia.proveedor === "demo" || !!claveIA(cfg) });
    if (path === "/yo/perfil" && M === "PUT") {
      me.perfil = { ...(me.perfil || {}), ...(body.perfil || {}) };
      await saveUser(me);
      return json({ ok: true });
    }
    if (path === "/yo/clave" && M === "POST") {
      if ((await hashPass(body.actual || "", me.salt)) !== me.hash) return err("La contraseña actual no es correcta.");
      if (!body.nueva || body.nueva.length < 6) return err("La nueva contraseña debe tener al menos 6 caracteres.");
      me.salt = uid(16);
      me.hash = await hashPass(body.nueva, me.salt);
      me.claveEnc = await encClave(cfg, body.nueva);
      await saveUser(me);
      return json({ ok: true });
    }

    // ----- Formatos propios -----
    if (path === "/formatos" && M === "GET") {
      const { blobs } = await db().list({ prefix: `formatos/${me.username}/` });
      const fs = (await Promise.all(blobs.map((b) => db().get(b.key, { type: "json" })))).filter(Boolean);
      return json({ formatos: fs.map(({ id, nombre, creado, schema, estilo }) => ({ id, nombre, creado, schema, estilo: { ...estilo, imagenes: (estilo?.imagenes || []).length } })) });
    }
    if (seg[0] === "formatos" && seg[1] && M === "DELETE") {
      await db().delete(`formatos/${me.username}/${seg[1]}`);
      return json({ ok: true });
    }
    if (seg[0] === "formatos" && seg[1] && M === "GET") {
      const f = await db().get(`formatos/${me.username}/${seg[1]}`, { type: "json" });
      return f ? json({ formato: f }) : err("Formato no encontrado.", 404);
    }
    if (path === "/formatos/analizar" && M === "POST") {
      const texto = String(body.texto || "");
      if (texto.trim().length < 30 && !body.pdfBase64) return err("No se pudo leer texto del archivo. Prueba con otro formato o con la versión Word.");
      if (body.pdfBase64 && body.pdfBase64.length > 5_500_000) body.pdfBase64 = null;
      return streamResponse(async (send) => {
        send({ t: "p", n: 0 });
        const usePdf = cfg.ia.proveedor === "gemini" || cfg.ia.proveedor === "anthropic" ? body.pdfBase64 : null;
        let schema;
        if (cfg.ia.proveedor === "demo") {
          schema = { nombre_formato: body.nombre || "Mi formato", titulo: "PLAN DE DESARROLLO CURRICULAR", subtitulo: "", orientacion: "horizontal", datos: [{ etiqueta: "Unidad Educativa", clave: "unidad_educativa" }, { etiqueta: "Maestro(a)", clave: "maestro" }, { etiqueta: "Área", clave: "area" }, { etiqueta: "Año de escolaridad", clave: "anio" }, { etiqueta: "Trimestre", clave: "trimestre" }, { etiqueta: "Mes", clave: "mes" }], bloques: [{ id: "b1", titulo: "OBJETIVO DE APRENDIZAJE", tipo: "texto" }, { id: "b2", titulo: "DESARROLLO", tipo: "tabla", filas: "por_semana", columnas: [{ id: "c1", titulo: "CONTENIDOS" }, { id: "c2", titulo: "MOMENTOS DEL PROCESO FORMATIVO" }, { id: "c3", titulo: "RECURSOS" }, { id: "c4", titulo: "CRITERIOS DE EVALUACIÓN" }] }, { id: "b3", titulo: "PRODUCTO", tipo: "texto" }], titulos_adaptaciones: { ac: "", acs: "" }, firmas: ["Maestro(a)", "Director(a)"], notas: "" };
        } else {
          const txt = await collect(cfg, { system: SYSTEM_FORMATO, prompt: promptFormato(texto), pdfBase64: usePdf, maxTokens: 4096 }, send);
          schema = parseJSONLoose(txt);
        }
        schema.bloques = (schema.bloques || []).map((b, i) => ({
          ...b, id: String(b.id || "b" + (i + 1)).replace(/[^a-zA-Z0-9_]/g, "") || "b" + (i + 1),
          columnas: (b.columnas || []).map((c, k) => ({ ...c, id: String(c.id || "c" + (k + 1)).replace(/[^a-zA-Z0-9_]/g, "") || "c" + (k + 1) })),
        }));
        if (!schema.bloques.length) throw new Error("No se reconocieron secciones en el formato. Prueba con un documento más claro.");
        const f = {
          id: uid(), nombre: String(body.nombre || schema.nombre_formato || "Mi formato").slice(0, 60), creado: nowISO(), schema,
          estilo: { fuente: body.estilo?.fuente || "", tamano: body.estilo?.tamano || 0, orientacion: body.estilo?.orientacion || "", imagenes: (body.estilo?.imagenes || []).slice(0, 3) },
          origen: body.tipo || "docx",
        };
        await db().setJSON(`formatos/${me.username}/${f.id}`, f);
        send({ t: "done", formato: { ...f, estilo: { ...f.estilo, imagenes: f.estilo.imagenes.length } } });
      });
    }

    // ----- Trabajos (PDC) -----
    if (path === "/pdc/lote" && M === "POST") {
      const p = body.params || {};
      const cursos = [...new Set(p.cursos || [])], tris = [...new Set((p.trimestres || []).map(Number))].filter((t) => [1, 2, 3].includes(t)).sort();
      if (!p.area || !p.nivel || !cursos.length || !tris.length) return err("Completa nivel, área, curso(s) y trimestre(s).");
      const n = cursos.length * tris.length;
      if (cfg.ia.proveedor !== "demo" && !claveIA(cfg)) return err("La IA aún no está configurada. Avisa al administrador.");
      if (me.creditos < n) return err(`Necesitas ${n} crédito(s) y tienes ${me.creditos}. Solicita créditos al administrador.`, 402);
      let formato = { tipo: "oficial" };
      if (p.formatoId) {
        const f = await db().get(`formatos/${me.username}/${p.formatoId}`, { type: "json" });
        if (!f) return err("No se encontró el formato elegido.");
        formato = { tipo: "personalizado", id: f.id, nombre: f.nombre, schema: f.schema, estilo: f.estilo };
      }
      me.creditos -= n;
      me.generados = (me.generados || 0) + n;
      if (p.datos) me.perfil = { ...(me.perfil || {}), ...p.datos };
      await saveUser(me);
      const clean = { ...p, cursos: undefined, trimestres: undefined };
      const jobs = [];
      for (const curso of cursos)
        for (const trimestre of tris) {
          const job = {
            id: uid(12), username: me.username, fecha: nowISO(), curso, trimestre, params: clean, formato,
            meses: [null, null, null], intentos: [0, 0, 0], regenRestantes: cfg.regenGratis, comun: null, version: 1,
          };
          await db().setJSON(jobKey(me.username, job.id), job);
          await updateIdx(me.username, { id: job.id, fecha: job.fecha, area: p.area, nivel: p.nivel, curso, trimestre, formato: formato.nombre || "Oficial", estado: "pendiente", ac: !!p.ac, acs: !!p.acs });
          await pushMonthly("consumos", { id: uid(), fecha: job.fecha, username: me.username, nombre: me.nombre, jobId: job.id, area: p.area, curso, trimestre, creditos: 1 });
          jobs.push({ id: job.id, curso, trimestre, regenRestantes: job.regenRestantes });
        }
      return json({ jobs, creditos: me.creditos, meses: cfg.meses });
    }

    if (seg[0] === "pdc" && seg[1] && seg[1] !== "lote") {
      const key = jobKey(me.username, seg[1]);
      const job = await db().get(key, { type: "json" });
      if (!job) return err("PDC no encontrado.", 404);

      if (!seg[2] && M === "GET") {
        let estilo = job.formato?.estilo;
        return json({ job: { ...job, formato: { ...job.formato, estilo } }, meses: cfg.meses, tiempos: cfg.tiempos, objetivosNivel: cfg.objetivosNivel, perfil: me.perfil });
      }
      if (!seg[2] && M === "DELETE") {
        await db().delete(key);
        const idx = ((await db().get(idxKey(me.username), { type: "json" })) || []).filter((x) => x.id !== job.id);
        await db().setJSON(idxKey(me.username), idx);
        return json({ ok: true });
      }
      if (seg[2] === "regenerar" && M === "POST") {
        if (job.regenRestantes > 0) job.regenRestantes -= 1;
        else {
          if (!body.usarCredito) return err("Ya usaste tus regeneraciones gratuitas de este PDC. Regenerarlo costará 1 crédito.", 402);
          if (me.creditos < 1) return err("No tienes créditos suficientes para regenerar.", 402);
          me.creditos -= 1;
          await saveUser(me);
          await pushMonthly("consumos", { id: uid(), fecha: nowISO(), username: me.username, nombre: me.nombre, jobId: job.id, area: job.params.area, curso: job.curso, trimestre: job.trimestre, creditos: 1, regeneracion: true });
        }
        job.meses = [null, null, null];
        job.intentos = [0, 0, 0];
        job.comun = null;
        job.version = (job.version || 1) + 1;
        await db().setJSON(key, job);
        await updateIdx(me.username, { id: job.id, estado: "pendiente" });
        return json({ ok: true, regenRestantes: job.regenRestantes, creditos: me.creditos });
      }
      if (seg[2] === "mes" && seg[3] !== undefined && M === "POST") {
        const m = parseInt(seg[3]);
        if (![0, 1, 2].includes(m)) return err("Mes inválido.");
        if (job.meses[m] && !body.forzar) return json({ ya: true, data: job.meses[m] });
        if (m > 0 && !job.comun) return err("Primero debe generarse el primer mes.");
        if ((job.intentos[m] || 0) >= 5) return err("Se alcanzó el número máximo de intentos para este mes. Usa «Regenerar PDC».", 429);
        job.intentos[m] = (job.intentos[m] || 0) + 1;
        await db().setJSON(key, job);
        const version = job.version;
        return streamResponse(async (send) => {
          send({ t: "p", n: 0 });
          const prompt = promptMes(job, m, cfg);
          const txt = await collect(cfg, { system: SYSTEM_PDC, prompt, maxTokens: 9000 }, send);
          let data;
          try { data = parseJSONLoose(txt); } catch { throw new Error("La respuesta de la IA llegó incompleta. Se volverá a intentar."); }
          const rep = esRepetitivo(data);
          const fresh = await db().get(key, { type: "json" });
          if (!fresh || fresh.version !== version) throw new Error("El PDC se regeneró mientras se generaba este mes.");
          if (rep && body.reintentoRepeticion !== false && (fresh.intentos[m] || 0) < 4) {
            send({ t: "done", repetitivo: true, data });
            return;
          }
          if (m === 0) {
            fresh.comun = { distribucion: data.distribucion || [], perfil_salida: data.perfil_salida || "", psp: job.params.psp || data.psp || "", objetivo_nivel: data.objetivo_nivel || "" };
          }
          fresh.meses[m] = data;
          await db().setJSON(key, fresh);
          const completo = fresh.meses.every(Boolean);
          if (completo) await updateIdx(me.username, { id: job.id, estado: "listo" });
          send({ t: "done", data, comun: fresh.comun, completo });
        });
      }
    }

    if (path === "/pdc" && M === "GET") {
      return json({ historial: (await db().get(idxKey(me.username), { type: "json" })) || [] });
    }

    return err("Ruta no encontrada.", 404);
  } catch (e) {
    console.error(e);
    return err("Error del servidor: " + (e.message || e), 500);
  }
}
