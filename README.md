# dsh-hs-candidate

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

面向 DeepSeek Harness（DSH）的纯本地 HS 归类候选与要素核查插件，按公开关键词表生成 Top-3 HS 候选编码与 GIR 依据，检查 12 项归类要素完整性、税则版本（`2026.1`）、编码结构与三口径区域价值成分（RVC）。

![dsh-hs-candidate 工具卡片](docs/assets/dsh-hs-candidate-tool-card-2026-12-13.png)

## 简介

`dsh-hs-candidate` 提供 7 个离线归类辅助工具，把包含材质、用途与功能的产品描述转化为 Top-3 HS 候选编码并附 GIR 依据，同时逐项核对 12 项归类要素缺项、记录税则版本 `2026.1`、校验 2/4/6/8/10 位 HS 编码结构（拒绝保留章 `00`/`98`/`99`），并支持简单比值、build-down、build-up 三口径 RVC 计算。全程本地运行、不联网、不调用模型，不修改原文件。当前处于公开合成样例 `alpha` 阶段（自 2026-11-01 起活跃维护）。

## 快速上手

1. 在 DSH profile 中安装插件：

```bash
dsh plugin --profile <profile> add dsh-hs-candidate
```

### 装完后第一句试试

> 我有 20 条产品描述，帮我给出每条的前 3 个 HS 候选编码，再检查 12 项归类要素齐不齐。

*(自带样例路径：`samples/quickstart/input/descriptions.csv`，零准备直接可测)*


2. 运行随包合成样例自检（预期末尾输出 `quickstart ok`）：

```bash
node samples/quickstart/run.mjs --check
```

3. 在会话中调用 `hs_classify` 获取 Top-3 候选并落盘归类记录，再按需调用 `hs_elements`、`hs_code_check`、`hs_rvc_check` 或 `hs_rvc_report`。

**首跑对话示例**：*「用 `hs_classify` 对“不锈钢保温杯（304 材质、日用饮水）”给出 Top-3 候选 HS 编码与 GIR 依据，并用 `hs_elements` 列出还缺哪些归类要素。」*

![dsh-hs-candidate 快速上手输出](docs/assets/quickstart.png)


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **Top-3 候选与 GIR 依据**：`hs_classify` 结合产品描述与已填要素查询内置公开关键词表，返回 3 个候选编码、排序置信度与 `gir_basis`（命中按 GIR 1，不足 3 个时的兜底候选明确标注 fallback 并提示按 GIR 3/6 复核）。
- **12 项归类要素完整性**：`hs_elements` 逐项核对 `product_name`、`material`、`function`、`use`、`composition`、`processing`、`packaging`、`brand`、`model`、`spec`、`origin`、`unit`，返回缺失列表与 `complete`。
- **税则版本标记与公开表查询**：每条归类记录固定绑定 `TARIFF_VERSION=2026.1`；`hs_tariff_version` 返回版本号与 12 要素清单；`hs_lookup` 在用户传入的公开 HS 表内匹配最多 5 行。
- **HS 编码结构校验**：`hs_code_check` 校验 2/4/6/8/10 位长度与章节 `01–97`，自动拒绝保留章 `00`/`98`/`99`。
- **三口径 RVC 核算**：`hs_rvc_report` 同时按简单比值、build-down、build-up 三口径计算区域价值成分；`hs_rvc_check` 提供单口径阈值判定并支持自定义 `domestic_origins`。

## 工作原理

![dsh-hs-candidate 工作流程图](docs/assets/dsh-hs-candidate-flow-v5-light.svg)

产品描述与要素进入内置公开关键词表完成匹配与补齐，生成带 `gir_basis`、12 要素缺项与税则版本 `2026.1` 的归类记录，按「描述 + elements」JSON 的 SHA-256 生成 `classification_id` 写入 `$DSH_HOME/storages/hs/` 的 `classifications` 表；编码校验、公开表查询与 RVC 核算则作为 R0 只读旁路独立运行。

## 命令、工具与界面

插件注册 7 个工具（R0 只读，R1 本地写入），无独立 Web UI 或斜杠命令：

| 工具名 | 风险级别 | 作用 |
| --- | --- | --- |
| `hs_elements` | R0（只读） | 检查 12 项归类要素完整性，返回缺失字段 |
| `hs_classify` | R1（本地写入） | 生成 Top-3 HS 候选、GIR 依据与要素缺项，写入本地 `classifications` 表 |
| `hs_lookup` | R0（只读） | 在调用方传入的公开 HS 表中按编码或描述查询（最多 5 行） |
| `hs_tariff_version` | R0（只读） | 返回当前税则版本（`2026.1`）与 12 要素清单 |
| `hs_rvc_check` | R0（只读） | 单口径计算 RVC 并按 `threshold_pct`（默认 `40`）判定 |
| `hs_code_check` | R0（只读） | 校验 2/4/6/8/10 位结构与章节 `01–97`（拒绝 `00`/`98`/`99`） |
| `hs_rvc_report` | R0（只读） | 按简单比值、build-down、build-up 三口径计算 RVC |

完整参数、CSV/JSON 格式与错误码说明见 [docs/configuration.md](docs/configuration.md)。

## 配置

本插件无 Schemastery `Config` 配置项，归类记录固定写入 `$DSH_HOME/storages/hs/`；阈值（`threshold_pct`）、原产集合（`domestic_origins`）与工费（`labour_overhead_cents`）均通过工具调用参数传入，详见 [docs/configuration.md](docs/configuration.md)。

## 安全边界、权限与已知限制

- **纯本地零网络**：源码无 HTTP / DNS / WebSocket 调用，不连接海关、ERP 或外部税则服务，不修改原始 CSV / JSON 文件。
- **候选线索而非海关裁定**：内置公开关键词表仅含 5 个代表性条目（塑料、钢铁、电机、棉制裤、便携电脑），置信度（命中 0.9/0.75/0.6，兜底 ≤0.25）仅为排序提示；`hs_code_check` 仅校验编码形态，不判断归类正确性，最终归类须由专业关务人员复核。
- **固定税则版本与 alpha 边界**：税则版本固定为 `2026.1`（不在线热更新）；处于公开合成样例 `alpha` 阶段，建议单批 CSV ≤ 1 MB。

## 兼容性

<!-- automd:compat -->
Node `^24.22.3 || >=26.13.1` · DSH `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） · License: Apache-2.0
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm 累计下载量：**5,507**（2026-10-31 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-10-31:2026-12-21/dsh-hs-candidate)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->

运行期依赖为 `fflate` 与 `zod`。

## 扩展与进阶

- **FTA 原产地规则适配**：在 `hs_rvc_check` 中覆盖 `domestic_origins` 与 `threshold_pct`，或在 `hs_rvc_report` 中传入 `labour_overhead_cents` 以对照不同自贸协定口径。
- **关务合规联用**：配合 `dsh-origin-rvc-check`、`dsh-customs-doc-check`、`dsh-export-ctl-check` 完成报关前多维预检。

## FAQ

**`hs_classify` 返回的候选编码能直接填报关单吗？**
不能。本工具仅基于内置公开关键词表提供人工复核前的 Top-3 候选线索与 GIR 参考，不构成海关归类裁定。

**为什么 `hs_code_check` 通过了，但实际归类仍可能有误？**
`hs_code_check` 只校验编码位数（2/4/6/8/10 位）与章节范围（01–97，拒绝 00/98/99），不涉及商品属性与税则品目判定。

**会修改我传入的产品描述 CSV 吗？**
不会。输入 CSV 只读，仅 `hs_classify` 会将归类记录写入 `$DSH_HOME/storages/hs/`。

## 生态与互操作

`dsh-hs-candidate` 是 PerryLink DSH 关务与国际贸易插件矩阵中的归类前置组件，可与 `dsh-origin-rvc-check`、`dsh-customs-doc-check`、`dsh-import-customs-check`、`dsh-export-ctl-check` 配合使用。完整插件清单见 [docs/family.md](docs/family.md)。

## 开发与许可证

```bash
pnpm install
pnpm run check
```

基于 [Apache-2.0](LICENSE) 许可证发布。本插件为社区作品，与 DeepSeek 官方无关。

<!-- automd:footer -->
<!-- /automd:footer -->
