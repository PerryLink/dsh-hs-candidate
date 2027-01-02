# HS Candidate Precheck (`dsh-hs-candidate`)

## At a Glance

An offline DeepSeek Harness plugin for customs pre-classification and trade compliance teams. It maps product descriptions to Top-3 HS candidate codes with GIR basis, audits 12 required classification elements, stamps tariff version `2026.1`, validates HS code structure, and computes three-method Regional Value Content (RVC).

## What It Solves

- **Top-3 candidates with GIR basis**: `hs_classify` matches product descriptions and elements against the built-in public keyword table, returning 3 ranked candidates, `gir_basis`, and a deterministic SHA-256 `classification_id`.
- **12-element completeness audit**: `hs_elements` checks `product_name`, `material`, `function`, `use`, `composition`, `processing`, `packaging`, `brand`, `model`, `spec`, `origin`, and `unit`, listing every missing field.
- **Format validation and three-method RVC**: `hs_code_check` validates 2/4/6/8/10-digit HS format and chapters `01–97` (rejecting `00`/`98`/`99`); `hs_rvc_report` and `hs_rvc_check` compute simple ratio, build-down, and build-up RVC.

## Key Highlights

- **Offline and non-destructive**: 7 local tools (6 R0 read-only + 1 R1 local write to `$DSH_HOME/storages/hs/`) with zero network or model calls; input CSV/JSON files remain read-only.
- **Pinned tariff traceability**: Stamps `TARIFF_VERSION=2026.1` on every record, paired with `hs_tariff_version` and `hs_lookup`.
- **Bundled quickstart**: Ships with `samples/quickstart/input/descriptions.csv` and `node samples/quickstart/run.mjs --check`.

## Scope & Boundaries

- Provides pre-review candidate hints and structural checks only—not an official customs ruling. The built-in public keyword table contains 5 representative entries; human customs review is required.
- Tariff version is pinned to `2026.1` (no live updates); validated on public synthetic fixtures (`alpha`); recommended batch size ≤ 1 MB CSV.
