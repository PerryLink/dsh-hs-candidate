# HS 候选预检（dsh-hs-candidate）

## 一句话定位

面向关务预归类与国际贸易合规岗的纯本地离线插件：将产品描述转为 Top-3 HS 候选编码与 GIR 依据，一次列清 12 项归类要素缺项，并支持税则版本标记（`2026.1`）、HS 编码结构校验与三口径区域价值成分（RVC）核算。

## 解决什么问题

- **Top-3 候选与 GIR 依据**：`hs_classify` 结合产品描述与已填要素查询内置公开关键词表，输出 3 个候选编码、排序置信度与 `gir_basis`，并以 SHA-256 生成确定性 `classification_id` 落盘记录。
- **12 项归类要素完整性**：`hs_elements` 逐项核对 `product_name`、`material`、`function`、`use`、`composition`、`processing`、`packaging`、`brand`、`model`、`spec`、`origin`、`unit`，明确标出缺失字段。
- **结构校验与三口径 RVC**：`hs_code_check` 校验 2/4/6/8/10 位结构与章节 `01–97`（拒绝 `00`/`98`/`99`）；`hs_rvc_report` 与 `hs_rvc_check` 支持简单比值、build-down、build-up 三口径 RVC 核算。

## 核心亮点

- **纯本地零外联**：7 个离线工具（6 个 R0 只读 + 1 个 R1 本地写入 `$DSH_HOME/storages/hs/`），不连海关或外部税则服务、不改原始输入 CSV/JSON。
- **固定税则版本透明可追溯**：所有记录绑定 `TARIFF_VERSION=2026.1`，另提供 `hs_tariff_version` 与 `hs_lookup` 辅助查询。
- **自带离线样例**：随包提供 `samples/quickstart/input/descriptions.csv` 与 `node samples/quickstart/run.mjs --check`，一键验证。

## 适用边界

- 仅提供人工复核前的候选线索与格式校验，不构成海关归类裁定或预裁定；内置公开关键词表仅含 5 个代表性条目，最终归类须由专业关务人员复核。
- 税则版本固定为 `2026.1`（不在线热更新）；处于公开合成样例 `alpha` 阶段，建议单批 CSV ≤ 1 MB。
