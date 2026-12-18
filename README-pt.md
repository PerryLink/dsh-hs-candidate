<div align="center">

<img src="https://raw.githubusercontent.com/PerryLink/dsh-hs-candidate/main/docs/assets/dsh-hs-candidate-tool-card-2026-12-13.png" width="100%" alt="Cartão real do resultado da ferramenta dsh-hs-candidate: a chamada hs_classify expandida na interface web do DeepSeek Harness, com a sua descrição de entrada e a saída Top-3">

<sub>Captura real (2026-12-13, DSH <code>dsh-v0.3.0-rc.1</code>): representação da interface web do resultado de <code>hs_classify</code> — a descrição do produto como entrada e o resumo real de candidatos Top-3 da ferramenta como saída; as outras 28 chamadas reais da mesma sessão (elementos, versão pautal, estrutura de códigos, RVC com três fórmulas) ficam dobradas na mesma página. A sessão é um fixture construído a partir da saída real da ferramenta e carregado pelo host, não um mockup.</sub>

# dsh-hs-candidate

**Transforme uma descrição de produto nos 3 candidatos HS principais e liste de uma vez todos os elementos de classificação que faltam dos 12.**

Um assistente de classificação HS puramente local para o DeepSeek Harness: candidatos de tabela pública com base GIR, validação da estrutura de códigos e RVC com três fórmulas; sem rede, sem chamada a modelo e sem se arrogar uma decisão aduaneira.

Última verificação: DeepSeek Harness `dsh-v0.3.0-rc.4` (2026-12-18).

[Instalação](#instalação-em-três-passos) · [Configuração](#configuração) · [FAQ](#faq) · [简体中文](README.md) · [English](README-en.md) · [Español](README-es.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

[![License](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE)
[![DSH](https://img.shields.io/badge/DSH-%3E%3D0.2.1--rc.3%20%3C0.4.0%20%7C%7C%20%3E%3D0.2.3--0%20%3C0.3.0--0-4B67B4?style=flat-square&labelColor=2B3245)](#compatibilidade)
[![npm](https://img.shields.io/npm/v/dsh-hs-candidate?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-hs-candidate)
[![CI](https://img.shields.io/github/actions/workflow/status/PerryLink/dsh-hs-candidate/ci.yml?branch=main&label=CI&style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-hs-candidate/actions/workflows/ci.yml)
[![Node](https://img.shields.io/badge/node-%3E%3D24.9.0%20%3C25-339933?style=flat-square&labelColor=2B3245)](#compatibilidade)

[![Stars](https://img.shields.io/github/stars/PerryLink/dsh-hs-candidate?style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-hs-candidate/stargazers)
[![npm downloads](https://img.shields.io/npm/dm/dsh-hs-candidate?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-hs-candidate)
[![dshfind](https://dshfind.com/api/badge/PerryLink/dsh-hs-candidate?metric=downloads)](https://dshfind.com/plugins/PerryLink/dsh-hs-candidate?ref=badge)
[![DSH Market](https://img.shields.io/badge/DSH_Market-listed-4B67B4?style=flat-square&labelColor=2B3245)](https://dsh.market/)
[![Gitee](https://img.shields.io/badge/Gitee-mirror-C71D23?style=flat-square&labelColor=2B3245&logo=gitee)](https://gitee.com/perrylink/dsh-hs-candidate)

```sh
dsh plugin --profile <profile> add dsh-hs-candidate
```

</div>

<sub>Plugin da comunidade, sem afiliação com a DeepSeek. Repositório canônico: <https://github.com/PerryLink/dsh-hs-candidate> (o Gitee é um espelho). Status: alpha · apenas validação pública/sintética · não GA: sem dados ou evidência de clientes, sem promessa de produção.</sub>

## O que é

O primeiro trecho da classificação HS: transforma uma descrição de produto (material, uso, função) em 3 códigos HS candidatos e, ao mesmo tempo, verifica se os 12 elementos de classificação estão completos. `hs_classify` devolve o Top-3 a partir de uma tabela pública de palavras-chave com base GIR e os elementos faltantes, e grava o resultado com a versão tarifária `2026.1` no domínio de armazenamento local; `hs_code_check` valida a estrutura do código e `hs_rvc_report` calcula o conteúdo regional pelas fórmulas de razão simples, build-down e build-up. Tudo roda na sua máquina: sem rede, sem chamada a modelo, sem upload, e os arquivos de entrada nunca são modificados. Os candidatos são pistas para revisão humana, não uma decisão aduaneira; o projeto é mantido ativamente desde 2026-11-01, com novos recursos, endurecimento e evidência contínua.

- **Serve para**: listas de 20–500 produtos com material, uso e função descritos; obter códigos candidatos e uma checagem de elementos antes da classificação formal.
- **Não serve para**: linhas só com o nome, sem material nem uso; substituir uma decisão aduaneira; gerar uma declaração de importação (este pacote só dá candidatos e checagens estruturais).

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/PerryLink/dsh-hs-candidate/main/docs/assets/dsh-hs-candidate-flow-v5-dark.svg">
  <img src="https://raw.githubusercontent.com/PerryLink/dsh-hs-candidate/main/docs/assets/dsh-hs-candidate-flow-v5-light.svg" width="100%" alt="Estrutura do dsh-hs-candidate: a descrição e os valores dos elementos entram em cinco ramos de palavras-chave públicas; os ramos de plástico e motor acertam, e a terceira posição é completada por ordem de tabela como 7326.90; a lista Top-3 leva a base GIR; o registro de classificação guarda 12 elementos faltantes e a tarifa 2026.1 e é gravado no armazenamento local; o banco R0 é uma via lateral somente leitura">
</picture>

## Instalação em três passos

1. **Instale** (escolha um canal):

   ```sh
   # canal npm (recomendado, versões publicadas)
   dsh plugin --profile <profile> add dsh-hs-candidate
   # canal git (último main; equivale a git+https://github.com/PerryLink/dsh-hs-candidate.git)
   dsh plugin --profile <profile> add github:PerryLink/dsh-hs-candidate
   # canal tarball: pnpm pack neste repo e depois
   dsh plugin --profile <profile> add ./dsh-hs-candidate-<version>.tgz
   ```

2. **Configuração mínima** (o comando de instalação já aplica o patch do bundle; copie esta linha se escrever o perfil à mão):

   ```yaml
   - insert:
       - id: dsh-hs-candidate
         name: dsh-hs-candidate
   ```

   Não há chaves de configuração do Schemastery; os limites de RVC e afins são passados em cada chamada de ferramenta — ver «Configuração».

3. **Verifique se monta**:

   ```sh
   dsh --profile <profile> --dump-config | grep dsh-hs-candidate
   node samples/quickstart/run.mjs --check
   ```

   O repo inclui uma amostra sintética; rode uma vez para ver a cadeia inteira (deve terminar com `quickstart ok`). Numa sessão você também pode dizer:

   > Tenho 20 descrições de produtos; me dê os 3 códigos HS candidatos de cada uma e verifique se os 12 elementos de classificação estão completos.

**Desinstalar**: `dsh plugin --profile <profile> remove dsh-hs-candidate` (ou remova a linha do patch do perfil).

<details>
<summary>Instalar pelo mercado do DSH Desktop</summary>

Todos os plugins PerryLink aparecem no mercado embutido do DSH Desktop: **Mercado → Fontes → Adicionar fonte → colar** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ selecionar**. A instalação ainda exige a checagem de identidade npm do mercado e a sua confirmação.

</details>

## Recursos principais

- **Candidatos Top-3 com base GIR** — `hs_classify` junta a descrição aos elementos disponíveis, consulta a tabela pública de palavras-chave e devolve 3 candidatos, cada um com código, descrição, confiança e `gir_basis`; correspondências de palavras-chave usam GIR 1 (a primeira acrescenta o texto da posição); candidatos de preenchimento são marcados como fallback com confiança menor e também pedem verificação com GIR 3/6.
- **Completude dos 12 elementos** — `hs_elements` verifica `product_name`, `material`, `function`, `use`, `composition`, `processing`, `packaging`, `brand`, `model`, `spec`, `origin` e `unit`, devolvendo a lista de faltantes mais `complete`.
- **Selo de versão tarifária** — cada registro de classificação leva `TARIFF_VERSION=2026.1`; `hs_tariff_version` devolve a versão ativa e a lista de 12 elementos para arquivar o resultado junto da versão.
- **Checagem da estrutura do código** — `hs_code_check` valida 2/4/6/8/10 dígitos e os capítulos 01–97; capítulos reservados 00/98/99 são rejeitados com motivo. Verifica só a estrutura, nunca se a classificação está certa.
- **Três fórmulas de RVC** — `hs_rvc_report` calcula o conteúdo regional por razão simples, build-down e build-up; `hs_rvc_check` dá o número rápido de uma só razão com veredicto de limite.
- **Consulta em tabela pública** — `hs_lookup` busca por código ou descrição dentro de uma tabela HS pública fornecida por você, devolvendo no máximo 5 linhas; é somente leitura e não grava registros.
- **Armazenamento local** — `hs_classify` deriva um `classification_id` do sha256 da descrição mais os elements e grava cada registro na tabela `classifications` em `$DSH_HOME/storages/hs/`; o CSV original não é tocado.

### Superfície de ferramentas

Os nomes de ferramenta são a API estável (mantidos em inglês para coincidir com a saída do runtime); as descrições estão localizadas. Ferramentas que gravam arquivos são **R1 (gravação local)**; as somente leitura são **R0**.

| Ferramenta | Propósito | Risco |
|---|---|---|
| `hs_elements` | Verifica a completude dos 12 elementos de uma descrição e devolve os campos faltantes | R0 |
| `hs_classify` | Devolve o Top-3 de candidatos HS de uma tabela pública com base GIR e lacunas de elementos, e grava a classificação | R1 gravação local |
| `hs_lookup` | Busca linhas por código ou descrição numa tabela HS pública fornecida, no máximo 5 | R0 |
| `hs_tariff_version` | Devolve a versão tarifária ativa (2026.1) e a lista de 12 elementos | R0 |
| `hs_rvc_check` | Calcula uma razão simples de conteúdo regional com veredicto de limite | R0 |
| `hs_code_check` | Valida a estrutura do código HS (2/4/6/8/10 dígitos, capítulos 01–97) | R0 |
| `hs_rvc_report` | Calcula o RVC pelas fórmulas de razão simples, build-down e build-up | R0 |

### Entrada e saída

Entrada:

- CSV de descrições: UTF-8, cabeçalho `description`; a amostra incluída tem 20 linhas.
- JSON de 12 elementos: chaves `product_name`, `material`, `function`, `use`, `composition`, `processing`, `packaging`, `brand`, `model`, `spec`, `origin`, `unit`, com texto não vazio.
- CSV de códigos: cabeçalho `code`, cada linha vai para `hs_code_check`.
- JSON de entrada RVC: `fob_cents`, `non_originating_cents`, `domestic_value_cents`, e opcionais `labour_overhead_cents` e `threshold_pct`.
- Mantenha o lote ≤ 1 MB; a amostra incluída tem cerca de 1 KB.

Saída:

- Resumo no terminal: número de linhas, Top-3 por linha, elementos faltantes, versão tarifária, resultados dos códigos e as três fórmulas de RVC.
- Registros de classificação: `$DSH_HOME/storages/hs/` (tabela `classifications`); os arquivos originais não são modificados.
- Arquivo dourado: `samples/quickstart/expected/result.json`, produzido por uma mockup ilustrativo (saída real renderizada).

### Exemplos

Copie este prompt tal e qual (o prompt de demonstração do `package.json`):

```text
我有 20 条产品描述，帮我给出每条的前 3 个 HS 候选编码，再检查 12 项归类要素齐不齐。
```

Ou rode você mesmo (mockup ilustrativo (saída real renderizada); a captura vem deste comando):

```sh
node samples/quickstart/run.mjs --check
```

![Saída real do quickstart do dsh-hs-candidate](https://raw.githubusercontent.com/PerryLink/dsh-hs-candidate/main/docs/assets/quickstart.png)

*20 descrições sintéticas → Top-3 por descrição → checagem dos 12 elementos → versão tarifária 2026.1 → 5 checagens de código → RVC com 3 fórmulas; o arquivo dourado é `samples/quickstart/expected/result.json`, comando e hashes em `screenshots.json`.*

![Saída real do quickstart do dsh-hs-candidate](https://raw.githubusercontent.com/PerryLink/dsh-hs-candidate/main/docs/assets/dsh-hs-candidate-demo.gif)

*A versão animada da mesma execução.*

Aceitação com fixture público: entrada [`fixtures/public/mit/hs-sample.json`](https://github.com/PerryLink/dsh-hs-candidate/blob/main/fixtures/public/mit/hs-sample.json) (amostra pública MIT, 6 linhas); rode de novo `node scripts/acceptance.mjs`, detalhes em `ACCEPTANCE.csv`:

```csv
req_id,metric,threshold,actual,pass,source,counted
SKU-13-A01,Top3 候选（20）,20/20,20,true,public/synthetic,false
SKU-13-A02,缺失要素提示,>=1,12,true,public/synthetic,false
SKU-13-A03,必填要素,12,12,true,public/synthetic,false
SKU-13-A04,税则版本,set,1,true,public/synthetic,false
SKU-13-A05,RVC 简单比值,50,50,true,public/synthetic,false
SKU-13-A06,HS 编码结构,1/1,1,true,public/synthetic,false
SKU-13-A07,RVC 三口径,3,3,true,public/synthetic,false
PS1-QS01,quickstart 样例与金标一致,1/1,1,true,synthetic/quickstart,true
```

*As linhas SKU são checagens com fixture público/sintético (`counted=false`); PS1-QS01 é a repetição da amostra incluída (`counted=true`). Nenhuma é execução de cliente e nenhuma saída é inventada; as colunas completas (incl. `script` e `evidence_sha256`) estão em [`ACCEPTANCE.csv`](ACCEPTANCE.csv).*

## Configuração

Este plugin não tem chaves `Config` do Schemastery: o `cordis.patch.yml` apenas `insert`a uma linha (ver «Instalação em três passos») e os registros de classificação vão para `$DSH_HOME/storages/hs/`. Tudo o que é ajustável é parâmetro por chamada:

| Parâmetro | Padrão | Significado |
|---|---|---|
| `threshold_pct` (`hs_rvc_check`) | `40` | Limite de RVC em porcentagem; `rvc_pct >= threshold_pct` resulta em `qualifies: true` |
| `threshold_pct` (`hs_rvc_report`) | nenhum | Opcional; se omitido, `meets_threshold` é `true` só sem issues (valores negativos/FOB inválido tornam `false`) |
| `domestic_origins` (`hs_rvc_check`) | `["CN", "CHN", "CHINA", "中国"]` | Origens contadas como nacionais/regionais; passe explicitamente para outro acordo |
| `labour_overhead_cents` (`hs_rvc_report`) | `0` | Mão de obra e custos indiretos contados na fórmula build-up |
| `elements` (`hs_elements` / `hs_classify`) | nenhum | Objeto de 12 elementos; chaves ausentes ou vazias contam como faltantes, então só com a descrição faltam as 12 |
| `hs_table` (`hs_lookup`) | nenhum | As linhas de tabela pública que você fornece; a consulta só busca nessa tabela, no máximo 5 linhas |

## FAQ

<details>
<summary>Não instala — e agora?</summary>

Confirme que o DSH é `>=0.2.1-rc.3 <0.4.0 || >=0.2.3-0 <0.3.0-0` e o Node `>=24.9.0 <25` (ver «Compatibilidade») e tente de novo `dsh plugin --profile <profile> add dsh-hs-candidate`; se ainda falhar, abra uma issue com a versão do pacote, uma entrada sintética mínima e o erro completo.

</details>

<details>
<summary>Os códigos candidatos parecem errados — o que revisar?</summary>

Primeiro rode `node samples/quickstart/run.mjs --check` para confirmar que a cadeia funciona e depois veja se a descrição informa material, uso e função. Os candidatos são ordenados por uma tabela pública de palavras-chave, não por uma decisão aduaneira; o código final precisa de revisão humana, e erros estruturais podem ser descartados antes com `hs_code_check`.

</details>

<details>
<summary>Onde os dados ficam? Minha tabela de produtos é alterada?</summary>

Nenhum arquivo de entrada é modificado. Os registros de classificação são gravados apenas no domínio de armazenamento local `$DSH_HOME/storages/hs/` (tabela `classifications`); a sessão lê o CSV/JSON de entrada e o passa às ferramentas como parâmetro, sem upload e sem rede.

</details>

<details>
<summary>Posso usar dados reais de importação?</summary>

Roda localmente, mas este pacote é alpha e validado apenas com dados públicos/sintéticos, então não constitui conclusão de classificação nem de importação; anonimize os dados reais e mantenha um revisor. Não cole declarações reais em issues.

</details>

<details>
<summary>Chama a rede ou um modelo?</summary>

Não. Ferramentas, amostras e aceitação rodam localmente; o código-fonte não tem chamadas HTTP / DNS / WebSocket.

</details>

## Limites de segurança

- **Sem rede e sem chamada a modelo.** A menos que uma ferramenta diga o contrário, não há chamada a modelo nem à rede; entrada e saída ficam locais.
- **Arquivos originais não são modificados.** As gravações vão apenas para `$DSH_HOME/storages/hs/` (tabela `classifications`); o CSV/JSON de entrada é somente leitura.
- **Só candidatos e checagens estruturais, nunca uma decisão.** `hs_classify` só consulta a tabela pública de palavras-chave e dá uma base GIR; `hs_code_check` só valida quantidade de dígitos e faixa de capítulos. O código final sempre exige revisão humana.
- **Erros uniformes e barulhentos.** Cada erro é uma frase simples mais o código `E_XXX` mais uma próxima ação; os sintomas / causas / ações dos três comuns (descrição vazia `E_HS_DESCRIPTION_MISSING`, tamanho ou caracteres do código errados, capítulo reservado) estão em [TROUBLESHOOTING.md](TROUBLESHOOTING.md).
- **Graduação de risco.** `hs_classify` grava arquivos e é R1 (gravação local); os demais são R0 (somente leitura) — ver a tabela de ferramentas em «Recursos principais».

## Permissões e dados

- **Leitura**: o CSV de descrições, o JSON de 12 elementos, o CSV de códigos e o JSON de RVC que você indicar; nenhum outro diretório.
- **Gravação**: `$DSH_HOME/storages/hs/` (registros de classificação); os arquivos originais não são tocados.
- **Rede**: não (sem chamadas HTTP / DNS / WebSocket no código).
- **Sistemas externos**: nenhum (não contata alfândega, ERP nem serviço tarifário).
- **Limite de dados**: apenas amostras públicas/sintéticas; sem dados ou evidência de clientes.

## Limitações conhecidas

- **Apenas validação pública/sintética.** Todas as linhas de aceitação vêm de fixture público ou sintético (`counted=false` nas linhas SKU, `counted=true` na repetição PS1-QS01); sem dados ou evidência de clientes.
- **alpha / parcial / não contabilizado / não GA.** Sem promessa de produção; não é conclusão de classificação nem de importação.
- **Os candidatos vêm de uma tabela pública pequena.** Tem só 5 entradas reais (plásticos, ferro/aço, motores, calças de algodão, computadores portáteis) e, quando menos de 3 coincidem, a lista é completada em ordem fixa; a confiança é só uma pista de ordenação (0.9 / 0.75 / 0.6 em correspondências; ≤0.25 no preenchimento), não uma probabilidade.
- **A versão tarifária é fixa em 2026.1.** As ferramentas não baixam nem atualizam tabelas tarifárias a quente; atualize o plugin quando a versão mudar.
- **Estrutura válida não é classificação correta.** `hs_code_check` só valida 2/4/6/8/10 dígitos e os capítulos 01–97, rejeitando os reservados 00/98/99; ele diz se o código tem forma correta, não se pertence ali.
- **Restrições de formato de entrada.** CSV em UTF-8 com cabeçalho exato; mantenha o lote ≤ 1 MB.
- **Os limites exatos de cada ferramenta** estão na tabela de «Recursos principais» e no `ACCEPTANCE.csv`.

## Compatibilidade

| Dimensão | Estado |
|---|---|
| Harness | DeepSeek Harness `>=0.2.1-rc.3 <0.4.0 \|\| >=0.2.3-0 <0.3.0-0` (`engines.dsh` no `package.json`) |
| Node | `>=24.9.0 <25` (`.nvmrc`: 24) |
| Plataforma | Onde o DSH rodar; apenas arquivos locais |
| Dados | Sem rede, sem chamada a modelo, sem upload |

## Ecossistema e qualidade

- [Espelho no Gitee](https://gitee.com/perrylink/dsh-hs-candidate) (espelho sincronizado; o GitHub é o canônico)
- [Página no dshfind](https://dshfind.com/plugins/PerryLink/dsh-hs-candidate) (instalações e ranking)
- [DSH Market](https://dsh.market/) (publicado)
- **Canal da loja 1024**: rode `npm i -g dsh1024` e depois `dsh1024 plugin --profile <profile> add dsh-hs-candidate` (conta para o ranking de instalações do [deepseek1024.com](https://deepseek1024.com))
- Documentação: [`TROUBLESHOOTING.md`](TROUBLESHOOTING.md) (solução de problemas) · [`PRIVACY.md`](PRIVACY.md) · [`SECURITY.md`](SECURITY.md) · [`EVIDENCE.md`](EVIDENCE.md) · [índice de domínio](https://perrylink.github.io/dsh-plugins/) · [família Checker](https://perrylink.github.io/zh/checkers/) · [família principal](https://github.com/PerryLink/dsh-kit)

### Projetos e verificadores relacionados

Pacotes irmãos e índices de família: [dsh-freight-audit](https://github.com/PerryLink/dsh-freight-audit) · [dsh-pim-lint](https://github.com/PerryLink/dsh-pim-lint)

Cada verificador é um pacote separado, com seu próprio pacote de regras e versão; instale só os que precisar:

| Pacote | Por que é relevante |
|---|---|
| [`dsh-hs-classify`](https://github.com/PerryLink/dsh-hs-classify) | Consistência hierárquica HS para uma classificação declarada |
| [`dsh-origin-rvc-check`](https://github.com/PerryLink/dsh-origin-rvc-check) | Conteúdo regional e determinação de origem |
| [`dsh-customs-doc-check`](https://github.com/PerryLink/dsh-customs-doc-check) | Consistência de documentos de declaração aduaneira |

## Desenvolvimento

```sh
pnpm install --frozen-lockfile                              # node >=24.9.0 <25
pnpm build && pnpm lint && pnpm typecheck && pnpm test      # build tsc + lint + 14 casos node --test
pnpm gate:sku13                                             # portão de aceitação SKU-13 (ACCEPTANCE.csv)
node scripts/acceptance.mjs                                 # repetir a aceitação pública/sintética
node samples/quickstart/run.mjs --check                     # amostra contra o arquivo dourado; deve imprimir quickstart ok
pnpm run pack:check                                         # dry-run do conteúdo publicado (grava pack.json)
```

Versão atual `0.2.9` (igual ao `package.json`). Testes: `node --test test/*.test.mjs` verde (8 arquivos de teste, 14 casos; `pnpm test` já inclui o build). O código TypeScript está em `src/` (`src/core/` tem a lógica de classificação, códigos e RVC; `src/plugin/` a face host e o domínio de armazenamento), a saída de build em `lib/`; os fixtures em `fixtures/public/mit/`, a amostra incluída em `samples/quickstart/` e os registros de aceitação em `evidence/`. O diagrama de estrutura e os banners hero programáticos continuam a ser gerados por [`scripts/gen-readme-assets.py`](scripts/gen-readme-assets.py) (Pillow para os quatro heroes zh/en × claro/escuro; SVG escrito à mão para o par de estrutura claro/escuro; podem ser repetidos com `python scripts/gen-readme-assets.py`); o **hero do README é agora uma captura real**, `docs/assets/dsh-hs-candidate-tool-card-2026-12-13.png`, tirada com Playwright depois de a interface web do DSH v0.3.0-rc.1 renderizar uma sessão fixture com a saída real das ferramentas criada pela tuberia de `00-live/fleet-2026-12-13/assets/toolview-capture/` num `DSH_HOME` isolado (2026-12-13).

Tópicos: `deepseek-harness`, `dsh`, `dsh-plugin`, `hs`, `customs`, `tariff`, `perrylink`, `trade`

## Família e agradecimentos

Este projeto é membro da família de plugins do DeepSeek Harness mantida pela [PerryLink](https://github.com/PerryLink) (todos Apache-2.0). Se este plugin ajudar você, **deixe uma estrela** — ela não desbloqueia nada, mas faz a próxima pessoa encontrá-lo mais facilmente.

- [@PerryLink](https://github.com/PerryLink) — criador e mantenedor: motor de candidatos HS, checagem dos 12 elementos, validação de estrutura de códigos, RVC de três fórmulas, amostra quickstart e suíte de aceitação, e documentação em cinco idiomas.

<details>
<summary>Expandir todos os plugins</summary>

| Plugin | Estado |
|---|---|
| **[dsh-aqua-input-check](https://github.com/PerryLink/dsh-aqua-input-check)** |  |
| **[dsh-archive-check](https://github.com/PerryLink/dsh-archive-check)** |  |
| **[dsh-auto-review](https://github.com/PerryLink/dsh-auto-review)** |  |
| **[dsh-autotier](https://github.com/PerryLink/dsh-autotier)** | 🧊 CONGELADO — ver o README do repositório |
| **[dsh-background-agents](https://github.com/PerryLink/dsh-background-agents)** | 🚫 RETIRADO — ver o README do repositório |
| **[dsh-bid-ca-precheck](https://github.com/PerryLink/dsh-bid-ca-precheck)** |  |
| **[dsh-bid-qual-check](https://github.com/PerryLink/dsh-bid-qual-check)** |  |
| **[dsh-budget](https://github.com/PerryLink/dsh-budget)** | 🧊 CONGELADO — ver o README do repositório |
| **[dsh-cert-mcp](https://github.com/PerryLink/dsh-cert-mcp)** | 🧊 CONGELADO — ver o README do repositório |
| **[dsh-check-pack](https://github.com/PerryLink/dsh-check-pack)** |  |
| **[dsh-checkpoint-rewind](https://github.com/PerryLink/dsh-checkpoint-rewind)** |  |
| **[dsh-claude-move](https://github.com/PerryLink/dsh-claude-move)** | 🧊 CONGELADO — ver o README do repositório |
| **[dsh-click](https://github.com/PerryLink/dsh-click)** |  |
| **[dsh-clinic](https://github.com/PerryLink/dsh-clinic)** |  |
| **[dsh-codemod](https://github.com/PerryLink/dsh-codemod)** |  |
| **[dsh-community-bench](https://github.com/PerryLink/dsh-community-bench)** | 🧊 CONGELADO — ver o README do repositório |
| **[dsh-composer-history](https://github.com/PerryLink/dsh-composer-history)** |  |
| **[dsh-contract-stance](https://github.com/PerryLink/dsh-contract-stance)** |  |
| **[dsh-customs-doc-check](https://github.com/PerryLink/dsh-customs-doc-check)** |  |
| **[dsh-data-quality](https://github.com/PerryLink/dsh-data-quality)** | 🧊 CONGELADO — ver o README do repo |
| **[dsh-defend](https://github.com/PerryLink/dsh-defend)** | 🧊 CONGELADO — ver o README do repositório |
| **[dsh-demurrage-ledger](https://github.com/PerryLink/dsh-demurrage-ledger)** |  |
| **[dsh-dida](https://github.com/PerryLink/dsh-dida)** |  |
| **[dsh-doublecheck](https://github.com/PerryLink/dsh-doublecheck)** |  |
| **[dsh-draw](https://github.com/PerryLink/dsh-draw)** | 🧊 CONGELADO — ver o README do repositório |
| **[dsh-drill-script-check](https://github.com/PerryLink/dsh-drill-script-check)** |  |
| **[dsh-eia-guide-check](https://github.com/PerryLink/dsh-eia-guide-check)** |  |
| **[dsh-emergency-plan](https://github.com/PerryLink/dsh-emergency-plan)** |  |
| **[dsh-essay-rubric-check](https://github.com/PerryLink/dsh-essay-rubric-check)** |  |
| **[dsh-evidence-check](https://github.com/PerryLink/dsh-evidence-check)** |  |
| **[dsh-export-ctl-check](https://github.com/PerryLink/dsh-export-ctl-check)** |  |
| **[dsh-fast](https://github.com/PerryLink/dsh-fast)** |  |
| **[dsh-fmea-table-check](https://github.com/PerryLink/dsh-fmea-table-check)** |  |
| **[dsh-forecast-penalty](https://github.com/PerryLink/dsh-forecast-penalty)** |  |
| **[dsh-fund-research](https://github.com/PerryLink/dsh-fund-research)** |  |
| **[dsh-github-bot](https://github.com/PerryLink/dsh-github-bot)** |  |
| **[dsh-gongwen-flow-check](https://github.com/PerryLink/dsh-gongwen-flow-check)** |  |
| **[dsh-gongwen-word-check](https://github.com/PerryLink/dsh-gongwen-word-check)** |  |
| **[dsh-guard-plan-qc](https://github.com/PerryLink/dsh-guard-plan-qc)** |  |
| **[dsh-hazchem-check](https://github.com/PerryLink/dsh-hazchem-check)** |  |
| **[dsh-hazplan-check](https://github.com/PerryLink/dsh-hazplan-check)** |  |
| **[dsh-hidden-risk-map](https://github.com/PerryLink/dsh-hidden-risk-map)** |  |
| **[dsh-hs-classify](https://github.com/PerryLink/dsh-hs-classify)** |  |
| **[dsh-icd-rule-check](https://github.com/PerryLink/dsh-icd-rule-check)** |  |
| **[dsh-industry-research](https://github.com/PerryLink/dsh-industry-research)** |  |
| **[dsh-lawcite-adapter](https://github.com/PerryLink/dsh-lawcite-adapter)** |  |
| **[dsh-laya](https://github.com/PerryLink/dsh-laya)** |  |
| **[dsh-lc-doc-check](https://github.com/PerryLink/dsh-lc-doc-check)** |  |
| **[dsh-learning-gap-check](https://github.com/PerryLink/dsh-learning-gap-check)** |  |
| **[dsh-library](https://github.com/PerryLink/dsh-library)** |  |
| **[dsh-local-ai](https://github.com/PerryLink/dsh-local-ai)** |  |
| **[dsh-lsp-actions](https://github.com/PerryLink/dsh-lsp-actions)** |  |
| **[dsh-mask](https://github.com/PerryLink/dsh-mask)** |  |
| **[dsh-mcp-panel](https://github.com/PerryLink/dsh-mcp-panel)** |  |
| **[dsh-medrec-qc](https://github.com/PerryLink/dsh-medrec-qc)** |  |
| **[dsh-memento](https://github.com/PerryLink/dsh-memento)** | 🧊 CONGELADO — ver o README do repo |
| **[dsh-nsfc-form-check](https://github.com/PerryLink/dsh-nsfc-form-check)** |  |
| **[dsh-nurse-record-check](https://github.com/PerryLink/dsh-nurse-record-check)** |  |
| **[dsh-observe](https://github.com/PerryLink/dsh-observe)** |  |
| **[dsh-origin-rvc-check](https://github.com/PerryLink/dsh-origin-rvc-check)** |  |
| **[dsh-ota-review-check](https://github.com/PerryLink/dsh-ota-review-check)** |  |
| **[dsh-output-styles](https://github.com/PerryLink/dsh-output-styles)** |  |
| **[dsh-paper-doc-adapter](https://github.com/PerryLink/dsh-paper-doc-adapter)** |  |
| **[dsh-param-repair](https://github.com/PerryLink/dsh-param-repair)** |  |
| **[dsh-permission-rules](https://github.com/PerryLink/dsh-permission-rules)** |  |
| **[dsh-permit-report-check](https://github.com/PerryLink/dsh-permit-report-check)** |  |
| **[dsh-phocinae](https://github.com/PerryLink/dsh-phocinae)** |  |
| **[dsh-phone-inbox](https://github.com/PerryLink/dsh-phone-inbox)** |  |
| **[dsh-pipeline-check](https://github.com/PerryLink/dsh-pipeline-check)** |  |
| **[dsh-pleading-draft](https://github.com/PerryLink/dsh-pleading-draft)** |  |
| **[dsh-policy-brief-draft](https://github.com/PerryLink/dsh-policy-brief-draft)** |  |
| **[dsh-power-loss-split](https://github.com/PerryLink/dsh-power-loss-split)** |  |
| **[dsh-power-ticket-check](https://github.com/PerryLink/dsh-power-ticket-check)** |  |
| **[dsh-ppap-check](https://github.com/PerryLink/dsh-ppap-check)** |  |
| **[dsh-primer](https://github.com/PerryLink/dsh-primer)** |  |
| **[dsh-protest-deadline](https://github.com/PerryLink/dsh-protest-deadline)** |  |
| **[dsh-railway-window](https://github.com/PerryLink/dsh-railway-window)** |  |
| **[dsh-reach](https://github.com/PerryLink/dsh-reach)** | 🧊 CONGELADO — ver o README do repositório |
| **[dsh-repair-order-qc](https://github.com/PerryLink/dsh-repair-order-qc)** |  |
| **[dsh-research-report](https://github.com/PerryLink/dsh-research-report)** |  |
| **[dsh-review-reply-check](https://github.com/PerryLink/dsh-review-reply-check)** |  |
| **[dsh-rulefile-check](https://github.com/PerryLink/dsh-rulefile-check)** |  |
| **[dsh-safety-brief-check](https://github.com/PerryLink/dsh-safety-brief-check)** |  |
| **[dsh-scaffold](https://github.com/PerryLink/dsh-scaffold)** |  |
| **[dsh-score](https://github.com/PerryLink/dsh-score)** | 🧊 CONGELADO — ver o README do repo |
| **[dsh-security-pack](https://github.com/PerryLink/dsh-security-pack)** |  |
| **[dsh-session-pin](https://github.com/PerryLink/dsh-session-pin)** | 🚫 RETIRADO — ver o README do repositório |
| **[dsh-session-sync](https://github.com/PerryLink/dsh-session-sync)** |  |
| **[dsh-site-log-check](https://github.com/PerryLink/dsh-site-log-check)** |  |
| **[dsh-soe-decision-check](https://github.com/PerryLink/dsh-soe-decision-check)** |  |
| **[dsh-soilwater-check](https://github.com/PerryLink/dsh-soilwater-check)** |  |
| **[dsh-sop-sync-check](https://github.com/PerryLink/dsh-sop-sync-check)** |  |
| **[dsh-spc-gbt-adapter](https://github.com/PerryLink/dsh-spc-gbt-adapter)** |  |
| **[dsh-talk](https://github.com/PerryLink/dsh-talk)** |  |
| **[dsh-team-rooms](https://github.com/PerryLink/dsh-team-rooms)** | 🚫 RETIRADO — ver o README do repositório |
| **[dsh-tender-extract](https://github.com/PerryLink/dsh-tender-extract)** |  |
| **[dsh-tender-matrix](https://github.com/PerryLink/dsh-tender-matrix)** |  |
| **[dsh-test-drive](https://github.com/PerryLink/dsh-test-drive)** |  |
| **[dsh-warranty-calc](https://github.com/PerryLink/dsh-warranty-calc)** |  |

</details>

## Licença

[LICENSE](LICENSE) (Apache License 2.0) © 2026 dsh-hs-candidate contributors; veja também `NOTICE` e `THIRD-PARTY-NOTICES`.

<p align="center"><sub>Apache-2.0 · Plugin da comunidade, sem afiliação com a DeepSeek.</sub></p>
