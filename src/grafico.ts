import { demoReport } from "./demo.ts";
const esc = (s: string): string => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
export function graficoSvg(): string {
  const r = demoReport();
  const W = 960, H = 420, base = 340, maxH = 240;
  const bw = Math.floor((W - 120) / r.panels.length);
  let bars = "";
  r.panels.forEach((p, i) => {
    const h = Math.max(2, Math.round((Math.min(p.efficiencyPct, 100) / 100) * maxH));
    const x = 70 + i * bw, y = base - h;
    const color = p.status === "offline" ? "#f87171" : p.alerts.some((a) => a.severity === "critical") ? "#fb923c"
      : p.alerts.length ? "#facc15" : "#fde047";
    bars += `<rect x="${x}" y="${y}" width="${bw - 14}" height="${h}" rx="6" fill="${color}"/>`
      + `<text x="${x + (bw - 14) / 2}" y="${y - 8}" fill="#fef9c3" font-size="13" text-anchor="middle">${p.efficiencyPct}%</text>`
      + `<text x="${x + (bw - 14) / 2}" y="${base + 22}" fill="#a8a29e" font-size="13" text-anchor="middle">${esc(p.id)}</text>`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`
    + `<rect width="${W}" height="${H}" fill="#0c0a09"/>`
    + `<text x="70" y="52" fill="#fefce8" font-family="sans-serif" font-size="26" font-weight="700">ARA 1035 — panel efficiency (%)</text>`
    + `<text x="70" y="80" fill="#a8a29e" font-family="sans-serif" font-size="15">Fictional demo plant · ${r.summary.totalCurrentW} W now · est. ${r.summary.estimatedDayKwh} kWh today · health ${r.summary.healthScore}/100</text>`
    + `<g font-family="sans-serif">${bars}</g>`
    + `<line x1="60" y1="${base}" x2="${W - 40}" y2="${base}" stroke="#44403c"/></svg>\n`;
}
