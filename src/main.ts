#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { analyzePlant } from "./solar.ts";
import { demoText, type Lang } from "./demo.ts";
import { graficoSvg } from "./grafico.ts";
import { serve } from "./servidor.ts";
const args = process.argv.slice(2);
const langIdx = args.indexOf("--lang");
const lang = (langIdx >= 0 ? args[langIdx + 1] : "en") as Lang;
if (!["en", "pt", "es"].includes(lang)) { console.error("--lang must be en|pt|es"); process.exit(2); }
const cmd = args.find((a, i) => !a.startsWith("--") && !(langIdx >= 0 && i === langIdx + 1)) ?? "demo";
try {
  if (args.includes("--version") || cmd === "version") console.log("ara1035 1.0.0");
  else if (cmd === "demo") process.stdout.write(demoText(lang));
  else if (cmd === "grafico") process.stdout.write(graficoSvg());
  else if (cmd === "serve") serve();
  else if (cmd === "monitorar") {
    const file = args[args.indexOf("monitorar") + 1];
    if (!file) { console.error("usage: ara1035 monitorar <file.json>"); process.exit(2); }
    console.log(JSON.stringify(analyzePlant(JSON.parse(readFileSync(file, "utf8"))), null, 2));
  } else { console.error(`unknown command: ${cmd}\nusage: ara1035 [demo|monitorar <file.json>|grafico|serve|--version] [--lang en|pt|es]`); process.exit(2); }
} catch (e) { console.error(e instanceof Error ? e.message : String(e)); process.exit(1); }
