# dsh-hs-candidate

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**상품 설명에서 상위 3개 HS 후보 코드를 생성하고 12개 품목분류 요소 충족 여부와 RVC(역내부가가치비율)를 계산하는** — DeepSeek Harness용 완전 오프라인·무외부호출 통관 분류 보조 플러그인.

<!-- automd:compat -->
Node ^24.22.3 || >=26.13.1 · DSH >=0.4.0-rc.1 <0.5.0-0 (0.4.1-alpha.1 PTC 기본 모드 대응) · License: Apache-2.0
<!-- /automd:compat -->

![dsh-hs-candidate 도구 카드](docs/assets/dsh-hs-candidate-tool-card-2026-12-13.png)

## 개요

`dsh-hs-candidate`는 무역·통관 실무자가 정식 신고 전에 품목분류 사전 검토와 원산지 시산을 빠르게 수행할 수 있도록 돕습니다. 12개 분류 요소(`product_name`, `material`, `function`, `use`, `composition`, `processing`, `packaging`, `brand`, `model`, `spec`, `origin`, `unit`)의 누락을 점검하고, 각 상품 설명에 대해 상위 3개 HS 후보 코드, 통칙 근거(`gir_basis`), 추적 가능한 SHA-256 `classification_id`를 산출합니다. 모든 결과는 내부 검토용 참고 자료이며 최종 품목분류는 세관의 공식 결정에 따릅니다.

## 빠른 시작

플러그인을 설치합니다:

```bash
dsh plugin --profile <profile> add dsh-hs-candidate
```

내장 오프라인 자가 점검을 실행합니다(입력: `samples/quickstart/input/descriptions.csv`):

```bash
node samples/quickstart/run.mjs --check
```

정상 완료 시 `quickstart ok`가 출력됩니다. 대화창에서 다음과 같이 요청할 수 있습니다:

> 상품 설명 20건에 대해 각각 상위 3개 HS 후보 코드를 제시하고 12개 분류 요소가 모두 갖춰졌는지 점검해 주세요.

![dsh-hs-candidate 빠른 시작](docs/assets/quickstart.png)

## 핵심 기능

- **12개 분류 요소 점검(`hs_elements`)**: `product_name`, `material`, `function`, `use`, `composition`, `processing`, `packaging`, `brand`, `model`, `spec`, `origin`, `unit`의 누락 여부를 확인합니다.
- **Top-3 HS 후보 생성 및 로컬 이력 저장(`hs_classify`)**: 상위 3개 HS 후보 코드와 `gir_basis` 근거를 산출하고 SHA-256 `classification_id`를 `$DSH_HOME/storages/hs/`의 `classifications` 테이블에 기록합니다.
- **공개 관세율표 조회 및 코드 형식 검증(`hs_lookup` / `hs_code_check` / `hs_tariff_version`)**: 호출 측이 전달한 공개 HS 표를 조회(최대 5행), 2/4/6/8/10자리 형식과 제`01–97`류(`00`/`98`/`99` 거부)를 검증하며 현재 관세표 버전(`TARIFF_VERSION=2026.1`)을 반환합니다.
- **RVC 역내부가가치비율 계산(`hs_rvc_check` / `hs_rvc_report`)**: 기본 `threshold_pct=40` 단일 방식 판정과 단순비율·공제법(build-down)·집적법(build-up) 3방식 비교 리포트를 제공합니다.

## 작동 방식

![dsh-hs-candidate 워크플로](docs/assets/dsh-hs-candidate-flow-v5-light.svg)

요소 점검, 후보 추출, RVC 계산 및 이력 저장은 모두 로컬 Node.js 런타임에서 오프라인으로 수행되며 외부 네트워크 요청을 보내지 않습니다.

## 명령어, 도구 및 UI

이 플러그인은 7개의 도구를 등록합니다:

| 도구 이름 | 위험 등급 | 설명 |
| --- | --- | --- |
| `hs_elements` | R0 | 12개 품목분류 요소 완전성 검증 |
| `hs_classify` | R1 | Top-3 HS 후보 코드 및 `gir_basis` 생성, SHA-256 `classification_id`를 로컬 `classifications` 테이블에 저장 |
| `hs_lookup` | R0 | 호출 측 제공 공개 HS 표 조회(최대 5행) |
| `hs_tariff_version` | R0 | 현재 관세표 버전(`TARIFF_VERSION=2026.1`) 반환 |
| `hs_rvc_check` | R0 | 단일 방식 RVC 계산(기본 `threshold_pct=40`) |
| `hs_code_check` | R0 | 2/4/6/8/10자리 HS 코드 형식 및 제`01–97`류 유효성 검증 |
| `hs_rvc_report` | R0 | 단순비율·공제법·집적법 3방식 RVC 리포트 생성 |

## 구성

전역 구성 키가 필요하지 않습니다(Schemastery 구성 키 0개). RVC 기준치와 원산지 매개변수는 도구 호출 인자(`threshold_pct`, `domestic_origins`, `labour_overhead_cents`)로 전달하며 분류 이력은 로컬 `$DSH_HOME/storages/hs/`에 저장됩니다.

## 보안 경계, 권한 및 알려진 제한 사항

- **완전 오프라인**: 외부 HTTP 호출이 없으며 `hs_classify`만 로컬 `$DSH_HOME/storages/hs/`에 기록(R1)하고 나머지 6개 도구는 순수 읽기 전용(R0)입니다.
- **alpha 단계 및 내장 표 제한**: 내장 대표 표에는 5개 품목(플라스틱, 철강, 전동기, 면바지, 노트북)만 포함되어 있으므로 실무에서는 호출 측이 전체 관세율표를 제공해야 합니다. CSV 입력은 1 MB 이하를 권장합니다.
- **규정 준수 경계**: 모든 후보 코드와 RVC 산출값은 신고 전 검토 참고용이며 법적 효력이 있는 세관 사전심사를 대체하지 않습니다.

## 호환성

- **Node.js**: `^24.22.3 || >=26.13.1`
- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC 기본 모드 대응)
- **런타임 의존성**: `fflate`, `zod`

## 확장 및 고급 사용법

- `hs_lookup`에 사내에서 관리하는 공개 HS 표 조각을 전달해 업종별 품목 매칭을 자동화할 수 있습니다.
- `hs_elements`와 `hs_classify`를 배치 CSV 검증 파이프라인에 연결해 신고 전 누락 목록과 후보 검토표를 생성할 수 있습니다.
- 자세한 아키텍처와 호환성 문서는 `docs/` 디렉터리를 참고하세요.

## 자주 묻는 질문

**단일 코드를 확정하지 않고 상위 3개 후보를 반환하는 이유는 무엇인가요?**
품목분류는 실물 특성과 세관 해석에 따라 달라지므로 Top-3 후보와 `gir_basis` 근거를 함께 제시해 담당자가 감사 추적 가능한 상태로 최종 검토하도록 설계되었습니다.

**`hs_code_check`가 `00`, `98`, `99`류를 거부하는 이유는 무엇인가요?**
국제통일상품분류체계(HS)의 표준 류 범위는 `01–97`류이며 `00`/`98`/`99`는 특수·국가별 유보 류이므로 오기입을 방지하기 위해 거부합니다.

## 생태계 및 상호 운용성

`dsh-hs-candidate`는 다른 통관 플러그인과 연계할 수 있습니다. 이 플러그인으로 12개 요소 점검과 Top-3 후보 선별을 마친 뒤 `dsh-hs-classify`로 류/호/소호 계층 일관성을 확인하고 `dsh-customs-doc-check` 또는 `dsh-origin-rvc-check`로 서류·원산지 세부 검증을 이어갈 수 있습니다.

## 개발 및 라이선스

주요 개발 명령어:

```bash
pnpm run check
pnpm run test
node samples/quickstart/run.mjs --check
```

이 프로젝트는 `Apache-2.0` 라이선스를 따릅니다. 자세한 내용은 `LICENSE`를 확인하세요.
