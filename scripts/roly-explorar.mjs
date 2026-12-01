// Diagnóstico de la descarga del catálogo de Roly y Stamina (solo lectura).
// Enseña el estado de la respuesta y el principio y el final del texto, ocultando precios y el token.
import { writeFileSync, mkdirSync } from "node:fs";
const BASE = "https://clientsws.gorfactory.es:2096";
const OUT = [];
const ocultar = t => String(t).replace(/eyJ[\w-]+\.[\w-]+\.[\w-]+/g, "(token)").replace(/("[^"]*(price|precio|tarifa|cost|discount|descuento)[^"]*"\s*:\s*)("[^"]*"|[-\d.eE]+)/gi, "$1(oculto)");
const log = (...a) => { const t = ocultar(a.map(x => typeof x === "string" ? x : JSON.stringify(x)).join(" ")); OUT.push(t); console.log(t.slice(0, 400)); };
process.on("exit", () => { mkdirSync("diagnostico", { recursive: true }); writeFileSync("diagnostico/roly.txt", OUT.join("\n")); });
const user = process.env.ROLY_USER, pass = process.env.ROLY_PASSWORD;
const lr = await fetch(BASE + "/api/v1.1/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username: user, password: pass }) });
const lt = await lr.text(); let token; try { token = JSON.parse(lt).token; } catch {}
log("Login:", lr.status, token ? "con token" : "SIN token: " + lt.slice(0, 200));
if (!token) process.exit(0);
const H = { headers: { Authorization: "Bearer " + token, Accept: "application/json" } };
for (const brand of ["roly", "stamina"]) {
  for (const path of [`/api/v1.1/item/getcatalog?lang=es-ES&brand=${brand}`, `/api/v1/item/getcatalog?lang=es-ES&brand=${brand}`, `/api/v1/model/get?lang=es-ES&brand=${brand}`, `/api/v1.1/model/get?lang=es-ES&brand=${brand}`]) {
    const t0 = Date.now();
    let r, t;
    try { r = await fetch(BASE + path, H); t = await r.text(); } catch (e) { log("==", path, "ERROR", e.message, e.cause?.code || ""); continue; }
    const s = Date.now() - t0;
    log("\n==", path.replace(/\?.*brand=/, " · "), "->", r.status, r.headers.get("content-type"), "bytes:", t.length, "ms:", s);
    log("INICIO:", JSON.stringify(t.slice(0, 300)));
    log("FINAL:", JSON.stringify(t.slice(-200)));
    try { const j = JSON.parse(t); log("JSON válido. Claves:", Object.keys(j).join(","), "| elementos:", (j.item || j.models || j.items || []).length); }
    catch (e) {
      log("JSON NO válido:", e.message);
      const bom = t.charCodeAt(0); log("Primer carácter (código):", bom, "| segundo:", t.charCodeAt(1));
      try { const j = JSON.parse(t.replace(/^﻿/, "").trim()); log("Con limpieza del principio SÍ se lee. Elementos:", (j.item || j.models || []).length); } catch (e2) { log("Con limpieza tampoco:", e2.message); }
      const m = e.message.match(/position (\d+)/); if (m) { const p = +m[1]; log("Alrededor del error:", JSON.stringify(t.slice(Math.max(0, p - 120), p + 120))); }
    }
  }
}
