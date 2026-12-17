import { createServer, type Server } from "node:http";
import { analyzePlant } from "./solar.ts";
import { DEMO_INPUT, demoReport } from "./demo.ts";
import { paginaHtml } from "./pagina.ts";
export const PORT = 10350;
function json(res: import("node:http").ServerResponse, code: number, body: unknown): void {
  res.writeHead(code, { "content-type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(body));
}
export function criarServidor(): Server {
  return createServer((req, res) => {
    const url = new URL(req.url ?? "/", "http://127.0.0.1");
    if (req.method === "GET" && url.pathname === "/") {
      res.writeHead(200, { "content-type": "text/html; charset=utf-8" }); res.end(paginaHtml()); return;
    }
    if (req.method === "GET" && url.pathname === "/api/health") return json(res, 200, { ok: true, agente: "ara1035", porta: PORT });
    if (req.method === "GET" && url.pathname === "/api/demo") return json(res, 200, { input: DEMO_INPUT, report: demoReport() });
    if (req.method === "POST" && url.pathname === "/api/monitorar") {
      let body = "";
      req.on("data", (c) => { body += c; if (body.length > 1_000_000) req.destroy(); });
      req.on("end", () => {
        try { json(res, 200, analyzePlant(JSON.parse(body))); }
        catch (e) { json(res, 400, { error: e instanceof Error ? e.message : String(e) }); }
      });
      return;
    }
    json(res, 404, { error: "not found" });
  });
}
export function serve(port = PORT): Server {
  const s = criarServidor();
  s.listen(port, "127.0.0.1", () => console.log(`ARA 1035 Solar Energy Monitor at http://127.0.0.1:${port}`));
  return s;
}
