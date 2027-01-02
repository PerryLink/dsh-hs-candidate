# dsh-hs-candidate

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Offline HS classification candidate and customs element checker for DeepSeek Harness (DSH). Generates Top-3 HS candidates with GIR basis from public keyword tables, validates 12 classification elements, tags tariff version `2026.1`, checks HS code structure, and computes three-method Regional Value Content (RVC).

![dsh-hs-candidate tool card](docs/assets/dsh-hs-candidate-tool-card-2026-12-13.png)

## Overview

`dsh-hs-candidate` registers 7 offline tools that map product descriptions (material, use, function) to Top-3 HS candidate codes with GIR basis, audit 12 required classification elements for missing fields, stamp tariff version `2026.1`, validate 2/4/6/8/10-digit HS code structure (rejecting reserved chapters `00`/`98`/`99`), and compute RVC using simple ratio, build-down, and build-up formulas. Runs 100% locally with zero network or model calls. Currently in `alpha` with public synthetic fixtures (active maintenance since 2026-11-01).

## Quick Start

1. Install the plugin in your DSH profile:

```bash
dsh plugin --profile <profile> add dsh-hs-candidate
```

### Try this first after install

> 我有 20 条产品描述，帮我给出每条的前 3 个 HS 候选编码，再检查 12 项归类要素齐不齐。

*(Bundled sample: `samples/quickstart/input/descriptions.csv`)*


2. Run the bundled synthetic quickstart check (expects `quickstart ok`):

```bash
node samples/quickstart/run.mjs --check
```

3. Call `hs_classify` for Top-3 candidates and persisted records, then use `hs_elements`, `hs_code_check`, `hs_rvc_check`, or `hs_rvc_report` as needed.

**First-run chat prompt:** *"Run `hs_classify` on a 304 stainless-steel insulated water bottle to get Top-3 HS candidates with GIR basis, then list missing declaration elements via `hs_elements`."*

![dsh-hs-candidate quickstart output](docs/assets/quickstart.png)

## Core Capabilities

- **Top-3 Candidates with GIR Basis**: `hs_classify` matches descriptions and elements against the built-in public keyword table, returning 3 candidates with ranking scores and `gir_basis` (GIR 1 for keyword hits; explicitly labeled fallback requiring GIR 3/6 review when padded).
- **12-Element Completeness Check**: `hs_elements` audits `product_name`, `material`, `function`, `use`, `composition`, `processing`, `packaging`, `brand`, `model`, `spec`, `origin`, and `unit`, reporting missing keys and `complete`.
- **Tariff Version Tagging & Public Lookup**: Stamps `TARIFF_VERSION=2026.1` on every classification; `hs_tariff_version` returns the active version and 12-element schema; `hs_lookup` searches a caller-supplied public HS table (up to 5 rows).
- **HS Code Structure Validation**: `hs_code_check` validates 2/4/6/8/10-digit lengths and chapters `01–97`, rejecting reserved chapters `00`/`98`/`99`.
- **Three-Method RVC Calculation**: `hs_rvc_report` calculates simple ratio, build-down, and build-up RVC; `hs_rvc_check` evaluates threshold qualification with configurable `domestic_origins`.

## How It Works

![dsh-hs-candidate workflow diagram](docs/assets/dsh-hs-candidate-flow-v5-light.svg)

Descriptions and element payloads are matched against the built-in public keyword table and padded to Top-3 if needed; `hs_classify` hashes `"description + elements"` JSON with SHA-256 to create a deterministic `classification_id` and persists it to `$DSH_HOME/storages/hs/` (`classifications` table). Code validation, table lookup, and RVC calculations run as R0 read-only tools.

## Commands, Tools & UI

This plugin registers 7 DSH tools (R0 read-only, R1 local write) and no custom Web UI or slash commands:

| Tool | Risk Level | Purpose |
| --- | --- | --- |
| `hs_elements` | R0 (read-only) | Audit 12 classification elements and return missing fields |
| `hs_classify` | R1 (local write) | Return Top-3 HS candidates with GIR basis and element gaps; persist to `classifications` |
| `hs_lookup` | R0 (read-only) | Search a caller-supplied public HS table by code or description (max 5 rows) |
| `hs_tariff_version` | R0 (read-only) | Return current tariff version (`2026.1`) and 12-element list |
| `hs_rvc_check` | R0 (read-only) | Compute single-method RVC against `threshold_pct` (default `40`) |
| `hs_code_check` | R0 (read-only) | Validate 2/4/6/8/10-digit HS format and chapters `01–97` (rejects `00`/`98`/`99`) |
| `hs_rvc_report` | R0 (read-only) | Calculate simple ratio, build-down, and build-up RVC |

See [docs/configuration.md](docs/configuration.md) for full tool parameters, CSV/JSON formats, and error codes.

## Configuration

No Schemastery `Config` keys are exposed; classification records are stored under `$DSH_HOME/storages/hs/`. Thresholds (`threshold_pct`), origin sets (`domestic_origins`), and overhead (`labour_overhead_cents`) are passed per tool call—see [docs/configuration.md](docs/configuration.md).

## Security Boundaries, Permissions & Known Limitations

- **Offline Only**: Zero HTTP, DNS, or WebSocket calls; never connects to customs portals, ERP, or external tariff services; input CSV/JSON files remain read-only.
- **Candidates Only — Not a Customs Ruling**: The built-in public keyword table contains 5 representative entries (plastic, steel, electric motor, cotton trousers, laptop) and scores (0.9/0.75/0.6 for hits, ≤0.25 for fallbacks) are ranking hints, not probabilities; `hs_code_check` validates syntax only and does not verify tariff correctness.
- **Pinned Tariff Version & Alpha Scope**: Tariff version is fixed at `2026.1` (no live updates); validated on public/synthetic fixtures only; recommended batch size ≤ 1 MB CSV.

## Compatibility

<!-- automd:compat -->
Node `^24.22.3 || >=26.13.1` · DSH `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode) · License: Apache-2.0
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm total downloads: **5,507** (2026-10-31 to 2026-12-21, [official API](https://api.npmjs.org/downloads/point/2026-10-31:2026-12-21/dsh-hs-candidate); raw npm count incl. CI/mirrors/bots)
<!-- /automd:npm-downloads -->

Runtime dependencies: `fflate`, `zod`.

## Extensions & Advanced Usage

- **FTA Rule Customization**: Override `domestic_origins` and `threshold_pct` in `hs_rvc_check`, or pass `labour_overhead_cents` to `hs_rvc_report` for agreement-specific RVC checks.
- **Trade Compliance Workflow**: Combine with `dsh-origin-rvc-check`, `dsh-customs-doc-check`, and `dsh-export-ctl-check` for pre-filing customs verification.

## FAQ

**Can `hs_classify` output be used directly on a customs declaration?**
No. Candidates and GIR notes are pre-review hints from a small public keyword table and do not constitute an official customs ruling.

**Why did `hs_code_check` pass even if the HS code might not fit my product?**
`hs_code_check` validates digit length (2/4/6/8/10) and chapter range (01–97, rejecting 00/98/99) only; human classification review is still required.

**Does the plugin edit my input product CSV?**
No. Input files are read-only; only `hs_classify` writes records to `$DSH_HOME/storages/hs/`.

## Ecosystem & Interoperability

`dsh-hs-candidate` is part of the PerryLink DSH trade and customs suite, interoperating with `dsh-origin-rvc-check`, `dsh-customs-doc-check`, `dsh-import-customs-check`, and `dsh-export-ctl-check`. See [docs/family.md](docs/family.md) for the full catalog.

## Development & License

```bash
pnpm install
pnpm run check
```

Released under the [Apache-2.0](LICENSE) license. Community plugin, not affiliated with DeepSeek.

<!-- automd:footer -->
