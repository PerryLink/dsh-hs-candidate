# dsh-hs-candidate

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**為商品描述生成前 3 個 HS 候選編碼、核驗 12 項歸類要素完整度並計算 RVC 區域價值成分** — 面向 DeepSeek Harness 的零外部呼叫、完全離線關務歸類與原產地輔助外掛。

<!-- automd:compat -->
Node ^24.22.3 || >=26.13.1 · DSH >=0.4.0-rc.1 <0.5.0-0（已適配 0.4.1-alpha.1 PTC 預設模式） · License: Apache-2.0
<!-- /automd:compat -->

![dsh-hs-candidate 工具卡片](docs/assets/dsh-hs-candidate-tool-card-2026-12-13.png)

## 概覽

`dsh-hs-candidate` 幫助外貿業務與關務申報人員在正式申報前快速完成商品歸類初篩與原產地規則試算：將 12 項歸類要素（品名、材質、功能、用途、成分含量、加工方式、包裝規格、品牌、型號、規格、原產地、計量單位）逐項核驗，為每條商品描述輸出前 3 個候選 HS 編碼、歸類總規則依據（`gir_basis`）與可追溯的 SHA-256 `classification_id`，並支援單法與三法並行的區域價值成分（RVC）試算。所有結果僅作合規參考，最終歸類以海關正式裁定為準。

## 快速開始

安裝並註冊外掛：

```bash
dsh plugin --profile <profile> add dsh-hs-candidate
```

執行內建離線範例自檢（輸入位於 `samples/quickstart/input/descriptions.csv`）：

```bash
node samples/quickstart/run.mjs --check
```

成功執行後會輸出 `quickstart ok`。在對話中可直接提問：

> 我有 20 條產品描述，幫我給出每條的前 3 個 HS 候選編碼，再檢查 12 項歸類要素齊不齊。

![dsh-hs-candidate 快速開始示例](docs/assets/quickstart.png)

## 核心能力

- **12 項歸類要素完整度核驗（`hs_elements`）**：檢查 `product_name`、`material`、`function`、`use`、`composition`、`processing`、`packaging`、`brand`、`model`、`spec`、`origin`、`unit` 12 項欄位是否齊全，標示缺失項與風險等級。
- **Top-3 HS 候選編碼與留痕（`hs_classify`）**：為商品描述輸出前 3 個候選 HS 編碼與 `gir_basis` 歸類總規則依據，生成 SHA-256 `classification_id` 並寫入本機 `$DSH_HOME/storages/hs/` 的 `classifications` 表。
- **公開稅則表檢索與格式核驗（`hs_lookup` / `hs_code_check` / `hs_tariff_version`）**：檢索呼叫方提供的公開稅則表（單次最多返回 5 筆）、驗證 2/4/6/8/10 位 HS 編碼格式與 `01–97` 章範圍（拒絕 `00`/`98`/`99`），並查詢目前稅則版本（`TARIFF_VERSION=2026.1`）。
- **區域價值成分 RVC 試算（`hs_rvc_check` / `hs_rvc_report`）**：支援預設 `threshold_pct=40` 的單法 RVC 判定，以及簡單比值法、扣減法（build-down）與累加法（build-up）三法對照報表。

## 工作原理

![dsh-hs-candidate 工作流程](docs/assets/dsh-hs-candidate-flow-v5-light.svg)

所有規則匹配、要素核驗、RVC 計算與分類留痕均在本機 Node.js 執行環境中完成，無任何外部 API 或網路存取。

## 指令、工具與介面

本外掛註冊 7 個只讀或本機留痕工具：

| 工具名稱 | 風險等級 | 說明 |
| --- | --- | --- |
| `hs_elements` | R0 | 核驗 12 項商品歸類要素完整度 |
| `hs_classify` | R1 | 生成 Top-3 HS 候選編碼、`gir_basis` 並以 SHA-256 `classification_id` 寫入本機 `classifications` 表 |
| `hs_lookup` | R0 | 查詢呼叫方提供的公開 HS 稅則表（最多 5 筆） |
| `hs_tariff_version` | R0 | 回傳目前內建稅則版本標記（`TARIFF_VERSION=2026.1`） |
| `hs_rvc_check` | R0 | 單法區域價值成分（RVC）試算（預設 `threshold_pct=40`） |
| `hs_code_check` | R0 | 核驗 2/4/6/8/10 位 HS 編碼格式與 `01–97` 章有效性 |
| `hs_rvc_report` | R0 | 輸出簡單比值、扣減法與累加法三法 RVC 試算報告 |

## 配置

本外掛無需全域設定鍵（0 個 Schemastery 設定項）。RVC 門檻與原產地參數透過單次工具呼叫引數傳入（`threshold_pct`、`domestic_origins`、`labour_overhead_cents`），分類留痕預設寫入本機 `$DSH_HOME/storages/hs/`。

## 安全邊界、權限與已知限制

- **零網路與本機隔離**：外掛不發起任何出站 HTTP 請求；除 `hs_classify` 寫入本機 `$DSH_HOME/storages/hs/` 外，其餘 6 個工具均為純只讀（R0）。
- **版本與內建資料限制**：目前處於 `alpha` 階段；內建範例稅則僅包含 5 筆代表性品目（塑膠、鋼材、電動機、棉質長褲、筆記型電腦），正式場景應由呼叫方傳入完整稅則表；建議單次 CSV 輸入不超過 1 MB。
- **合規邊界**：所有候選編碼與 RVC 結果僅供申報前核查與內部試算，不構成具有法律效力的海關預裁定。

## 相容性

- **Node.js**：`^24.22.3 || >=26.13.1`
- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式）
- **執行期依賴**：`fflate`、`zod`

## 擴充與進階用法

- 可在呼叫 `hs_lookup` 時傳入企業自維護的公開稅則表切片，實現特定產業品目的快速比對。
- 可將 `hs_elements` 與 `hs_classify` 串接至批量 CSV 檢核管線，於報關前自動產出缺項清單與候選編碼審核表。
- 詳細架構、相容性與開發說明請參閱 `docs/` 目錄下的相關文件。

## 常見問題

**為何只回傳前 3 個候選編碼而不直接鎖定唯一編碼？**
商品歸類涉及實物屬性與海關裁量，輸出 Top-3 候選編碼與 `gir_basis` 依據有助於關務人員人工複核並保留決策證據鏈。

**`hs_code_check` 為何拒絕 `00`、`98`、`99` 章？**
現行國際協調制度（HS）標準章節範圍為 `01–97` 章，`00`/`98`/`99` 屬於特殊或本國保留章，工具會明確標示為非標準章節以防誤填。

## 生態與互操作

`dsh-hs-candidate` 可與同系列外貿關務外掛搭配使用：先以本外掛完成 12 項要素補齊與 Top-3 候選編碼初篩，再交由 `dsh-hs-classify` 核對章／品目／子目層級一致性，並由 `dsh-customs-doc-check` 或 `dsh-origin-rvc-check` 接續執行報關單證與原產地細部核驗。

## 開發與授權條款

常用開發指令：

```bash
pnpm run check
pnpm run test
node samples/quickstart/run.mjs --check
```

本專案採用 `Apache-2.0` 授權條款，詳見 `LICENSE`。
