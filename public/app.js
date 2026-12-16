/* =====================================================================
   PDC Pro IA – Aplicación (vista Maestro y vista Administrador)
   ===================================================================== */
"use strict";

// ---------------------------------------------------------------------
//  Íconos (SVG en línea)
// ---------------------------------------------------------------------
const I = (p, extra = "") => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ${extra}>${p}</svg>`;
const ICON = {
  spark: I('<path d="M12 3l1.9 5.6L19.5 10l-5.6 1.9L12 17.5l-1.9-5.6L4.5 10l5.6-1.4z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>'),
  file: I('<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/>'),
  folder: I('<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>'),
  layout: I('<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/>'),
  user: I('<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>'),
  users: I('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6.5 6.5 0 0 1 3.5 6"/>'),
  chart: I('<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 6-7"/>'),
  grid: I('<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>'),
  gear: I('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'),
  sun: I('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'),
  moon: I('<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>'),
  out: I('<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>'),
  coin: I('<circle cx="12" cy="12" r="9"/><path d="M14.8 9.2A3 3 0 0 0 12 8c-1.7 0-3 .9-3 2s1.3 2 3 2 3 .9 3 2-1.3 2-3 2a3 3 0 0 1-2.8-1.2M12 6v2M12 16v2"/>'),
  down: I('<path d="M12 3v13M6 11l6 6 6-6M4 21h16"/>'),
  eye: I('<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
  refresh: I('<path d="M21 12a9 9 0 0 1-15.5 6.2M3 12A9 9 0 0 1 18.5 5.8"/><path d="M21 4v5h-5M3 20v-5h5"/>'),
  plus: I('<path d="M12 5v14M5 12h14"/>'),
  x: I('<path d="M18 6 6 18M6 6l12 12"/>'),
  trash: I('<path d="M3 6h18M8 6V4h8v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>'),
  upload: I('<path d="M12 16V4M6 9l6-6 6 6M4 20h16"/>'),
  check: I('<path d="M20 6 9 17l-5-5"/>'),
  alert: I('<circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16h.01"/>'),
  info: I('<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>'),
  key: I('<circle cx="7.5" cy="15.5" r="4.5"/><path d="M10.7 12.3 21 2M16 7l3 3M14 9l2 2"/>'),
  copy: I('<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/>'),
  wa: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M17.5 14.4c-.3-.1-1.8-.9-2-1-.3-.1-.5-.1-.7.1-.2.3-.8 1-.9 1.2-.2.2-.3.2-.6.1-.3-.1-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6l.4-.5c.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.1.2 2.1 3.2 5.1 4.5.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.8-.7 2-1.4.2-.7.2-1.3.2-1.4-.1-.2-.3-.3-.6-.4zM12 21.8c-1.8 0-3.5-.5-5-1.4l-.4-.2-3.7 1 1-3.6-.2-.4A9.8 9.8 0 1 1 12 21.8zm8.4-18.2A11.8 11.8 0 0 0 1.7 17.8L0 24l6.3-1.7A11.8 11.8 0 0 0 24 12c0-3.2-1.2-6.1-3.5-8.4z"/></svg>',
  menu: I('<path d="M3 6h18M3 12h18M3 18h18"/>'),
  zoomIn: I('<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3M11 8v6M8 11h6"/>'),
  zoomOut: I('<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3M8 11h6"/>'),
  edit: I('<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>'),
  pause: I('<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>'),
  play: I('<path d="M6 4l14 8-14 8z"/>'),
  zip: I('<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M10 6h1M10 9h1M10 12h1M10 15h1"/>'),
  history: I('<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/>'),
  printer: I('<path d="M6 9V3h12v6M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="7"/>'),
  shield: I('<path d="M12 3 4 6v6c0 5 3.4 8.4 8 9 4.6-.6 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>'),
  bolt: I('<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>'),
  doc2: I('<path d="M8 3h8l4 4v12a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M4 7v12a2 2 0 0 0 2 2"/>'),
};

// ---------------------------------------------------------------------
//  Datos curriculares de Bolivia
// ---------------------------------------------------------------------
const CAMPOS = {
  CS: "Comunidad y Sociedad",
  VTT: "Vida Tierra Territorio",
  CTP: "Ciencia Tecnología y Producción",
  CP: "Cosmos y Pensamiento",
};
const AREAS = {
  Inicial: [
    ["Planificación integrada (todos los campos)", "Todos los campos de saberes y conocimientos"],
    ["Cosmos y Pensamiento", CAMPOS.CP],
    ["Comunidad y Sociedad", CAMPOS.CS],
    ["Vida Tierra Territorio", CAMPOS.VTT],
    ["Ciencia Tecnología y Producción", CAMPOS.CTP],
  ],
  Primaria: [
    ["Comunicación y Lenguajes: Lengua Castellana y Originaria", CAMPOS.CS],
    ["Lengua Extranjera", CAMPOS.CS],
    ["Ciencias Sociales", CAMPOS.CS],
    ["Educación Física y Deportes", CAMPOS.CS],
    ["Educación Musical", CAMPOS.CS],
    ["Artes Plásticas y Visuales", CAMPOS.CS],
    ["Ciencias Naturales", CAMPOS.VTT],
    ["Matemática", CAMPOS.CTP],
    ["Técnica Tecnológica", CAMPOS.CTP],
    ["Valores, Espiritualidades y Religiones", CAMPOS.CP],
  ],
  Secundaria: [
    ["Comunicación y Lenguajes: Lengua Castellana y Originaria", CAMPOS.CS],
    ["Lengua Extranjera", CAMPOS.CS],
    ["Ciencias Sociales", CAMPOS.CS],
    ["Educación Física y Deportes", CAMPOS.CS],
    ["Educación Musical", CAMPOS.CS],
    ["Artes Plásticas y Visuales", CAMPOS.CS],
    ["Ciencias Naturales: Biología – Geografía", CAMPOS.VTT],
    ["Ciencias Naturales: Física", CAMPOS.VTT],
    ["Ciencias Naturales: Química", CAMPOS.VTT],
    ["Matemática", CAMPOS.CTP],
    ["Técnica Tecnológica General", CAMPOS.CTP],
    ["Técnica Tecnológica Especializada (BTH)", CAMPOS.CTP],
    ["Cosmovisiones, Filosofía y Psicología", CAMPOS.CP],
    ["Valores, Espiritualidades y Religiones", CAMPOS.CP],
  ],
};
const CURSOS = { Inicial: ["1ra sección", "2da sección"], Primaria: ["1ro", "2do", "3ro", "4to", "5to", "6to"], Secundaria: ["1ro", "2do", "3ro", "4to", "5to", "6to"] };
const NEE = ["Dificultades de aprendizaje (lectura, escritura, cálculo)", "TDAH", "Discapacidad intelectual", "Discapacidad auditiva", "Discapacidad visual", "Discapacidad física – motora", "Trastorno del espectro autista (TEA)", "Talento extraordinario"];
const DEPTOS = ["Pando", "Beni", "La Paz", "Oruro", "Potosí", "Cochabamba", "Chuquisaca", "Tarija", "Santa Cruz"];
const METODOS = ["Efectivo", "QR", "Transferencia", "Tigo Money", "Otro"];
const TRIM = { 1: "1er Trimestre", 2: "2do Trimestre", 3: "3er Trimestre" };

// ---------------------------------------------------------------------
//  Estado
// ---------------------------------------------------------------------
const S = {
  token: localStorage.getItem("pdc-token") || "",
  rol: localStorage.getItem("pdc-rol") || "",
  cfg: null,
  instalado: true,
  me: null,
  iaLista: true,
  view: "",
  form: null,
  formatos: [],
  run: [], // trabajos en curso / resultados de la sesión
  blobs: {}, // jobId -> Blob docx
  jobsData: {}, // jobId -> job completo
  admin: { maestros: [], cfg: null, resumen: null, ventas: null, filtro: { preset: "mes" }, buscar: "" },
};

// ---------------------------------------------------------------------
//  Utilidades
// ---------------------------------------------------------------------
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const fmtMoney = (n) => `${S.cfg?.moneda || "Bs"} ${Number(n || 0).toLocaleString("es-BO", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const fmtDate = (iso, time = false) => {
  if (!iso) return "—";
  const d = new Date(iso);
  return d.toLocaleDateString("es-BO", { day: "2-digit", month: "short", year: "numeric" }) + (time ? " " + d.toLocaleTimeString("es-BO", { hour: "2-digit", minute: "2-digit" }) : "");
};
const initials = (n) => String(n || "?").split(/\s+/).filter(Boolean).slice(0, 2).map((x) => x[0]).join("").toUpperCase();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const todayISO = () => new Date().toISOString().slice(0, 10);
const defaultGestion = () => { const d = new Date(); return String(d.getMonth() >= 9 ? d.getFullYear() + 1 : d.getFullYear()); };
const waPhone = (cel) => { const d = String(cel || "").replace(/\D/g, ""); return d.length === 8 ? "591" + d : d; };
const waLink = (cel, msg) => `https://wa.me/${waPhone(cel)}?text=${encodeURIComponent(msg)}`;

function toast(msg, type = "info", ms = 4200) {
  const el = document.createElement("div");
  el.className = "toast " + type;
  el.innerHTML = `<span class="t-ico">${type === "ok" ? ICON.check : type === "bad" ? ICON.alert : ICON.info}</span><div>${esc(msg)}</div>`;
  $("#toasts").appendChild(el);
  setTimeout(() => { el.style.opacity = "0"; el.style.transition = "opacity .3s"; setTimeout(() => el.remove(), 300); }, ms);
}

const loaded = {};
function loadScript(src) {
  if (!loaded[src]) loaded[src] = new Promise((res, rej) => { const s = document.createElement("script"); s.src = src; s.onload = res; s.onerror = () => rej(new Error("No se pudo cargar " + src)); document.head.appendChild(s); });
  return loaded[src];
}
async function loadDocxLibs() {
  // docx-preview y docx usan el mismo nombre global "docx": se cargan en orden y se separan
  await loadScript("vendor/jszip.min.js");
  if (!window.docxPreview) {
    await loadScript("vendor/docx-preview.min.js");
    window.docxPreview = window.docx;
  }
  await loadScript("vendor/docx.min.js");
  await loadScript("pdc-word.js");
}

function setTheme(t) {
  document.documentElement.setAttribute("data-theme", t);
  localStorage.setItem("pdc-theme", t);
  $$("[data-theme-ico]").forEach((b) => (b.innerHTML = t === "dark" ? ICON.sun : ICON.moon));
}
const themeBtn = (cls = "btn icon ghost") => `<button class="${cls}" data-act="theme" title="Cambiar apariencia (claro / oscuro)" aria-label="Cambiar apariencia" data-theme-ico>${document.documentElement.getAttribute("data-theme") === "dark" ? ICON.sun : ICON.moon}</button>`;

// ---------------------------------------------------------------------
//  API
// ---------------------------------------------------------------------
async function api(path, method = "GET", body) {
  const res = await fetch("/api" + path, {
    method,
    headers: { "content-type": "application/json", ...(S.token ? { authorization: "Bearer " + S.token } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  let data = {};
  try { data = await res.json(); } catch { data = { error: "Respuesta inválida del servidor (" + res.status + ")." }; }
  if (res.status === 401 && S.token && path !== "/login") { logout(true); throw new Error(data.error || "Sesión vencida."); }
  if (!res.ok) { const e = new Error(data.error || "Error " + res.status); e.status = res.status; throw e; }
  return data;
}
// Respuestas en streaming (NDJSON)
async function apiStream(path, body, onProgress) {
  const res = await fetch("/api" + path, {
    method: "POST",
    headers: { "content-type": "application/json", authorization: "Bearer " + S.token },
    body: JSON.stringify(body || {}),
  });
  const ct = res.headers.get("content-type") || "";
  if (!ct.includes("ndjson")) {
    let data = {};
    try { data = await res.json(); } catch {}
    if (res.status === 401) logout(true);
    if (!res.ok) { const e = new Error(data.error || "Error " + res.status); e.status = res.status; throw e; }
    return { t: "done", ...data };
  }
  const reader = res.body.getReader();
  const dec = new TextDecoder();
  let buf = "", final = null;
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buf += dec.decode(value, { stream: true });
    let i;
    while ((i = buf.indexOf("\n")) >= 0) {
      const line = buf.slice(0, i).trim();
      buf = buf.slice(i + 1);
      if (!line) continue;
      let ev;
      try { ev = JSON.parse(line); } catch { continue; }
      if (ev.t === "p") onProgress && onProgress(ev.n);
      else final = ev;
    }
  }
  if (buf.trim()) { try { final = JSON.parse(buf.trim()); } catch {} }
  if (!final) throw new Error("La conexión se cortó antes de terminar (tiempo límite del servidor).");
  if (final.t === "err") throw new Error(final.msg);
  return final;
}

// ---------------------------------------------------------------------
//  Arranque y sesión
// ---------------------------------------------------------------------
async function boot() {
  try {
    const st = await api("/estado");
    S.cfg = st.cfg;
    S.instalado = st.instalado;
  } catch (e) {
    S.cfg = { nombreSistema: "PDC Pro IA", pieSistema: "", moneda: "Bs" };
    $("#app").innerHTML = `<div class="auth-side" style="min-height:100vh"><div class="card pad" style="max-width:460px"><h2>No se pudo conectar con el servidor</h2><p class="muted mt8">Verifica que el sitio esté publicado desde GitHub (para que se active la función <b>/api</b>) y que la base de datos esté enlazada. Detalle: ${esc(e.message)}</p></div></div>`;
    return;
  }
  document.title = `${S.cfg.nombreSistema} – Generador de PDC`;
  if (!S.instalado || !S.token) return renderAuth();
  try {
    if (S.rol === "admin") S.adminYo = await api("/admin/yo");
    else await loadMe();
  } catch { return renderAuth(); }
  route();
}
async function loadMe() {
  const r = await api("/yo");
  S.me = r.maestro;
  S.cfg = { ...S.cfg, ...r.cfg };
  S.iaLista = r.iaLista;
}
function logout(expired) {
  S.token = ""; S.rol = ""; S.me = null; S.adminYo = null; S.run = []; S.blobs = {}; S.jobsData = {}; S.form = null;
  localStorage.removeItem("pdc-token"); localStorage.removeItem("pdc-rol");
  location.hash = "";
  renderAuth();
  if (expired) toast("Tu sesión terminó. Ingresa nuevamente.", "info");
}

function renderAuth() {
  const setup = !S.instalado;
  const n = esc(S.cfg?.nombreSistema || "PDC Pro IA");
  $("#app").innerHTML = `
  <div class="auth">
    <section class="auth-hero">
      <div class="row"><div class="logo">PDC</div><div><b style="font-size:17px">${n}</b><div style="opacity:.75;font-size:12.5px">Planificación curricular inteligente</div></div></div>
      <div>
        <h1>Tus PDC trimestrales, listos en Word en minutos.</h1>
        <p style="opacity:.8;margin-top:14px;max-width:470px;font-size:15px">Un agente de IA elabora los 3 planes mensuales de cada trimestre según el Modelo Educativo Sociocomunitario Productivo, con adaptaciones curriculares por contenido.</p>
        <div class="feat">
          <div>${ICON.spark} Generación con IA por área, curso y trimestre</div>
          <div>${ICON.shield} Adaptaciones curriculares y significativas sin repeticiones</div>
          <div>${ICON.file} Vista previa y descarga en Word, también con tu propio formato</div>
        </div>
      </div>
      <div style="opacity:.6;font-size:12px">${esc(S.cfg?.pieSistema || "")}</div>
    </section>
    <section class="auth-side">
      <div class="auth-top">${themeBtn("btn icon")}</div>
      <div class="card auth-card">
        <h2>${setup ? "Configuración inicial" : "Ingresar"}</h2>
        <p class="muted mt8">${setup ? "Crea la cuenta del administrador. Solo se hace una vez." : "Usa el usuario y la contraseña que te envió el administrador."}</p>
        <form id="authForm" class="col mt16">
          <label class="f">Usuario<input class="input" name="usuario" autocomplete="username" required placeholder="${setup ? "admin" : "tu usuario"}" autocapitalize="none" /></label>
          <label class="f">Contraseña<div class="input-wrap"><input class="input" name="clave" type="password" autocomplete="${setup ? "new-password" : "current-password"}" required minlength="${setup ? 6 : 1}" placeholder="••••••••" /><button type="button" class="btn sm ghost" data-act="showpass">Ver</button></div></label>
          ${setup ? `<label class="f">Repite la contraseña<input class="input" name="clave2" type="password" required minlength="6" /></label>` : ""}
          <button class="btn primary lg block mt8" type="submit">${setup ? "Crear administrador" : "Ingresar"}</button>
        </form>
        ${!setup && S.cfg?.whatsappAdmin ? `<a class="btn ghost block mt12" target="_blank" rel="noopener" href="${waLink(S.cfg.whatsappAdmin, "Hola, quiero una cuenta para generar mis PDC.")}">${ICON.wa} ¿No tienes cuenta? Escríbenos</a>` : ""}
      </div>
    </section>
  </div>`;
  $("#authForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    const btn = e.target.querySelector("button[type=submit]");
    btn.disabled = true;
    try {
      let r;
      if (setup) {
        if (f.get("clave") !== f.get("clave2")) throw new Error("Las contraseñas no coinciden.");
        r = await api("/instalar", "POST", { usuario: f.get("usuario"), clave: f.get("clave") });
        S.instalado = true;
      } else r = await api("/login", "POST", { usuario: f.get("usuario"), clave: f.get("clave") });
      S.token = r.token; S.rol = r.rol;
      localStorage.setItem("pdc-token", r.token); localStorage.setItem("pdc-rol", r.rol);
      if (r.rol === "maestro") await loadMe();
      else S.adminYo = await api("/admin/yo");
      location.hash = r.rol === "admin" ? "#/panel" : "#/generar";
      route();
    } catch (err) {
      toast(err.message, "bad");
      btn.disabled = false;
    }
  });
}

// ---------------------------------------------------------------------
//  Enrutador y estructura
// ---------------------------------------------------------------------
const NAV = {
  maestro: [
    ["generar", "Generar PDC", ICON.spark],
    ["mis-pdc", "Mis PDC", ICON.history],
    ["formatos", "Mis formatos", ICON.doc2],
    ["cuenta", "Mi cuenta", ICON.user],
  ],
  admin: [
    ["panel", "Panel", ICON.grid],
    ["maestros", "Maestros", ICON.users],
    ["ventas", "Ventas y reportes", ICON.chart],
    ["admins", "Administradores", ICON.shield],
    ["config", "Configuración", ICON.gear],
  ],
};
// Los administradores secundarios no ven Administradores ni Configuración
function navItems() {
  if (S.rol !== "admin") return NAV[S.rol];
  return NAV.admin.filter(([k]) => S.adminYo?.principal || !["admins", "config"].includes(k));
}
window.addEventListener("hashchange", () => S.token && route());

function route() {
  if (!S.token) return renderAuth();
  const items = navItems();
  let v = (location.hash.replace(/^#\/?/, "") || items[0][0]).split("?")[0];
  if (!items.find((x) => x[0] === v)) v = items[0][0];
  S.view = v;
  shell();
  const fn = { generar: vGenerar, "mis-pdc": vMisPdc, formatos: vFormatos, cuenta: vCuenta, panel: vPanel, maestros: vMaestros, ventas: vVentas, admins: vAdmins, config: vConfig }[v];
  fn();
  window.scrollTo(0, 0);
}

function shell() {
  const items = navItems();
  const title = items.find((x) => x[0] === S.view)?.[1] || "";
  const name = S.rol === "admin" ? S.adminYo?.nombre || "Administrador" : S.me?.nombre || "";
  const sub = S.rol === "admin" ? (S.adminYo?.principal ? "Administrador principal" : "@" + (S.adminYo?.usuario || "")) : "@" + (S.me?.username || "");
  const credit = S.rol === "maestro" ? `<span class="credit-pill" title="Créditos disponibles"><span class="cp-ico">${ICON.coin}</span><span id="creditCount">${S.me?.creditos ?? 0}</span> créditos</span>` : `<span class="badge brand">${ICON.shield.replace("<svg", '<svg width="14" height="14"')} Administrador</span>`;
  $("#app").innerHTML = `
  <div class="shell">
    <aside class="side">
      <div class="brand"><div class="logo">PDC</div><div><b>${esc(S.cfg.nombreSistema)}</b><span>${S.rol === "admin" ? "Panel de administración" : "Planificación con IA"}</span></div></div>
      <div class="nav-label">${S.rol === "admin" ? "Administración" : "Docente"}</div>
      <nav class="nav">${items.map(([k, l, ic]) => `<a href="#/${k}" class="${k === S.view ? "on" : ""}">${ic}${l}</a>`).join("")}</nav>
      <div class="side-foot">
        <button class="btn block" data-act="theme" data-theme-ico-label>${document.documentElement.getAttribute("data-theme") === "dark" ? ICON.sun + " Modo claro" : ICON.moon + " Modo oscuro"}</button>
        <div class="user-chip"><div class="avatar">${esc(initials(name))}</div><div class="grow"><b>${esc(name)}</b><span>${esc(sub)}</span></div><button class="btn sm icon ghost" data-act="logout" title="Salir">${ICON.out}</button></div>
      </div>
    </aside>
    <div class="main">
      <header class="topbar">
        <div class="logo mobile-only" style="width:34px;height:34px;font-size:12px">PDC</div>
        <div class="title grow">${esc(title)}</div>
        ${credit}
        ${themeBtn()}
        <button class="btn icon ghost mobile-only" data-act="logout" title="Salir">${ICON.out}</button>
      </header>
      <main class="content" id="view"></main>
      <footer class="foot">${esc(S.cfg.pieSistema || "")}</footer>
    </div>
  </div>
  <nav class="bottom-nav">${items.map(([k, l, ic]) => `<a href="#/${k}" class="${k === S.view ? "on" : ""}">${ic}<span>${l.split(" ")[0] === "Mis" || l.split(" ")[0] === "Mi" ? l : l.split(" ")[0]}</span></a>`).join("")}</nav>`;
}
const V = () => $("#view");
function updateCredits(n) {
  if (S.me) S.me.creditos = n;
  const el = $("#creditCount");
  if (el) el.textContent = n;
  const c2 = $("#creditInline");
  if (c2) c2.textContent = n;
  updateCost();
}

// ---------------------------------------------------------------------
//  Acciones globales (delegación)
// ---------------------------------------------------------------------
const ACT = {};
document.addEventListener("click", (e) => {
  const el = e.target.closest("[data-act]");
  if (!el) return;
  const fn = ACT[el.dataset.act];
  if (fn) { e.preventDefault(); fn(el, e); }
});
ACT.theme = () => {
  const t = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
  setTheme(t);
  $$("[data-theme-ico-label]").forEach((b) => (b.innerHTML = t === "dark" ? ICON.sun + " Modo claro" : ICON.moon + " Modo oscuro"));
};
ACT.logout = () => logout();
ACT.showpass = (el) => { const i = el.parentElement.querySelector("input"); i.type = i.type === "password" ? "text" : "password"; el.textContent = i.type === "password" ? "Ver" : "Ocultar"; };
ACT.closeModal = () => closeModal();

function modal(html, cls = "") {
  $("#modals").innerHTML = `<div class="modal-bg" data-bg><div class="modal ${cls}">${html}</div></div>`;
  const bg = $("#modals .modal-bg");
  bg.addEventListener("mousedown", (e) => { if (e.target === bg) closeModal(); });
  return $("#modals .modal");
}
function closeModal() { $("#modals").innerHTML = ""; }
function confirmBox(title, text, okLabel = "Confirmar", danger = false) {
  return new Promise((resolve) => {
    const m = modal(`<div class="modal-head"><h3>${esc(title)}</h3></div><div class="modal-body"><p class="muted">${text}</p></div><div class="modal-foot"><button class="btn" data-no>Cancelar</button><button class="btn ${danger ? "danger" : "primary"}" data-yes>${esc(okLabel)}</button></div>`);
    m.querySelector("[data-no]").onclick = () => { closeModal(); resolve(false); };
    m.querySelector("[data-yes]").onclick = () => { closeModal(); resolve(true); };
  });
}

// =====================================================================
//  VISTA MAESTRO
// =====================================================================
function newForm() {
  const p = S.me?.perfil || {};
  const last = (() => { try { return JSON.parse(localStorage.getItem("pdc-last-" + S.me.username) || "{}"); } catch { return {}; } })();
  return {
    datos: {
      unidad_educativa: p.unidad_educativa || "", distrito: p.distrito || "", director: p.director || "", maestro: p.maestro || S.me?.nombre || "",
      gestion: p.gestion && Number(p.gestion) >= Number(defaultGestion()) ? p.gestion : defaultGestion(),
      turno: p.turno || "Mañana", departamento: p.departamento || "Pando", municipio: p.municipio || "", carga_horaria: p.carga_horaria || "",
    },
    psp: p.psp || "",
    nivel: last.nivel || "Secundaria",
    area: last.area || "",
    areaOtra: "",
    campo: last.campo || "",
    cursos: [],
    trimestres: [],
    semanas: last.semanas || 4,
    formatoId: last.formatoId || "",
    ac: true,
    acs: true,
    nee: [],
    neeDetalle: "",
    contenidos: {},
    enfoque: "",
    showCont: false,
    tiempos: {},
  };
}

async function vGenerar() {
  if (!S.form) S.form = newForm();
  try { S.formatos = (await api("/formatos")).formatos; } catch { S.formatos = []; }
  if (S.form.formatoId && !S.formatos.find((f) => f.id === S.form.formatoId)) S.form.formatoId = "";
  renderGenerar();
}

function renderGenerar() {
  const F = S.form;
  const areas = AREAS[F.nivel] || [];
  const meses = S.cfg.meses || {};
  const campoAuto = (areas.find((a) => a[0] === F.area) || [])[1] || F.campo;
  V().innerHTML = `
  <div class="page-head">
    <div><h1>Generar <span class="grad-text">PDC con IA</span></h1><p>Completa los datos, elige área, cursos y trimestres. Cada crédito genera un trimestre (3 planes mensuales).</p></div>
  </div>
  ${!S.iaLista ? `<div class="note warn mb16" style="margin-bottom:16px">${ICON.alert}<div>El administrador aún no activó la inteligencia artificial. Podrás generar cuando esté configurada.</div></div>` : ""}

  <div class="col" style="gap:16px">
  <!-- 1. Datos referenciales -->
  <section class="card">
    <div class="card-head"><div class="row"><span class="step-num">1</span><div><h3>Datos referenciales</h3><p class="small muted">Se guardan para tus próximos PDC.</p></div></div></div>
    <div class="card-body grid g3">
      ${inp("Unidad Educativa", "unidad_educativa", "Ej.: U.E. Nandy Acuarela")}
      ${inp("Distrito Educativo", "distrito", "Ej.: Cobija")}
      ${inp("Director(a)", "director", "Nombre del director(a)")}
      ${inp("Maestro(a)", "maestro", "Tu nombre completo")}
      ${inp("Gestión", "gestion", "2027")}
      <label class="f">Turno<select class="input" data-d="turno">${["Mañana", "Tarde", "Noche"].map((t) => `<option ${F.datos.turno === t ? "selected" : ""}>${t}</option>`).join("")}</select></label>
      <label class="f">Departamento<select class="input" data-d="departamento">${DEPTOS.map((t) => `<option ${F.datos.departamento === t ? "selected" : ""}>${t}</option>`).join("")}</select></label>
      ${inp("Municipio", "municipio", "Ej.: Cobija")}
      ${inp("Carga horaria", "carga_horaria", "Ej.: 4 periodos semanales")}
      <label class="f" style="grid-column:1/-1"><span>Proyecto Socioproductivo (PSP) de tu U.E. <span class="faint" style="font-weight:500">– opcional; si lo dejas vacío la IA propone uno</span></span><input class="input" data-f="psp" value="${esc(F.psp)}" placeholder="Ej.: Alimentación saludable con productos de nuestra región" /></label>
    </div>
  </section>

  <!-- 2. Área, cursos, trimestres -->
  <section class="card">
    <div class="card-head"><div class="row"><span class="step-num">2</span><div><h3>Área, cursos y trimestres</h3><p class="small muted">Puedes elegir varios cursos y uno, dos o los tres trimestres.</p></div></div></div>
    <div class="card-body col" style="gap:18px">
      <div><div class="small muted" style="font-weight:650;margin-bottom:8px">Nivel</div>
        <div class="seg">${Object.keys(AREAS).map((n) => `<button data-act="nivel" data-v="${n}" class="${F.nivel === n ? "on" : ""}">${n}</button>`).join("")}</div></div>
      <div class="grid g2">
        <label class="f">Área de saberes y conocimientos
          <select class="input" data-f="area"><option value="">— Elige el área —</option>${areas.map((a) => `<option ${F.area === a[0] ? "selected" : ""}>${esc(a[0])}</option>`).join("")}<option value="__otra" ${F.area === "__otra" ? "selected" : ""}>Otra área…</option></select></label>
        <label class="f">Campo de saberes y conocimientos<input class="input" data-f="campo" value="${esc(F.area === "__otra" ? F.campo : campoAuto)}" placeholder="Se completa según el área" /></label>
        ${F.area === "__otra" ? `<label class="f" style="grid-column:1/-1">Nombre del área<input class="input" data-f="areaOtra" value="${esc(F.areaOtra)}" placeholder="Escribe el nombre del área" /></label>` : ""}
      </div>
      <div><div class="small muted" style="font-weight:650;margin-bottom:8px">Año(s) de escolaridad</div>
        <div class="chips">${(CURSOS[F.nivel] || []).map((c) => `<span class="chip ${F.cursos.includes(c) ? "on" : ""}" data-act="curso" data-v="${c}"><span class="tick"></span>${c}</span>`).join("")}</div></div>
      <div><div class="row between wrap" style="margin-bottom:8px"><div class="small muted" style="font-weight:650">Trimestre(s)</div>
        <div class="row"><button class="btn sm ghost" data-act="triAll">Los 3 trimestres</button></div></div>
        <div class="grid g3">${[1, 2, 3].map((t) => `<button class="pick-card ${F.trimestres.includes(t) ? "on" : ""}" data-act="tri" data-v="${t}"><div class="pc-top"><b>${TRIM[t]}</b><span class="radio"></span></div><small>${esc((meses[t] || []).join(" · "))}</small><small class="faint">3 planes mensuales · 1 crédito por curso</small></button>`).join("")}</div></div>
      <div id="tiemposBox"></div>
      <label class="f" style="max-width:260px">Semanas por plan mensual<select class="input" data-f="semanas">${[2, 3, 4, 5].map((n) => `<option value="${n}" ${Number(F.semanas) === n ? "selected" : ""}>${n} semanas</option>`).join("")}</select></label>
    </div>
  </section>

  <!-- 3. Formato -->
  <section class="card">
    <div class="card-head"><div class="row"><span class="step-num">3</span><div><h3>Formato del PDC</h3><p class="small muted">Usa el formato oficial o sube el formato que pide tu U.E. (Word o PDF).</p></div></div></div>
    <div class="card-body col">
      <div class="grid g2">
        <button class="pick-card ${!F.formatoId ? "on" : ""}" data-act="fmtSel" data-v=""><div class="pc-top"><b>Formato oficial</b><span class="radio"></span></div><small>Formato del Ministerio: datos referenciales, objetivo holístico de nivel, objetivo de aprendizaje, contenidos, momentos del proceso de aprendizaje por semana, recursos, periodos, criterios (Ser–Saber–Hacer), adaptaciones y firmas.</small></button>
        ${S.formatos.map((f) => `<button class="pick-card ${F.formatoId === f.id ? "on" : ""}" data-act="fmtSel" data-v="${f.id}"><div class="pc-top"><b>${esc(f.nombre)}</b><span class="radio"></span></div><small>${(f.schema.bloques || []).length} secciones · ${(f.schema.datos || []).length} datos referenciales${f.estilo?.imagenes ? " · con logos" : ""}</small><small class="faint">Subido el ${fmtDate(f.creado)}</small></button>`).join("")}
      </div>
      <div class="dropzone" data-act="pickFile" id="dz">${ICON.upload}<div style="font-weight:700;margin-top:6px">Subir mi formato de PDC</div><div class="small muted">Arrastra o toca para elegir un archivo Word (.docx) o PDF. La IA reconocerá sus secciones y columnas.</div></div>
      <input type="file" id="fileFmt" accept=".docx,.pdf,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document" hidden />
      <div id="fmtStatus"></div>
    </div>
  </section>

  <!-- 4. Adaptaciones -->
  <section class="card">
    <div class="card-head"><div class="row"><span class="step-num">4</span><div><h3>Adaptaciones curriculares</h3><p class="small muted">Elige si las incluyes. Se elaboran por cada contenido, sin actividades repetidas.</p></div></div></div>
    <div class="card-body col">
      <div class="grid g2">
        <div class="switch-row ${F.ac ? "on" : ""}" data-act="tog" data-v="ac"><span class="switch"></span><div><b>Adaptaciones curriculares</b><div class="small muted">Ajustes de metodología, tiempo, recursos y evaluación manteniendo el mismo contenido.</div></div></div>
        <div class="switch-row ${F.acs ? "on" : ""}" data-act="tog" data-v="acs"><span class="switch"></span><div><b>Adaptaciones curriculares significativas</b><div class="small muted">Contenidos, objetivos y criterios priorizados o simplificados para estudiantes que lo requieren.</div></div></div>
      </div>
      <div class="${F.ac || F.acs ? "" : "hidden"}">
        <div class="small muted" style="font-weight:650;margin-bottom:8px">Necesidades educativas a considerar <span class="faint" style="font-weight:500">(opcional)</span></div>
        <div class="chips">${NEE.map((n) => `<span class="chip ${F.nee.includes(n) ? "on" : ""}" data-act="nee" data-v="${esc(n)}"><span class="tick"></span>${esc(n)}</span>`).join("")}</div>
        <label class="f mt12"><span>Descripción breve del estudiante o del grupo <span class="faint" style="font-weight:500">(sin nombres)</span></span><textarea class="input" data-f="neeDetalle" rows="2" placeholder="Ej.: estudiante con baja visión que usa lupa; dos estudiantes con dificultad en lectura comprensiva">${esc(F.neeDetalle)}</textarea></label>
      </div>
    </div>
  </section>

  <!-- 5. Contenidos -->
  <section class="card">
    <div class="card-head" style="cursor:pointer" data-act="toggleCont"><div class="row"><span class="step-num">5</span><div><h3>Contenidos e indicaciones <span class="badge">Opcional</span></h3><p class="small muted">Si no escribes contenidos, la IA usa los de los Planes y Programas vigentes.</p></div></div><span class="btn sm ghost">${F.showCont ? "Ocultar" : "Mostrar"}</span></div>
    <div class="card-body col ${F.showCont ? "" : "hidden"}" id="contBox"></div>
  </section>

  <div class="cost-bar" id="costBar"></div>
  </div>`;
  renderContBox();
  renderTiempos();
  updateCost();
  bindGenerar();
  if (S.run.length) showResultados(false);
}
function inp(label, key, ph) {
  return `<label class="f">${label}<input class="input" data-d="${key}" value="${esc(S.form.datos[key] || "")}" placeholder="${esc(ph)}" /></label>`;
}
function renderContBox() {
  const F = S.form, box = $("#contBox");
  if (!box) return;
  const combos = [];
  for (const c of F.cursos) for (const t of [...F.trimestres].sort()) combos.push([c, t]);
  box.innerHTML = `
    ${combos.length ? combos.map(([c, t]) => `<label class="f"><span>Contenidos de ${esc(c)} – ${TRIM[t]} <span class="faint" style="font-weight:500">(uno por línea)</span></span><textarea class="input" rows="3" data-cont="${esc(c)}|${t}" placeholder="Ej.:\nEl movimiento rectilíneo uniforme\nVelocidad y rapidez">${esc(F.contenidos[c + "|" + t] || "")}</textarea></label>`).join("") : `<div class="small muted">Elige cursos y trimestres para escribir sus contenidos.</div>`}
    <label class="f">Indicaciones adicionales para la IA<textarea class="input" rows="2" data-f="enfoque" placeholder="Ej.: incluir uso de la huerta escolar, trabajo con material reciclado, ejemplos de Cobija">${esc(F.enfoque)}</textarea></label>`;
}
function tiempoDe(t, i) {
  const k = `${t}|${i}`;
  if (S.form.tiempos[k] !== undefined) return S.form.tiempos[k];
  return ((S.cfg.tiempos || {})[t] || [])[i] || "";
}
function renderTiempos() {
  const box = $("#tiemposBox");
  if (!box || !S.form) return;
  const tris = [...S.form.trimestres].sort();
  box.innerHTML = tris.length ? `<div class="small muted" style="font-weight:650;margin-bottom:8px">Tiempo de cada plan mensual <span class="faint" style="font-weight:500">(aparece en «Tiempo» de los datos referenciales)</span></div>
    <div class="col" style="gap:10px">${tris.map((t) => `<div class="grid g3">${[0, 1, 2].map((i) => `<label class="f">${TRIM[t]} – ${esc((S.cfg.meses?.[t] || [])[i] || "Mes " + (i + 1))}<input class="input" data-tiempo="${t}|${i}" value="${esc(tiempoDe(t, i))}" placeholder="Del __ de ____ al __ de ____" /></label>`).join("")}</div>`).join("")}</div>` : "";
}
function tiemposParams() {
  const out = {};
  for (const t of S.form.trimestres) for (const i of [0, 1, 2]) out[`${t}|${i}`] = tiempoDe(t, i);
  return out;
}
function costN() { return S.form ? S.form.cursos.length * S.form.trimestres.length : 0; }
function updateCost() {
  const bar = $("#costBar");
  if (!bar || !S.form) return;
  const n = costN(), have = S.me?.creditos ?? 0;
  const ok = n > 0 && n <= have && S.iaLista;
  bar.innerHTML = `
    <div class="row wrap" style="gap:18px">
      <div><div class="small muted">PDC a generar</div><div class="cb-num">${n} <span class="small muted" style="font-weight:600">(${n * 3} planes mensuales)</span></div></div>
      <div><div class="small muted">Costo</div><div class="cb-num">${n} <span class="small muted" style="font-weight:600">crédito${n === 1 ? "" : "s"}</span></div></div>
      <div><div class="small muted">Disponibles</div><div class="cb-num" style="color:${n > have ? "var(--bad)" : "var(--ok)"}"><span id="creditInline">${have}</span></div></div>
    </div>
    <div class="row wrap">
      ${n > have && S.cfg.whatsappAdmin ? `<a class="btn wa" target="_blank" rel="noopener" href="${waLink(S.cfg.whatsappAdmin, `Hola, soy ${S.me.nombre} (usuario ${S.me.username}). Quiero comprar créditos para generar mis PDC.`)}">${ICON.wa} Pedir créditos</a>` : ""}
      <button class="btn primary lg" data-act="generar" ${ok ? "" : "disabled"}>${ICON.spark} Generar ${n > 1 ? n + " PDC" : "PDC"}</button>
    </div>`;
}
function bindGenerar() {
  const v = V();
  v.addEventListener("input", (e) => {
    const el = e.target;
    if (el.dataset.d) S.form.datos[el.dataset.d] = el.value;
    else if (el.dataset.f) {
      S.form[el.dataset.f] = el.value;
      if (el.dataset.f === "area") {
        S.form.campo = (AREAS[S.form.nivel].find((a) => a[0] === el.value) || [])[1] || "";
        renderGenerarKeepScroll();
      }
    } else if (el.dataset.cont) S.form.contenidos[el.dataset.cont] = el.value;
    else if (el.dataset.tiempo) S.form.tiempos[el.dataset.tiempo] = el.value;
  });
  // Subida de formato
  const dz = $("#dz"), fi = $("#fileFmt");
  fi.addEventListener("change", () => fi.files[0] && subirFormato(fi.files[0]));
  ["dragenter", "dragover"].forEach((ev) => dz.addEventListener(ev, (e) => { e.preventDefault(); dz.classList.add("drag"); }));
  ["dragleave", "drop"].forEach((ev) => dz.addEventListener(ev, (e) => { e.preventDefault(); dz.classList.remove("drag"); }));
  dz.addEventListener("drop", (e) => { const f = e.dataTransfer.files[0]; if (f) subirFormato(f); });
}
function renderGenerarKeepScroll() { const y = window.scrollY; renderGenerar(); window.scrollTo(0, y); }
ACT.nivel = (el) => { S.form.nivel = el.dataset.v; S.form.area = ""; S.form.campo = ""; S.form.cursos = []; renderGenerarKeepScroll(); };
ACT.curso = (el) => { const c = el.dataset.v, a = S.form.cursos; a.includes(c) ? a.splice(a.indexOf(c), 1) : a.push(c); el.classList.toggle("on"); renderContBox(); updateCost(); };
ACT.tri = (el) => { const t = Number(el.dataset.v), a = S.form.trimestres; a.includes(t) ? a.splice(a.indexOf(t), 1) : a.push(t); el.classList.toggle("on"); renderContBox(); renderTiempos(); updateCost(); };
ACT.triAll = () => { S.form.trimestres = S.form.trimestres.length === 3 ? [] : [1, 2, 3]; $$('[data-act="tri"]').forEach((b) => b.classList.toggle("on", S.form.trimestres.includes(Number(b.dataset.v)))); renderContBox(); renderTiempos(); updateCost(); };
ACT.tog = (el) => { const k = el.dataset.v; S.form[k] = !S.form[k]; renderGenerarKeepScroll(); };
ACT.nee = (el) => { const n = el.dataset.v, a = S.form.nee; a.includes(n) ? a.splice(a.indexOf(n), 1) : a.push(n); el.classList.toggle("on"); };
ACT.fmtSel = (el) => { S.form.formatoId = el.dataset.v; $$('[data-act="fmtSel"]').forEach((b) => b.classList.toggle("on", b === el)); };
ACT.toggleCont = () => { S.form.showCont = !S.form.showCont; renderGenerarKeepScroll(); };
ACT.pickFile = () => $("#fileFmt").click();

// ---------- Lectura y análisis del formato subido ----------
async function subirFormato(file) {
  const box = $("#fmtStatus");
  const isPdf = /\.pdf$/i.test(file.name) || file.type === "application/pdf";
  const isDocx = /\.docx$/i.test(file.name);
  if (!isPdf && !isDocx) return toast("Sube un archivo Word (.docx) o PDF. Si tienes un .doc antiguo, guárdalo como .docx.", "bad", 6000);
  if (file.size > 15 * 1024 * 1024) return toast("El archivo es muy pesado (máximo 15 MB).", "bad");
  box.innerHTML = `<div class="note"><span class="spin" style="color:var(--brand)"></span><div><b>Leyendo “${esc(file.name)}”…</b><div class="small muted" id="fmtMsg">Extrayendo el texto y la estructura del documento.</div><div class="progress indet mt8"><i></i></div></div></div>`;
  try {
    const buf = await file.arrayBuffer();
    let texto = "", estilo = {}, pdfBase64 = null;
    if (isDocx) {
      await loadScript("vendor/jszip.min.js");
      await loadScript("vendor/mammoth.browser.min.js");
      const r = await window.mammoth.convertToHtml({ arrayBuffer: buf });
      texto = simplifyHtml(r.value);
      estilo = await docxEstilo(buf);
    } else {
      await loadScript("vendor/pdf.min.js");
      window.pdfjsLib.GlobalWorkerOptions.workerSrc = "vendor/pdf.worker.min.js";
      const pdf = await window.pdfjsLib.getDocument({ data: buf.slice(0) }).promise;
      const parts = [];
      for (let i = 1; i <= Math.min(pdf.numPages, 8); i++) {
        const pg = await pdf.getPage(i);
        if (i === 1) { const vp = pg.getViewport({ scale: 1 }); estilo.orientacion = vp.width > vp.height ? "horizontal" : "vertical"; }
        const tc = await pg.getTextContent();
        let line = "", lastY = null;
        for (const it of tc.items) {
          const y = Math.round(it.transform[5]);
          if (lastY !== null && Math.abs(y - lastY) > 3) { parts.push(line); line = ""; }
          line += (line ? " " : "") + it.str;
          lastY = y;
        }
        parts.push(line, "----- página " + i + " -----");
      }
      texto = parts.join("\n");
      if (file.size < 4 * 1024 * 1024) pdfBase64 = await bufToB64(buf);
    }
    $("#fmtMsg").textContent = "La IA está reconociendo las secciones, datos y columnas del formato…";
    const nombre = file.name.replace(/\.(docx|pdf)$/i, "").slice(0, 60);
    const r = await apiStream("/formatos/analizar", { nombre, tipo: isPdf ? "pdf" : "docx", texto, pdfBase64, estilo }, () => {});
    const f = r.formato;
    S.formatos.unshift(f);
    S.form.formatoId = f.id;
    toast("Formato reconocido y guardado.", "ok");
    renderGenerarKeepScroll();
    $("#fmtStatus").innerHTML = fmtStructure(f);
  } catch (e) {
    box.innerHTML = `<div class="note warn">${ICON.alert}<div><b>No se pudo procesar el formato.</b><div class="small">${esc(e.message)}</div></div></div>`;
  }
}
function fmtStructure(f) {
  const s = f.schema;
  return `<div class="card pad" style="background:var(--panel-2)"><div class="row between"><b>Estructura reconocida: ${esc(f.nombre)}</b><span class="badge ok">${ICON.check.replace("<svg", '<svg width="13" height="13"')} Seleccionado</span></div>
  <div class="small muted mt8">Datos: ${(s.datos || []).map((d) => esc(d.etiqueta)).join(" · ") || "—"}</div>
  <div class="fmt-structure mt8">${(s.bloques || []).map((b) => `<div class="fs-b"><b>${esc(b.titulo)}</b> <span class="faint small">(${esc(b.tipo)})</span>${b.columnas?.length ? `<div class="fs-cols">${b.columnas.map((c) => `<span>${esc(c.titulo)}</span>`).join("")}</div>` : ""}</div>`).join("")}</div>
  <div class="small faint mt8">Orientación: ${esc(f.estilo?.orientacion || s.orientacion || "horizontal")}${f.estilo?.fuente ? " · Fuente: " + esc(f.estilo.fuente) : ""}${f.estilo?.imagenes ? " · " + f.estilo.imagenes + " logo(s) del encabezado" : ""}</div></div>`;
}
function simplifyHtml(html) {
  const doc = new DOMParser().parseFromString(html, "text/html");
  doc.querySelectorAll("img").forEach((i) => i.remove());
  doc.querySelectorAll("*").forEach((el) => { for (const a of Array.from(el.attributes)) if (!["colspan", "rowspan"].includes(a.name)) el.removeAttribute(a.name); });
  return doc.body.innerHTML.replace(/<\/?(strong|em|span|a|u|sup|sub)>/g, "").replace(/<p><\/p>/g, "").replace(/\s{2,}/g, " ").slice(0, 40000);
}
async function bufToB64(buf) {
  const blob = new Blob([buf]);
  return new Promise((res) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(",")[1]); r.readAsDataURL(blob); });
}
// Lee orientación, fuente y logos del encabezado del .docx
async function docxEstilo(buf) {
  const out = { imagenes: [] };
  try {
    const zip = await window.JSZip.loadAsync(buf);
    const docXml = (await zip.file("word/document.xml")?.async("string")) || "";
    const pg = docXml.match(/<w:pgSz[^>]*>/);
    if (pg) {
      const w = Number((pg[0].match(/w:w="(\d+)"/) || [])[1]), h = Number((pg[0].match(/w:h="(\d+)"/) || [])[1]);
      out.orientacion = /w:orient="landscape"/.test(pg[0]) || (w && h && w > h) ? "horizontal" : "vertical";
    }
    const styles = (await zip.file("word/styles.xml")?.async("string")) || "";
    const dd = styles.match(/<w:docDefaults>[\s\S]*?<\/w:docDefaults>/);
    const fontM = (dd && dd[0].match(/w:ascii="([^"]+)"/)) || docXml.match(/w:rFonts w:ascii="([^"]+)"/);
    if (fontM && !/^\+|minor|major/i.test(fontM[1])) out.fuente = fontM[1];
    const szM = (dd && dd[0].match(/<w:sz w:val="(\d+)"/)) || null;
    if (szM) out.tamano = Math.round(Number(szM[1]) / 2);
    // logos del encabezado
    const rels = Object.keys(zip.files).filter((k) => /^word\/_rels\/header\d*\.xml\.rels$/.test(k));
    const targets = [];
    for (const r of rels) {
      const x = await zip.file(r).async("string");
      for (const m of x.matchAll(/Target="([^"]+\.(png|jpe?g))"/gi)) targets.push("word/" + m[1].replace(/^\.\.\//, "").replace(/^\//, "").replace(/^word\//, ""));
    }
    for (const t of [...new Set(targets)].slice(0, 2)) {
      const f = zip.file(t);
      if (!f) continue;
      const b64 = await f.async("base64");
      if (b64.length > 600000) continue;
      const tipo = /png$/i.test(t) ? "png" : "jpg";
      const dims = await new Promise((res) => { const im = new Image(); im.onload = () => res([im.naturalWidth, im.naturalHeight]); im.onerror = () => res([1, 1]); im.src = `data:image/${tipo === "png" ? "png" : "jpeg"};base64,${b64}`; });
      out.imagenes.push({ data: b64, tipo, w: dims[0], h: dims[1] });
    }
  } catch (e) { console.warn(e); }
  return out;
}

// ---------- Generación ----------
ACT.generar = async () => {
  const F = S.form;
  const area = F.area === "__otra" ? F.areaOtra.trim() : F.area;
  if (!area) return toast("Elige el área.", "bad");
  if (!F.cursos.length) return toast("Elige al menos un curso.", "bad");
  if (!F.trimestres.length) return toast("Elige al menos un trimestre.", "bad");
  if (!F.datos.unidad_educativa || !F.datos.maestro) return toast("Completa al menos la Unidad Educativa y el nombre del maestro(a).", "bad");
  const n = costN();
  const ok = await confirmBox("Confirmar generación", `Se generarán <b>${n} PDC</b> (${n * 3} planes mensuales) de <b>${esc(area)}</b> para ${F.cursos.map(esc).join(", ")} – ${[...F.trimestres].sort().map((t) => TRIM[t]).join(", ")}.<br><br>Se descontarán <b>${n} crédito(s)</b>. Cada PDC incluye ${S.cfg.regenGratis} regeneración(es) gratuita(s).`, "Generar ahora");
  if (!ok) return;
  const contenidos = {};
  for (const [k, v] of Object.entries(F.contenidos)) { const [c, t] = k.split("|"); if (F.cursos.includes(c) && F.trimestres.includes(Number(t)) && v.trim()) contenidos[k] = v; }
  const params = {
    nivel: F.nivel, area, campo: F.campo || (AREAS[F.nivel].find((a) => a[0] === F.area) || [])[1] || "",
    cursos: F.cursos, trimestres: F.trimestres, semanas: Number(F.semanas) || 4,
    formatoId: F.formatoId || "", ac: F.ac, acs: F.acs, nee: F.ac || F.acs ? F.nee : [], neeDetalle: F.ac || F.acs ? F.neeDetalle : "",
    psp: F.psp.trim(), contenidos, enfoque: F.enfoque.trim(), datos: { ...F.datos, psp: F.psp.trim() }, tiempos: tiemposParams(),
  };
  try {
    const r = await api("/pdc/lote", "POST", { params });
    localStorage.setItem("pdc-last-" + S.me.username, JSON.stringify({ nivel: F.nivel, area: F.area, campo: F.campo, semanas: F.semanas, formatoId: F.formatoId }));
    S.me.perfil = { ...(S.me.perfil || {}), ...params.datos };
    updateCredits(r.creditos);
    S.cfg.meses = r.meses || S.cfg.meses;
    const nuevos = r.jobs.map((j) => ({ id: j.id, curso: j.curso, trimestre: j.trimestre, area, nivel: F.nivel, regenRestantes: j.regenRestantes, estado: "cola", meses: [st0(), st0(), st0()], error: "" }));
    S.run = [...nuevos, ...S.run.filter((x) => x.estado !== "listo" || true)];
    showResultados();
    procesarCola();
  } catch (e) {
    toast(e.message, "bad", 6000);
  }
};
const st0 = () => ({ estado: "pend", pct: 0, msg: "" });

let colaActiva = false;
async function procesarCola() {
  if (colaActiva) return;
  colaActiva = true;
  try {
    for (;;) {
      const item = S.run.find((x) => x.estado === "cola");
      if (!item) break;
      await generarItem(item);
    }
  } finally { colaActiva = false; }
}
async function generarItem(item) {
  item.estado = "gen"; item.error = "";
  paintItem(item);
  for (let m = 0; m < 3; m++) {
    if (item.meses[m].estado === "ok") continue;
    let intentos = 0;
    for (;;) {
      intentos++;
      item.meses[m] = { estado: "gen", pct: 2, msg: intentos > 1 ? `Reintento ${intentos - 1}…` : "Redactando…" };
      paintItem(item);
      try {
        const r = await apiStream(`/pdc/${item.id}/mes/${m}`, {}, (chars) => { item.meses[m].pct = Math.min(96, Math.round((chars / 9000) * 100)); paintMonth(item, m); });
        if (r.repetitivo) { item.meses[m].msg = "Se detectaron repeticiones, mejorando…"; paintItem(item); continue; }
        item.meses[m] = { estado: "ok", pct: 100, msg: "Listo" };
        paintItem(item);
        break;
      } catch (e) {
        const limite = /límite|429|RESOURCE|quota/i.test(e.message);
        if (e.status === 429 && !limite) { item.meses[m] = { estado: "err", pct: 0, msg: e.message }; item.estado = "err"; item.error = e.message; paintItem(item); return; }
        if (intentos >= 4) { item.meses[m] = { estado: "err", pct: 0, msg: "Falló" }; item.estado = "err"; item.error = e.message; paintItem(item); return; }
        const wait = limite ? 25 : 3;
        for (let s = wait; s > 0; s--) { item.meses[m] = { estado: "gen", pct: 0, msg: limite ? `Límite de la IA, reintento en ${s}s…` : `Reintentando en ${s}s…` }; paintMonth(item, m); await sleep(1000); }
      }
    }
  }
  try {
    await construirDocx(item.id);
    item.estado = "listo";
  } catch (e) {
    item.estado = "err"; item.error = "No se pudo armar el Word: " + e.message;
  }
  paintItem(item);
}
async function construirDocx(id) {
  await loadDocxLibs();
  const r = await api("/pdc/" + id);
  S.jobsData[id] = r.job;
  const doc = window.PDCWord.build(r.job, { perfil: r.perfil, meses: r.meses, tiempos: r.tiempos, objetivosNivel: r.objetivosNivel });
  S.blobs[id] = await window.docx.Packer.toBlob(doc);
  return S.blobs[id];
}

function showResultados(scroll = true) {
  let wrap = $("#resultados");
  if (!wrap) {
    V().insertAdjacentHTML("afterbegin", `<section class="card" id="resultados" style="margin-bottom:18px"></section>`);
    wrap = $("#resultados");
  }
  if (!S.run.length) { wrap.remove(); return; }
  const listos = S.run.filter((x) => x.estado === "listo").length;
  wrap.innerHTML = `
    <div class="card-head"><div><h3>Tus PDC generados</h3><p class="small muted">${listos} de ${S.run.length} listos · se generan uno tras otro, no cierres esta página.</p></div>
      <div class="row wrap">${listos > 1 ? `<button class="btn sm" data-act="zipAll">${ICON.zip} Descargar todos (ZIP)</button>` : ""}<button class="btn sm ghost" data-act="clearRun" title="Ocultar resultados">${ICON.x}</button></div></div>
    <div class="card-body grid g2" id="runList">${S.run.map((it) => `<div class="card job" id="it-${it.id}" style="background:var(--panel-2)"></div>`).join("")}</div>`;
  S.run.forEach(paintItem);
  if (scroll) wrap.scrollIntoView({ behavior: "smooth", block: "start" });
}
function paintItem(item) {
  const el = $("#it-" + item.id);
  if (!el) return;
  const mesesN = S.cfg.meses?.[item.trimestre] || ["Mes 1", "Mes 2", "Mes 3"];
  const badge = { cola: `<span class="badge">En cola</span>`, gen: `<span class="badge brand"><span class="spin" style="width:11px;height:11px;border-width:2px"></span> Generando</span>`, listo: `<span class="badge ok">${ICON.check.replace("<svg", '<svg width="13" height="13"')} Listo</span>`, err: `<span class="badge bad">Con error</span>` }[item.estado];
  el.innerHTML = `
    <div class="job-top"><div><b>${esc(item.area)}</b><div class="small muted">${esc(item.curso)} de ${esc(item.nivel)} · ${TRIM[item.trimestre]}</div></div>${badge}</div>
    <div class="months">${item.meses.map((m, i) => `<div class="month ${m.estado === "ok" ? "done" : m.estado === "err" ? "err" : ""}" id="mo-${item.id}-${i}"><div class="row between"><span>${esc(mesesN[i])}</span>${m.estado === "ok" ? ICON.check.replace("<svg", '<svg width="14" height="14"') : m.estado === "gen" ? '<span class="spin" style="width:12px;height:12px;border-width:2px"></span>' : ""}</div>${m.estado === "gen" ? `<div class="progress ${m.pct < 3 ? "indet" : ""}"><i style="width:${m.pct}%"></i></div><span class="faint" style="font-size:11px;font-weight:600" data-msg>${esc(m.msg)}</span>` : ""}</div>`).join("")}</div>
    ${item.error ? `<div class="small" style="color:var(--bad)">${esc(item.error)}</div>` : ""}
    <div class="job-actions">
      ${item.estado === "listo" ? `<button class="btn sm primary" data-act="preview" data-id="${item.id}">${ICON.eye} Vista previa</button><button class="btn sm" data-act="download" data-id="${item.id}">${ICON.down} Word</button>` : ""}
      ${item.estado === "err" ? `<button class="btn sm" data-act="retry" data-id="${item.id}">${ICON.refresh} Reintentar</button>` : ""}
      ${item.estado === "listo" || item.estado === "err" ? `<button class="btn sm ghost" data-act="regen" data-id="${item.id}">${ICON.refresh} Regenerar <span class="faint">(${item.regenRestantes} gratis)</span></button>` : ""}
    </div>`;
  const wrapHead = $("#resultados .card-head p");
  if (wrapHead) { const l = S.run.filter((x) => x.estado === "listo").length; wrapHead.textContent = `${l} de ${S.run.length} listos · ${l === S.run.length ? "¡todo listo!" : "se generan uno tras otro, no cierres esta página."}`; }
}
function paintMonth(item, m) {
  const el = $(`#mo-${item.id}-${m}`);
  if (!el) return paintItem(item);
  const bar = el.querySelector(".progress"), msg = el.querySelector("[data-msg]");
  if (!bar) return paintItem(item);
  bar.classList.toggle("indet", item.meses[m].pct < 3);
  bar.querySelector("i").style.width = item.meses[m].pct + "%";
  if (msg) msg.textContent = item.meses[m].pct > 2 && !/Reintent|Límite/.test(item.meses[m].msg) ? `Redactando… ${item.meses[m].pct}%` : item.meses[m].msg;
}
ACT.clearRun = () => { if (S.run.some((x) => x.estado === "gen" || x.estado === "cola")) return toast("Espera a que terminen de generarse.", "info"); S.run = []; $("#resultados")?.remove(); };
ACT.retry = (el) => { const it = S.run.find((x) => x.id === el.dataset.id); if (!it) return; it.estado = "cola"; it.error = ""; it.meses = it.meses.map((m) => (m.estado === "ok" ? m : st0())); paintItem(it); procesarCola(); };
ACT.regen = async (el) => {
  const id = el.dataset.id;
  const it = S.run.find((x) => x.id === id) || { id, regenRestantes: Number(el.dataset.rest || 0) };
  let usarCredito = false;
  if (it.regenRestantes > 0) {
    if (!(await confirmBox("Regenerar PDC", `Se volverán a redactar los 3 planes mensuales con contenido nuevo. Te quedan <b>${it.regenRestantes}</b> regeneración(es) gratuita(s) para este PDC.`, "Regenerar"))) return;
  } else {
    if (!(await confirmBox("Regenerar PDC", `Ya usaste las regeneraciones gratuitas de este PDC. Regenerarlo costará <b>1 crédito</b>.`, "Usar 1 crédito"))) return;
    usarCredito = true;
  }
  try {
    const r = await api(`/pdc/${id}/regenerar`, "POST", { usarCredito });
    updateCredits(r.creditos);
    delete S.blobs[id];
    let item = S.run.find((x) => x.id === id);
    if (!item) {
      const j = S.jobsData[id] || (await api("/pdc/" + id)).job;
      item = { id, curso: j.curso, trimestre: j.trimestre, area: j.params.area, nivel: j.params.nivel, regenRestantes: r.regenRestantes, estado: "cola", meses: [st0(), st0(), st0()], error: "" };
      S.run.unshift(item);
      closeModal();
      if (S.view !== "generar") location.hash = "#/generar";
      else showResultados();
    } else {
      Object.assign(item, { regenRestantes: r.regenRestantes, estado: "cola", meses: [st0(), st0(), st0()], error: "" });
      paintItem(item);
    }
    procesarCola();
  } catch (e) { toast(e.message, "bad"); }
};
ACT.download = async (el) => {
  const id = el.dataset.id;
  try {
    const blob = S.blobs[id] || (await construirDocx(id));
    saveBlob(blob, window.PDCWord.fileName(S.jobsData[id]));
  } catch (e) { toast(e.message, "bad"); }
};
ACT.zipAll = async () => {
  try {
    await loadDocxLibs();
    const zip = new window.JSZip();
    for (const it of S.run.filter((x) => x.estado === "listo")) zip.file(window.PDCWord.fileName(S.jobsData[it.id]), S.blobs[it.id] || (await construirDocx(it.id)));
    saveBlob(await zip.generateAsync({ type: "blob" }), `PDC_${new Date().toISOString().slice(0, 10)}.zip`);
  } catch (e) { toast(e.message, "bad"); }
};
function saveBlob(blob, name) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
}

// ---------- Vista previa ----------
let pvZoom = 1;
ACT.preview = async (el) => {
  const id = el.dataset.id;
  const ids = S.run.filter((x) => x.estado === "listo").map((x) => x.id);
  openPreview(id, ids.includes(id) ? ids : [id]);
};
async function openPreview(id, ids) {
  await loadDocxLibs();
  const job = S.jobsData[id];
  const label = (j) => `${j.params.area} · ${j.curso} · T${j.trimestre}`;
  $("#modals").innerHTML = `
  <div class="preview-bg">
    <div class="preview-bar">
      <button class="btn icon ghost" data-act="closeModal" title="Cerrar">${ICON.x}</button>
      <div class="pv-title">${esc(job ? label(job) : "Vista previa")}</div>
      <div class="row">
        <button class="btn sm icon" data-act="zoom" data-v="-1" title="Alejar">${ICON.zoomOut}</button>
        <span class="small mono" id="pvZ" style="min-width:44px;text-align:center">${Math.round(pvZoom * 100)}%</span>
        <button class="btn sm icon" data-act="zoom" data-v="1" title="Acercar">${ICON.zoomIn}</button>
        <button class="btn sm" data-act="zoom" data-v="0">Ajustar</button>
      </div>
      <button class="btn sm" data-act="regen" data-id="${id}" data-rest="${job?.regenRestantes ?? 0}">${ICON.refresh} Regenerar</button>
      <button class="btn sm primary" data-act="download" data-id="${id}">${ICON.down} Descargar Word</button>
    </div>
    ${ids.length > 1 ? `<div class="preview-tabs">${ids.map((x) => `<button class="btn sm ${x === id ? "primary" : ""}" data-act="pvTab" data-id="${x}" data-ids="${ids.join(",")}">${esc(S.jobsData[x] ? label(S.jobsData[x]) : x)}</button>`).join("")}</div>` : ""}
    <div class="preview-scroll" id="pvScroll"><div id="pvDoc"><div class="empty"><span class="spin"></span><p class="mt8">Preparando la vista previa…</p></div></div></div>
  </div>`;
  try {
    const blob = S.blobs[id] || (await construirDocx(id));
    const box = $("#pvDoc");
    box.innerHTML = "";
    await window.docxPreview.renderAsync(blob, box, null, { className: "docx", inWrapper: true, breakPages: true, ignoreLastRenderedPageBreak: true, experimental: true, useBase64URL: true });
    if (!$("#pvScroll").dataset.z) fitZoom();
    applyZoom();
  } catch (e) {
    $("#pvDoc").innerHTML = `<div class="empty">${ICON.alert}<p>No se pudo mostrar la vista previa: ${esc(e.message)}</p></div>`;
  }
}
ACT.pvTab = (el) => openPreview(el.dataset.id, el.dataset.ids.split(","));
function fitZoom() {
  const sc = $("#pvScroll"), sec = $("#pvDoc section.docx");
  if (!sc || !sec) return;
  pvZoom = Math.min(1.2, Math.max(0.3, (sc.clientWidth - 24) / sec.offsetWidth));
}
function applyZoom() { const d = $("#pvDoc .docx-wrapper") || $("#pvDoc"); if (d) d.style.zoom = pvZoom; const z = $("#pvZ"); if (z) z.textContent = Math.round(pvZoom * 100) + "%"; }
ACT.zoom = (el) => { const v = Number(el.dataset.v); if (v === 0) fitZoom(); else pvZoom = Math.min(2, Math.max(0.3, pvZoom + v * 0.1)); applyZoom(); };

// ---------- Mis PDC ----------
async function vMisPdc() {
  V().innerHTML = `<div class="page-head"><div><h1>Mis PDC</h1><p>Todos los PDC que generaste. Puedes verlos, descargarlos o regenerarlos.</p></div><a class="btn primary" href="#/generar">${ICON.plus} Nuevo PDC</a></div><div class="card" id="hist"><div class="empty"><span class="spin"></span></div></div>`;
  try {
    const { historial } = await api("/pdc");
    const box = $("#hist");
    if (!historial.length) { box.innerHTML = `<div class="empty">${ICON.file}<p>Aún no generaste PDC.</p><a class="btn primary mt12" href="#/generar">${ICON.spark} Generar mi primer PDC</a></div>`; return; }
    box.innerHTML = `<div class="tbl-wrap"><table class="tbl cards"><thead><tr><th>Área</th><th>Curso</th><th>Trimestre</th><th>Formato</th><th>Adaptaciones</th><th>Fecha</th><th>Estado</th><th></th></tr></thead><tbody>${historial.map((h) => `
      <tr><td class="full"><b>${esc(h.area)}</b><div class="small muted">${esc(h.nivel)}</div></td><td data-l="Curso">${esc(h.curso)}</td><td data-l="Trimestre">${TRIM[h.trimestre]}</td><td data-l="Formato">${esc(h.formato)}</td>
      <td data-l="Adapt.">${h.ac ? '<span class="badge brand">AC</span> ' : ""}${h.acs ? '<span class="badge brand">ACS</span>' : ""}${!h.ac && !h.acs ? "—" : ""}</td><td data-l="Fecha">${fmtDate(h.fecha, true)}</td>
      <td>${h.estado === "listo" ? '<span class="badge ok"><span class="dot"></span>Listo</span>' : '<span class="badge warn"><span class="dot"></span>Incompleto</span>'}</td>
      <td class="full"><div class="row" style="justify-content:flex-end;gap:6px">${h.estado === "listo" ? `<button class="btn sm" data-act="histPrev" data-id="${h.id}">${ICON.eye} Ver</button><button class="btn sm" data-act="histDown" data-id="${h.id}">${ICON.down} Word</button>` : `<button class="btn sm" data-act="histResume" data-id="${h.id}">${ICON.play} Completar</button>`}<button class="btn sm icon ghost danger" data-act="histDel" data-id="${h.id}" title="Eliminar">${ICON.trash}</button></div></td></tr>`).join("")}</tbody></table></div>`;
  } catch (e) { $("#hist").innerHTML = `<div class="empty">${esc(e.message)}</div>`; }
}
ACT.histPrev = async (el) => { el.disabled = true; try { await construirDocx(el.dataset.id); openPreview(el.dataset.id, [el.dataset.id]); } catch (e) { toast(e.message, "bad"); } el.disabled = false; };
ACT.histDown = async (el) => { el.disabled = true; try { const b = await construirDocx(el.dataset.id); saveBlob(b, window.PDCWord.fileName(S.jobsData[el.dataset.id])); } catch (e) { toast(e.message, "bad"); } el.disabled = false; };
ACT.histDel = async (el) => { if (!(await confirmBox("Eliminar PDC", "Se borrará de tu historial. Esta acción no devuelve el crédito.", "Eliminar", true))) return; try { await api("/pdc/" + el.dataset.id, "DELETE"); vMisPdc(); } catch (e) { toast(e.message, "bad"); } };
ACT.histResume = async (el) => {
  try {
    const { job } = await api("/pdc/" + el.dataset.id);
    const item = { id: job.id, curso: job.curso, trimestre: job.trimestre, area: job.params.area, nivel: job.params.nivel, regenRestantes: job.regenRestantes, estado: "cola", meses: job.meses.map((m) => (m ? { estado: "ok", pct: 100, msg: "Listo" } : st0())), error: "" };
    S.run = [item, ...S.run.filter((x) => x.id !== job.id)];
    location.hash = "#/generar";
    procesarCola();
  } catch (e) { toast(e.message, "bad"); }
};

// ---------- Mis formatos ----------
async function vFormatos() {
  V().innerHTML = `<div class="page-head"><div><h1>Mis formatos</h1><p>Formatos de PDC que subiste. Se pueden elegir al generar.</p></div><a class="btn primary" href="#/generar">${ICON.upload} Subir un formato</a></div><div id="fmts" class="grid g2"><div class="card empty"><span class="spin"></span></div></div>`;
  try {
    S.formatos = (await api("/formatos")).formatos;
    $("#fmts").innerHTML = S.formatos.length ? S.formatos.map((f) => `<div><div class="row between" style="margin-bottom:8px"><span class="small faint">Subido el ${fmtDate(f.creado)}</span><button class="btn sm ghost danger" data-act="fmtDel" data-id="${f.id}">${ICON.trash} Eliminar</button></div>${fmtStructure(f).replace('<span class="badge ok">', '<span class="badge ok hidden">')}</div>`).join("") : `<div class="card empty" style="grid-column:1/-1">${ICON.doc2}<p>No subiste formatos. En «Generar PDC», paso 3, puedes subir tu formato en Word o PDF.</p></div>`;
  } catch (e) { toast(e.message, "bad"); }
}
ACT.fmtDel = async (el) => { if (!(await confirmBox("Eliminar formato", "Los PDC ya generados con este formato no se borran.", "Eliminar", true))) return; await api("/formatos/" + el.dataset.id, "DELETE"); if (S.form?.formatoId === el.dataset.id) S.form.formatoId = ""; vFormatos(); };

// ---------- Mi cuenta ----------
async function vCuenta() {
  try { await loadMe(); updateCredits(S.me.creditos); } catch {}
  const m = S.me;
  V().innerHTML = `
  <div class="page-head"><div><h1>Mi cuenta</h1><p>Tus créditos y tu contraseña.</p></div></div>
  <div class="grid g2">
    <section class="card pad col">
      <div class="row"><div class="avatar" style="width:48px;height:48px;font-size:17px">${esc(initials(m.nombre))}</div><div><h2>${esc(m.nombre)}</h2><div class="muted small">Usuario: <b class="mono">${esc(m.username)}</b>${m.ue ? " · " + esc(m.ue) : ""}</div></div></div>
      <div class="grid g2 mt8">
        <div class="card kpi"><div class="k-ico">${ICON.coin}</div><div class="k-val">${m.creditos}</div><div class="k-lab">Créditos disponibles</div></div>
        <div class="card kpi"><div class="k-ico">${ICON.file}</div><div class="k-val">${m.generados || 0}</div><div class="k-lab">PDC generados</div></div>
      </div>
      <div class="note">${ICON.info}<div>1 crédito = el PDC de 1 trimestre para 1 curso (3 planes mensuales). Cada PDC trae ${S.cfg.regenGratis} regeneración(es) gratuita(s).</div></div>
      ${S.cfg.whatsappAdmin ? `<a class="btn wa" target="_blank" rel="noopener" href="${waLink(S.cfg.whatsappAdmin, `Hola, soy ${m.nombre} (usuario ${m.username}). Quiero comprar créditos para generar mis PDC.`)}">${ICON.wa} Comprar créditos por WhatsApp</a>` : ""}
    </section>
    <section class="card pad">
      <h3>Cambiar contraseña</h3>
      <form id="passForm" class="col mt16">
        <label class="f">Contraseña actual<input class="input" type="password" name="actual" required /></label>
        <label class="f">Nueva contraseña<input class="input" type="password" name="nueva" minlength="6" required /></label>
        <label class="f">Repite la nueva contraseña<input class="input" type="password" name="nueva2" minlength="6" required /></label>
        <button class="btn primary" type="submit">${ICON.key} Guardar contraseña</button>
      </form>
    </section>
  </div>`;
  $("#passForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    if (f.get("nueva") !== f.get("nueva2")) return toast("Las contraseñas nuevas no coinciden.", "bad");
    try { await api("/yo/clave", "POST", { actual: f.get("actual"), nueva: f.get("nueva") }); toast("Contraseña actualizada.", "ok"); e.target.reset(); } catch (err) { toast(err.message, "bad"); }
  });
}

// =====================================================================
//  VISTA ADMINISTRADOR
// =====================================================================
async function vPanel() {
  V().innerHTML = `<div class="page-head"><div><h1>Panel</h1><p>Resumen de maestros, créditos y ventas.</p></div><div class="row wrap"><button class="btn" data-act="goNuevo">${ICON.plus} Nuevo maestro</button><a class="btn primary" href="#/ventas">${ICON.chart} Reportes</a></div></div><div id="pnl"><div class="card empty"><span class="spin"></span></div></div>`;
  try {
    const [r, cfgA, vs] = await Promise.all([api("/admin/resumen"), api("/admin/config"), api("/admin/ventas")]);
    S.admin.cfg = cfgA;
    S.cfg = { ...S.cfg, ...cfgA };
    const meses = lastMonths(6);
    const porMes = meses.map((m) => vs.ventas.filter((v) => !v.anulada && v.fecha.startsWith(m.key)).reduce((s, v) => s + (v.monto || 0), 0));
    const pdcMes = meses.map((m) => vs.consumos.filter((c) => c.fecha.startsWith(m.key)).length);
    const iaOk = cfgA.iaLista;
    $("#pnl").innerHTML = `
      ${!iaOk ? `<div class="note warn" style="margin-bottom:16px">${ICON.alert}<div><b>Falta configurar la IA.</b> ${S.adminYo?.principal ? `Ve a <a href="#/config">Configuración</a> y pega tu clave gratuita de Google Gemini para que los maestros puedan generar.` : "Pide al administrador principal que configure la IA."}</div></div>` : cfgA.ia.proveedor === "demo" ? `<div class="note warn" style="margin-bottom:16px">${ICON.alert}<div>La IA está en <b>modo demostración</b> (contenido de prueba). Cámbiala en <a href="#/config">Configuración</a> antes de vender créditos.</div></div>` : ""}
      <div class="grid g4">
        ${kpi(ICON.coin, fmtMoney(r.ingresosMes), "Ingresos de este mes")}
        ${kpi(ICON.chart, fmtMoney(r.ingresosTotal), "Ingresos totales")}
        ${kpi(ICON.users, `${r.activos}<span class="small muted"> / ${r.maestros}</span>`, "Maestros activos")}
        ${kpi(ICON.file, `${r.pdcMes}<span class="small muted"> / ${r.pdcTotal}</span>`, "PDC del mes / total")}
      </div>
      <div class="grid g2 mt16">
        <section class="card"><div class="card-head"><h3>Ingresos por mes</h3><span class="small muted">últimos 6 meses</span></div><div class="card-body">${bars(meses.map((m, i) => [m.label, porMes[i], fmtMoney(porMes[i]).replace(/\.00$/, "")]))}</div></section>
        <section class="card"><div class="card-head"><h3>PDC generados por mes</h3><span class="small muted">créditos consumidos</span></div><div class="card-body">${bars(meses.map((m, i) => [m.label, pdcMes[i], String(pdcMes[i])]))}</div></section>
      </div>
      <div class="grid g2 mt16">
        <section class="card"><div class="card-head"><h3>Últimas ventas</h3><a class="small" href="#/ventas">Ver todo</a></div>
          ${r.ultimasVentas.length ? `<div class="tbl-wrap"><table class="tbl"><tbody>${r.ultimasVentas.map((v) => `<tr><td><b>${esc(v.nombre)}</b><div class="small muted">${fmtDate(v.fecha, true)} · ${esc(v.metodo)}</div></td><td class="num"><b>${fmtMoney(v.monto)}</b><div class="small muted">${v.creditos} créd.</div></td></tr>`).join("")}</tbody></table></div>` : `<div class="empty small">Aún no hay ventas.</div>`}</section>
        <section class="card pad col"><h3>Créditos</h3>
          <div class="grid g2"><div class="card kpi" style="box-shadow:none"><div class="k-val">${r.creditosVendidos}</div><div class="k-lab">Créditos vendidos</div></div><div class="card kpi" style="box-shadow:none"><div class="k-val">${r.creditosCirculando}</div><div class="k-lab">Créditos sin usar (en cuentas)</div></div></div>
          <div class="note">${ICON.info}<div>Precio actual: <b>${fmtMoney(cfgA.precioCredito)}</b> por crédito · ${cfgA.regenGratis} regeneración(es) gratis por PDC.</div></div>
        </section>
      </div>`;
  } catch (e) { $("#pnl").innerHTML = `<div class="card empty">${esc(e.message)}</div>`; }
}
const kpi = (ic, val, lab) => `<div class="card kpi"><div class="k-ico">${ic}</div><div class="k-val">${val}</div><div class="k-lab">${lab}</div></div>`;
function lastMonths(n) {
  const out = [], d = new Date();
  d.setDate(1);
  for (let i = n - 1; i >= 0; i--) {
    const x = new Date(d.getFullYear(), d.getMonth() - i, 1);
    out.push({ key: `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}`, label: x.toLocaleDateString("es-BO", { month: "short" }).replace(".", "") });
  }
  return out;
}
function bars(data) {
  const max = Math.max(1, ...data.map((d) => d[1]));
  return `<div class="bars">${data.map(([l, v, t]) => `<div class="bar"><em>${esc(t)}</em><i style="height:${Math.max(2, (v / max) * 100)}%"></i><span>${esc(l)}</span></div>`).join("")}</div>`;
}
ACT.goNuevo = () => { location.hash = "#/maestros"; setTimeout(() => ACT.nuevoMaestro(), 250); };

// ---------- Maestros ----------
async function vMaestros() {
  V().innerHTML = `<div class="page-head"><div><h1>Maestros</h1><p>Crea cuentas, asigna créditos y envía los accesos por WhatsApp.</p></div><button class="btn primary" data-act="nuevoMaestro">${ICON.plus} Nuevo maestro</button></div>
  <div class="card"><div class="card-head"><input class="input" id="buscar" placeholder="Buscar por nombre, usuario, celular o U.E." style="max-width:380px" value="${esc(S.admin.buscar)}" /><div class="row"><button class="btn sm" data-act="verTodas">${ICON.eye} Mostrar contraseñas</button><span class="small muted" id="cnt"></span></div></div><div id="mList"><div class="empty"><span class="spin"></span></div></div></div>`;
  $("#buscar").addEventListener("input", (e) => { S.admin.buscar = e.target.value; paintMaestros(); });
  try {
    const [m, c] = await Promise.all([api("/admin/maestros"), S.admin.cfg ? Promise.resolve(S.admin.cfg) : api("/admin/config")]);
    S.admin.maestros = m.maestros; S.admin.cfg = c; S.cfg = { ...S.cfg, ...c };
    paintMaestros();
  } catch (e) { toast(e.message, "bad"); }
}
function paintMaestros() {
  const q = S.admin.buscar.toLowerCase().trim();
  const list = S.admin.maestros.filter((m) => !q || [m.nombre, m.username, m.celular, m.ue].join(" ").toLowerCase().includes(q));
  $("#cnt").textContent = `${list.length} maestro(s)`;
  $("#mList").innerHTML = list.length ? `<div class="tbl-wrap"><table class="tbl cards"><thead><tr><th>Maestro</th><th>Usuario</th><th>Contraseña</th><th>Celular</th><th class="num">Créditos</th><th>Estado</th><th>Último acceso</th><th></th></tr></thead><tbody>${list.map((m) => `
    <tr><td class="full"><div class="row"><div class="avatar">${esc(initials(m.nombre))}</div><div><b>${esc(m.nombre)}</b><div class="small muted">${esc(m.ue || "—")}</div></div></div></td>
    <td data-l="Usuario" class="mono">${esc(m.username)}</td><td data-l="Contraseña">${claveCell(m.clave, "m-" + m.username)}</td><td data-l="Celular">${esc(m.celular || "—")}</td>
    <td data-l="Créditos" class="num"><b style="font-size:16px">${m.creditos}</b></td>
    <td>${m.activo ? '<span class="badge ok"><span class="dot"></span>Activo</span>' : '<span class="badge bad"><span class="dot"></span>Suspendido</span>'}</td>
    <td data-l="Último acceso" class="small">${fmtDate(m.ultimoAcceso, true)}</td>
    <td class="full"><div class="row" style="justify-content:flex-end;gap:6px;flex-wrap:wrap">
      <button class="btn sm primary" data-act="addCred" data-u="${esc(m.username)}">${ICON.coin} Créditos</button>
      ${m.clave ? `<button class="btn sm wa" data-act="waAcceso" data-u="${esc(m.username)}" title="Enviar usuario y contraseña por WhatsApp">${ICON.wa}</button>` : ""}
      <button class="btn sm" data-act="resetPass" data-u="${esc(m.username)}" title="Nueva contraseña">${ICON.key} Clave</button>
      <button class="btn sm icon" data-act="editM" data-u="${esc(m.username)}" title="Editar">${ICON.edit}</button>
      <button class="btn sm icon" data-act="histM" data-u="${esc(m.username)}" title="Historial">${ICON.history}</button>
      <button class="btn sm icon ghost danger" data-act="delM" data-u="${esc(m.username)}" title="Eliminar">${ICON.trash}</button>
    </div></td></tr>`).join("")}</tbody></table></div>` : `<div class="empty">${ICON.users}<p>${q ? "Sin resultados." : "Aún no registraste maestros."}</p></div>`;
}
const siteURL = () => location.origin;
// Celda de contraseña: oculta con •••, se muestra con el ojo y se copia
function claveCell(clave, id) {
  if (!clave) return `<span class="small faint" title="Cuenta creada antes de esta función: genera una nueva contraseña para poder verla">No disponible</span>`;
  return `<span class="row" style="gap:4px;flex-wrap:nowrap"><span class="mono" data-clave="${esc(id)}" data-v="${esc(clave)}">••••••••</span><button class="btn sm icon ghost" data-act="verClave" data-id="${esc(id)}" title="Ver contraseña">${ICON.eye}</button><button class="btn sm icon ghost" data-act="copiar" data-v="${esc(clave)}" title="Copiar">${ICON.copy}</button></span>`;
}
ACT.verClave = (el) => {
  const sp = document.querySelector(`[data-clave="${CSS.escape(el.dataset.id)}"]`);
  if (!sp) return;
  sp.textContent = sp.textContent.startsWith("•") ? sp.dataset.v : "••••••••";
};
ACT.verTodas = (el) => {
  const mostrar = el.dataset.on !== "1";
  el.dataset.on = mostrar ? "1" : "0";
  el.innerHTML = `${ICON.eye} ${mostrar ? "Ocultar contraseñas" : "Mostrar contraseñas"}`;
  $$("[data-clave]").forEach((sp) => (sp.textContent = mostrar ? sp.dataset.v : "••••••••"));
};
ACT.copiar = async (el) => { try { await navigator.clipboard.writeText(el.dataset.v); toast("Copiado.", "ok", 1800); } catch { toast("No se pudo copiar.", "bad"); } };
ACT.waAcceso = (el) => {
  const m = S.admin.maestros.find((x) => x.username === el.dataset.u);
  if (!m?.clave) return;
  const msg = credMsg(m, m.clave, false);
  window.open(m.celular ? waLink(m.celular, msg) : "https://wa.me/?text=" + encodeURIComponent(msg), "_blank", "noopener");
};
function credMsg(m, clave, nuevo) {
  return `Hola ${m.nombre} 👋\n${nuevo ? "Te damos la bienvenida a" : "Actualizamos tu acceso a"} *${S.cfg.nombreSistema}*, el generador de PDC con inteligencia artificial.\n\n🌐 Ingresa en: ${siteURL()}\n👤 Usuario: *${m.username}*\n🔑 Contraseña: *${clave}*\n\n💳 Créditos disponibles: *${m.creditos}*\n(1 crédito = PDC de 1 trimestre con sus 3 planes mensuales)\n\nTe recomendamos cambiar tu contraseña en «Mi cuenta».`;
}
function credencialesModal(m, clave, nuevo) {
  const msg = credMsg(m, clave, nuevo);
  const md = modal(`<div class="modal-head"><h3>${nuevo ? "Maestro creado" : "Nueva contraseña generada"}</h3><button class="btn icon ghost" data-act="closeModal">${ICON.x}</button></div>
  <div class="modal-body">
    <p class="muted">Envía estos datos al maestro. También podrás ver su contraseña después en la lista de maestros.</p>
    <div class="cred-box"><div class="cr"><span class="muted">Usuario</span><b>${esc(m.username)}</b></div><div class="cr"><span class="muted">Contraseña</span><b>${esc(clave)}</b></div><div class="cr"><span class="muted">Créditos</span><b>${m.creditos}</b></div></div>
    ${m.celular ? "" : `<div class="note warn">${ICON.alert}<div>No registraste celular: WhatsApp te pedirá elegir el contacto.</div></div>`}
  </div>
  <div class="modal-foot"><button class="btn" data-copy>${ICON.copy} Copiar mensaje</button><a class="btn wa" target="_blank" rel="noopener" href="${m.celular ? waLink(m.celular, msg) : "https://wa.me/?text=" + encodeURIComponent(msg)}">${ICON.wa} Enviar por WhatsApp</a></div>`);
  md.querySelector("[data-copy]").onclick = async () => { try { await navigator.clipboard.writeText(msg); toast("Mensaje copiado.", "ok"); } catch { toast("No se pudo copiar.", "bad"); } };
}
ACT.nuevoMaestro = () => {
  const c = S.admin.cfg || S.cfg;
  const md = modal(`<div class="modal-head"><h3>Nuevo maestro</h3><button class="btn icon ghost" data-act="closeModal">${ICON.x}</button></div>
  <form class="modal-body" id="nmForm">
    <label class="f">Nombre completo<input class="input" name="nombre" required placeholder="Ej.: Juan Pérez Mamani" /></label>
    <div class="grid g2"><label class="f">Celular (WhatsApp)<input class="input" name="celular" inputmode="tel" placeholder="Ej.: 71234567" /></label><label class="f"><span>Usuario <span class="faint" style="font-weight:500">(opcional)</span></span><input class="input" name="usuario" placeholder="Se genera solo" autocapitalize="none" /></label></div>
    <label class="f">Unidad Educativa<input class="input" name="ue" placeholder="Ej.: U.E. Nandy Acuarela" /></label>
    <div class="grid g3"><label class="f">Créditos iniciales<input class="input" name="creditos" type="number" min="0" value="0" /></label><label class="f">Monto cobrado (${esc(c.moneda || "Bs")})<input class="input" name="monto" type="number" min="0" step="0.5" placeholder="0" /></label><label class="f">Método<select class="input" name="metodo">${METODOS.map((x) => `<option>${x}</option>`).join("")}</select></label></div>
    <p class="small muted">Precio por crédito: ${fmtMoney(c.precioCredito)}. Si dejas el monto vacío se calcula solo; pon 0 para créditos de regalo.</p>
    <button class="hidden" type="submit"></button>
  </form>
  <div class="modal-foot"><button class="btn" data-act="closeModal">Cancelar</button><button class="btn primary" data-submit>${ICON.check} Crear y generar acceso</button></div>`);
  const form = md.querySelector("#nmForm");
  const mon = form.monto, cr = form.creditos;
  cr.addEventListener("input", () => { mon.placeholder = String((Number(cr.value) || 0) * (c.precioCredito || 0)); });
  const go = async () => {
    if (!form.reportValidity()) return;
    const f = Object.fromEntries(new FormData(form));
    try {
      const r = await api("/admin/maestros", "POST", f);
      S.admin.maestros.unshift(r.maestro);
      closeModal();
      if (S.view === "maestros") paintMaestros();
      credencialesModal(r.maestro, r.clave, true);
    } catch (e) { toast(e.message, "bad"); }
  };
  md.querySelector("[data-submit]").onclick = go;
  form.addEventListener("submit", (e) => { e.preventDefault(); go(); });
  form.nombre.focus();
};
ACT.resetPass = async (el) => {
  const m = S.admin.maestros.find((x) => x.username === el.dataset.u);
  if (!(await confirmBox("Generar nueva contraseña", `Se creará una nueva contraseña para <b>${esc(m.nombre)}</b>. La anterior dejará de funcionar.`, "Generar"))) return;
  try { const r = await api(`/admin/maestros/${m.username}/reset`, "POST"); credencialesModal(r.maestro, r.clave, false); } catch (e) { toast(e.message, "bad"); }
};
ACT.addCred = (el) => {
  const m = S.admin.maestros.find((x) => x.username === el.dataset.u);
  const c = S.admin.cfg || S.cfg;
  const md = modal(`<div class="modal-head"><div><h3>Créditos de ${esc(m.nombre)}</h3><p class="small muted">Saldo actual: <b>${m.creditos}</b> crédito(s)</p></div><button class="btn icon ghost" data-act="closeModal">${ICON.x}</button></div>
  <form class="modal-body" id="crForm">
    <div class="seg" id="crTipo"><button type="button" class="on" data-t="venta">Venta</button><button type="button" data-t="bonificacion">Regalo / bonificación</button><button type="button" data-t="ajuste">Quitar créditos</button></div>
    <div class="chips">${[1, 3, 5, 10, 20].map((n) => `<span class="chip" data-n="${n}">${n} crédito${n > 1 ? "s" : ""}</span>`).join("")}</div>
    <div class="grid g2"><label class="f">Cantidad de créditos<input class="input" name="creditos" type="number" min="1" value="3" required /></label>
    <label class="f" data-venta>Monto cobrado (${esc(c.moneda || "Bs")})<input class="input" name="monto" type="number" min="0" step="0.5" value="${3 * (c.precioCredito || 0)}" /></label></div>
    <label class="f" data-venta>Método de pago<select class="input" name="metodo">${METODOS.map((x) => `<option>${x}</option>`).join("")}</select></label>
    <label class="f"><span>Nota <span class="faint" style="font-weight:500">(opcional)</span></span><input class="input" name="nota" placeholder="Ej.: pago por QR del 14/12" /></label>
  </form>
  <div class="modal-foot"><button class="btn" data-act="closeModal">Cancelar</button><button class="btn primary" data-submit>${ICON.check} Registrar</button></div>`);
  const form = md.querySelector("#crForm");
  let tipo = "venta";
  const sync = () => { form.monto.value = (Number(form.creditos.value) || 0) * (c.precioCredito || 0); };
  form.creditos.addEventListener("input", () => tipo === "venta" && sync());
  md.querySelectorAll("[data-n]").forEach((ch) => ch.onclick = () => { form.creditos.value = ch.dataset.n; if (tipo === "venta") sync(); });
  md.querySelectorAll("#crTipo button").forEach((b) => b.onclick = () => { tipo = b.dataset.t; md.querySelectorAll("#crTipo button").forEach((x) => x.classList.toggle("on", x === b)); md.querySelectorAll("[data-venta]").forEach((x) => x.classList.toggle("hidden", tipo !== "venta")); });
  md.querySelector("[data-submit]").onclick = async () => {
    const f = Object.fromEntries(new FormData(form));
    let n = parseInt(f.creditos) || 0;
    if (n <= 0) return toast("Indica una cantidad válida.", "bad");
    if (tipo === "ajuste") n = -n;
    try {
      const r = await api("/admin/creditos", "POST", { username: m.username, creditos: n, monto: tipo === "venta" ? f.monto : 0, metodo: f.metodo, nota: f.nota, tipo });
      Object.assign(m, r.maestro);
      closeModal();
      paintMaestros();
      toast(`Saldo de ${m.nombre}: ${m.creditos} crédito(s).`, "ok");
      if (n > 0 && m.celular) {
        const msg = `Hola ${m.nombre} 👋\nSe acreditaron *${n} crédito(s)* a tu cuenta de *${S.cfg.nombreSistema}*.${tipo === "venta" ? `\nMonto: ${fmtMoney(r.venta.monto)} (${r.venta.metodo}).` : ""}\nSaldo actual: *${m.creditos}* crédito(s).\n\n🌐 ${siteURL()}\n¡Gracias!`;
        const md2 = modal(`<div class="modal-head"><h3>Créditos registrados</h3><button class="btn icon ghost" data-act="closeModal">${ICON.x}</button></div><div class="modal-body"><p>Saldo nuevo de <b>${esc(m.nombre)}</b>: <b>${m.creditos}</b> crédito(s).</p></div><div class="modal-foot"><button class="btn" data-act="closeModal">Cerrar</button><a class="btn wa" target="_blank" rel="noopener" href="${waLink(m.celular, msg)}">${ICON.wa} Avisar por WhatsApp</a></div>`);
        md2.querySelector(".wa").addEventListener("click", () => setTimeout(closeModal, 300));
      }
    } catch (e) { toast(e.message, "bad"); }
  };
};
ACT.editM = (el) => {
  const m = S.admin.maestros.find((x) => x.username === el.dataset.u);
  const md = modal(`<div class="modal-head"><h3>Editar maestro</h3><button class="btn icon ghost" data-act="closeModal">${ICON.x}</button></div>
  <form class="modal-body" id="emForm">
    <label class="f">Nombre completo<input class="input" name="nombre" value="${esc(m.nombre)}" required /></label>
    <div class="grid g2"><label class="f">Celular<input class="input" name="celular" value="${esc(m.celular || "")}" /></label><label class="f">Unidad Educativa<input class="input" name="ue" value="${esc(m.ue || "")}" /></label></div>
    <div class="switch-row ${m.activo ? "on" : ""}" id="emAct"><span class="switch"></span><div><b>Cuenta activa</b><div class="small muted">Si la suspendes, el maestro no podrá ingresar.</div></div></div>
  </form>
  <div class="modal-foot"><button class="btn" data-act="closeModal">Cancelar</button><button class="btn primary" data-submit>Guardar</button></div>`);
  let activo = m.activo;
  md.querySelector("#emAct").onclick = (e) => { activo = !activo; e.currentTarget.classList.toggle("on", activo); };
  md.querySelector("[data-submit]").onclick = async () => {
    const f = Object.fromEntries(new FormData(md.querySelector("#emForm")));
    try { const r = await api("/admin/maestros/" + m.username, "PUT", { ...f, activo }); Object.assign(m, r.maestro); closeModal(); paintMaestros(); toast("Datos guardados.", "ok"); } catch (e) { toast(e.message, "bad"); }
  };
};
ACT.delM = async (el) => {
  const m = S.admin.maestros.find((x) => x.username === el.dataset.u);
  if (!(await confirmBox("Eliminar maestro", `Se eliminará la cuenta de <b>${esc(m.nombre)}</b> (${m.creditos} créditos sin usar). Las ventas registradas se conservan en los reportes.`, "Eliminar", true))) return;
  try { await api("/admin/maestros/" + m.username, "DELETE"); S.admin.maestros = S.admin.maestros.filter((x) => x !== m); paintMaestros(); toast("Maestro eliminado.", "ok"); } catch (e) { toast(e.message, "bad"); }
};
ACT.histM = async (el) => {
  const m = S.admin.maestros.find((x) => x.username === el.dataset.u);
  modal(`<div class="modal-head"><h3>PDC de ${esc(m.nombre)}</h3><button class="btn icon ghost" data-act="closeModal">${ICON.x}</button></div><div class="modal-body" id="hm"><div class="empty"><span class="spin"></span></div></div>`, "wide");
  try {
    const { historial } = await api(`/admin/maestros/${m.username}/historial`);
    $("#hm").innerHTML = historial.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Fecha</th><th>Área</th><th>Curso</th><th>Trim.</th><th>Estado</th></tr></thead><tbody>${historial.map((h) => `<tr><td class="small">${fmtDate(h.fecha, true)}</td><td>${esc(h.area)}</td><td>${esc(h.curso)}</td><td>${h.trimestre}°</td><td>${h.estado === "listo" ? '<span class="badge ok">Listo</span>' : '<span class="badge warn">Incompleto</span>'}</td></tr>`).join("")}</tbody></table></div>` : `<div class="empty">Sin PDC generados.</div>`;
  } catch (e) { $("#hm").innerHTML = esc(e.message); }
};

// ---------- Ventas y reportes ----------
function rango(preset) {
  const d = new Date(), y = d.getFullYear(), m = d.getMonth();
  const iso = (x) => `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`;
  if (preset === "hoy") return [iso(d), iso(d)];
  if (preset === "mes") return [iso(new Date(y, m, 1)), iso(d)];
  if (preset === "mesant") return [iso(new Date(y, m - 1, 1)), iso(new Date(y, m, 0))];
  if (preset === "anio") return [`${y}-01-01`, iso(d)];
  return ["", ""];
}
async function vVentas() {
  const F = S.admin.filtro;
  if (!F.desde && F.preset !== "todo" && F.preset !== "custom") [F.desde, F.hasta] = rango(F.preset);
  V().innerHTML = `
  <div class="page-head"><div><h1>Ventas y reportes</h1><p>Ingresos, créditos vendidos y PDC generados por periodo.</p></div>
    <div class="row wrap no-print"><button class="btn" data-act="csv" data-k="ventas">${ICON.down} Ventas (Excel)</button><button class="btn" data-act="csv" data-k="consumos">${ICON.down} Consumos (Excel)</button><button class="btn" data-act="print">${ICON.printer} Imprimir / PDF</button></div></div>
  <div class="card pad no-print" style="margin-bottom:16px"><div class="row wrap" style="gap:14px">
    <div class="seg">${[["hoy", "Hoy"], ["mes", "Este mes"], ["mesant", "Mes anterior"], ["anio", "Este año"], ["todo", "Todo"]].map(([k, l]) => `<button data-act="preset" data-v="${k}" class="${F.preset === k ? "on" : ""}">${l}</button>`).join("")}</div>
    <div class="row wrap"><label class="f" style="flex-direction:row;align-items:center">Desde<input class="input" type="date" id="fDesde" value="${F.desde || ""}" style="width:160px" /></label><label class="f" style="flex-direction:row;align-items:center">Hasta<input class="input" type="date" id="fHasta" value="${F.hasta || ""}" style="width:160px" /></label><button class="btn" data-act="filtrar">Aplicar</button></div>
  </div></div>
  <div id="rep"><div class="card empty"><span class="spin"></span></div></div>`;
  try {
    const q = `?desde=${F.desde || ""}&hasta=${F.hasta || ""}`;
    const r = await api("/admin/ventas" + q);
    if (!S.admin.cfg) { S.admin.cfg = await api("/admin/config"); S.cfg = { ...S.cfg, ...S.admin.cfg }; }
    S.admin.ventas = r;
    paintReporte();
  } catch (e) { $("#rep").innerHTML = `<div class="card empty">${esc(e.message)}</div>`; }
}
function paintReporte() {
  const { ventas, consumos } = S.admin.ventas;
  const val = ventas.filter((v) => !v.anulada);
  const vend = val.filter((v) => v.tipo === "venta");
  const ingresos = vend.reduce((s, v) => s + (v.monto || 0), 0);
  const credV = vend.reduce((s, v) => s + v.creditos, 0);
  const credB = val.filter((v) => v.tipo === "bonificacion").reduce((s, v) => s + v.creditos, 0);
  const ticket = vend.length ? ingresos / vend.length : 0;
  const pdcs = consumos.filter((c) => !c.regeneracion).length;
  // por método
  const porMetodo = {};
  vend.forEach((v) => (porMetodo[v.metodo] = (porMetodo[v.metodo] || 0) + v.monto));
  // por maestro
  const porM = {};
  val.forEach((v) => { const k = v.username; porM[k] = porM[k] || { nombre: v.nombre, monto: 0, cred: 0, pdc: 0 }; porM[k].monto += v.monto || 0; if (v.creditos > 0) porM[k].cred += v.creditos; });
  consumos.forEach((c) => { const k = c.username; porM[k] = porM[k] || { nombre: c.nombre, monto: 0, cred: 0, pdc: 0 }; porM[k].pdc += 1; });
  const rank = Object.values(porM).sort((a, b) => b.monto - a.monto || b.pdc - a.pdc).slice(0, 10);
  // por día o mes
  const byDay = {};
  vend.forEach((v) => { const k = v.fecha.slice(0, 10); byDay[k] = (byDay[k] || 0) + v.monto; });
  const keys = Object.keys(byDay).sort();
  const groupMonth = keys.length > 31;
  const serie = {};
  keys.forEach((k) => { const g = groupMonth ? k.slice(0, 7) : k; serie[g] = (serie[g] || 0) + byDay[k]; });
  const serieArr = Object.entries(serie).slice(-14).map(([k, v]) => [groupMonth ? k.slice(2) : k.slice(8) + "/" + k.slice(5, 7), v, fmtMoney(v).replace(/\.00$/, "")]);
  // por área
  const porArea = {};
  consumos.forEach((c) => (porArea[c.area] = (porArea[c.area] || 0) + 1));
  const maxA = Math.max(1, ...Object.values(porArea)), maxMet = Math.max(1, ...Object.values(porMetodo));
  const F = S.admin.filtro;
  $("#rep").innerHTML = `
    <div class="small muted" style="margin-bottom:10px">Periodo: <b>${F.desde ? fmtDate(F.desde + "T12:00:00") : "inicio"}</b> al <b>${F.hasta ? fmtDate(F.hasta + "T12:00:00") : "hoy"}</b></div>
    <div class="grid g4">
      ${kpi(ICON.coin, fmtMoney(ingresos), `Ingresos (${vend.length} ventas)`)}
      ${kpi(ICON.bolt, credV + `<span class="small muted"> + ${credB} regalo</span>`, "Créditos vendidos")}
      ${kpi(ICON.file, pdcs, "PDC generados")}
      ${kpi(ICON.chart, fmtMoney(ticket), "Venta promedio")}
    </div>
    <div class="grid g2 mt16">
      <section class="card"><div class="card-head"><h3>Ingresos ${groupMonth ? "por mes" : "por día"}</h3></div><div class="card-body">${serieArr.length ? bars(serieArr) : '<div class="empty small">Sin ventas en el periodo.</div>'}</div></section>
      <section class="card"><div class="card-head"><h3>Por método de pago</h3></div><div class="card-body col">${Object.keys(porMetodo).length ? Object.entries(porMetodo).sort((a, b) => b[1] - a[1]).map(([k, v]) => `<div class="hbar"><span>${esc(k)}</span><div class="track"><i style="width:${(v / maxMet) * 100}%"></i></div><b>${fmtMoney(v)}</b></div>`).join("") : '<div class="empty small">Sin datos.</div>'}
        <h3 class="mt16">PDC por área</h3>${Object.keys(porArea).length ? Object.entries(porArea).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k, v]) => `<div class="hbar"><span title="${esc(k)}" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(k)}</span><div class="track"><i style="width:${(v / maxA) * 100}%"></i></div><b>${v}</b></div>`).join("") : '<div class="empty small">Sin datos.</div>'}</div></section>
    </div>
    <section class="card mt16"><div class="card-head"><h3>Maestros del periodo</h3><span class="small muted">compras y uso</span></div>
      ${rank.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>#</th><th>Maestro</th><th class="num">Monto</th><th class="num">Créditos</th><th class="num">PDC</th></tr></thead><tbody>${rank.map((r, i) => `<tr><td>${i + 1}</td><td><b>${esc(r.nombre)}</b></td><td class="num">${fmtMoney(r.monto)}</td><td class="num">${r.cred}</td><td class="num">${r.pdc}</td></tr>`).join("")}</tbody></table></div>` : '<div class="empty small">Sin movimientos.</div>'}</section>
    <section class="card mt16"><div class="card-head"><h3>Detalle de ventas y créditos</h3><span class="small muted">${ventas.length} registro(s)</span></div>
      ${ventas.length ? `<div class="tbl-wrap"><table class="tbl cards"><thead><tr><th>Fecha</th><th>Maestro</th><th>Tipo</th><th>Método</th><th class="num">Créditos</th><th class="num">Monto</th><th>Registró</th><th>Nota</th><th class="no-print"></th></tr></thead><tbody>${ventas.map((v) => `<tr class="${v.anulada ? "void" : ""}"><td data-l="Fecha" class="small">${fmtDate(v.fecha, true)}</td><td class="full"><b>${esc(v.nombre)}</b> <span class="small faint mono">@${esc(v.username)}</span></td><td><span class="badge ${v.tipo === "venta" ? "ok" : v.tipo === "ajuste" ? "warn" : "brand"}">${v.anulada ? "Anulada" : v.tipo === "venta" ? "Venta" : v.tipo === "ajuste" ? "Ajuste" : "Regalo"}</span></td><td data-l="Método">${esc(v.metodo)}</td><td data-l="Créditos" class="num">${v.creditos}</td><td data-l="Monto" class="num"><b>${fmtMoney(v.monto)}</b></td><td data-l="Registró" class="small mono">${esc(v.admin || "—")}</td><td data-l="Nota" class="small muted">${esc(v.nota || "")}</td><td class="no-print">${!v.anulada && v.tipo !== "ajuste" ? `<button class="btn sm ghost danger" data-act="anular" data-id="${v.id}">Anular</button>` : ""}</td></tr>`).join("")}</tbody></table></div>` : '<div class="empty small">Sin registros en el periodo.</div>'}</section>`;
}
ACT.preset = (el) => { const F = S.admin.filtro; F.preset = el.dataset.v; [F.desde, F.hasta] = rango(F.preset); vVentas(); };
ACT.filtrar = () => { const F = S.admin.filtro; F.preset = "custom"; F.desde = $("#fDesde").value; F.hasta = $("#fHasta").value; vVentas(); };
ACT.print = () => window.print();
ACT.anular = async (el) => {
  if (!(await confirmBox("Anular venta", "La venta quedará marcada como anulada y se descontarán esos créditos del saldo del maestro (sin bajar de 0).", "Anular", true))) return;
  try { await api(`/admin/ventas/${el.dataset.id}/anular`, "POST"); toast("Venta anulada.", "ok"); vVentas(); } catch (e) { toast(e.message, "bad"); }
};
ACT.csv = (el) => {
  const r = S.admin.ventas;
  if (!r) return;
  const k = el.dataset.k;
  const rows = k === "ventas"
    ? [["Fecha", "Hora", "Maestro", "Usuario", "Tipo", "Método", "Créditos", "Monto", "Estado", "Registrado por", "Nota"], ...r.ventas.map((v) => [v.fecha.slice(0, 10), new Date(v.fecha).toLocaleTimeString("es-BO"), v.nombre, v.username, v.tipo, v.metodo, v.creditos, String(v.monto).replace(".", ","), v.anulada ? "Anulada" : "Válida", v.admin || "", v.nota || ""])]
    : [["Fecha", "Hora", "Maestro", "Usuario", "Área", "Curso", "Trimestre", "Créditos", "Tipo"], ...r.consumos.map((c) => [c.fecha.slice(0, 10), new Date(c.fecha).toLocaleTimeString("es-BO"), c.nombre, c.username, c.area, c.curso, c.trimestre, c.creditos, c.regeneracion ? "Regeneración" : "Generación"])];
  const csv = "﻿" + rows.map((row) => row.map((x) => `"${String(x ?? "").replace(/"/g, '""')}"`).join(";")).join("\r\n");
  saveBlob(new Blob([csv], { type: "text/csv;charset=utf-8" }), `${k}_${S.admin.filtro.desde || "inicio"}_${S.admin.filtro.hasta || "hoy"}.csv`);
};

// ---------- Configuración ----------
// ---------- Administradores (solo el principal) ----------
async function vAdmins() {
  V().innerHTML = `<div class="page-head"><div><h1>Administradores</h1><p>Crea cuentas para otras personas que te ayudan a vender créditos y atender a los maestros.</p></div><button class="btn primary" data-act="nuevoAdmin">${ICON.plus} Nuevo administrador</button></div>
  <div class="note" style="margin-bottom:16px">${ICON.info}<div>Los administradores que crees pueden ver el panel, crear maestros, ver sus contraseñas, vender créditos y ver los reportes. Solo tú (administrador principal) puedes entrar a <b>Configuración</b> y a esta sección.</div></div>
  <div class="card"><div class="card-head"><h3>Cuentas de administrador</h3><button class="btn sm" data-act="verTodas">${ICON.eye} Mostrar contraseñas</button></div><div id="aList"><div class="empty"><span class="spin"></span></div></div></div>`;
  try {
    const r = await api("/admin/admins");
    S.admin.admins = r.admins;
    S.admin.principal = r.principal;
    paintAdmins();
  } catch (e) { toast(e.message, "bad"); }
}
function paintAdmins() {
  const p = S.admin.principal, list = S.admin.admins || [];
  $("#aList").innerHTML = `<div class="tbl-wrap"><table class="tbl cards"><thead><tr><th>Administrador</th><th>Usuario</th><th>Contraseña</th><th>Celular</th><th>Estado</th><th>Último acceso</th><th></th></tr></thead><tbody>
    <tr><td class="full"><div class="row"><div class="avatar">${esc(initials(p.nombre))}</div><div><b>${esc(p.nombre)}</b><div class="small muted">Administrador principal (tú)</div></div></div></td><td data-l="Usuario" class="mono">${esc(p.usuario)}</td><td data-l="Contraseña" class="small faint">La cambias en Configuración</td><td>—</td><td><span class="badge brand"><span class="dot"></span>Principal</span></td><td>—</td><td></td></tr>
    ${list.map((a) => `<tr><td class="full"><div class="row"><div class="avatar">${esc(initials(a.nombre))}</div><div><b>${esc(a.nombre)}</b><div class="small muted">Creado el ${fmtDate(a.creado)}</div></div></div></td>
      <td data-l="Usuario" class="mono">${esc(a.usuario)}</td><td data-l="Contraseña">${claveCell(a.clave, "a-" + a.usuario)}</td><td data-l="Celular">${esc(a.celular || "—")}</td>
      <td>${a.activo ? '<span class="badge ok"><span class="dot"></span>Activo</span>' : '<span class="badge bad"><span class="dot"></span>Suspendido</span>'}</td>
      <td data-l="Último acceso" class="small">${fmtDate(a.ultimoAcceso, true)}</td>
      <td class="full"><div class="row" style="justify-content:flex-end;gap:6px;flex-wrap:wrap">
        ${a.clave ? `<button class="btn sm wa" data-act="waAdmin" data-u="${esc(a.usuario)}" title="Enviar acceso por WhatsApp">${ICON.wa}</button>` : ""}
        <button class="btn sm" data-act="resetAdmin" data-u="${esc(a.usuario)}">${ICON.key} Clave</button>
        <button class="btn sm" data-act="togAdmin" data-u="${esc(a.usuario)}">${a.activo ? "Suspender" : "Activar"}</button>
        <button class="btn sm icon ghost danger" data-act="delAdmin" data-u="${esc(a.usuario)}" title="Eliminar">${ICON.trash}</button>
      </div></td></tr>`).join("")}
  </tbody></table></div>${list.length ? "" : `<div class="empty small">Aún no creaste otros administradores.</div>`}`;
}
function adminMsg(a, clave) {
  return `Hola ${a.nombre} 👋\nTe creé una cuenta de *administrador* en *${S.cfg.nombreSistema}*.\n\n🌐 Ingresa en: ${siteURL()}\n👤 Usuario: *${a.usuario}*\n🔑 Contraseña: *${clave}*\n\nDesde ahí puedes registrar maestros, vender créditos y ver los reportes.`;
}
function adminCredModal(a, clave, nuevo) {
  const msg = adminMsg(a, clave);
  const md = modal(`<div class="modal-head"><h3>${nuevo ? "Administrador creado" : "Nueva contraseña generada"}</h3><button class="btn icon ghost" data-act="closeModal">${ICON.x}</button></div>
  <div class="modal-body"><p class="muted">Envía estos datos a <b>${esc(a.nombre)}</b>. También podrás verlos después en esta lista.</p>
    <div class="cred-box"><div class="cr"><span class="muted">Usuario</span><b>${esc(a.usuario)}</b></div><div class="cr"><span class="muted">Contraseña</span><b>${esc(clave)}</b></div></div></div>
  <div class="modal-foot"><button class="btn" data-copy>${ICON.copy} Copiar mensaje</button><a class="btn wa" target="_blank" rel="noopener" href="${a.celular ? waLink(a.celular, msg) : "https://wa.me/?text=" + encodeURIComponent(msg)}">${ICON.wa} Enviar por WhatsApp</a></div>`);
  md.querySelector("[data-copy]").onclick = async () => { try { await navigator.clipboard.writeText(msg); toast("Mensaje copiado.", "ok"); } catch { toast("No se pudo copiar.", "bad"); } };
}
ACT.nuevoAdmin = () => {
  const md = modal(`<div class="modal-head"><h3>Nuevo administrador</h3><button class="btn icon ghost" data-act="closeModal">${ICON.x}</button></div>
  <form class="modal-body" id="naForm">
    <label class="f">Nombre completo<input class="input" name="nombre" required placeholder="Ej.: Carlos Rojas" /></label>
    <div class="grid g2"><label class="f">Celular (WhatsApp)<input class="input" name="celular" inputmode="tel" placeholder="Ej.: 71234567" /></label><label class="f"><span>Usuario <span class="faint" style="font-weight:500">(opcional)</span></span><input class="input" name="usuario" placeholder="Se genera solo" autocapitalize="none" /></label></div>
    <p class="small muted">La contraseña se genera automáticamente.</p><button class="hidden" type="submit"></button>
  </form>
  <div class="modal-foot"><button class="btn" data-act="closeModal">Cancelar</button><button class="btn primary" data-submit>${ICON.check} Crear administrador</button></div>`);
  const form = md.querySelector("#naForm");
  const go = async () => {
    if (!form.reportValidity()) return;
    try {
      const r = await api("/admin/admins", "POST", Object.fromEntries(new FormData(form)));
      S.admin.admins = [r.admin, ...(S.admin.admins || [])];
      closeModal();
      if (S.view === "admins") paintAdmins();
      adminCredModal(r.admin, r.clave, true);
    } catch (e) { toast(e.message, "bad"); }
  };
  md.querySelector("[data-submit]").onclick = go;
  form.addEventListener("submit", (e) => { e.preventDefault(); go(); });
  form.nombre.focus();
};
const findAdmin = (u) => (S.admin.admins || []).find((x) => x.usuario === u);
ACT.waAdmin = (el) => { const a = findAdmin(el.dataset.u); if (a?.clave) window.open(a.celular ? waLink(a.celular, adminMsg(a, a.clave)) : "https://wa.me/?text=" + encodeURIComponent(adminMsg(a, a.clave)), "_blank", "noopener"); };
ACT.resetAdmin = async (el) => {
  const a = findAdmin(el.dataset.u);
  if (!(await confirmBox("Nueva contraseña", `Se generará una nueva contraseña para <b>${esc(a.nombre)}</b>. La anterior dejará de funcionar.`, "Generar"))) return;
  try { const r = await api(`/admin/admins/${a.usuario}/reset`, "POST"); Object.assign(a, r.admin); paintAdmins(); adminCredModal(a, r.clave, false); } catch (e) { toast(e.message, "bad"); }
};
ACT.togAdmin = async (el) => {
  const a = findAdmin(el.dataset.u);
  try { const r = await api(`/admin/admins/${a.usuario}`, "PUT", { activo: !a.activo }); Object.assign(a, r.admin); paintAdmins(); toast(a.activo ? "Administrador activado." : "Administrador suspendido.", "ok"); } catch (e) { toast(e.message, "bad"); }
};
ACT.delAdmin = async (el) => {
  const a = findAdmin(el.dataset.u);
  if (!(await confirmBox("Eliminar administrador", `Se eliminará la cuenta de <b>${esc(a.nombre)}</b>. Las ventas que registró se conservan en los reportes.`, "Eliminar", true))) return;
  try { await api(`/admin/admins/${a.usuario}`, "DELETE"); S.admin.admins = S.admin.admins.filter((x) => x !== a); paintAdmins(); toast("Administrador eliminado.", "ok"); } catch (e) { toast(e.message, "bad"); }
};

async function vConfig() {
  V().innerHTML = `<div class="page-head"><div><h1>Configuración</h1><p>Datos del sistema, precios, inteligencia artificial y seguridad.</p></div></div><div id="cfgBox"><div class="card empty"><span class="spin"></span></div></div>`;
  let c;
  try { c = await api("/admin/config"); S.admin.cfg = c; S.cfg = { ...S.cfg, ...c }; } catch (e) { return toast(e.message, "bad"); }
  const prov = c.ia.proveedor;
  const sugeridos = { gemini: ["gemini-3.1-flash-lite", "gemini-3.5-flash", "gemini-2.5-flash"], groq: ["openai/gpt-oss-120b", "llama-3.3-70b-versatile"], anthropic: ["claude-haiku-4-5", "claude-sonnet-4-5"], demo: ["demo"] };
  $("#cfgBox").innerHTML = `
  <div class="grid g2">
    <section class="card pad col" style="grid-column:1/-1">
      <div class="row between wrap"><div><h3>Inteligencia artificial</h3><p class="small muted">La clave se guarda en el servidor y nunca se muestra a los maestros.</p></div><span class="badge ${prov === "demo" ? "warn" : c.ia.claves[prov] ? "ok" : "bad"}"><span class="dot"></span>${prov === "demo" ? "Modo demostración" : c.ia.claves[prov] ? "Clave guardada" : "Sin clave"}</span></div>
      <div class="grid g3">
        <label class="f">Proveedor<select class="input" id="iaProv">
          <option value="gemini" ${prov === "gemini" ? "selected" : ""}>Google Gemini (tiene plan gratuito)</option>
          <option value="groq" ${prov === "groq" ? "selected" : ""}>Groq (tiene plan gratuito)</option>
          <option value="anthropic" ${prov === "anthropic" ? "selected" : ""}>Anthropic Claude (de pago)</option>
          <option value="demo" ${prov === "demo" ? "selected" : ""}>Demostración (sin IA, para pruebas)</option></select></label>
        <label class="f">Modelo<input class="input" id="iaModelo" list="iaModelos" value="${esc(c.ia.modelo)}" /><datalist id="iaModelos">${(sugeridos[prov] || []).map((m) => `<option value="${m}">`).join("")}</datalist></label>
        <label class="f">Clave de API<input class="input" id="iaClave" type="password" placeholder="${esc(c.ia.claves[prov] || "Pega aquí tu clave")}" autocomplete="off" /></label>
      </div>
      <div class="switch-row ${c.ia.rapido ? "on" : ""}" id="iaRapido"><span class="switch"></span><div><b>Respuesta rápida</b><div class="small muted">Reduce el “razonamiento” del modelo para que cada plan mensual se genere en segundos (recomendado en Netlify).</div></div></div>
      <div class="note">${ICON.info}<div><b>Clave gratuita de Gemini:</b> entra a <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">aistudio.google.com/apikey</a> con una cuenta de Google → «Create API key» → copia la clave y pégala aquí. Luego toca «Probar conexión» y elige un modelo de la lista.</div></div>
      <div class="row wrap"><button class="btn" data-act="iaTest">${ICON.bolt} Probar conexión</button><button class="btn primary" data-act="iaSave">${ICON.check} Guardar IA</button></div>
      <div id="iaRes"></div>
    </section>

    <section class="card pad col">
      <h3>Sistema y precios</h3>
      <label class="f">Nombre del sistema<input class="input" id="cNombre" value="${esc(c.nombreSistema)}" /></label>
      <label class="f">Pie de página<input class="input" id="cPie" value="${esc(c.pieSistema)}" /></label>
      <label class="f">Tu WhatsApp (para que los maestros pidan créditos)<input class="input" id="cWa" value="${esc(c.whatsappAdmin)}" placeholder="Ej.: 71234567" inputmode="tel" /></label>
      <div class="grid g3"><label class="f">Moneda<input class="input" id="cMon" value="${esc(c.moneda)}" /></label><label class="f">Precio por crédito<input class="input" id="cPrecio" type="number" min="0" step="0.5" value="${c.precioCredito}" /></label><label class="f">Regeneraciones gratis por PDC<input class="input" id="cRegen" type="number" min="0" max="20" value="${c.regenGratis}" /></label></div>
      <button class="btn primary" data-act="cfgSave">${ICON.check} Guardar</button>
    </section>

    <section class="card pad col">
      <h3>Meses y tiempo de cada trimestre</h3>
      <p class="small muted">Nombre del plan mensual y el texto de «Tiempo» que se pone por defecto (el maestro lo puede cambiar).</p>
      ${[1, 2, 3].map((t) => `<div><div class="small" style="font-weight:700;margin-bottom:6px">${TRIM[t]}</div><div class="grid g3">${[0, 1, 2].map((i) => `<div class="col" style="gap:6px"><input class="input" data-mes="${t}-${i}" value="${esc(c.meses[t][i])}" /><input class="input" data-tcfg="${t}-${i}" value="${esc((c.tiempos?.[t] || [])[i] || "")}" placeholder="Del __ de ____ al __ de ____" /></div>`).join("")}</div></div>`).join("")}
      <button class="btn primary" data-act="cfgSave">${ICON.check} Guardar</button>
    </section>

    <section class="card pad col" style="grid-column:1/-1">
      <h3>Objetivo holístico de nivel</h3>
      <p class="small muted">Texto oficial que va en «OBJETIVO HOLISTICO DE NIVEL» de cada PDC. Si dejas un nivel vacío, la IA lo redacta.</p>
      ${["Secundaria", "Primaria", "Inicial"].map((n) => `<label class="f">${n}<textarea class="input" rows="3" data-objn="${n}" placeholder="Pega aquí el objetivo holístico oficial del nivel ${n}">${esc(c.objetivosNivel?.[n] || "")}</textarea></label>`).join("")}
      <button class="btn primary" data-act="cfgSave">${ICON.check} Guardar</button>
    </section>

    <section class="card pad col">
      <h3>Contraseña del administrador</h3>
      <p class="small muted">Usuario: <b class="mono">${esc(c.adminUsuario)}</b></p>
      <form id="apForm" class="col">
        <label class="f">Contraseña actual<input class="input" type="password" name="actual" required /></label>
        <label class="f">Nueva contraseña<input class="input" type="password" name="nueva" minlength="6" required /></label>
        <button class="btn" type="submit">${ICON.key} Cambiar contraseña</button>
      </form>
    </section>
  </div>`;
  $("#iaProv").addEventListener("change", (e) => {
    const p = e.target.value;
    $("#iaModelos").innerHTML = (sugeridos[p] || []).map((m) => `<option value="${m}">`).join("");
    $("#iaModelo").value = (sugeridos[p] || [""])[0];
    $("#iaClave").placeholder = c.ia.claves[p] || "Pega aquí tu clave";
  });
  $("#iaRapido").onclick = (e) => e.currentTarget.classList.toggle("on");
  $("#apForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    try { await api("/admin/clave", "POST", { actual: f.get("actual"), nueva: f.get("nueva") }); toast("Contraseña actualizada.", "ok"); e.target.reset(); } catch (err) { toast(err.message, "bad"); }
  });
}
function iaPayload() {
  const prov = $("#iaProv").value, clave = $("#iaClave").value.trim();
  return { proveedor: prov, modelo: $("#iaModelo").value.trim(), rapido: $("#iaRapido").classList.contains("on"), claves: clave ? { [prov]: clave } : {} };
}
ACT.iaTest = async (el) => {
  const p = iaPayload();
  el.disabled = true;
  $("#iaRes").innerHTML = `<div class="note"><span class="spin" style="color:var(--brand)"></span><div>Probando ${esc(p.proveedor)} · ${esc(p.modelo)}…</div></div>`;
  try {
    const r = await api("/admin/ia/probar", "POST", { proveedor: p.proveedor, modelo: p.modelo, clave: p.claves[p.proveedor] || "" });
    const lista = r.modelos?.length ? `<div class="small mt8">Modelos disponibles con tu clave (toca para elegir):</div><div class="chips mt8">${r.modelos.slice(0, 40).map((m) => `<span class="chip" data-act="pickModel" data-v="${esc(m)}">${esc(m)}</span>`).join("")}</div>` : "";
    $("#iaRes").innerHTML = r.ok
      ? `<div class="note">${ICON.check}<div><b>¡Conexión correcta!</b> Respondió en ${(r.ms / 1000).toFixed(1)} s. No olvides tocar «Guardar IA».${lista}</div></div>`
      : `<div class="note warn">${ICON.alert}<div><b>No funcionó:</b> ${esc(r.error)}${lista}</div></div>`;
  } catch (e) { $("#iaRes").innerHTML = `<div class="note warn">${ICON.alert}<div>${esc(e.message)}</div></div>`; }
  el.disabled = false;
};
ACT.pickModel = (el) => { $("#iaModelo").value = el.dataset.v; $$('[data-act="pickModel"]').forEach((x) => x.classList.toggle("on", x === el)); };
ACT.iaSave = async () => {
  try { await api("/admin/config", "PUT", { ia: iaPayload() }); toast("Configuración de IA guardada.", "ok"); vConfig(); } catch (e) { toast(e.message, "bad"); }
};
ACT.cfgSave = async () => {
  const meses = { 1: [], 2: [], 3: [] };
  $$("[data-mes]").forEach((i) => { const [t, k] = i.dataset.mes.split("-"); meses[t][k] = i.value; });
  const tiempos = { 1: [], 2: [], 3: [] };
  $$("[data-tcfg]").forEach((i) => { const [t, k] = i.dataset.tcfg.split("-"); tiempos[t][k] = i.value; });
  const objetivosNivel = {};
  $$("[data-objn]").forEach((i) => (objetivosNivel[i.dataset.objn] = i.value));
  try {
    await api("/admin/config", "PUT", { nombreSistema: $("#cNombre").value, pieSistema: $("#cPie").value, whatsappAdmin: $("#cWa").value, moneda: $("#cMon").value, precioCredito: $("#cPrecio").value, regenGratis: $("#cRegen").value, meses, tiempos, objetivosNivel });
    toast("Configuración guardada.", "ok");
    S.admin.cfg = null;
    const c = await api("/admin/config");
    S.admin.cfg = c; S.cfg = { ...S.cfg, ...c };
    shell(); vConfig();
  } catch (e) { toast(e.message, "bad"); }
};

// ---------------------------------------------------------------------
boot();
