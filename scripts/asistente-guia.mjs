// Convierte la guía textil (exportada en markdown del documento «Guía textil de Ramstex») en data/guia-textil.json,
// que el asistente de la web lee por temas. Uso: node scripts/asistente-guia.mjs
import fs from "node:fs";
const SRC = "supabase/functions/asistente/guia-textil.md", OUT = "data/guia-textil.json";
const K = { "Fibras y composiciones": "fibras", "Tejidos": "tejidos", "Gramaje": "gramaje", "Calidad de fabricación": "calidad", "Cortes y tallaje": "tallas",
  "Tejido y técnica de marcaje": "marcaje", "Colores y tintes": "colores", "Recomendaciones por uso": "usos", "Cuidados y durabilidad": "cuidados",
  "Certificaciones y sostenibilidad": "certificados", "Nuestro catálogo en cifras y top ventas": "top_ventas", "Respuestas modelo": "respuestas" };
const EXTRA = { top_ventas: "Gramaje mediano en el catálogo (y la mitad central de los modelos): camisas 125 g (115-140), camisetas deportivas 140 g (130-150), camisetas 165 g (150-185), polos 200 g (180-215), delantales 215 g (195-280), pantalones 250 g (210-280), chaquetas 260 g (180-300), sudaderas 280 g (280-300), bolsas 310 g (200-380)." };
const parts = fs.readFileSync(SRC, "utf8").split(/^## +(.+)$/m), G = {};
for (let i = 1; i < parts.length; i += 2) {
  const k = K[parts[i].trim()]; if (!k) continue;
  let b = parts[i + 1].replace(/^.*(embedded|\[widget|placeholder).*$\n?/gim, "").replace(/\n{3,}/g, "\n\n").trim();
  if (EXTRA[k]) b = b.replace(/\n\n/, "\n\n" + EXTRA[k] + "\n\n");
  G[k] = b;
}
const falta = Object.values(K).filter((k) => !G[k]); if (falta.length) throw new Error("Faltan temas: " + falta);
fs.writeFileSync(OUT, JSON.stringify(G));
console.log(OUT, Object.keys(G).length, "temas");
