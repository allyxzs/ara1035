export const I18N = {
  en: { title: "Solar Energy Monitor", sub: "Panel-by-panel generation, efficiency and alerts — local and private.", now: "Generating now", eff: "Efficiency / capacity factor", day: "Estimated energy today", health: "Health score", online: "Panels online", grid: "Panel grid", alerts: "Alerts", ranking: "Ranking by efficiency", analyze: "Analyze my plant (JSON)", run: "Monitor", hint: "Paste panels with id, nominalW, currentW, tempC, dirtPct, status. Example data only — no real inverter is contacted.", temp: "°C", dirt: "dirt", offline: "offline", noAlerts: "No alerts. The plant looks healthy.", error: "Could not analyze: ", footer: "ARA 1035 · runs only on 127.0.0.1 · sample/user-entered data, not a substitute for the manufacturer/installer monitoring." },
  pt: { title: "Monitor de Energia Solar", sub: "Geração, eficiência e alertas painel a painel — local e privado.", now: "Gerando agora", eff: "Eficiência / fator de capacidade", day: "Energia estimada do dia", health: "Índice de saúde", online: "Painéis online", grid: "Grade de painéis", alerts: "Alertas", ranking: "Ranking por eficiência", analyze: "Analisar minha usina (JSON)", run: "Monitorar", hint: "Cole painéis com id, nominalW, currentW, tempC, dirtPct, status. Só dados de exemplo — nenhum inversor real é contatado.", temp: "°C", dirt: "sujeira", offline: "offline", noAlerts: "Sem alertas. A usina parece saudável.", error: "Não foi possível analisar: ", footer: "ARA 1035 · roda só em 127.0.0.1 · dados de exemplo/inseridos pelo usuário, não substitui o monitoramento do fabricante/instalador." },
  es: { title: "Monitor de Energía Solar", sub: "Generación, eficiencia y alertas panel a panel — local y privado.", now: "Generando ahora", eff: "Eficiencia / factor de capacidad", day: "Energía estimada del día", health: "Índice de salud", online: "Paneles en línea", grid: "Cuadrícula de paneles", alerts: "Alertas", ranking: "Clasificación por eficiencia", analyze: "Analizar mi planta (JSON)", run: "Monitorear", hint: "Pega paneles con id, nominalW, currentW, tempC, dirtPct, status. Solo datos de ejemplo: no se contacta ningún inversor real.", temp: "°C", dirt: "suciedad", offline: "sin conexión", noAlerts: "Sin alertas. La planta se ve saludable.", error: "No se pudo analizar: ", footer: "ARA 1035 · funciona solo en 127.0.0.1 · datos de ejemplo/ingresados por el usuario, no sustituye el monitoreo del fabricante/instalador." },
} as const;

export function paginaHtml(): string {
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>ARA 1035 Solar Energy Monitor</title>
<style>
*{box-sizing:border-box}body{margin:0;font-family:system-ui,sans-serif;background:radial-gradient(900px 500px at 85% -10%,#713f12,#0c0a09 60%);color:#fefce8}
.wrap{max-width:1100px;margin:auto;padding:22px}
header{display:flex;flex-wrap:wrap;gap:14px;align-items:center;justify-content:space-between}
h1{margin:0;font-size:clamp(26px,5vw,42px)} .sub{color:#d6d3d1}
.lang{display:flex;gap:6px}.lang button{background:#292524;color:#fef9c3;border:1px solid #57534e;border-radius:999px;padding:7px 14px;cursor:pointer}
.lang button.on{background:#facc15;color:#1c1917;font-weight:700}
.kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;margin:20px 0}
.card{background:rgba(41,37,36,.55);backdrop-filter:blur(10px);border:1px solid rgba(250,204,21,.25);border-radius:18px;padding:16px}
.big{font-size:34px;font-weight:800;color:#fde047}.lbl{color:#d6d3d1;font-size:13px}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px}
.panel{border-radius:14px;padding:12px;background:linear-gradient(160deg,#1e3a5f,#0f172a);border:1px solid #334155;position:relative;overflow:hidden}
.panel:before{content:"";position:absolute;inset:0;background:repeating-linear-gradient(90deg,transparent 0 34px,rgba(147,197,253,.18) 34px 35px),repeating-linear-gradient(0deg,transparent 0 26px,rgba(147,197,253,.18) 26px 27px)}
.panel>*{position:relative}.panel .w{font-size:24px;font-weight:800;color:#fef08a}
.panel.bad{border-color:#f87171}.panel.warn{border-color:#facc15}.badge{font-size:11px;border-radius:999px;padding:2px 8px;background:#451a03;color:#fdba74}
textarea{width:100%;min-height:130px;background:#1c1917;color:#fefce8;border:1px solid #57534e;border-radius:12px;padding:10px}
button.run{background:#facc15;border:0;border-radius:999px;padding:10px 22px;font-weight:800;cursor:pointer;margin-top:10px}
li{margin:6px 0}.crit{color:#fca5a5}.warnT{color:#fde047}footer{color:#a8a29e;font-size:13px;margin:24px 0}
</style></head><body><div class="wrap">
<header><div><h1 id="t-title"></h1><div class="sub" id="t-sub"></div></div>
<nav class="lang" aria-label="Language"><button data-lang="en">EN</button><button data-lang="pt">PT</button><button data-lang="es">ES</button></nav></header>
<section class="kpis" id="kpis"></section>
<h2 id="t-grid"></h2><section class="grid" id="grid"></section>
<h2 id="t-alerts"></h2><ul id="alerts"></ul>
<h2 id="t-ranking"></h2><p id="ranking"></p>
<h2 id="t-analyze"></h2><p class="sub" id="t-hint"></p>
<textarea id="input" spellcheck="false"></textarea><br><button class="run" id="run"></button>
<p id="msg" role="status"></p><footer id="t-footer"></footer></div>
<script>
const I18N = ${JSON.stringify(I18N)};
let lang = localStorage.getItem("ara1035-lang") || "en";
if (!I18N[lang]) lang = "en";
let report = null;
function t(k){ return I18N[lang][k]; }
function render(){
  document.documentElement.lang = lang === "pt" ? "pt-BR" : lang;
  document.title = "ARA 1035 — " + t("title");
  for (const k of ["title","sub","grid","alerts","ranking","analyze","hint","footer"])
    document.getElementById("t-"+k).textContent = t(k);
  document.getElementById("run").textContent = t("run");
  document.querySelectorAll(".lang button").forEach(b => b.classList.toggle("on", b.dataset.lang === lang));
  if (!report) return;
  const s = report.summary;
  const kpi = [[t("now"), s.totalCurrentW + " W"],[t("eff"), s.efficiencyPct + "%"],[t("day"), s.estimatedDayKwh + " kWh"],[t("health"), s.healthScore + "/100"],[t("online"), s.onlineCount + "/" + s.panelCount]];
  document.getElementById("kpis").innerHTML = kpi.map(([l,v]) => '<div class="card"><div class="big">'+v+'</div><div class="lbl">'+l+'</div></div>').join("");
  document.getElementById("grid").innerHTML = report.panels.map(p => {
    const cls = p.alerts.some(a=>a.severity==="critical") ? "bad" : p.alerts.length ? "warn" : "";
    const badges = p.alerts.map(a=>'<span class="badge">'+a.kind+'</span>').join(" ");
    return '<article class="panel '+cls+'"><b>'+p.id+'</b> '+(p.status==="offline"?'<span class="badge">'+t("offline")+'</span>':"")
      +'<div class="w">'+p.currentW+' W</div><div>'+p.efficiencyPct+'% · '+p.tempC+t("temp")+' · '+t("dirt")+' '+p.dirtPct+'%</div><div>'+badges+'</div></article>';
  }).join("");
  document.getElementById("alerts").innerHTML = report.alerts.length
    ? report.alerts.map(a=>'<li class="'+(a.severity==="critical"?"crit":"warnT")+'">['+a.severity+'] '+a.panelId+' '+a.kind+': '+a.detail+'</li>').join("")
    : "<li>"+t("noAlerts")+"</li>";
  document.getElementById("ranking").textContent = report.ranking.join(" > ");
}
document.querySelectorAll(".lang button").forEach(b => b.onclick = () => {
  lang = b.dataset.lang; localStorage.setItem("ara1035-lang", lang); render();
});
document.getElementById("run").onclick = async () => {
  try {
    const res = await fetch("/api/monitorar", {method:"POST", headers:{"content-type":"application/json"}, body: document.getElementById("input").value});
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || res.status);
    report = data; document.getElementById("msg").textContent = ""; render();
  } catch (e) { document.getElementById("msg").textContent = t("error") + e.message; }
};
fetch("/api/demo").then(r => r.json()).then(d => {
  report = d.report;
  document.getElementById("input").value = JSON.stringify(d.input, null, 2);
  render();
});
render();
</script></body></html>\n`;
}
