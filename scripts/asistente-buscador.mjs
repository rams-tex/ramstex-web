// Copia el buscador de la web (index.html) a la función del asistente, para que busque exactamente igual que el catálogo.
// Uso: node scripts/asistente-buscador.mjs   → supabase/functions/asistente/buscador.js
import { readFileSync, writeFileSync } from "node:fs";
const L = readFileSync("index.html", "utf8").split("\n");
const at = (re, from = 0) => { for (let i = from; i < L.length; i++) if (re.test(L[i])) return i; throw new Error("No encuentro " + re); };
const take = (a, b) => L.slice(a, b).join("\n");
at(/^function norm\(s\)/); const norm = 'function norm(s){return String(s||"").toLowerCase().normalize("NFD").replace(/[\\u0300-\\u036f]/g,"");}';
const gen = L[at(/^var GENL=/)];
const c0 = at(/^var COLW=/), c1 = at(/return COLC\[name\]=out;/, c0) + 1;
const s0 = at(/^var STOP=/), s1 = at(/^\/\* Cómo se ha entendido la búsqueda/, s0);
const code = [
  "// GENERADO por scripts/asistente-buscador.mjs a partir de index.html: no editar a mano.",
  "let D = null, ITEMS = [];",
  "function isM(c){return c.indexOf(\"m-\")===0;}",
  norm, gen, take(c0, c1 + 1), take(s0, s1),
  "export function prep(cat){ D = cat; ITEMS = D.items; const CR = {};",
  "  ITEMS.forEach(function(it,i){ it.ix=i; const g=it.g.split(\"\").map(function(x){return GENL[x];}).join(\" \"); it.cr=(CR[it.c]=(CR[it.c]||0)+1);",
  "    it.t=norm([it.r,(it.v||[]).join(\" \"),it.n,D.subs[it.s],it.st,g,it.k.map(function(k){return k[0]+\" \"+colES(k[0]);}).join(\" \"),",
  "      it.f.indexOf(\"e\")>=0?\"ecologica organica reciclada sostenible\":\"\",it.f.indexOf(\"h\")>=0?\"capucha\":\"\",it.f.indexOf(\"l\")>=0?\"sin etiqueta\":\"\",",
  "      it.u.map(function(u){return D.world[u];}).join(\" \")].join(\" \")); });",
  "  return D; }",
  "export function buscar(q, sec){ const P = qParse(q); if(!P.n) return []; return qRank(P, sec||\"\").filter(function(it){return !it._q.weak;}).map(function(it){return {it:it, ci:it._q.ci};}); }",
  "export function buscarSinColor(q, sec){ const P = qParse(q); P.col = []; P.n = P.toks.length + P.att.length + P.mat.length + P.use.length; if(!P.n) return []; return qRank(P, sec||\"\").filter(function(it){return !it._q.weak;}).map(function(it){return it.r;}); }",
  "export { colES, norm, GENL, isM };",
].join("\n");
writeFileSync("supabase/functions/asistente/buscador.js", code + "\n");
console.log("buscador.js:", code.length, "caracteres");
