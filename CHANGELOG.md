# Changelog

## [Unreleased]

## [0.2.17] - 2027-01-02

- Docs: standardize the 11-language READMEs, market docs, and documentation gate.
- Release: patch version bump.

## [0.2.16] - 2026-12-27

- Compatibility: support DeepSeek Harness `0.4.0-rc.1` and Node `>=24.9.0 <25 || >=26.13.1`.

## [0.2.15] - 2026-12-24

- Compatibility: align with DeepSeek Harness 0.4.0-alpha.1 (`dsh-v0.4.0-alpha.1`); refresh devDependencies/toolchain pins, append-only peer/engines clauses, and the five-language README verification stamps.

## [0.2.14] - 2026-12-23

- Maintenance release: sync the latest repository state, metadata and documentation.

## [0.2.13] - 2026-12-21

- Maintenance release: sync the latest repository state, metadata and documentation.

## [0.2.12] - 2026-12-20

- Add v2 modules, tests and main-entry wiring.

## [0.2.11] - 2026-12-18

- Compatibility: verify against DeepSeek Harness 0.3.0-rc.4 and refresh the README verification stamps; devDependencies/toolchain pins are aligned to 0.3.0-rc.4 (engines.dsh/peers only append >=0.3.0-0 <0.4.0-0 where the previous range did not already admit it).

## [0.2.10] - 2026-12-15

### Fixed

- Security, correctness, documentation, and DSH 0.3.x compatibility fixes from the 2026-12-14 audit; peer dependencies and docs aligned to the 0.3 line.

## [0.2.0] — 2026-11-13

### Breaking

- **Tool names no longer contain a dot.** The seven tools are now `hs_elements`,
  `hs_classify`, `hs_tariff_version`, `hs_lookup`, `hs_rvc_check`,
  `hs_code_check` and `hs_rvc_report`. Providers validate `tools[].name`
  against `^[a-zA-Z0-9_-]+$`; the old dotted spelling invalidated the whole
  `tools` array, so the plugin registered but every request carrying its tools
  was rejected with `Invalid 'tools[N].name'`. Minor bump because tool names
  are part of the 0.1.0 compatibility promise — update prompts, saved calls and
  permission rules that still use the old dotted spelling.
- `test/tool-name-wire.test.mjs` pins the wire pattern, so a new tool cannot
  reintroduce a dot, drop the `hs_` namespace or duplicate an existing name.
- Earlier changelog entries use the underscore spelling, so a repository-wide
  search no longer finds dotted tool names.

## [0.1.0] — 2026-11-03

### Stable

- First non-alpha release: tool names and the CLI surface are covered by a
  compatibility promise (breaking changes require a minor bump).
- Ships a quickstart sample, a one-line prompt, a permission block and real captures.

## [0.1.0] — 2026-11-01

### Security / Fixes

- Release configuration hardening: wider host peer range and a build step before publish.


### Added

- `hs_rvc_report`: regional value content under the three rules-of-origin formulas (simple ratio, build-down, build-up) with a threshold verdict. Verified by `node --test test/*.test.mjs` (11/11).

## [0.2.9] - 2026-12-13

### Changed

- Docs: the five-language README hero is now a **real tool-result-card screenshot** instead of an illustrative banner — `docs/assets/dsh-hs-candidate-tool-card-2026-12-13.png`, captured with Playwright from the live DeepSeek Harness `dsh-v0.3.0-rc.1` Web UI rendering a fixture session whose 29 tool results are this plugin's genuine `hs_classify` / `hs_elements` / `hs_tariff_version` / `hs_code_check` / `hs_rvc_report` outputs on the shipped quickstart samples (Top-3 for 20 descriptions, 12-element check, tariff 2026.1, 5 code checks, RVC under 3 formulas). `capture.json` (new) and `screenshots.json` record the capture as `real: true` together with the session fixture, generation command, selectors and assertions. Generated banner/flow/demo images stay in docs/assets. No code/API change.

## [0.2.8] - 2026-12-13

### Changed

- Docs structure: added the canonical PerryLink family table where missing, made relative image URLs absolute (raw.githubusercontent.com), and added a compatibility section where absent. No code/API change.

## [0.2.7] - 2026-12-13

### Changed

- Image assets are now labelled as **Illustrative mockup** (frames rendered from real command output, not screenshots): README captions/alt text were corrected, and `capture.json`/`screenshots.json` record the illustrative flag. No code/API change.

## [0.2.6] - 2026-12-13

### Changed

- README language filenames switched from `README.<lang>.md` to `README-<lang>.md` so the npm package page selects `README.md` (npm takes the alphabetically last `README*` file). Five-language switch links, `package.json#files`, and packaging checks were updated accordingly. No code/API change.

## [0.2.5] - 2026-12-12

- Compatibility: verify against DeepSeek Harness 0.3.0-rc.1 and refresh the five-language README verification stamps; declared ranges are aligned to 0.3.0-rc.1 (engines.dsh/peers only gain >=0.3.0-0 <0.4.0-0 where the previous range did not already admit it).

## [0.2.4] - 2026-12-12

- Compatibility: verify against DeepSeek Harness 0.3.0-alpha.1 and refresh the five-language README verification stamps; declared ranges are aligned to 0.3.0-alpha.1 (engines.dsh/peers only gain >=0.3.0-0 <0.4.0-0 where the previous range did not already admit it).

## [0.2.3] - 2026-12-05

- Compatibility: declare DeepSeek Harness 0.2.3-alpha.4 support (>=0.2.3-0 <0.3.0-0 in engines.dsh and every @deepseek-ai/dsh-* peer range) and refresh README verification stamps.

## [0.2.2] - 2026-11-22

### Changed

- Marketplace display metadata: icon, localized title/description, author.

## [0.2.1] - 2026-11-22

- Compatibility: declare DeepSeek Harness 0.2.3-alpha.1 support (>=0.2.3-0 <0.3.0-0 in engines.dsh and every @deepseek-ai/dsh-* peer range) and refresh README verification stamps.

### Added

- `hs_code_check`: structural check of an HS 2022 code — 2/4/6/8/10 digits, chapter 01-97, 98/99 reserved, dot-insensitive normalisation with distinct error codes. Read-only; it does not assert classification correctness. Verified by `node --test test/*.test.mjs` (7/7).

## [0.1.0-alpha.8] — 2026-11-01

### Changed

- Documentation: five-language fixture/acceptance links now resolve on npm; added specific related-checker/tool links.
- Marketplace metadata: taxonomy category, archetype, domains and status; docs page now shows the same.

All notable changes to `dsh-hs-candidate` are documented here. The format follows Keep a Changelog; this project uses alpha versions.

## [0.1.0-alpha.7] — 2026-11-01

### Added

- Five-language READMEs: English, 简体中文, Español, Português, हिन्दी.
- Local workflow SVG at `docs/assets/dsh-hs-candidate-flow.svg`.
- Family cross-links (domain index, checker family, `perrylink-dsh-kit`), compatibility, permissions, and related-work sections.
- Standard repository files: `SECURITY.md`, `PRIVACY.md`, `CODE_OF_CONDUCT.md`, `CONTRIBUTING.md`, and `icon.svg`.

### Changed

- README aligned with the PerryLink DSH checker/plugin family style; package remains public/synthetic, alpha, not GA.

### Maintenance

- 2026-11-01: active again — feature work, hardening and fresh evidence resumed.

## [Earlier]

Earlier alpha builds are available from npm and GitHub Releases; this file starts at the family-standard documentation wave.
