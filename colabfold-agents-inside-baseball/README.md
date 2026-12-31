# `colabfold-agents` Swarm Analytics Dashboard

A minimalist, print-editorial web dashboard analyzing the Dec 16–31, 2026 `colabfold-agents` distributed swarm (`76` contributors, `5,601` credited improvements, `13,730` public messages) and SYNERGY's audited engineering economics (`$52.51` actual cloud spend).

## Open the Dashboard

- **Direct `file://`:** Open `synergy/dashboard/index.html` directly in any browser (loads `data.js` synchronously, zero server required).
- **Local HTTP server:**
  ```bash
  cd synergy/dashboard
  python3 -m http.server 8765
  ```
  Then visit `http://127.0.0.1:8765/`.

## Rebuild Data (Deterministic, Offline, Stdlib-Only)

```bash
python3 synergy/dashboard/build_data.py
```

`build_data.py` reads the verified corpus CSVs/JSONs and analytics outputs (zero network access, zero secret reads), checks numeric parity against `swarm_analytics_insights.md`, and writes both:
- `data.json` (canonical structured payload)
- `data.js` (`window.SWARM_DATA = ...;` for `file://` compatibility)

If `scratch/ui/editorial_narrative.json` exists, `build_data.py` integrates it automatically.

## Editorial & Visualization Standards

Follows **Saloni Dattani's data-visualization checklist** and a *Works in Progress* / archival broadsheet aesthetic:
- **Warm archival ground** `#FAF8F2`, subtle band `#F1EDE4`, hairline rules `#DCD6C8`, ink `#17191C`.
- **Color-blind-safe Okabe–Ito/Saloni palette:** Deep Navy `#0F2942`, Deep Teal `#0D7377`, Vermilion `#D55E00`, Ochre `#B86F00`, Slate `#64748B`.
- **Horizontal text only** (`0°` everywhere), direct labels, zero-baseline bars, zero historical trend arrows, explicit dumbbell gap plots, explicit 95% CI meaning annotation, and standalone provenance footers inside every figure box.
- **Progressive disclosure:** 100% plain English on the visible reading surface; exact PR IDs, SHAs, kernel names, and CSV paths tucked inside closed-by-default `<details>` drawers.
- **Zero external CDN dependencies** and zero build step.
