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
const min = (ls) => ls[0].map((_, k) => Math.min(...ls.map((l) => l[k])));
const items = [];
for (const it of cat.items) {
  const p = P.get(it.r);
  if (!p || p.x) continue; // merchandising: más adelante
  const t = p.t || (p.l && min(p.l));
  if (!t) continue;
  const tb = p.tb || (p.lb && min(p.lb)) || null;
  const cols = (it.k || []).map((c) => [c[0], c[1]]);
  items.push([it.r, it.n, prov(it), cols, t, tb]);
}
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(`${out}/catalogo.json`, JSON.stringify({ fecha: pr.fecha || cat.updated, q: pr.q, items }));
console.log(`gestion/catalogo.json: ${items.length} prendas`);
