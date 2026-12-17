import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { criarServidor } from "../src/servidor.ts";
import { I18N, paginaHtml } from "../src/pagina.ts";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";

let server: Server, base: string;
before(async () => { server = criarServidor(); await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`; });
after(() => server.close());

test("health endpoint", async () => {
  assert.deepEqual(await (await fetch(base + "/api/health")).json(), { ok: true, agente: "ara1035", porta: 10350 });
});
test("demo endpoint", async () => {
  const d = await (await fetch(base + "/api/demo")).json() as any;
  assert.equal(d.report.summary.panelCount, 12);
});
test("POST /api/monitorar analyzes and rejects bad JSON input", async () => {
  const ok = await fetch(base + "/api/monitorar", { method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify({ panels: [{ id: "A", nominalW: 500, currentW: 250, tempC: 40, dirtPct: 0, status: "online" }] }) });
  assert.equal(((await ok.json()) as any).summary.efficiencyPct, 50);
  const bad = await fetch(base + "/api/monitorar", { method: "POST", body: "{}" });
  assert.equal(bad.status, 400);
});
test("page is fully trilingual: selector, dictionaries, same keys, EN default", () => {
  const html = paginaHtml();
  for (const l of ["en", "pt", "es"]) assert.ok(html.includes(`data-lang="${l}"`), l);
  assert.ok(html.includes("localStorage") && html.includes('|| "en"'));
  assert.ok(html.includes("document.documentElement.lang"));
  const keys = (o: object) => Object.keys(o).sort();
  assert.deepEqual(keys(I18N.pt), keys(I18N.en));
  assert.deepEqual(keys(I18N.es), keys(I18N.en));
  for (const l of ["en", "pt", "es"] as const) assert.ok(html.includes(I18N[l].title));
});
test("three READMEs exist and link to each other", () => {
  const root = new URL("../", import.meta.url).pathname;
  for (const f of ["README.md", "README.pt-BR.md", "README.es.md"]) assert.ok(existsSync(root + f), f);
  const en = readFileSync(root + "README.md", "utf8");
  assert.ok(en.includes("README.pt-BR.md") && en.includes("README.es.md"));
  assert.ok(readFileSync(root + "README.pt-BR.md", "utf8").includes("README.md"));
  assert.ok(readFileSync(root + "README.es.md", "utf8").includes("README.md"));
});
