// Lectura de Holded para la gestión (ramstex.com/gestion): cobros pendientes, facturas recientes y análisis del año.
// SOLO LECTURA: nunca crea ni cambia nada en Holded. La clave va en el secreto HOLDED_API_KEY (con permisos de lectura).
// Solo responde a personas del equipo con sesión iniciada; cobros, al administrador y a quien tenga el permiso de cobros; análisis, solo al administrador.
// @ts-nocheck
const SB_URL = Deno.env.get("SUPABASE_URL");
const SB_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
const ANON = Deno.env.get("SUPABASE_ANON_KEY");
const API = "https://api.holded.com/api/v2/";
const ORIGENES = ["https://ramstex.com", "https://www.ramstex.com", "http://localhost:8890", "http://127.0.0.1:8890"];
const CACHE = new Map(); // acción → { t, data }  (5 minutos)

const num = (s) => {
  if (s == null || s === "") return 0;
  if (typeof s === "number") return s;
  let x = String(s).trim();
  if (x.includes(",")) x = x.replace(/\./g, "").replace(",", "."); // «1.234,56»
  return parseFloat(x) || 0;
};
const r2 = (x) => Math.round(x * 100) / 100;
const hoyISO = () => new Date().toISOString().slice(0, 10);
const diasDesde = (d) => (d ? Math.floor((Date.parse(hoyISO()) - Date.parse(d)) / 864e5) : 0);
const limpio = (n) => String(n || "").replace(/\s*\(.*?\)\s*/g, " ").replace(/\s+/g, " ").trim();
const clave = (n) => limpio(n).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
  .replace(/\b(s\.?\s?l\.?\s?u?\.?|s\.?\s?a\.?|scp)\b/g, "").replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();

// Holded tiene dos API: la v2 (Bearer) y la v1 clásica (cabecera «key»). Se prueba la v2 y, si no acepta la clave, la v1.
let MODO = null; // "v2" | "v1"
const isoD = (t) => (t ? new Date((+t) * 1000).toISOString().slice(0, 10) : "");
const V1 = { invoices: "invoice", purchases: "purchase", estimates: "estimate" };
const deV1 = (d) => ({
  document_number: d.docNumber, contact_name: d.contactName, contact_id: d.contact, date: isoD(d.date), due_date: isoD(d.dueDate || d.date),
  total: d.total, subtotal: d.subtotal, payments_pending: d.paymentsPending, tags: d.tags || [], description: d.desc || "",
  status: d.status === 3 ? "cancelled" : (d.paymentsPending > 0.009 ? "outstanding" : "paid"), _v1status: d.status,
});
async function holV2(key, path, params) {
  const out = [];
  let cursor = null;
  for (let i = 0; i < 30; i++) {
    const u = new URL(API + path);
    Object.entries({ limit: 200, ...params }).forEach(([k, v]) => v != null && u.searchParams.set(k, String(v)));
    if (cursor) u.searchParams.set("cursor", cursor);
    const r = await fetch(u, { headers: { Authorization: "Bearer " + key, Accept: "application/json" } });
    if (!r.ok) { const t = (await r.text()).slice(0, 200); console.log("holded v2", path, r.status, t); throw Object.assign(new Error("v2 " + r.status), { st: r.status }); }
    const j = await r.json();
    out.push(...(j.items || []));
    if (!j.has_more || !j.cursor) break;
    cursor = j.cursor;
  }
  return out;
}
// La v1 no pagina: se pide mes a mes para no perder documentos (cada respuesta tiene un tope).
async function holV1Rango(key, path, ini, fin) {
  const u = new URL("https://api.holded.com/api/invoicing/v1/documents/" + V1[path]);
  u.searchParams.set("starttmp", String(ini));
  u.searchParams.set("endtmp", String(fin));
  u.searchParams.set("sort", "created-asc");
  const r = await fetch(u, { headers: { key, Accept: "application/json" } });
  if (!r.ok) { const t = (await r.text()).slice(0, 200); console.log("holded v1", path, r.status, t); throw Object.assign(new Error("v1 " + r.status), { st: r.status }); }
  const j = await r.json();
  return Array.isArray(j) ? j : j.items || [];
}
async function holV1(key, path, params) {
  const hoy = new Date();
  const desde = params.start_date ? new Date(params.start_date + "T00:00:00Z") : new Date(Date.UTC(hoy.getUTCFullYear() - 2, hoy.getUTCMonth(), 1));
  const tramos = [];
  for (let d = new Date(Date.UTC(desde.getUTCFullYear(), desde.getUTCMonth(), 1)); d <= hoy; d = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1))) {
    const ini = Math.max(Math.floor(d / 1000), Math.floor(desde / 1000));
    const fin = Math.floor(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1) / 1000) - 1;
    tramos.push([ini, fin]);
  }
  const vistos = new Map();
  for (let i = 0; i < tramos.length; i += 6) {
    const partes = await Promise.all(tramos.slice(i, i + 6).map(([a, b]) => holV1Rango(key, path, a, b)));
    for (const L of partes) for (const d of L) vistos.set(d.id || d.docNumber + "|" + d.date, d);
  }
  let L = [...vistos.values()].filter((d) => !d.draft).map(deV1);
  if (params.status === "outstanding") L = L.filter((x) => num(x.payments_pending) > 0.009);
  if (params.status === "pending" && path === "estimates") L = L.filter((x) => !x._v1status);
  return L;
}
async function hol(path, params = {}) {
  const key = (Deno.env.get("HOLDED_API_KEY") || "").trim();
  if (!key) { console.log("holded: no hay HOLDED_API_KEY"); throw Object.assign(new Error("sin_clave"), { code: "sin_clave" }); }
  if (MODO !== "v1") {
    try { const L = await holV2(key, path, params); MODO = "v2"; return L; }
    catch (e) { if (MODO === "v2" && e.st && ![401, 403, 404].includes(e.st)) throw e; }
  }
  try { const L = await holV1(key, path, params); MODO = "v1"; return L; }
  catch (e) { if (e.st === 401 || e.st === 403) throw Object.assign(new Error("clave"), { code: "clave" }); throw e; }
}
const esWeb = (x) => String(x.document_number || "").startsWith("WEB") || (x.tags || []).some((t) => /rams23/i.test(t));

async function cobros() {
  const L = await hol("invoices", { status: "outstanding", sort: "dueDate" });
  const rows = L.filter((x) => x.status !== "cancelled" && num(x.payments_pending) > 0.009).map((x) => ({
    doc: x.document_number, cli: limpio(x.contact_name), cid: x.contact_id, fecha: x.date, vence: x.due_date || x.date,
    total: r2(num(x.total)), pend: r2(num(x.payments_pending)), dias: diasDesde(x.due_date || x.date),
  }));
  return { filas: rows, total: r2(rows.reduce((a, x) => a + x.pend, 0)) };
}

async function facturas() {
  const desde = new Date(Date.now() - 75 * 864e5).toISOString().slice(0, 10);
  const L = await hol("invoices", { start_date: desde, sort: "-date" });
  return { filas: L.filter((x) => x.status !== "cancelled" && !esWeb(x)).map((x) => ({ doc: x.document_number, cli: limpio(x.contact_name), cid: x.contact_id, fecha: x.date, base: r2(num(x.subtotal)) })) };
}

async function analisis() {
  const y = new Date().getFullYear(), ini = y + "-01-01";
  const [V, C, E] = await Promise.all([
    hol("invoices", { start_date: ini, sort: "date" }),
    hol("purchases", { start_date: ini, sort: "date" }),
    hol("estimates", { status: "pending", sort: "-date", start_date: (y - 1) + "-" + String(new Date().getMonth() + 1).padStart(2, "0") + "-01" }),
  ]);
  const meses = Array.from({ length: 12 }, () => ({ v: 0, web: 0, n: 0, c: 0 }));
  const cl = new Map();
  for (const x of V) {
    if (x.status === "cancelled") continue;
    const m = +x.date.slice(5, 7) - 1, b = num(x.subtotal);
    if (esWeb(x)) { meses[m].web += b; continue; }
    meses[m].v += b; meses[m].n++;
    const k = clave(x.contact_name);
    const c = cl.get(k) || { n: limpio(x.contact_name), t: 0, f: 0, u: x.date };
    c.t += b; c.f++; if (x.date > c.u) c.u = x.date; cl.set(k, c);
  }
  const prov = new Map();
  for (const x of C) {
    if (x.status === "cancelled") continue;
    const m = +x.date.slice(5, 7) - 1, b = num(x.subtotal);
    meses[m].c += b;
    const k = limpio(x.contact_name).replace(/,?\s*(S\.?L\.?U?\.?|S\.?A\.?)$/i, "");
    prov.set(k, (prov.get(k) || 0) + b);
  }
  const cls = [...cl.values()], tot = cls.reduce((a, c) => a + c.t, 0), nf = cls.reduce((a, c) => a + c.f, 0);
  const top = cls.slice().sort((a, b) => b.t - a.t);
  return {
    year: y,
    meses: meses.map((m) => ({ v: Math.round(m.v), web: Math.round(m.web), n: m.n, c: Math.round(m.c) })),
    total: Math.round(tot), facturas: nf, ticket: nf ? Math.round(tot / nf) : 0, clientes: cls.length,
    repiten: cls.filter((c) => c.f > 1).length, top10: tot ? Math.round(top.slice(0, 10).reduce((a, c) => a + c.t, 0) / tot * 100) : 0,
    top: top.slice(0, 8).map((c) => ({ n: c.n, t: Math.round(c.t), f: c.f })),
    dormidos: top.filter((c) => c.f >= 2 && diasDesde(c.u) > 90).slice(0, 8).map((c) => ({ n: c.n, t: Math.round(c.t), f: c.f, dias: diasDesde(c.u) })),
    presupuestos: E.filter((x) => x.status === "pending").map((x) => ({ doc: x.document_number, cli: limpio(x.contact_name), que: x.description || "", base: r2(num(x.subtotal)), dias: diasDesde(x.date) })),
    proveedores: [...prov.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([n, t]) => ({ n, t: Math.round(t) })),
    compras: Math.round(meses.reduce((a, m) => a + m.c, 0)),
  };
}

async function quien(req) {
  const auth = req.headers.get("authorization") || "";
  const u = await fetch(SB_URL + "/auth/v1/user", { headers: { Authorization: auth, apikey: ANON || SB_KEY } });
  if (!u.ok) return null;
  const email = String((await u.json()).email || "").toLowerCase();
  if (!email) return null;
  const r = await fetch(SB_URL + "/rest/v1/equipo?select=nombre,admin,cobros&email=eq." + encodeURIComponent(email), { headers: { apikey: SB_KEY, Authorization: "Bearer " + SB_KEY } });
  const [e] = r.ok ? await r.json() : [];
  return e || null;
}

Deno.serve(async (req) => {
  const o = req.headers.get("origin") || "";
  const H = { "Access-Control-Allow-Origin": ORIGENES.includes(o) ? o : ORIGENES[0], "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "authorization, apikey, content-type", Vary: "Origin", "Content-Type": "application/json" };
  if (req.method === "OPTIONS") return new Response(null, { headers: H });
  const res = (j, s = 200) => new Response(JSON.stringify(j), { status: s, headers: H });
  try {
    const yo = await quien(req);
    if (!yo) return res({ error: "No tienes acceso" }, 403);
    const { action, fresh } = await req.json().catch(() => ({}));
    const fns = { cobros, facturas, analisis };
    if (!fns[action]) return res({ error: "Acción desconocida" }, 400);
    if (action === "analisis" && !yo.admin) return res({ error: "Solo para el administrador" }, 403);
    if (action === "cobros" && !yo.admin && !yo.cobros) return res({ error: "No tienes acceso a Cobros" }, 403);
    const c = CACHE.get(action);
    if (!fresh && c && Date.now() - c.t < 5 * 60e3) return res({ ...c.data, actualizado: c.t });
    const data = await fns[action]();
    const t = Date.now();
    CACHE.set(action, { t, data });
    return res({ ...data, actualizado: t });
  } catch (e) {
    if (e.code) { console.log("holded error", e.code); return res({ error: e.code }); }
    console.error(e);
    return res({ error: "No se ha podido leer Holded ahora mismo" }, 502);
  }
});
