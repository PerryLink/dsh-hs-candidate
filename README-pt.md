# dsh-hs-candidate

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Gere os 3 principais códigos HS candidatos por descrição de produto, valide os 12 elementos de classificação e calcule o RVC** — plugin totalmente offline e sem chamadas externas para o DeepSeek Harness.

<!-- automd:compat -->
Node ^24.22.3 || >=26.13.1 · DSH >=0.4.0-rc.1 <0.5.0-0 (adaptado ao modo padrão PTC do 0.4.1-alpha.1) · License: Apache-2.0
<!-- /automd:compat -->

![Cartão de ferramenta dsh-hs-candidate](docs/assets/dsh-hs-candidate-tool-card-2026-12-13.png)

## Visão geral

`dsh-hs-candidate` auxilia equipes de comércio exterior e despacho aduaneiro na triagem prévia de classificação fiscal e no cálculo de Conteúdo de Valor Regional (RVC). Verifica a completude dos 12 elementos de classificação (`product_name`, `material`, `function`, `use`, `composition`, `processing`, `packaging`, `brand`, `model`, `spec`, `origin`, `unit`), retorna os 3 principais códigos HS candidatos com base `gir_basis` e `classification_id` SHA-256 rastreável, além de relatórios de RVC. Todos os resultados são apenas informativos; a classificação definitiva compete à autoridade aduaneira.

## Início rápido

Instale o plugin:

```bash
dsh plugin --profile <profile> add dsh-hs-candidate
```

Execute a autoverificação offline incluída (entrada em `samples/quickstart/input/descriptions.csv`):

```bash
node samples/quickstart/run.mjs --check
```

Em caso de sucesso, a saída será `quickstart ok`. No chat, você pode solicitar:

> Tenho 20 descrições de produtos; gere os 3 principais códigos HS candidatos para cada uma e verifique se os 12 elementos de classificação estão completos.

![Início rápido do dsh-hs-candidate](docs/assets/quickstart.png)

## Recursos principais

- **Verificação dos 12 elementos (`hs_elements`)**: confere `product_name`, `material`, `function`, `use`, `composition`, `processing`, `packaging`, `brand`, `model`, `spec`, `origin` e `unit`.
- **Top-3 candidatos HS com registro local (`hs_classify`)**: produz os 3 códigos HS candidatos e a base `gir_basis`, gravando o `classification_id` SHA-256 na tabela local `classifications` em `$DSH_HOME/storages/hs/`.
- **Consulta tarifária e validação de formato (`hs_lookup` / `hs_code_check` / `hs_tariff_version`)**: pesquisa a tabela HS pública fornecida pelo chamador (máximo 5 linhas), valida códigos de 2/4/6/8/10 dígitos e capítulos `01–97` (rejeitando `00`/`98`/`99`) e informa a versão tarifária (`TARIFF_VERSION=2026.1`).
- **Cálculo de RVC (`hs_rvc_check` / `hs_rvc_report`)**: suporta verificação RVC de método único (`threshold_pct=40` por padrão) e relatório comparativo com razão simples, método dedutivo (build-down) e método cumulativo (build-up).

## Como funciona

![Fluxo do dsh-hs-candidate](docs/assets/dsh-hs-candidate-flow-v5-light.svg)

Todas as checagens de elementos, candidatos HS, cálculos de RVC e gravações locais ocorrem offline no runtime local Node.js, sem nenhuma comunicação externa.

## Comandos, ferramentas e interface

Este plugin registra 7 ferramentas:

| Ferramenta | Nível de risco | Descrição |
| --- | --- | --- |
| `hs_elements` | R0 | Verifica a completude dos 12 elementos de classificação |
| `hs_classify` | R1 | Gera Top-3 candidatos HS e `gir_basis`, salvando `classification_id` SHA-256 na tabela local `classifications` |
| `hs_lookup` | R0 | Consulta a tabela HS pública enviada pelo chamador (máximo 5 linhas) |
| `hs_tariff_version` | R0 | Retorna a versão tarifária atual (`TARIFF_VERSION=2026.1`) |
| `hs_rvc_check` | R0 | Cálculo RVC de método único (padrão `threshold_pct=40`) |
| `hs_code_check` | R0 | Valida formato HS de 2/4/6/8/10 dígitos e capítulos `01–97` |
| `hs_rvc_report` | R0 | Gera relatório RVC por razão simples, build-down e build-up |

## Configuração

Nenhuma chave global de configuração é exigida (0 chaves Schemastery). Os parâmetros de RVC e origem (`threshold_pct`, `domestic_origins`, `labour_overhead_cents`) são informados por chamada, e os registros locais ficam em `$DSH_HOME/storages/hs/`.

## Limites de segurança, permissões e limitações conhecidas

- **Zero rede**: nenhuma requisição HTTP externa é enviada. Apenas `hs_classify` grava em `$DSH_HOME/storages/hs/` (R1); as demais 6 ferramentas são somente leitura (R0).
- **Estágio alpha e tabela embutida**: a tabela interna contém apenas 5 itens representativos (plástico, aço, motor elétrico, calça de algodão, laptop). Em produção, forneça a tabela tarifária completa; recomenda-se CSV <= 1 MB.
- **Limite regulatório**: os códigos candidatos e valores de RVC são apenas para conferência prévia e não substituem decisão vinculante da aduana.

## Compatibilidade

- **Node.js**: `^24.22.3 || >=26.13.1`
- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (adaptado ao modo padrão PTC do `0.4.1-alpha.1`)
- **Dependências de runtime**: `fflate`, `zod`

## Extensões e uso avançado

- Envie sua própria tabela HS pública setorial ao `hs_lookup` para consultas direcionadas.
- Encadeie `hs_elements` e `hs_classify` em fluxos CSV em lote para gerar listas de pendências e planilhas de revisão pré-despacho.
- Veja detalhes de arquitetura e compatibilidade em `docs/`.

## Perguntas frequentes

**Por que retornar 3 candidatos em vez de um único código final?**
A classificação aduaneira depende das características físicas da mercadoria e da interpretação oficial; os 3 candidatos com `gir_basis` permitem revisão humana rastreável.

**Por que `hs_code_check` rejeita os capítulos `00`, `98` e `99`?**
O Sistema Harmonizado padrão abrange os capítulos `01–97`; `00`, `98` e `99` são capítulos especiais ou reservados nacionalmente e são recusados para evitar erros de digitação.

## Ecossistema e interoperabilidade

`dsh-hs-candidate` integra-se a `dsh-hs-classify` para validar a hierarquia capítulo/posição/subposição e a `dsh-customs-doc-check` ou `dsh-origin-rvc-check` para conferência documental e de origem.

## Desenvolvimento e licença

Comandos comuns de desenvolvimento:

```bash
pnpm run check
pnpm run test
node samples/quickstart/run.mjs --check
```

Licenciado sob `Apache-2.0`; consulte `LICENSE`.
