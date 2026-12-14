// Catálogo reducido para la herramienta de gestión (ramstex.com/gestion):
// referencia, nombre, proveedor, colores y tarifa de venta pública (la misma que ya enseña la web). Sin costes ni márgenes.
// Uso: node scripts/gestion-catalogo.mjs <carpeta de salida>
import fs from "node:fs";
const out = process.argv[2] || "_site/gestion";
const cat = JSON.parse(fs.readFileSync("data/catalogo.json", "utf8"));
const pr = fs.existsSync("data/precios.json") ? JSON.parse(fs.readFileSync("data/precios.json", "utf8")) : { q: [10, 25, 50, 100, 250], p: [] };
const P = new Map(Array.isArray(pr.p) ? pr.p : Object.entries(pr.p));
const prov = (it) => {
  const i = it.i || "";
  if (i.startsWith("J:")) return "JHK";
  if (i.startsWith("S:")) return "Sol's";
  if (i.startsWith("R:")) return "Roly";
  if (i.startsWith("F:")) return "Falk&Ross";
  if (i.startsWith("K:")) return "Makito";
  if (/^ST[A-Z]{2}\d/.test(it.r)) return "Stanley/Stella";
  return "TopTex";
};
// Tallas de cada prenda, tal como salen en la web (fichas por categoría)
const TALLAS = new Map();
if (fs.existsSync("data/fichas")) for (const f of fs.readdirSync("data/fichas")) {
  if (!f.endsWith(".json")) continue;
  const d = JSON.parse(fs.readFileSync("data/fichas/" + f, "utf8"));
  for (const [ref, v] of Object.entries(d)) if (v && Array.isArray(v.sizes) && v.sizes.length) TALLAS.set(ref, v.sizes);
}
const limpia = (z) => {
  let t = String(z).trim();
  if (/^(one size|única|unica|talla única|tu|os)$/i.test(t)) return "Única";
  t = t.replace(/\s*\([^)]*\)\s*$/, "").replace(/\s+ES$/i, "").replace(/\s+EU$/i, "").replace(/\bAños\b/, "años");
  if (/^2XL$/i.test(t)) return "XXL";
  return t;
};
const UNICA = new Set(["gorras", "bolsas", "complementos", "hogar"]);
const min = (ls) => ls[0].map((_, k) => Math.min(...ls.map((l) => l[k])));
const items = [];
for (const it of cat.items) {
  // Todo lo que sale en la web entra en el buscador. Si no tiene tarifa pública (o es merchandising, que va por técnica de marcaje),
  // va sin precio y en la gestión se pone el precio a mano.
  const p = P.get(it.r) || {};
  const t = (!p.x && (p.t || (p.l && min(p.l)))) || null;
  const tb = (!p.x && (p.tb || (p.lb && min(p.lb)))) || null;
  const cols = (it.k || []).map((c) => [c[0], c[1]]);
  const tz = TALLAS.get(it.r);
  const z = tz ? [...new Set(tz.map(limpia))] : UNICA.has(it.c) || String(it.c).startsWith("m-") ? ["Única"] : null;
  items.push([it.r, it.n, prov(it), cols, t, tb, z]);
}
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(`${out}/catalogo.json`, JSON.stringify({ fecha: pr.fecha || cat.updated, q: pr.q, items }));
console.log(`gestion/catalogo.json: ${items.length} prendas`);
