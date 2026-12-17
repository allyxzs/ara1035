// ARA 1035 Solar Energy Monitor — testable core (pure, no I/O).
export type PanelStatus = "online" | "offline";
export interface PanelInput { id: string; nominalW: number; currentW: number; tempC: number; dirtPct: number; status: PanelStatus; }
export interface PlantInput { panels: PanelInput[]; equivalentSunHours?: number; }
export type Severity = "critical" | "warning" | "info";
export interface Alert { panelId: string; kind: "offline" | "overheating" | "cleaning" | "undergeneration"; severity: Severity; detail: string; }
export interface PanelReport extends PanelInput {
  efficiencyPct: number; capacityFactorPct: number; estimatedDayKwh: number; alerts: Alert[];
}
export interface PlantReport {
  panels: PanelReport[]; ranking: string[]; alerts: Alert[];
  summary: { panelCount: number; onlineCount: number; totalNominalW: number; totalCurrentW: number;
    efficiencyPct: number; capacityFactorPct: number; estimatedDayKwh: number;
    equivalentSunHours: number; healthScore: number; criticalAlerts: number; warningAlerts: number; };
}
const r2 = (n: number): number => Math.round(n * 100) / 100;

export function validatePlant(input: unknown): PlantInput {
  if (!input || typeof input !== "object") throw new Error("input must be an object with panels[]");
  const p = input as Record<string, unknown>;
  if (!Array.isArray(p.panels) || p.panels.length === 0) throw new Error("panels must be a non-empty array");
  const seen = new Set<string>();
  const panels: PanelInput[] = p.panels.map((raw, i) => {
    if (!raw || typeof raw !== "object") throw new Error(`panels[${i}] must be an object`);
    const q = raw as Record<string, unknown>;
    const id = String(q.id ?? "");
    if (!id) throw new Error(`panels[${i}].id is required`);
    if (seen.has(id)) throw new Error(`duplicate panel id: ${id}`);
    seen.add(id);
    const num = (k: string): number => {
      const v = Number(q[k]);
      if (!Number.isFinite(v)) throw new Error(`panels[${i}].${k} must be a number`);
      return v;
    };
    const nominalW = num("nominalW"), currentW = num("currentW"), tempC = num("tempC"), dirtPct = num("dirtPct");
    if (nominalW <= 0) throw new Error(`panels[${i}].nominalW must be > 0`);
    if (currentW < 0) throw new Error(`panels[${i}].currentW must be >= 0`);
    if (dirtPct < 0 || dirtPct > 100) throw new Error(`panels[${i}].dirtPct must be 0..100`);
    const status = q.status === undefined ? "online" : q.status;
    if (status !== "online" && status !== "offline") throw new Error(`panels[${i}].status must be online|offline`);
    return { id, nominalW, currentW: status === "offline" ? 0 : currentW, tempC, dirtPct, status };
  });
  const hours = p.equivalentSunHours === undefined ? 5.5 : Number(p.equivalentSunHours);
  if (!Number.isFinite(hours) || hours <= 0 || hours > 24) throw new Error("equivalentSunHours must be in (0,24]");
  return { panels, equivalentSunHours: hours };
}

export function panelAlerts(p: PanelInput, efficiencyPct: number): Alert[] {
  const out: Alert[] = [];
  if (p.status === "offline") out.push({ panelId: p.id, kind: "offline", severity: "critical", detail: "panel reports offline / 0 W" });
  if (p.tempC >= 65) out.push({ panelId: p.id, kind: "overheating", severity: "critical", detail: `${p.tempC} °C >= 65 °C` });
  else if (p.tempC >= 55) out.push({ panelId: p.id, kind: "overheating", severity: "warning", detail: `${p.tempC} °C >= 55 °C` });
  if (p.dirtPct >= 50) out.push({ panelId: p.id, kind: "cleaning", severity: "warning", detail: `dirt ${p.dirtPct}% >= 50% — clean soon` });
  else if (p.dirtPct >= 30) out.push({ panelId: p.id, kind: "cleaning", severity: "info", detail: `dirt ${p.dirtPct}% >= 30% — schedule cleaning` });
  if (p.status === "online" && efficiencyPct < 15) out.push({ panelId: p.id, kind: "undergeneration", severity: "critical", detail: `efficiency ${efficiencyPct}% < 15%` });
  else if (p.status === "online" && efficiencyPct < 35) out.push({ panelId: p.id, kind: "undergeneration", severity: "warning", detail: `efficiency ${efficiencyPct}% < 35%` });
  return out;
}

export function analyzePlant(raw: unknown): PlantReport {
  const input = validatePlant(raw);
  const hours = input.equivalentSunHours ?? 5.5;
  const panels: PanelReport[] = input.panels.map((p) => {
    const eff = r2((p.currentW / p.nominalW) * 100);
    return { ...p, efficiencyPct: eff, capacityFactorPct: eff,
      estimatedDayKwh: r2((p.currentW / 1000) * hours), alerts: panelAlerts(p, eff) };
  });
  const sevRank: Record<Severity, number> = { critical: 0, warning: 1, info: 2 };
  const alerts = panels.flatMap((p) => p.alerts)
    .sort((a, b) => sevRank[a.severity] - sevRank[b.severity] || a.panelId.localeCompare(b.panelId) || a.kind.localeCompare(b.kind));
  const totalNominalW = panels.reduce((s, p) => s + p.nominalW, 0);
  const totalCurrentW = panels.reduce((s, p) => s + p.currentW, 0);
  const eff = r2((totalCurrentW / totalNominalW) * 100);
  const critical = alerts.filter((a) => a.severity === "critical").length;
  const warning = alerts.filter((a) => a.severity === "warning").length;
  const info = alerts.filter((a) => a.severity === "info").length;
  return {
    panels,
    ranking: [...panels].sort((a, b) => b.efficiencyPct - a.efficiencyPct || a.id.localeCompare(b.id)).map((p) => p.id),
    alerts,
    summary: {
      panelCount: panels.length, onlineCount: panels.filter((p) => p.status === "online").length,
      totalNominalW, totalCurrentW, efficiencyPct: eff, capacityFactorPct: eff,
      estimatedDayKwh: r2(panels.reduce((s, p) => s + p.estimatedDayKwh, 0)),
      equivalentSunHours: hours,
      healthScore: Math.max(0, 100 - critical * 15 - warning * 6 - info * 2),
      criticalAlerts: critical, warningAlerts: warning,
    },
  };
}
