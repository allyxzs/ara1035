# ARA 1035 — Monitor de Energía Solar

[English](README.md) · [Português](README.pt-BR.md) · **Español**

![demo](assets/demo.gif)

<img src="assets/logo.svg" width="96" alt="logo ARA 1035">

> Tu planta solar, panel a panel: generación, eficiencia y alertas, todo en tu máquina.

Monitor local y privado de una planta solar: generación actual de cada panel,
eficiencia y factor de capacidad, energía estimada del día, alertas por
severidad (baja generación, sobrecalentamiento, sin conexión, limpieza) y
clasificación de paneles. UI oscura premium de vidrio, acento amarillo solar;
el héroe es la cuadrícula de paneles. Interfaz trilingüe completa (EN por
defecto / PT / ES, preferencia guardada).

## Demo (salida real, planta ficticia)

```text
$ ./bin/ara1035 demo --lang es
ARA 1035 Monitor de Energía Solar — demo (planta ficticia, 2026-12-17)
paneles en línea: 11/12 · generando ahora: 4447 W / 6600 W
eficiencia / factor de capacidad: 67.38% · energía estimada del día: 24.47 kWh · índice de salud: 50/100
alertas: 6 (2 critical, 3 warning)
  [critical] P09 overheating: 68 °C >= 65 °C
  [critical] P11 offline: panel reports offline / 0 W
  ...
clasificación por eficiencia: P07 > P01 > P02 > P08 > P03 > P04 > P10 > P05 > P06 > P12 > P09 > P11
```

![print](assets/print.png)

![gráfico](assets/grafico.svg)

## Cómo ejecutarlo

Requiere Node 22+ (type stripping nativo de TypeScript). Cero dependencias.

```sh
./bin/ara1035 demo                 # demo determinística sin conexión (--lang en|pt|es)
./bin/ara1035 monitorar exemplo/usina.json   # analiza el JSON de tu planta
./bin/ara1035 grafico > assets/grafico.svg   # gráfico SVG determinístico
./bin/ara1035 serve                # http://127.0.0.1:10350
./bin/ara1035 --version
make check                         # pruebas + diff del gráfico + demo + ejemplo
```

JSON de entrada: `{ "equivalentSunHours": 5.5, "panels": [{ "id", "nominalW",
"currentW", "tempC", "dirtPct", "status": "online"|"offline" }] }`.
Energía estimada del día = kW actual × horas de sol equivalentes (estimación
transparente del instante, no un pronóstico).

## API (solo 127.0.0.1:10350)

- `GET /api/health` → `{"ok":true,"agente":"ara1035","porta":10350}`
- `GET /api/demo` → entrada e informe de la demo
- `POST /api/monitorar` con el JSON de la planta → informe completo (400 si es inválido)

## Pruebas

`node --test tests/*.test.ts` — núcleo, reglas/severidad de alertas,
clasificación, validación, demo/gráfico determinísticos, endpoints HTTP y
cobertura trilingüe (mismas claves i18n EN/PT/ES, selector, tres READMEs enlazados).

## Privacidad y límites honestos

Funciona solo en `127.0.0.1`, sin red externa, sin CDN, sin telemetría, nada
sale de tu máquina. Trabaja con datos de ejemplo o números que escribes/pegas:
**no hay integración con un inversor real** y **no sustituye** el monitoreo del
fabricante/instalador ni a un técnico cualificado. Los umbrales de alerta
(55/65 °C, suciedad 30/50%, eficiencia 15/35%) son heurísticas simples.

## Licencia

MIT © 2026 allyxzs — ver [LICENSE](LICENSE).
