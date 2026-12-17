import { test } from "node:test";
import assert from "node:assert/strict";
import { analyzePlant, validatePlant } from "../src/solar.ts";
import { demoReport, demoText } from "../src/demo.ts";
import { graficoSvg } from "../src/grafico.ts";

test("efficiency, capacity factor and day estimate", () => {
  const r = analyzePlant({ equivalentSunHours: 5, panels: [{ id: "A", nominalW: 500, currentW: 400, tempC: 40, dirtPct: 5, status: "online" }] });
  assert.equal(r.panels[0].efficiencyPct, 80);
  assert.equal(r.panels[0].capacityFactorPct, 80);
  assert.equal(r.panels[0].estimatedDayKwh, 2);
  assert.equal(r.summary.healthScore, 100);
});
test("alerts: offline, overheating, cleaning, undergeneration with severity order", () => {
  const r = demoReport();
  const kinds = new Set(r.alerts.map((a) => a.kind));
  assert.deepEqual([...kinds].sort(), ["cleaning", "offline", "overheating", "undergeneration"]);
  assert.equal(r.alerts[0].severity, "critical");
  assert.ok(r.summary.criticalAlerts >= 2 && r.summary.warningAlerts >= 1);
});
test("ranking by efficiency and summary totals", () => {
  const r = demoReport();
  assert.equal(r.ranking[0], "P07");
  assert.equal(r.ranking[r.ranking.length - 1], "P11");
  assert.equal(r.summary.panelCount, 12);
  assert.equal(r.summary.onlineCount, 11);
  assert.equal(r.summary.totalNominalW, 6600);
});
test("validation rejects bad input", () => {
  assert.throws(() => validatePlant({ panels: [] }), /non-empty/);
  assert.throws(() => validatePlant({ panels: [{ id: "A", nominalW: 0, currentW: 0, tempC: 1, dirtPct: 0 }] }), /nominalW/);
  assert.throws(() => validatePlant({ panels: [
    { id: "A", nominalW: 1, currentW: 0, tempC: 1, dirtPct: 0 },
    { id: "A", nominalW: 1, currentW: 0, tempC: 1, dirtPct: 0 }] }), /duplicate/);
  assert.throws(() => validatePlant({ panels: [{ id: "A", nominalW: 1, currentW: 0, tempC: 1, dirtPct: 101 }] }), /dirtPct/);
});
test("demo is deterministic and trilingual", () => {
  assert.equal(demoText("en"), demoText("en"));
  assert.match(demoText("en"), /Solar Energy Monitor/);
  assert.match(demoText("pt"), /Monitor de Energia Solar/);
  assert.match(demoText("es"), /Monitor de Energía Solar/);
});
test("grafico is deterministic SVG with every panel", () => {
  const svg = graficoSvg();
  assert.equal(svg, graficoSvg());
  for (const id of ["P01", "P11", "P12"]) assert.ok(svg.includes(id));
});
