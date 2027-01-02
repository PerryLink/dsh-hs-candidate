# Screenshot Storyboard — `dsh-hs-candidate`

## Existing Visual Assets (Preserved)

| Asset Path | Role | Status |
| --- | --- | --- |
| `docs/assets/dsh-hs-candidate-tool-card-2026-12-13.png` | Primary README tool-card showcase | Preserved |
| `docs/assets/dsh-hs-candidate-flow-v5-light.svg` | Top-3 classification, 12-element & RVC workflow diagram | Preserved |
| `docs/assets/quickstart.png` | Quickstart run screenshot verified by `screenshots.json` | Preserved |
| `docs/social-preview.png` | Repository social preview banner | Preserved |

## Reproducible Capture Plan (1440×900, Sanitized)

1. **Shot 1 — Top-3 Candidates & GIR Basis**: Run `hs_classify` on `samples/quickstart/input/descriptions.csv` with prompt `我有 20 条产品描述，帮我给出每条的前 3 个 HS 候选编码，再检查 12 项归类要素齐不齐。`.
2. **Shot 2 — 12-Element Audit**: Capture `hs_elements` listing present vs. missing fields and `TARIFF_VERSION=2026.1`.
3. **Shot 3 — Structure & RVC Checks**: Capture `hs_code_check` and `hs_rvc_report` (simple ratio, build-down, build-up).
4. **Sanitization**: Use bundled synthetic fixtures only; mask real SKU codes, proprietary BOM costs, supplier names, and local absolute paths.
