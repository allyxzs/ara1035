# ARA 1035 — Monitor de Energia Solar

[English](README.md) · **Português** · [Español](README.es.md)

![demo](assets/demo.gif)

<img src="assets/logo.svg" width="96" alt="logo ARA 1035">

> Sua usina solar, painel a painel — geração, eficiência e alertas, tudo na sua máquina.

Monitor local e privado de uma usina solar: geração atual de cada painel,
eficiência e fator de capacidade, energia estimada do dia, alertas por
severidade (subgeração, superaquecimento, offline, limpeza) e ranking de
painéis. UI escura premium em vidro, acento amarelo-solar; o herói é a grade
de painéis. Interface trilíngue completa (EN padrão / PT / ES, preferência salva).

## Demo (saída real, usina fictícia)

```text
$ ./bin/ara1035 demo --lang pt
ARA 1035 Monitor de Energia Solar — demo (usina fictícia, 2026-12-17)
painéis online: 11/12 · gerando agora: 4447 W / 6600 W
eficiência / fator de capacidade: 67.38% · energia estimada do dia: 24.47 kWh · índice de saúde: 50/100
alertas: 6 (2 critical, 3 warning)
  [critical] P09 overheating: 68 °C >= 65 °C
  [critical] P11 offline: panel reports offline / 0 W
  ...
ranking por eficiência: P07 > P01 > P02 > P08 > P03 > P04 > P10 > P05 > P06 > P12 > P09 > P11
```

![print](assets/print.png)

![gráfico](assets/grafico.svg)

## Como rodar

Requer Node 22+ (type stripping nativo de TypeScript). Zero dependências.

```sh
./bin/ara1035 demo                 # demo determinística offline (--lang en|pt|es)
./bin/ara1035 monitorar exemplo/usina.json   # analisa o JSON da sua usina
./bin/ara1035 grafico > assets/grafico.svg   # gráfico SVG determinístico
./bin/ara1035 serve                # http://127.0.0.1:10350
./bin/ara1035 --version
make check                         # testes + diff do gráfico + demo + exemplo
```

JSON de entrada: `{ "equivalentSunHours": 5.5, "panels": [{ "id", "nominalW",
"currentW", "tempC", "dirtPct", "status": "online"|"offline" }] }`.
Energia estimada do dia = kW atual × horas de sol equivalentes (estimativa
transparente do instante, não previsão).

## API (só 127.0.0.1:10350)

- `GET /api/health` → `{"ok":true,"agente":"ara1035","porta":10350}`
- `GET /api/demo` → entrada e relatório da demo
- `POST /api/monitorar` com o JSON da usina → relatório completo (400 se inválido)

## Testes

`node --test tests/*.test.ts` — núcleo, regras/severidade de alertas, ranking,
validação, demo/gráfico determinísticos, endpoints HTTP e cobertura trilíngue
(mesmas chaves i18n EN/PT/ES, seletor, três READMEs linkados).

## Privacidade e limites honestos

Roda só em `127.0.0.1`, sem rede externa, sem CDN, sem telemetria, nada sai da
sua máquina. Trabalha com dados de exemplo ou números que você digita/cola —
**não há integração com inversor real** e **não substitui** o monitoramento do
fabricante/instalador nem um técnico qualificado. Os limiares de alerta
(55/65 °C, sujeira 30/50%, eficiência 15/35%) são heurísticas simples.

## Licença

MIT © 2026 allyxzs — veja [LICENSE](LICENSE).
