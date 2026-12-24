# dsh-hs-candidate

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md) · [English](README-en.md)

Verificador sin conexión de candidatos de clasificación HS y elementos aduaneros para DeepSeek Harness (DSH). Genera los 3 principales candidatos HS con base GIR a partir de tablas públicas de palabras clave, valida 12 elementos de clasificación, etiqueta la versión arancelaria `2026.1`, verifica la estructura del código HS y calcula el Valor de Contenido Regional (RVC) con tres métodos.

![dsh-hs-candidate tool card](docs/assets/dsh-hs-candidate-tool-card-2026-12-13.png)

## Descripción general

`dsh-hs-candidate` registra 7 herramientas sin conexión que asignan descripciones de productos (material, uso, función) a los 3 principales códigos HS candidatos con base GIR, auditan 12 elementos obligatorios de clasificación para detectar campos faltantes, sellan la versión arancelaria `2026.1`, validan la estructura de códigos HS de 2/4/6/8/10 dígitos (rechazando los capítulos reservados `00`/`98`/`99`) y calculan el RVC mediante las fórmulas de relación simple, reducción (build-down) y acumulación (build-up). Se ejecuta 100 % en local con cero llamadas de red o de modelo. Actualmente en `alpha` con datos sintéticos públicos (mantenimiento activo desde 2026-11-01).

## Inicio rápido

1. Instala el complemento en tu perfil de DSH:

```bash
dsh plugin --profile <profile> add dsh-hs-candidate
```

2. Ejecuta la verificación rápida sintética incluida (se espera `quickstart ok`):

```bash
node samples/quickstart/run.mjs --check
```

3. Llama a `hs_classify` para obtener los 3 principales candidatos y los registros persistidos; luego usa `hs_elements`, `hs_code_check`, `hs_rvc_check` o `hs_rvc_report` según sea necesario.

![dsh-hs-candidate quickstart output](docs/assets/quickstart.png)

## Capacidades principales

- **Top-3 candidatos con base GIR**: `hs_classify` compara descripciones y elementos con la tabla pública integrada de palabras clave, devolviendo 3 candidatos con puntuaciones de clasificación y `gir_basis` (GIR 1 para coincidencias de palabras clave; respaldo etiquetado explícitamente que requiere revisión GIR 3/6 cuando se rellena).
- **Verificación de completitud de 12 elementos**: `hs_elements` audita `product_name`, `material`, `function`, `use`, `composition`, `processing`, `packaging`, `brand`, `model`, `spec`, `origin` y `unit`, informando las claves faltantes y `complete`.
- **Etiquetado de versión arancelaria y búsqueda pública**: Sella `TARIFF_VERSION=2026.1` en cada clasificación; `hs_tariff_version` devuelve la versión activa y el esquema de 12 elementos; `hs_lookup` busca en una tabla HS pública proporcionada por el llamador (hasta 5 filas).
- **Validación de estructura de código HS**: `hs_code_check` valida longitudes de 2/4/6/8/10 dígitos y capítulos `01–97`, rechazando los capítulos reservados `00`/`98`/`99`.
- **Cálculo de RVC con tres métodos**: `hs_rvc_report` calcula RVC por relación simple, reducción (build-down) y acumulación (build-up); `hs_rvc_check` evalúa el cumplimiento del umbral con `domestic_origins` configurable.

## Cómo funciona

![dsh-hs-candidate workflow diagram](docs/assets/dsh-hs-candidate-flow-v5-light.svg)

Las descripciones y las cargas de elementos se comparan con la tabla pública integrada de palabras clave y se completan hasta Top-3 si es necesario; `hs_classify` genera un hash SHA-256 del JSON `"description + elements"` para crear un `classification_id` determinista y lo persiste en `$DSH_HOME/storages/hs/` (tabla `classifications`). La validación de códigos, la búsqueda en tablas y los cálculos de RVC se ejecutan como herramientas R0 de solo lectura.

## Comandos, herramientas e interfaz

Este complemento registra 7 herramientas DSH (R0 solo lectura, R1 escritura local) y no incluye interfaz web personalizada ni comandos slash:

| Herramienta | Nivel de riesgo | Propósito |
| --- | --- | --- |
| `hs_elements` | R0 (solo lectura) | Auditar 12 elementos de clasificación y devolver los campos faltantes |
| `hs_classify` | R1 (escritura local) | Devolver los 3 principales candidatos HS con base GIR y brechas de elementos; persistir en `classifications` |
| `hs_lookup` | R0 (solo lectura) | Buscar en una tabla HS pública proporcionada por el llamador por código o descripción (máx. 5 filas) |
| `hs_tariff_version` | R0 (solo lectura) | Devolver la versión arancelaria actual (`2026.1`) y la lista de 12 elementos |
| `hs_rvc_check` | R0 (solo lectura) | Calcular RVC con un solo método frente a `threshold_pct` (por defecto `40`) |
| `hs_code_check` | R0 (solo lectura) | Validar el formato HS de 2/4/6/8/10 dígitos y capítulos `01–97` (rechaza `00`/`98`/`99`) |
| `hs_rvc_report` | R0 (solo lectura) | Calcular RVC por relación simple, reducción (build-down) y acumulación (build-up) |

Consulta [docs/configuration.md](docs/configuration.md) para ver los parámetros completos de las herramientas, formatos CSV/JSON y códigos de error.

## Configuración

No se exponen claves de `Config` de Schemastery; los registros de clasificación se almacenan en `$DSH_HOME/storages/hs/`. Los umbrales (`threshold_pct`), conjuntos de origen (`domestic_origins`) y costos indirectos (`labour_overhead_cents`) se pasan por llamada de herramienta; consulta [docs/configuration.md](docs/configuration.md).

## Límites de seguridad, permisos y limitaciones conocidas

- **Solo sin conexión**: Cero llamadas HTTP, DNS o WebSocket; nunca se conecta a portales aduaneros, ERP ni servicios arancelarios externos; los archivos CSV/JSON de entrada permanecen en solo lectura.
- **Solo candidatos, no una resolución aduanera**: La tabla pública integrada de palabras clave contiene 5 entradas representativas (plástico, acero, motor eléctrico, pantalones de algodón, portátil) y las puntuaciones (0.9/0.75/0.6 para coincidencias, ≤0.25 para respaldos) son pistas de clasificación, no probabilidades; `hs_code_check` valida únicamente la sintaxis y no verifica la exactitud arancelaria.
- **Versión arancelaria fija y alcance Alpha**: La versión arancelaria está fijada en `2026.1` (sin actualizaciones en vivo); validado solo con datos públicos/sintéticos; tamaño de lote recomendado ≤ 1 MB en CSV.

## Compatibilidad

<!-- automd:compat -->
Node >=24.9.0 <25 | DSH >=0.4.0-alpha.1 <0.5.0-0 | License: Apache-2.0
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> Descargas acumuladas en npm: **5,507** (2026-10-31 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-31:2026-12-21/dsh-hs-candidate); conteo bruto de npm incl. CI/espejos/bots)
<!-- /automd:npm-downloads -->

Dependencias en tiempo de ejecución: `fflate`, `zod`.

## Extensiones y uso avanzado

- **Personalización de reglas TLC (FTA)**: Anula `domestic_origins` y `threshold_pct` en `hs_rvc_check`, o pasa `labour_overhead_cents` a `hs_rvc_report` para verificaciones RVC específicas de cada acuerdo.
- **Flujo de cumplimiento comercial**: Combínalo con `dsh-origin-rvc-check`, `dsh-customs-doc-check` y `dsh-export-ctl-check` para la verificación aduanera previa a la presentación.

## Preguntas frecuentes

**¿Se puede usar directamente la salida de `hs_classify` en una declaración aduanera?**
No. Los candidatos y las notas GIR son pistas de revisión previa procedentes de una pequeña tabla pública de palabras clave y no constituyen una resolución aduanera oficial.

**¿Por qué aprobó `hs_code_check` aunque el código HS podría no corresponder a mi producto?**
`hs_code_check` valida únicamente la longitud de dígitos (2/4/6/8/10) y el rango de capítulos (01–97, rechazando 00/98/99); sigue siendo necesaria la revisión humana de la clasificación.

**¿El complemento edita mi archivo CSV de productos de entrada?**
No. Los archivos de entrada son de solo lectura; solo `hs_classify` escribe registros en `$DSH_HOME/storages/hs/`.

## Ecosistema e interoperabilidad

`dsh-hs-candidate` forma parte de la suite de comercio y aduanas de PerryLink para DSH, interoperando con `dsh-origin-rvc-check`, `dsh-customs-doc-check`, `dsh-import-customs-check` y `dsh-export-ctl-check`. Consulta [docs/family.md](docs/family.md) para ver el catálogo completo.

## Desarrollo y licencia

```bash
pnpm install
pnpm run check
```

Publicado bajo la licencia [Apache-2.0](LICENSE). Complemento comunitario, no afiliado a DeepSeek.

<!-- automd:footer -->
