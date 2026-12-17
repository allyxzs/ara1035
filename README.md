# ARA 1035 — Solar Energy Monitor

**English** · [Português](README.pt-BR.md) · [Español](README.es.md)

![demo](assets/demo.gif)

<img src="assets/logo.svg" width="96" alt="ARA 1035 logo">

> Your solar plant, panel by panel — generation, efficiency and alerts, entirely on your machine.

A local, private monitor for a solar plant: every panel's current generation,
efficiency and capacity factor, estimated energy for the day, severity-ranked
alerts (undergeneration, overheating, offline, cleaning) and a panel ranking.
Dark premium glass UI with a solar-yellow accent; the hero is the panel grid
itself. Interface fully trilingual (EN default / PT / ES, preference saved).

## Demo (real output, fictional plant)

```text
$ ./bin/ara1035 demo
ARA 1035 Solar Energy Monitor — demo (fictional plant, 2026-12-17)
panels online: 11/12 · generating now: 4447 W / 6600 W
efficiency / capacity factor: 67.38% · estimated energy today: 24.47 kWh · health score: 50/100
alerts: 6 (2 critical, 3 warning)
  [critical] P09 overheating: 68 °C >= 65 °C
  [critical] P11 offline: panel reports offline / 0 W
  ...
ranking by efficiency: P07 > P01 > P02 > P08 > P03 > P04 > P10 > P05 > P06 > P12 > P09 > P11
```

![print](assets/print.png)

![chart](assets/grafico.svg)

## Run it

Requires Node 22+ (native TypeScript type stripping). Zero dependencies.

```sh
./bin/ara1035 demo                 # deterministic offline demo (--lang en|pt|es)
./bin/ara1035 monitorar exemplo/usina.json   # analyze your plant JSON
./bin/ara1035 grafico > assets/grafico.svg   # deterministic SVG chart
./bin/ara1035 serve                # http://127.0.0.1:10350
./bin/ara1035 --version
make check                         # tests + chart diff + demo + example
```

Input JSON: `{ "equivalentSunHours": 5.5, "panels": [{ "id", "nominalW",
"currentW", "tempC", "dirtPct", "status": "online"|"offline" }] }`.
Estimated daily energy = current kW × equivalent sun hours (a transparent
snapshot estimate, not a forecast).

## API (127.0.0.1:10350 only)

- `GET /api/health` → `{"ok":true,"agente":"ara1035","porta":10350}`
- `GET /api/demo` → demo input + report
- `POST /api/monitorar` with the plant JSON → full report (400 on invalid input)

## Tests

`node --test tests/*.test.ts` — core math, alert rules/severity, ranking,
validation, deterministic demo/chart, HTTP endpoints, and trilingual coverage
(same i18n keys in EN/PT/ES, selector, three linked READMEs).

## Privacy & honest limits

Runs only on `127.0.0.1`, no external network, no CDN, no telemetry, nothing
leaves your machine. It works on sample data or numbers you type/paste — there
is **no integration with a real inverter**, and it does **not** replace the
manufacturer/installer monitoring or a qualified technician. Alert thresholds
(55/65 °C, dirt 30/50%, efficiency 15/35%) are simple heuristics.

## License

MIT © 2026 allyxzs — see [LICENSE](LICENSE).
