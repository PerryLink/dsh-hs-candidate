# dsh-hs-candidate

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Genera los 3 mejores códigos HS candidatos por descripción de producto, verifica los 12 elementos de clasificación y calcula el RVC** — complemento totalmente sin conexión y sin llamadas externas para DeepSeek Harness.

<!-- automd:compat -->
Node ^24.22.3 || >=26.13.1 · DSH >=0.4.0-rc.1 <0.5.0-0 (adaptado al modo predeterminado PTC de 0.4.1-alpha.1) · License: Apache-2.0
<!-- /automd:compat -->

![Tarjeta de herramienta dsh-hs-candidate](docs/assets/dsh-hs-candidate-tool-card-2026-12-13.png)

## Descripción general

`dsh-hs-candidate` ayuda a equipos de comercio exterior y aduanas a realizar el cribado previo de clasificación arancelaria y el cálculo del contenido de valor regional (RVC). Valida la integridad de los 12 elementos de clasificación (`product_name`, `material`, `function`, `use`, `composition`, `processing`, `packaging`, `brand`, `model`, `spec`, `origin`, `unit`), devuelve los 3 mejores códigos HS candidatos con base `gir_basis` y un `classification_id` SHA-256 trazable, y ejecuta simulaciones RVC de método único y tres métodos. Todos los resultados son solo de referencia; la clasificación definitiva corresponde a la autoridad aduanera.

## Inicio rápido

Instala el complemento:

```bash
dsh plugin --profile <profile> add dsh-hs-candidate
```

Ejecuta la autocomprobación sin conexión incluida (entrada en `samples/quickstart/input/descriptions.csv`):

```bash
node samples/quickstart/run.mjs --check
```

Si todo es correcto, imprimirá `quickstart ok`. En el chat puedes pedir directamente:

> Tengo 20 descripciones de producto; dame los 3 códigos HS candidatos principales para cada una y revisa si faltan elementos de los 12 de clasificación.

![Inicio rápido de dsh-hs-candidate](docs/assets/quickstart.png)

## Capacidades principales

- **Verificación de 12 elementos (`hs_elements`)**: comprueba `product_name`, `material`, `function`, `use`, `composition`, `processing`, `packaging`, `brand`, `model`, `spec`, `origin` y `unit`.
- **Top-3 candidatos HS con registro local (`hs_classify`)**: genera los 3 códigos HS candidatos y su base `gir_basis`, asigna un `classification_id` SHA-256 y lo guarda localmente en la tabla `classifications` de `$DSH_HOME/storages/hs/`.
- **Consulta arancelaria y validación de formato (`hs_lookup` / `hs_code_check` / `hs_tariff_version`)**: busca en la tabla HS pública provista por el solicitante (máximo 5 filas), valida formatos de 2/4/6/8/10 dígitos y capítulos `01–97` (rechaza `00`/`98`/`99`), y devuelve la versión arancelaria (`TARIFF_VERSION=2026.1`).
- **Cálculo de RVC (`hs_rvc_check` / `hs_rvc_report`)**: admite validación RVC de método único con `threshold_pct=40` por defecto y un informe comparativo de relación simple, método deductivo (build-down) y método acumulativo (build-up).

## Cómo funciona

![Flujo de trabajo de dsh-hs-candidate](docs/assets/dsh-hs-candidate-flow-v5-light.svg)

Todas las validaciones, búsquedas, cálculos de RVC y registros locales se ejecutan sin conexión en el entorno local de Node.js, sin tráfico de red externo.

## Comandos, herramientas e interfaz

Este complemento registra 7 herramientas:

| Herramienta | Nivel de riesgo | Descripción |
| --- | --- | --- |
| `hs_elements` | R0 | Verifica la integridad de los 12 elementos de clasificación |
| `hs_classify` | R1 | Genera los 3 mejores candidatos HS y `gir_basis`, guardando el `classification_id` SHA-256 en la tabla local `classifications` |
| `hs_lookup` | R0 | Consulta la tabla HS pública suministrada por el usuario (máximo 5 filas) |
| `hs_tariff_version` | R0 | Devuelve la versión arancelaria vigente (`TARIFF_VERSION=2026.1`) |
| `hs_rvc_check` | R0 | Cálculo RVC de método único (`threshold_pct=40` por defecto) |
| `hs_code_check` | R0 | Valida formato HS de 2/4/6/8/10 dígitos y capítulos `01–97` |
| `hs_rvc_report` | R0 | Genera informe RVC con relación simple, build-down y build-up |

## Configuración

No requiere claves globales de configuración (0 claves Schemastery). Los parámetros de RVC y origen (`threshold_pct`, `domestic_origins`, `labour_overhead_cents`) se pasan por llamada, y el almacenamiento local de clasificaciones usa `$DSH_HOME/storages/hs/`.

## Límites de seguridad, permisos y limitaciones conocidas

- **Sin red y aislado localmente**: no realiza solicitudes HTTP salientes. Solo `hs_classify` escribe en `$DSH_HOME/storages/hs/` (R1); las otras 6 herramientas son de solo lectura (R0).
- **Etapa alpha y tabla integrada**: la tabla incorporada incluye solo 5 entradas representativas (plástico, acero, motor eléctrico, pantalones de algodón, portátil); en uso real debe pasarse la tabla arancelaria completa. Se recomienda CSV <= 1 MB.
- **Límite de cumplimiento**: los candidatos y cálculos RVC son únicamente orientativos y no sustituyen una resolución anticipada vinculante de aduanas.

## Compatibilidad

- **Node.js**: `^24.22.3 || >=26.13.1`
- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (adaptado al modo predeterminado PTC de `0.4.1-alpha.1`)
- **Dependencias de ejecución**: `fflate`, `zod`

## Extensiones y uso avanzado

- Pasa tu propia tabla HS pública filtrada por sector a `hs_lookup` para comparaciones rápidas.
- Encadena `hs_elements` y `hs_classify` en un flujo CSV por lotes para producir listas de campos faltantes y hojas de revisión antes del despacho.
- Consulta arquitectura y compatibilidad detalladas en `docs/`.

## Preguntas frecuentes

**¿Por qué devuelve 3 candidatos en lugar de un único código definitivo?**
La clasificación aduanera depende de atributos físicos y criterio de la autoridad; ofrecer los 3 candidatos principales con `gir_basis` facilita la revisión humana trazable.

**¿Por qué `hs_code_check` rechaza los capítulos `00`, `98` y `99`?**
El Sistema Armonizado estándar comprende los capítulos `01–97`; `00`, `98` y `99` son capítulos especiales o reservados a nivel nacional y se rechazan para evitar errores.

## Ecosistema e interoperabilidad

`dsh-hs-candidate` se complementa con `dsh-hs-classify` (consistencia jerárquica de capítulo/partida/subpartida) y con `dsh-customs-doc-check` u `dsh-origin-rvc-check` para la revisión documental y de origen posterior.

## Desarrollo y licencia

Comandos habituales de desarrollo:

```bash
pnpm run check
pnpm run test
node samples/quickstart/run.mjs --check
```

Distribuido bajo licencia `Apache-2.0`; consulta `LICENSE`.
