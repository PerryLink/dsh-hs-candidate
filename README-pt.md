# dsh-hs-candidate

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md) · [English](README-en.md)

Verificador offline de candidatos de classificação HS e elementos aduaneiros para DeepSeek Harness (DSH). Gera os 3 principais candidatos HS com base GIR a partir de tabelas públicas de palavras-chave, valida 12 elementos de classificação, marca a versão tarifária `2026.1`, verifica a estrutura do código HS e calcula o Conteúdo de Valor Regional (RVC) por três métodos.

![dsh-hs-candidate tool card](docs/assets/dsh-hs-candidate-tool-card-2026-12-13.png)

## Visão geral

`dsh-hs-candidate` registra 7 ferramentas offline que mapeiam descrições de produtos (material, uso, função) para os 3 principais códigos HS candidatos com base GIR, auditam 12 elementos obrigatórios de classificação em busca de campos ausentes, aplicam a versão tarifária `2026.1`, validam a estrutura de códigos HS de 2/4/6/8/10 dígitos (rejeitando os capítulos reservados `00`/`98`/`99`) e calculam o RVC usando as fórmulas de razão simples, dedução (build-down) e agregação (build-up). Executa 100% localmente sem chamadas de rede ou de modelo. Atualmente em `alpha` com fixtures sintéticos públicos (manutenção ativa desde 2026-11-01).

## Início rápido

1. Instale o plugin no seu perfil DSH:

```bash
dsh plugin --profile <profile> add dsh-hs-candidate
```

2. Execute a verificação sintética de início rápido incluída (espera-se `quickstart ok`):

```bash
node samples/quickstart/run.mjs --check
```

3. Chame `hs_classify` para obter os 3 principais candidatos e os registros persistidos; depois use `hs_elements`, `hs_code_check`, `hs_rvc_check` ou `hs_rvc_report` conforme necessário.

![dsh-hs-candidate quickstart output](docs/assets/quickstart.png)

## Recursos principais

- **Top-3 candidatos com base GIR**: `hs_classify` compara descrições e elementos com a tabela pública integrada de palavras-chave, retornando 3 candidatos com pontuações de classificação e `gir_basis` (GIR 1 para correspondências de palavras-chave; fallback explicitamente rotulado que exige revisão GIR 3/6 quando preenchido).
- **Verificação de completude de 12 elementos**: `hs_elements` audita `product_name`, `material`, `function`, `use`, `composition`, `processing`, `packaging`, `brand`, `model`, `spec`, `origin` e `unit`, reportando chaves ausentes e `complete`.
- **Marcação de versão tarifária e consulta pública**: Marca `TARIFF_VERSION=2026.1` em cada classificação; `hs_tariff_version` retorna a versão ativa e o esquema de 12 elementos; `hs_lookup` pesquisa em uma tabela HS pública fornecida pelo chamador (até 5 linhas).
- **Validação de estrutura de código HS**: `hs_code_check` valida comprimentos de 2/4/6/8/10 dígitos e capítulos `01–97`, rejeitando os capítulos reservados `00`/`98`/`99`.
- **Cálculo de RVC em três métodos**: `hs_rvc_report` calcula RVC por razão simples, dedução (build-down) e agregação (build-up); `hs_rvc_check` avalia a qualificação do limite com `domestic_origins` configurável.

## Como funciona

![dsh-hs-candidate workflow diagram](docs/assets/dsh-hs-candidate-flow-v5-light.svg)

As descrições e os payloads de elementos são comparados com a tabela pública integrada de palavras-chave e preenchidos até Top-3 quando necessário; `hs_classify` calcula o hash SHA-256 do JSON `"description + elements"` para criar um `classification_id` determinístico e persiste-o em `$DSH_HOME/storages/hs/` (tabela `classifications`). A validação de códigos, consulta de tabelas e cálculos de RVC executam como ferramentas R0 somente leitura.

## Comandos, ferramentas e interface

Este plugin registra 7 ferramentas DSH (R0 somente leitura, R1 escrita local) e não possui Web UI personalizada nem comandos slash:

| Ferramenta | Nível de risco | Finalidade |
| --- | --- | --- |
| `hs_elements` | R0 (somente leitura) | Auditar 12 elementos de classificação e retornar campos ausentes |
| `hs_classify` | R1 (escrita local) | Retornar os 3 principais candidatos HS com base GIR e lacunas de elementos; persistir em `classifications` |
| `hs_lookup` | R0 (somente leitura) | Pesquisar uma tabela HS pública fornecida pelo chamador por código ou descrição (máx. 5 linhas) |
| `hs_tariff_version` | R0 (somente leitura) | Retornar a versão tarifária atual (`2026.1`) e a lista de 12 elementos |
| `hs_rvc_check` | R0 (somente leitura) | Calcular RVC de método único em relação a `threshold_pct` (padrão `40`) |
| `hs_code_check` | R0 (somente leitura) | Validar formato HS de 2/4/6/8/10 dígitos e capítulos `01–97` (rejeita `00`/`98`/`99`) |
| `hs_rvc_report` | R0 (somente leitura) | Calcular RVC por razão simples, dedução (build-down) e agregação (build-up) |

Consulte [docs/configuration.md](docs/configuration.md) para parâmetros completos das ferramentas, formatos CSV/JSON e códigos de erro.

## Configuração

Nenhuma chave de `Config` do Schemastery é exposta; os registros de classificação são armazenados em `$DSH_HOME/storages/hs/`. Limites (`threshold_pct`), conjuntos de origem (`domestic_origins`) e custos indiretos (`labour_overhead_cents`) são passados por chamada de ferramenta — veja [docs/configuration.md](docs/configuration.md).

## Limites de segurança, permissões e limitações conhecidas

- **Somente offline**: Zero chamadas HTTP, DNS ou WebSocket; nunca se conecta a portais aduaneiros, ERP ou serviços tarifários externos; os arquivos CSV/JSON de entrada permanecem somente leitura.
- **Apenas candidatos — não é uma decisão aduaneira**: A tabela pública integrada de palavras-chave contém 5 entradas representativas (plástico, aço, motor elétrico, calças de algodão, laptop) e as pontuações (0.9/0.75/0.6 para correspondências, ≤0.25 para fallbacks) são dicas de ordenação, não probabilidades; `hs_code_check` valida apenas a sintaxe e não verifica a precisão tarifária.
- **Versão tarifária fixa e escopo Alpha**: A versão tarifária é fixa em `2026.1` (sem atualizações ao vivo); validado apenas em fixtures públicos/sintéticos; tamanho de lote recomendado ≤ 1 MB em CSV.

## Compatibilidade

<!-- automd:compat -->
Node >=24.9.0 <25 | DSH >=0.4.0-alpha.1 <0.5.0-0 | License: Apache-2.0
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> Downloads acumulados no npm: **5,507** (2026-10-31 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-31:2026-12-21/dsh-hs-candidate); contagem bruta do npm incl. CI/espelhos/bots)
<!-- /automd:npm-downloads -->

Dependências de execução: `fflate`, `zod`.

## Extensões e uso avançado

- **Personalização de regras FTA**: Sobrescreva `domestic_origins` e `threshold_pct` em `hs_rvc_check`, ou passe `labour_overhead_cents` para `hs_rvc_report` para verificações RVC específicas de acordos.
- **Fluxo de conformidade comercial**: Combine com `dsh-origin-rvc-check`, `dsh-customs-doc-check` e `dsh-export-ctl-check` para verificação aduaneira pré-registro.

## Perguntas frequentes

**A saída de `hs_classify` pode ser usada diretamente em uma declaração aduaneira?**
Não. Os candidatos e as notas GIR são dicas de pré-revisão de uma pequena tabela pública de palavras-chave e não constituem uma decisão aduaneira oficial.

**Por que `hs_code_check` passou mesmo que o código HS possa não se adequar ao meu produto?**
`hs_code_check` valida apenas o comprimento de dígitos (2/4/6/8/10) e o intervalo de capítulos (01–97, rejeitando 00/98/99); a revisão humana da classificação continua necessária.

**O plugin edita meu CSV de produtos de entrada?**
Não. Os arquivos de entrada são somente leitura; apenas `hs_classify` grava registros em `$DSH_HOME/storages/hs/`.

## Ecossistema e interoperabilidade

`dsh-hs-candidate` faz parte da suíte de comércio exterior e aduana da PerryLink para DSH, interoperando com `dsh-origin-rvc-check`, `dsh-customs-doc-check`, `dsh-import-customs-check` e `dsh-export-ctl-check`. Veja [docs/family.md](docs/family.md) para o catálogo completo.

## Desenvolvimento e licença

```bash
pnpm install
pnpm run check
```

Publicado sob a licença [Apache-2.0](LICENSE). Plugin comunitário, não afiliado à DeepSeek.

<!-- automd:footer -->
