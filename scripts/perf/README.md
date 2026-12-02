# Medição local KAN-136 / KAN-137

```bash
# API local no ar (seed geográfica aplicada)
LABEL=antes BASE_URL=http://127.0.0.1:3000 ./scripts/perf/medir-kan-134.sh
# … aplicar mudanças …
LABEL=depois BASE_URL=http://127.0.0.1:3000 ./scripts/perf/medir-kan-134.sh
```

Saídas em `scripts/perf/out/` (latência p50/p95 e bytes/cabeçalhos).
A meta p95 ≤ 700 ms do AC-O1 só se confirma no HML (piso de rede ≈ 310 ms).
