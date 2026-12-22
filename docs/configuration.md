# dsh-hs-candidate 配置、工具参数与参考

## 插件配置与存储路径

本插件不暴露 Schemastery `Config` 配置项（`cordis.patch.yml` 仅声明加载行）。归类记录持久化在 `$DSH_HOME/storages/hs/` 的 `classifications` 表中（主键 `classification_id` 由「描述 + elements」JSON 的 SHA-256 生成）。

## 7 个注册工具

| 工具名 | 风险级别 | 说明 |
| --- | --- | --- |
| `hs_elements` | R0（只读） | 检查 12 项归类要素完整性，返回缺失清单与 `complete` |
| `hs_classify` | R1（本地写入） | 按内置公开关键词表返回 Top-3 HS 候选、GIR 依据、要素缺项与税则版本 `2026.1`，并写入 `classifications` 表 |
| `hs_lookup` | R0（只读） | 在调用方传入的公开 HS 表内按编码或描述匹配（最多 5 行） |
| `hs_tariff_version` | R0（只读） | 返回当前税则版本（`2026.1`）与 12 要素清单 |
| `hs_rvc_check` | R0（只读） | 单一口径计算区域价值成分（RVC）并与阈值判定 |
| `hs_code_check` | R0（只读） | 校验 2/4/6/8/10 位 HS 编码结构与章节 `01–97`（拒绝保留章 `00`/`98`/`99`） |
| `hs_rvc_report` | R0（只读） | 按简单比值、build-down、build-up 三口径计算 RVC |

## 常用工具参数

| 参数 | 默认值 | 适用工具 | 说明 |
| --- | --- | --- | --- |
| `elements` | 无 | `hs_elements` / `hs_classify` | 12 要素对象：`product_name`、`material`、`function`、`use`、`composition`、`processing`、`packaging`、`brand`、`model`、`spec`、`origin`、`unit` |
| `threshold_pct` | `40`（`hs_rvc_check`）/ 可选（`hs_rvc_report`） | `hs_rvc_check` / `hs_rvc_report` | RVC 达标阈值百分比 |
| `domestic_origins` | `["CN", "CHN", "CHINA", "中国"]` | `hs_rvc_check` | 计入本国/区域原产的 origin 集合 |
| `labour_overhead_cents` | `0` | `hs_rvc_report` | 计入 build-up 口径的工费与制造费用（分） |
| `hs_table` | 无 | `hs_lookup` | 调用方传入的公开 HS 表行 |

## 输入格式与错误码

- **产品描述 CSV**：UTF-8，表头 `description`（建议单批 ≤ 1 MB）。
- **编码清单 CSV**：表头 `code`。
- **RVC JSON**：`fob_cents`、`non_originating_cents`、`domestic_value_cents`，可选 `labour_overhead_cents`、`threshold_pct`。
- **常见错误码**：统一为 `<一句人话>（E_XXX）｜下一步：<动作>`，例如描述为空报 `E_HS_DESCRIPTION_MISSING`；编码位数非法或落在保留章 `00`/`98`/`99` 时由 `hs_code_check` 拒绝并说明原因。详见 `TROUBLESHOOTING.md`。
