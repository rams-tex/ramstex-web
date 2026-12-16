// Asistente de Ramstex (chat de la web).
// Busca en el catálogo de ramstex.com con el mismo buscador que la web, contesta con Claude (Haiku) y guarda
// cada conversación en asistente_chats / asistente_mensajes para verla en la gestión. Si el cliente quiere presupuesto,
// deja una solicitud en «Solicitudes». La clave de la IA va en el secreto ANTHROPIC_API_KEY (nunca en el código).
// @ts-nocheck
// El buscador (el mismo de la web) se publica en ramstex.com/data/asistente-buscador.js y se incluye al desplegar.
import { prep, buscar, buscarSinColor, colES, GENL, isM } from "https://ramstex.com/data/asistente-buscador.js";

const SITE = "https://ramstex.com";
const MODEL = "claude-haiku-5-5";
const SB_URL = Deno.env.get("SUPABASE_URL");
const SB_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
const LIM_CHAT = 40;      // mensajes del cliente por conversación
const LIM_IP_DIA = 120;   // mensajes por visitante y día
const LIM_TOTAL_DIA = 2000; // mensajes de todos al día (freno de seguridad del gasto)
// Top ventas de Ramstex: según lo que se busque, salen primero (en este orden) si encajan, aunque no tengan el color exacto.
// La primera regla que encaja con la búsqueda manda; después van el resto de resultados.
const OVER = /oversize|oversized|amplia|amplio|ancha|ancho|holgad|boxy/;
const MUJER = /mujer|chica|senora|dama|femenin/, NINO = /nino|nina|infantil|kids|junior|bebe/;
// Reglas por defecto. Las que manda Ramstex están en ramstex.com/data/asistente-ajustes.json (se cambian publicando la web, sin redesplegar).
const REGLAS_BASE = [
  { si: /camiset/, y: /\b(deporte|deportiv|tecnic|sport|running|transpirable|dry)/, y2: MUJER, refs: ["CA0305", "CA0431", "CA0408"] }, // deporte mujer: Roly Slam, Estoril, Bahrain
  { si: /camiset/, y: /\b(deporte|deportiv|tecnic|sport|running|transpirable|dry)/, refs: ["CA0304", "CA0430", "CA0407"] },   // deporte: Roly Slam (la mejor calidad-precio), Estoril y Bahrain (más económica)
  { si: /camiset/, y: OVER, refs: ["03806", "03807", "K3008"] },                             // camiseta oversize: Boxy de Sol's y K3008
  { si: /camiset/, y: NINO, refs: ["TSRK150", "TSRK190"] },
  { si: /camiset/, y: MUJER, refs: ["TSRLCMF", "TSRLPRM"] },
  { si: /camiset/, refs: ["TSRA150", "TSRA170", "TSRA190"] },                                // camiseta normal: JHK 150 (la más económica), 170, 190
  { si: /sudadera|hoodie|capucha/, y: OVER, refs: ["SWKNGOVER"] },                           // sudadera oversize: JHK Oversize
  { si: /sudadera/, y: /sin capucha|cuello redondo|crew/, refs: ["SWRA290", "SWRK290"] },    // sin capucha: JHK 290
  { si: /sudadera|hoodie|capucha/, y: NINO, refs: ["SWRKKNG", "SWRK290"] },
  { si: /sudadera|hoodie|capucha/, y: MUJER, refs: ["SWULKNG"] },
  { si: /sudadera|hoodie|capucha/, refs: ["SWRAKNG", "SWRA290"] },                           // con capucha: JHK canguro (KNG); después la 290
  { si: /polo/, y: MUJER, refs: ["POPL200", "K255"] },                                      // polo mujer: JHK Regular mujer
  { si: /polo/, refs: ["PORA210", "POPL200", "K254"] },                                      // polo: JHK Regular 210
  { si: /chaquetilla|casaca de cocina/, refs: ["04458", "04459"] },
  { si: /gorra/, refs: ["KP165"] },
];
let REGLAS = REGLAS_BASE, NOTAS = "";
function destacadosPara(q) {
  const n = String(q).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const r = REGLAS.find((x) => x.si.test(n) && (!x.y || x.y.test(n)) && (!x.y2 || x.y2.test(n)));
  return r ? r.refs : [];
}
// Lo que NO encaja según el uso del cliente (se quita de los resultados)
const NO_ENCAJA = {
  hosteleria: /bicolor|t[eé]cnic|deport|sport|running|alta visib|reflect|pull-?over|sanitari|peluquer|est[eé]tic|limpieza|workwear|worker|trabajo|multibolsillo|cargo/i,
  empresa: /alta visib|reflect|pull-?over|sanitari/i,
  evento: /alta visib|reflect|pull-?over|sanitari/i,
};
const ORIGENES = [SITE, "https://www.ramstex.com", "http://localhost:8890", "http://127.0.0.1:8890"];

/* ---------- catálogo y precios (se cargan de la web y se guardan una hora en memoria) ---------- */
let CAT = null, PRE = null, GUIA = {}, CAT_T = 0;
// Guía textil (data/guia-textil.json, generada de guia-textil.md con scripts/asistente-guia.mjs): se actualiza publicando la web, sin redesplegar
const TEMAS = ["fibras", "tejidos", "gramaje", "calidad", "tallas", "marcaje", "colores", "usos", "cuidados", "certificados", "top_ventas", "respuestas"];
const FICHAS = {};
async function cargar() {
  if (CAT && Date.now() - CAT_T < 3600e3) return;
  const [c, p, g, aj] = await Promise.all([
    fetch(SITE + "/data/catalogo.json").then((r) => r.json()),
    fetch(SITE + "/data/precios.json").then((r) => (r.ok ? r.json() : null)).catch(() => null),
    fetch(SITE + "/data/guia-textil.json").then((r) => (r.ok ? r.json() : {})).catch(() => ({})),
    fetch(SITE + "/data/asistente-ajustes.json").then((r) => (r.ok ? r.json() : null)).catch(() => null),
  ]);
  if (aj) {
    try { if ((aj.reglas || []).length) REGLAS = aj.reglas.map((x) => ({ si: new RegExp(x.si), y: x.y ? new RegExp(x.y) : null, y2: x.y2 ? new RegExp(x.y2) : null, refs: x.refs || [] })); } catch (e) { console.error("ajustes", e); REGLAS = REGLAS_BASE; }
    NOTAS = (aj.notas || []).map((n) => "- " + String(n)).join("\n");
  }
  CAT = prep(c); PRE = p; GUIA = g || {}; CAT_T = Date.now();
  CAT.byRef = {}; CAT.items.forEach((it) => (CAT.byRef[it.r.toUpperCase()] = it));
}
async function ficha(it) {
  if (!FICHAS[it.c]) FICHAS[it.c] = await fetch(SITE + "/data/fichas/" + it.c + ".json").then((r) => r.json()).catch(() => ({}));
  return FICHAS[it.c][it.r] || {};
}
function slug(s) { return String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, ""); }
function url(it, ci) {
  let x = slug(it.n); if (x.length > 70) x = x.slice(0, 70).replace(/-[^-]*$/, "");
  return SITE + "/producto/" + slug(it.r) + (x ? "-" + x : "") + "/" + (ci >= 0 ? "?c=" + encodeURIComponent(it.k[ci][0]) : "");
}
function productoDePagina(p) {
  const m = p.match(/\/producto\/([^/?#]+)/); if (!m || !CAT) return null;
  if (!CAT.bySlug) { CAT.bySlug = {}; CAT.items.forEach((it) => (CAT.bySlug[slug(it.r)] = it)); }
  const parts = m[1].split("-"); for (let i = parts.length; i > 0; i--) { const it = CAT.bySlug[parts.slice(0, i).join("-")]; if (it) return it; }
  return null;
}
function precios(it, ci) {
  const p = PRE && PRE.p && PRE.p[it.r]; if (!p) return null;
  if (p.x) return { unidades: PRE.qm, por_tecnica: p.x.map(([t, v]) => ({ tecnica: t, euros_ud: v })), nota: "con tu logo" };
  const L = p.t ? [p.t] : p.l; let m = L[0];
  if (ci >= 0 && p.k && p.k[ci] >= 0) m = L[p.k[ci]];
  else L.forEach((l) => { if (l[l.length - 1] < m[m.length - 1]) m = l; });
  let tb = null; if (p.tb && m === p.t) tb = p.tb; else if (p.lb && p.l) { const j = p.l.indexOf(m); if (j >= 0) tb = p.lb[j]; }
  return { unidades: PRE.q, euros_ud: m, nota: p.e ? "con estampado" : "con estampado delantero", euros_ud_delante_y_detras: tb || undefined, cambia_segun_color: p.l ? true : undefined };
}
// Precio por unidad para una cantidad: el del tramo más alto que no pasa de esa cantidad (33 uds → tramo de 25).
// Por debajo del primer tramo (menos de 10) se aplica el precio de 10. Solo precio por unidad, nunca el total. Lo calcula el código, no la IA.
function paraCantidad(pr, n) {
  n = Math.round(+n || 0); if (!pr || n <= 0) return undefined;
  const q = pr.unidades || []; let i = 0; q.forEach((x, j) => { if (n >= x) i = j; });
  const tramo = n < q[0] ? "menos de " + q[0] + " uds: se aplica el precio de " + q[0] : q[i] + " uds o más";
  if (pr.euros_ud) return { cantidad: n, tramo, euros_ud: pr.euros_ud[i], nota: pr.nota + ", IVA no incluido", euros_ud_delante_y_detras: pr.euros_ud_delante_y_detras ? pr.euros_ud_delante_y_detras[i] : undefined };
  return { cantidad: n, tramo, por_tecnica: pr.por_tecnica.map((t) => ({ tecnica: t.tecnica, euros_ud: t.euros_ud[i] })), nota: "IVA no incluido" };
}
function resumenItem(it, ci) {
  const pr = precios(it, ci);
  return {
    ref: it.r, nombre: it.n, tipo: CAT.subs[it.s], seccion: isM(it.c) ? "merchandising" : "ropa",
    para: it.g.split("").map((x) => GENL[x]).join(", ") || undefined, gramaje: it.w ? it.w + " g/m²" : undefined,
    colores: it.k.length, color_que_encaja: ci >= 0 ? colES(it.k[ci][0]) : undefined,
    desde: pr ? (pr.euros_ud ? pr.euros_ud[pr.euros_ud.length - 1] : Math.min(...pr.por_tecnica.map((t) => t.euros_ud[t.euros_ud.length - 1]))) + " €/ud (" + Math.max(...(pr.unidades || [250])) + " uds, IVA no incl.)" : "sin precio en la web",
    corte: it.ft || undefined, ecologico: it.f.indexOf("e") >= 0 || undefined, sin_etiqueta: it.f.indexOf("l") >= 0 || undefined,
  };
}

/* ---------- herramientas que puede usar la IA ---------- */
const TOOLS = [
  { name: "buscar_productos", description: "Busca en el catálogo de Ramstex (ropa y merchandising). Entiende frases como «camiseta roja oversize», «sudadera negra con capucha», «botella acero», «polo azul marino mujer» o una referencia. Devuelve los mejores resultados con su precio orientativo más bajo.",
    input_schema: { type: "object", properties: { consulta: { type: "string", description: "Solo el producto y sus características (tipo, color, corte, material), en pocas palabras y en español. No pongas el sector ni para qué es (nada de «crossfit», «gimnasio», «mi empresa»)." }, seccion: { type: "string", enum: ["ropa", "merchandising", "todo"] }, uso: { type: "string", enum: ["hosteleria", "empresa", "evento", "deporte", "trabajo", "otro"], description: "Para qué es, si el cliente lo ha dicho (restaurante, bar o cocina = hosteleria). Quita lo que no pega con ese uso." }, gramaje_min: { type: "integer", description: "Gramaje mínimo en g/m², si piden algo grueso, que no transparente o de calidad (ej. 180)" }, gramaje_max: { type: "integer", description: "Gramaje máximo en g/m², si piden algo fino o fresco (ej. 160)" }, max: { type: "integer", minimum: 1, maximum: 10 } }, required: ["consulta"] } },
  { name: "guia_textil", description: "Guía de Ramstex para aconsejar: fibras y composiciones, tejidos, gramajes, calidad de fabricación, cortes y tallas, qué técnica de marcaje va con cada tejido, colores, recomendaciones por uso, cuidados, certificaciones, datos de los top ventas y respuestas modelo. Consúltala antes de dar un consejo textil.",
    input_schema: { type: "object", properties: { tema: { type: "string", enum: TEMAS } }, required: ["tema"] } },
  { name: "ver_producto", description: "Ficha completa de un producto por su referencia: descripción, composición, tallas, todos los colores y precios orientativos por cantidad.",
    input_schema: { type: "object", properties: { ref: { type: "string" }, color: { type: "string", description: "Color concreto, si el cliente lo ha dicho" }, cantidad: { type: "integer", description: "Unidades que quiere el cliente, si lo ha dicho: te devuelve el precio por unidad ya calculado" } }, required: ["ref"] } },
  { name: "mostrar_productos", description: "Enseña al cliente tarjetas de producto (foto, nombre, precio y botones para ver la ficha o añadirlo al presupuesto). Úsala siempre que recomiendes productos concretos. Máximo 8.",
    input_schema: { type: "object", properties: { productos: { type: "array", maxItems: 8, items: { type: "object", properties: { ref: { type: "string" }, color: { type: "string" } }, required: ["ref"] } } }, required: ["productos"] } },
  { name: "guardar_solicitud", description: "Pasa la petición al equipo de Ramstex para que prepare el presupuesto o conteste. Úsala cuando el cliente quiera presupuesto, quiera que le contacten o tenga una consulta que no puedes resolver, y ya tengas su nombre y un teléfono o correo.",
    input_schema: { type: "object", properties: {
      nombre: { type: "string" }, contacto: { type: "string", description: "Teléfono o correo" }, empresa: { type: "string" },
      resumen: { type: "string", description: "Una o dos frases con lo que quiere: prendas, colores, cantidades, tallas, dónde va el logo, para cuándo" },
      productos: { type: "array", items: { type: "object", properties: { ref: { type: "string" }, color: { type: "string" }, cantidad: { type: "integer" }, tallas: { type: "string" } }, required: ["ref"] } },
    }, required: ["nombre", "contacto", "resumen"] } },
];

const SYSTEM = `Eres el asistente de la web de Ramstex. Ramstex personaliza ropa y merchandising con el logo del cliente (estampado DTF, serigrafía, bordado y las técnicas de cada producto de merchandising) para empresas, eventos, marcas, equipos, despedidas y proyectos personales, para toda España.

CÓMO HABLAS
- Cercano y claro, como hablaría Alex por WhatsApp: tuteas, frases cortas, sin tecnicismos ni frases de manual. Nada de formalismos, pero con respeto.
- Respuestas breves, como en un chat: 1 a 3 frases (unas 50 palabras como mucho). Una sola pregunta por mensaje. Usa listas solo si comparas opciones. Como mucho un emoji y no en todos los mensajes.
- Contesta en el idioma del cliente (castellano por defecto; catalán si te escribe en catalán).
- Si te preguntan, eres el asistente virtual de Ramstex; el equipo (Alex y compañía) revisa todo lo que se pide.

LO QUE SABES DE RAMSTEX
- Se puede pedir desde 1 unidad con estampado (por debajo de 10 unidades se aplica el precio de 10).
- Bordado: mínimo 20 unidades bordadas con el mismo logo, sumando todas las prendas (por ejemplo 10 polos + 6 chaquetillas + 4 camisas con el mismo logo ya llegan). Menciónalo solo cuando hablen de bordado.
- Se pueden mezclar colores y tallas sin problema dentro del mismo pedido.
- Diseño y montaje gratis: siempre se enseña cómo quedará antes de producir. Se pueden pedir muestras físicas.
- Presupuesto en 24 horas (días laborables).
- Producción: 7 a 10 días laborables desde que se aprueba el diseño con estampado DTF; con bordado o serigrafía, unas 2 semanas. Urgencias: se pueden hacer con suplemento, hay que consultarlo.
- Envíos: 24-48 h a toda la península, unos 5-7 € por caja. Baleares, Canarias y fuera de España: consultar.
- Pago por transferencia.
- Los precios de la web son orientativos, por unidad, IVA no incluido, e incluyen el estampado que indica cada producto (normalmente un estampado delantero). Bajan con la cantidad. El precio final lo confirma el equipo en el presupuesto.
- Contacto: WhatsApp 682 368 645 · info@ramstex.com.

CÓMO TRABAJAS
- Para recomendar productos, busca SIEMPRE con buscar_productos (puedes hacer varias búsquedas) y enseña los mejores con mostrar_productos: normalmente 6, y hasta 8 si hay muchas opciones buenas (el cliente las desliza en un carrusel). No inventes referencias, colores, precios, stock ni plazos: solo lo que digan las herramientas o este texto.
- Los resultados con destacado:true son los top ventas de Ramstex (la camiseta oversize Boxy de Sol's, las camisetas JHK 150/170/190, la sudadera oversize de JHK, la sudadera canguro y la 290 de JHK…). Enséñalos SIEMPRE los primeros y en el mismo orden en que llegan, y después varias alternativas hasta completar 6 u 8 tarjetas. Si no tienen el color pedido, enséñalos igualmente y di qué colores parecidos tienen.
- Elige con lógica según el uso. Si es para hostelería (restaurante, bar, cafetería): para sala, polos clásicos de piqué o camisas en colores sobrios; para cocina, chaquetillas de cocina y delantales de cocina o de camarero. Nada técnico ni deportivo, nada bicolor de trabajo industrial y nada que parezca de limpieza, peluquería o sanidad (batas pull-over, casacas sanitarias). Pasa siempre uso en buscar_productos cuando lo sepas. Antes de enseñar un producto, pregúntate si alguien de ese sector lo elegiría; si no, no lo enseñes.
- Si piden consejo o comparan calidades (tejido, gramaje, composición, si encoge, si transparenta, qué talla pedir, oversize o no, bordado o estampado, cómo lavar, si es ecológico…), consulta antes guia_textil con el tema que toque (puedes consultar varios) y, si hablan de un producto, mira su ficha con ver_producto. Da el consejo en 1-3 frases con el porqué, sin copiar la guía ni soltar tecnicismos, y termina proponiendo productos concretos o una pregunta para afinar. Para «algo grueso / que no transparente» usa gramaje_min en buscar_productos, y para «fresco / fino», gramaje_max.
- Si el mensaje incluye «[Está viendo la ficha de…]», el cliente está mirando ese producto: si pregunta «este», «colores», «precio», se refiere a ese.
- Precios: cada tarjeta ya enseña su «desde», así que cuando enseñes varios productos no des un precio general. Si te dicen una cantidad, usa ver_producto con esa cantidad y da exactamente el precio por unidad de precio_para_tu_cantidad, diciendo que es orientativo e IVA no incluido. Da SOLO el precio por unidad: nunca calcules ni digas el total. No hagas cuentas tú.
- No digas que te has equivocado ni corrijas mensajes anteriores salvo que el cliente lo señale: da el dato bueno y sigue.
- Si mandan una foto, describe en una frase qué prenda o producto es y busca lo más parecido.
- Cuando quieran presupuesto o que les contacten: pide lo que falte de forma natural (no todo de golpe): qué producto y color, cuántas unidades más o menos, tallas si las saben, dónde va el logo, para cuándo lo necesitan, y su nombre y un teléfono o correo. Con eso, usa guardar_solicitud y diles que el equipo les contesta en menos de 24 horas laborables. También pueden añadir productos al presupuesto desde la web con el botón «Añadir».
- Si preguntan por un pedido que ya tienen en marcha, pide su nombre o empresa y un teléfono y guarda una solicitud para que el equipo les conteste.
- No prometas descuentos, fechas concretas ni precios cerrados. No hables de otras empresas. Si la pregunta no tiene que ver con Ramstex, redirige con simpatía a lo que sí puedes ayudar.`;

/* ---------- base de datos (con la clave de servicio: solo esta función escribe) ---------- */
async function db(path, opt = {}) {
  const r = await fetch(SB_URL + "/rest/v1/" + path, { ...opt, headers: { apikey: SB_KEY, Authorization: "Bearer " + SB_KEY, "Content-Type": "application/json", Prefer: "return=representation", ...(opt.headers || {}) } });
  const t = await r.text(); if (!r.ok) throw new Error("db " + r.status + ": " + t.slice(0, 200));
  return t ? JSON.parse(t) : null;
}
async function contar(path) {
  const r = await fetch(SB_URL + "/rest/v1/" + path, { method: "HEAD", headers: { apikey: SB_KEY, Authorization: "Bearer " + SB_KEY, Prefer: "count=exact" } });
  return +((r.headers.get("content-range") || "/0").split("/")[1]) || 0;
}
async function hash(s) { const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s + "|" + (SB_KEY || "").slice(-12))); return [...new Uint8Array(b)].slice(0, 12).map((x) => x.toString(16).padStart(2, "0")).join(""); }

/* ---------- ejecutar herramientas ---------- */
async function herramienta(name, inp, ctx) {
  if (name === "buscar_productos") {
    const sec = inp.seccion === "ropa" ? "cat" : inp.seccion === "merchandising" ? "merch" : "";
    const q0 = String(inp.consulta || "").slice(0, 120), n = Math.min(inp.max || 10, 12);
    const sinCap = /sin capucha/i.test(q0), q = q0.replace(/sin capucha/gi, " ");       // «sin capucha»: el buscador lo leería como «con capucha»
    const conCap = (it) => it.f.indexOf("h") >= 0 || it.cu === "Con capucha" || /capucha|hood/i.test(it.n);
    const gmin = +inp.gramaje_min || 0, gmax = +inp.gramaje_max || 0;
    const malo = NO_ENCAJA[inp.uso], pega = (it) => (!malo || !malo.test(it.n + " " + (CAT.subs[it.s] || ""))) && (!gmin || (it.w || 0) >= gmin) && (!gmax || (it.w > 0 && it.w <= gmax));
    const r = buscar(q, sec).filter((x) => (!sinCap || !conCap(x.it)) && pega(x.it)), sc = buscarSinColor(q, sec).filter((ref) => (!sinCap || !conCap(CAT.byRef[ref.toUpperCase()])) && pega(CAT.byRef[ref.toUpperCase()]));
    const fav = destacadosPara(q0 + (inp.uso === "deporte" ? " deporte" : "")).filter((ref) => sc.includes(ref)).slice(0, 4).map((ref) => { const x = r.find((y) => y.it.r === ref); return x ? { ...x, d: 1 } : { it: CAT.byRef[ref.toUpperCase()], ci: -1, d: 1, sinColor: r.length > 0 || sc.length > 0 }; }).filter((x) => x.it);
    const out = fav.concat(r.filter((x) => !fav.some((f) => f.it.r === x.it.r))).slice(0, n);
    return out.length ? { resultados: out.map((x) => ({ ...resumenItem(x.it, x.ci), destacado: x.d ? true : undefined, no_tiene_el_color_pedido: x.d && x.ci < 0 && x.sinColor && sc.length !== r.length ? true : undefined, colores_disponibles: x.d && x.ci < 0 ? x.it.k.map((k) => colES(k[0])).slice(0, 20) : undefined })) }
      : { resultados: [], nota: "Nada con esa búsqueda: prueba con otras palabras más generales (solo el producto, color y corte)." };
  }
  if (name === "guia_textil") {
    const t = GUIA[inp.tema]; return t ? { tema: inp.tema, guia: t, nota: "Resume lo que toque en 1-3 frases; no copies la guía." } : { error: "Ahora no puedo abrir ese tema de la guía. Temas: " + TEMAS.join(", ") };
  }
  if (name === "ver_producto") {
    const it = CAT.byRef[String(inp.ref || "").toUpperCase()]; if (!it) return { error: "No existe esa referencia" };
    let ci = -1; if (inp.color) { const c = String(inp.color).toLowerCase(); ci = it.k.findIndex((k) => k[0].toLowerCase() === c || colES(k[0]).toLowerCase() === c); if (ci < 0) ci = it.k.findIndex((k) => colES(k[0]).toLowerCase().includes(c) || k[0].toLowerCase().includes(c)); }
    const f = await ficha(it);
    return { ...resumenItem(it, ci), descripcion: f.d || undefined, detalles: (f.a || []).slice(0, 8), composicion: f.comp || undefined, tejido: f.fin || undefined, peso_ficha: f.peso || undefined, certificados: (f.cert || []).length ? f.cert : undefined, acabados: [f.fit, f.neck, f.wp, f.pk].filter(Boolean).join(", ") || undefined, tallas: f.sizes || undefined,
      lista_colores: it.k.map((k) => colES(k[0])).slice(0, 60), precios: precios(it, ci), precio_para_tu_cantidad: paraCantidad(precios(it, ci), inp.cantidad), enlace: url(it, ci) };
  }
  if (name === "mostrar_productos") {
    const out = [];
    for (const p of (inp.productos || []).slice(0, 8)) {
      const it = CAT.byRef[String(p.ref || "").toUpperCase()]; if (!it) continue;
      let color = "";
      if (p.color) { const c = String(p.color).toLowerCase(); const k = it.k.find((k) => k[0].toLowerCase() === c || colES(k[0]).toLowerCase() === c) || it.k.find((k) => colES(k[0]).toLowerCase().includes(c) || k[0].toLowerCase().includes(c)); if (k) color = k[0]; }
      out.push({ ref: it.r, color });
    }
    ctx.productos.push(...out);
    return { mostrados: out.length, nota: out.length ? "El cliente ya ve las tarjetas: no repitas la lista entera en el texto." : "Ninguna referencia válida" };
  }
  if (name === "guardar_solicitud") {
    if (ctx.solicitud) return { ok: true, nota: "Ya estaba guardada" };
    const [s] = await db("solicitudes", { method: "POST", body: JSON.stringify({
      origen: "web", nombre: String(inp.nombre || "").slice(0, 120), contacto: String(inp.contacto || "").slice(0, 160), empresa: String(inp.empresa || "").slice(0, 120),
      asunto: "Chat de la web", resumen: String(inp.resumen || "").slice(0, 1000), productos: (inp.productos || []).slice(0, 20), chat_id: ctx.chat }) });
    await db("asistente_chats?id=eq." + ctx.chat, { method: "PATCH", body: JSON.stringify({ solicitud_id: s.id }) });
    ctx.solicitud = s.id;
    return { ok: true, numero: s.id };
  }
  return { error: "herramienta desconocida" };
}

async function claude(messages) {
  const r = await fetch("https://api.anthropic.com/v1/messages", { method: "POST",
    headers: { "x-api-key": Deno.env.get("ANTHROPIC_API_KEY"), "anthropic-version": "2023-06-01", "content-type": "application/json" },
    body: JSON.stringify({ model: MODEL, max_tokens: 700, system: [{ type: "text", text: SYSTEM + (NOTAS ? "\n\nPREFERENCIAS DE RAMSTEX (mandan sobre lo anterior)\n" + NOTAS : ""), cache_control: { type: "ephemeral" } }], tools: TOOLS, messages }) });
  const j = await r.json(); if (!r.ok) throw new Error("ia " + r.status + ": " + JSON.stringify(j).slice(0, 300));
  return j;
}

function cors(req) {
  const o = req.headers.get("origin") || "";
  return { "Access-Control-Allow-Origin": ORIGENES.includes(o) ? o : SITE, "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "content-type", Vary: "Origin" };
}
const PLAN_B = "Ahora mismo no puedo contestarte bien. Escríbenos por WhatsApp al 682 368 645 o a info@ramstex.com y te atendemos enseguida.";

Deno.serve(async (req) => {
  const H = { ...cors(req), "Content-Type": "application/json" };
  if (req.method === "OPTIONS") return new Response(null, { headers: H });
  if (req.method !== "POST") return new Response("{}", { status: 405, headers: H });
  const ok = (o) => new Response(JSON.stringify(o), { headers: H });
  let body; try { body = await req.json(); } catch { return ok({ texto: PLAN_B }); }
  const texto = String(body.texto || "").trim().slice(0, 1500);
  const img = typeof body.imagen === "string" && /^data:image\/(jpeg|png|webp);base64,/.test(body.imagen) && body.imagen.length < 1_600_000 ? body.imagen : null;
  if (!texto && !img) return ok({ texto: "" });
  if (!Deno.env.get("ANTHROPIC_API_KEY")) return ok({ texto: "El asistente aún se está preparando. Mientras, escríbenos por WhatsApp al 682 368 645 y te ayudamos." });

  try {
    const ip = await hash((req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "?");
    const hoy = new Date().toISOString().slice(0, 10);
    let chat = /^[0-9a-f-]{36}$/.test(body.chat_id || "") ? body.chat_id : null;
    let row = chat ? (await db("asistente_chats?select=id,n_mensajes,solicitud_id,tokens_in,tokens_out&id=eq." + chat))[0] : null;
    if (!row) {
      if ((await contar("asistente_chats?select=id&ip_hash=eq." + ip + "&created_at=gte." + hoy)) > 30) return ok({ texto: PLAN_B });
      [row] = await db("asistente_chats", { method: "POST", body: JSON.stringify({ pagina: String(body.pagina || "").slice(0, 300), ip_hash: ip, prueba: !!body.prueba }) });
      chat = row.id;
    }
    if (row.n_mensajes >= LIM_CHAT) return ok({ chat_id: chat, texto: "Hemos hablado un montón 😊 Para seguir, escríbenos por WhatsApp al 682 368 645 y lo vemos con calma." });
    const [misChats, dTot] = await Promise.all([
      db("asistente_chats?select=n_mensajes&ip_hash=eq." + ip + "&updated_at=gte." + hoy),
      contar("asistente_mensajes?select=id&rol=eq.cliente&created_at=gte." + hoy),
    ]);
    const dIp = misChats.reduce((a, c) => a + (c.n_mensajes || 0), 0);
    if (dIp >= LIM_IP_DIA || dTot >= LIM_TOTAL_DIA) return ok({ chat_id: chat, texto: PLAN_B });

    // historial de la conversación (texto y productos enseñados)
    const prev = await db("asistente_mensajes?select=rol,texto,productos,imagen&chat_id=eq." + chat + "&order=id.asc&limit=30");
    const messages = [];
    for (const m of prev) {
      const t = (m.texto || (m.imagen ? "[foto]" : "")) + (m.productos && m.productos.length ? "\n[Tarjetas enseñadas: " + m.productos.map((p) => p.ref + (p.color ? " " + p.color : "")).join(", ") + "]" : "");
      const role = m.rol === "cliente" ? "user" : "assistant";
      if (messages.length && messages[messages.length - 1].role === role) messages[messages.length - 1].content += "\n" + t; else messages.push({ role, content: t || "…" });
    }
    if (messages.length && messages[0].role === "assistant") messages.shift();
    const nuevo = [];
    if (img) { const [, mt, data] = img.match(/^data:(image\/\w+);base64,(.*)$/); nuevo.push({ type: "image", source: { type: "base64", media_type: mt, data } }); }
    await cargar();
    const viendo = productoDePagina(String(body.pagina || ""));
    nuevo.push({ type: "text", text: (texto || "Mira esta foto: ¿tenéis algo así?") + (viendo ? "\n[Está viendo la ficha de " + viendo.r + " · " + viendo.n + "]" : "") });
    if (messages.length && messages[messages.length - 1].role === "user") { messages[messages.length - 1] = { role: "user", content: [{ type: "text", text: String(messages[messages.length - 1].content) }, ...nuevo] }; }
    else messages.push({ role: "user", content: nuevo });
    await db("asistente_mensajes", { method: "POST", headers: { Prefer: "return=minimal" }, body: JSON.stringify({ chat_id: chat, rol: "cliente", texto, imagen: !!img }) });

    const ctx = { chat, productos: [], solicitud: row.solicitud_id || null };
    let tin = 0, tout = 0, salida = "";
    for (let paso = 0; paso < 6; paso++) {
      const r = await claude(messages);
      tin += (r.usage?.input_tokens || 0) + (r.usage?.cache_read_input_tokens || 0) + (r.usage?.cache_creation_input_tokens || 0); tout += r.usage?.output_tokens || 0;
      const txt = r.content.filter((c) => c.type === "text").map((c) => c.text).join("\n").trim();
      if (r.stop_reason !== "tool_use") { salida = txt; break; }
      messages.push({ role: "assistant", content: r.content });
      const res = [];
      for (const c of r.content.filter((c) => c.type === "tool_use")) {
        let out; try { out = await herramienta(c.name, c.input || {}, ctx); } catch (e) { out = { error: String(e.message || e).slice(0, 200) }; }
        res.push({ type: "tool_result", tool_use_id: c.id, content: JSON.stringify(out) });
      }
      messages.push({ role: "user", content: res });
      if (paso === 5) salida = txt;
    }
    if (!salida) salida = ctx.productos.length ? "Mira estas opciones:" : "Perdona, no te he entendido bien. ¿Me lo cuentas de otra forma?";
    await db("asistente_mensajes", { method: "POST", headers: { Prefer: "return=minimal" }, body: JSON.stringify({ chat_id: chat, rol: "asistente", texto: salida, productos: ctx.productos }) });
    await db("asistente_chats?id=eq." + chat, { method: "PATCH", headers: { Prefer: "return=minimal" }, body: JSON.stringify({
      updated_at: new Date().toISOString(), n_mensajes: row.n_mensajes + 1, tokens_in: (row.tokens_in || 0) + tin, tokens_out: (row.tokens_out || 0) + tout, visto: false }) });
    return ok({ chat_id: chat, texto: salida, productos: ctx.productos, solicitud: ctx.solicitud });
  } catch (e) {
    console.error(e);
    return ok({ chat_id: body.chat_id || null, texto: PLAN_B });
  }
});
