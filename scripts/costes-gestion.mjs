// Sube los costes de proveedor (por referencia y color) a la herramienta de gestión, solo visibles para administradores.
// Se ejecuta dentro del cálculo de precios, con la revisión sin cifrar que solo existe durante el proceso.
// Uso: REVISION=/ruta/revision.json GESTION_TOKEN=… node scripts/costes-gestion.mjs
import fs from "node:fs";
const rev = JSON.parse(fs.readFileSync(process.env.REVISION, "utf8"));
const filas = (rev.filas || []).filter((f) => f.ref && f.col != null && typeof f.coste === "number" && f.coste > 0).map((f) => [f.ref, f.col, Math.round(f.coste * 1000) / 1000]);
const fecha = new Date().toISOString().slice(0, 10);
const r = await fetch("https://zjqupowvpvhvfbgfrygr.supabase.co/functions/v1/costes", {
  method: "POST",
  headers: { "Content-Type": "application/json", "x-token": process.env.GESTION_TOKEN || "" },
  body: JSON.stringify({ fecha, filas }),
});
const t = await r.text();
if (!r.ok) { console.log(`Costes a la gestión: error ${r.status} ${t.slice(0, 200)}`); process.exit(1); }
console.log(`Costes a la gestión: ${JSON.parse(t).filas} costes guardados`);
