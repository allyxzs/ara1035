import { analyzePlant, type PlantInput, type PlantReport } from "./solar.ts";
// Fixed fictional plant — deterministic, offline. Reference: 2026-12-17 noon snapshot.
export const DEMO_INPUT: PlantInput = {
  equivalentSunHours: 5.5,
  panels: [
    { id: "P01", nominalW: 550, currentW: 492, tempC: 41, dirtPct: 6, status: "online" },
    { id: "P02", nominalW: 550, currentW: 481, tempC: 42, dirtPct: 8, status: "online" },
    { id: "P03", nominalW: 550, currentW: 468, tempC: 44, dirtPct: 12, status: "online" },
    { id: "P04", nominalW: 550, currentW: 455, tempC: 46, dirtPct: 15, status: "online" },
    { id: "P05", nominalW: 550, currentW: 390, tempC: 57, dirtPct: 22, status: "online" },
    { id: "P06", nominalW: 550, currentW: 310, tempC: 49, dirtPct: 38, status: "online" },
    { id: "P07", nominalW: 550, currentW: 502, tempC: 40, dirtPct: 4, status: "online" },
    { id: "P08", nominalW: 550, currentW: 476, tempC: 43, dirtPct: 9, status: "online" },
    { id: "P09", nominalW: 550, currentW: 170, tempC: 68, dirtPct: 18, status: "online" },
    { id: "P10", nominalW: 550, currentW: 444, tempC: 45, dirtPct: 14, status: "online" },
    { id: "P11", nominalW: 550, currentW: 0, tempC: 31, dirtPct: 10, status: "offline" },
    { id: "P12", nominalW: 550, currentW: 259, tempC: 47, dirtPct: 55, status: "online" },
  ],
};
export function demoReport(): PlantReport { return analyzePlant(DEMO_INPUT); }
export type Lang = "en" | "pt" | "es";
export const LABELS: Record<Lang, Record<string, string>> = {
  en: { title: "ARA 1035 Solar Energy Monitor — demo (fictional plant, 2026-12-17)", panels: "panels online", now: "generating now", eff: "efficiency / capacity factor", day: "estimated energy today", health: "health score", alerts: "alerts", ranking: "ranking by efficiency" },
  pt: { title: "ARA 1035 Monitor de Energia Solar — demo (usina fictícia, 2026-12-17)", panels: "painéis online", now: "gerando agora", eff: "eficiência / fator de capacidade", day: "energia estimada do dia", health: "índice de saúde", alerts: "alertas", ranking: "ranking por eficiência" },
  es: { title: "ARA 1035 Monitor de Energía Solar — demo (planta ficticia, 2026-12-17)", panels: "paneles en línea", now: "generando ahora", eff: "eficiencia / factor de capacidad", day: "energía estimada del día", health: "índice de salud", alerts: "alertas", ranking: "clasificación por eficiencia" },
};
export function demoText(lang: Lang = "en"): string {
  const r = demoReport(), s = r.summary, L = LABELS[lang];
  const lines = [L.title,
    `${L.panels}: ${s.onlineCount}/${s.panelCount} · ${L.now}: ${s.totalCurrentW} W / ${s.totalNominalW} W`,
    `${L.eff}: ${s.efficiencyPct}% · ${L.day}: ${s.estimatedDayKwh} kWh · ${L.health}: ${s.healthScore}/100`,
    `${L.alerts}: ${r.alerts.length} (${s.criticalAlerts} critical, ${s.warningAlerts} warning)`];
  for (const a of r.alerts) lines.push(`  [${a.severity}] ${a.panelId} ${a.kind}: ${a.detail}`);
  lines.push(`${L.ranking}: ${r.ranking.join(" > ")}`);
  return lines.join("\n") + "\n";
}
