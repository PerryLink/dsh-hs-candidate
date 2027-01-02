# dsh-hs-candidate

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**商品説明から上位 3 件の HS 候補コードを生成し、12 項目の分類要素の充足度検証と RVC（域内原産価値割合）試算を行う** — DeepSeek Harness 向けの完全オフライン・外部通信ゼロの通関分類支援プラグイン。

<!-- automd:compat -->
Node ^24.22.3 || >=26.13.1 · DSH >=0.4.0-rc.1 <0.5.0-0（0.4.1-alpha.1 PTC 既定モード対応） · License: Apache-2.0
<!-- /automd:compat -->

![dsh-hs-candidate ツールカード](docs/assets/dsh-hs-candidate-tool-card-2026-12-13.png)

## 概要

`dsh-hs-candidate` は貿易・通関担当者の申告前レビューを支援します。12 の分類要素（`product_name`、`material`、`function`、`use`、`composition`、`processing`、`packaging`、`brand`、`model`、`spec`、`origin`、`unit`）の欠落を点検し、各商品説明に対して上位 3 件の HS 候補コード、関税率表解釈通則の根拠（`gir_basis`）、および追跡可能な SHA-256 `classification_id` を出力します。さらに単一方式および 3 方式比較の RVC 試算に対応します。出力はすべて参考情報であり、最終的な分類判断は税関の正式決定に従います。

## クイックスタート

プラグインをインストールします：

```bash
dsh plugin --profile <profile> add dsh-hs-candidate
```

同梱のオフライン自己診断を実行します（入力：`samples/quickstart/input/descriptions.csv`）：

```bash
node samples/quickstart/run.mjs --check
```

正常終了すると `quickstart ok` が出力されます。チャットからは次のように指示できます：

> 20 件の商品説明それぞれについて上位 3 件の HS 候補コードを出し、12 項目の分類要素が揃っているか確認してください。

![dsh-hs-candidate クイックスタート](docs/assets/quickstart.png)

## 主な機能

- **12 分類要素チェック（`hs_elements`）**：`product_name`、`material`、`function`、`use`、`composition`、`processing`、`packaging`、`brand`、`model`、`spec`、`origin`、`unit` の充足度を点検します。
- **Top-3 HS 候補生成とローカル記録（`hs_classify`）**：上位 3 件の HS 候補コードと `gir_basis` を生成し、SHA-256 `classification_id` を付与して `$DSH_HOME/storages/hs/` の `classifications` テーブルへ保存します。
- **公開関税表検索・形式検証（`hs_lookup` / `hs_code_check` / `hs_tariff_version`）**：呼び出し側が渡した公開 HS テーブルを検索（最大 5 件）、2/4/6/8/10 桁形式と第 `01–97` 類（`00`/`98`/`99` は拒否）を検証し、適用関税表バージョン（`TARIFF_VERSION=2026.1`）を返します。
- **RVC 域内原産価値割合試算（`hs_rvc_check` / `hs_rvc_report`）**：既定 `threshold_pct=40` の単一方式判定に加え、単純比率法・控除法（build-down）・積上法（build-up）の 3 方式レポートを生成します。

## 仕組み

![dsh-hs-candidate ワークフロー](docs/assets/dsh-hs-candidate-flow-v5-light.svg)

要素チェック、候補抽出、RVC 計算およびローカル保存はすべてローカル Node.js 環境内で完結し、外部 API 通信は一切行いません。

## コマンド・ツール・UI

本プラグインは 7 つのツールを登録します：

| ツール名 | リスク区分 | 説明 |
| --- | --- | --- |
| `hs_elements` | R0 | 12 項目の商品分類要素の充足度を検証 |
| `hs_classify` | R1 | Top-3 HS 候補コードと `gir_basis` を生成し、SHA-256 `classification_id` をローカル `classifications` テーブルへ保存 |
| `hs_lookup` | R0 | 呼び出し側提供の公開 HS テーブルを検索（最大 5 件） |
| `hs_tariff_version` | R0 | 現在の関税表バージョン（`TARIFF_VERSION=2026.1`）を返却 |
| `hs_rvc_check` | R0 | 単一方式の RVC 試算（既定 `threshold_pct=40`） |
| `hs_code_check` | R0 | 2/4/6/8/10 桁の HS コード形式および第 `01–97` 類の範囲を検証 |
| `hs_rvc_report` | R0 | 単純比率・控除法・積上法の 3 方式 RVC レポートを出力 |

## 設定

グローバル設定キーは不要です（Schemastery 設定キー 0 件）。RVC 閾値や原産地パラメータはツール呼び出し時の引数（`threshold_pct`、`domestic_origins`、`labour_overhead_cents`）として指定し、分類履歴はローカルの `$DSH_HOME/storages/hs/` に保存されます。

## セキュリティ境界・権限・既知の制限

- **完全オフライン**：外部ネットワーク接続は一切行いません。`hs_classify` のみローカルの `$DSH_HOME/storages/hs/` に書き込み（R1）、他 6 ツールは読み取り専用（R0）です。
- **alpha 段階および内蔵データの制限**：内蔵の代表テーブルは 5 品目（プラスチック、鋼材、電動機、綿製ズボン、ノート PC）のみです。実務利用では呼び出し側から対象関税表を渡してください。CSV 入力は 1 MB 以下を推奨します。
- **法令上の位置づけ**：すべての出力は申告前の社内確認用であり、税関の事前教示や法的拘束力のある決定を代替しません。

## 互換性

- **Node.js**：`^24.22.3 || >=26.13.1`
- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` PTC 既定モード対応）
- **ランタイム依存関係**：`fflate`、`zod`

## 拡張と高度な使い方

- `hs_lookup` に自社管理の公開 HS テーブルを渡すことで、特定業界向けの品目照合を組み込めます。
- `hs_elements` と `hs_classify` をバッチ CSV 検証フローに組み込み、申告前の欠落一覧と候補レビュー表を自動生成できます。
- 設計詳細や互換性情報は `docs/` ディレクトリ内のドキュメントを参照してください。

## よくある質問

**なぜ 1 件に確定せず上位 3 件の候補を返すのですか？**
関税分類は実物仕様や税関判断に依存するため、上位 3 候補と `gir_basis` 根拠を提示し、担当者が監査証跡付きで最終確認できるようにしています。

**`hs_code_check` が `00`、`98`、`99` 類を拒否するのはなぜですか？**
国際統一商品分類（HS）の標準類は `01–97` 類であり、`00`/`98`/`99` は各国独自・特殊用途の予約類であるため誤入力防止として除外しています。

## エコシステムと相互運用

`dsh-hs-candidate` は他の通関プラグインと連携できます。本プラグインで 12 要素の確認と Top-3 候補抽出を行った後、`dsh-hs-classify` で類・項・号の階層整合性を検証し、`dsh-customs-doc-check` や `dsh-origin-rvc-check` で通関書類・原産地詳細チェックへ引き継げます。

## 開発とライセンス

主な開発コマンド：

```bash
pnpm run check
pnpm run test
node samples/quickstart/run.mjs --check
```

本プロジェクトは `Apache-2.0` ライセンスの下で公開されています。詳細は `LICENSE` を参照してください。
