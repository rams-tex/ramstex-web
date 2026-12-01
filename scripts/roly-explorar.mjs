// Prueba del importador de Roly con la reparación (solo lectura: no se guarda el catálogo, solo el resumen).
import { writeFileSync, mkdirSync, readFileSync } from "node:fs";
import { execSync } from "node:child_process";
let out = "";
try { out = execSync("node scripts/roly-importar.mjs", { encoding: "utf8", env: process.env, maxBuffer: 1e8 }); } catch (e) { out = "ERROR: " + (e.stdout || "") + (e.stderr || "") + e.message; }
let n = "?";
try { const d = JSON.parse(readFileSync("data/roly.json", "utf8")); n = Array.isArray(d) ? d.length : Object.keys(d).length; } catch (e) { n = "no se puede leer: " + e.message; }
const res = out.split("\n").slice(0, 8).join("\n") + "\nModelos en data/roly.json: " + n;
console.log(res);
mkdirSync("diagnostico", { recursive: true }); writeFileSync("diagnostico/roly.txt", res);
