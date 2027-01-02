# dsh-hs-candidate

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Top-3-HS-Kandidatencodes aus Produktbeschreibungen vorschlagen, 12 Einreihungsmerkmale prüfen und RVC berechnen** — vollständig offline arbeitendes Zollklassifizierungs-Plugin ohne externe Aufrufe für DeepSeek Harness.

<!-- automd:compat -->
Node ^24.22.3 || >=26.13.1 · DSH >=0.4.0-rc.1 <0.5.0-0 (angepasst an den 0.4.1-alpha.1 PTC-Standardmodus) · License: Apache-2.0
<!-- /automd:compat -->

![dsh-hs-candidate Tool-Karte](docs/assets/dsh-hs-candidate-tool-card-2026-12-13.png)

## Überblick

`dsh-hs-candidate` unterstützt Außenhandels- und Zollteams bei der Vorprüfung der Zolltarifeinreihung und der RVC-Berechnung (Regional Value Content). Das Plugin prüft die Vollständigkeit aller 12 Einreihungsmerkmale (`product_name`, `material`, `function`, `use`, `composition`, `processing`, `packaging`, `brand`, `model`, `spec`, `origin`, `unit`), liefert die Top-3-HS-Kandidatencodes samt `gir_basis`-Begründung und nachvollziehbarer SHA-256-`classification_id` und unterstützt Einzel- sowie Drei-Methoden-RVC-Analysen. Alle Ergebnisse dienen ausschließlich als unverbindliche Prüfhilfe; verbindlich entscheidet allein die Zollbehörde.

## Schnellstart

Plugin installieren:

```bash
dsh plugin --profile <profile> add dsh-hs-candidate
```

Eingebauten Offline-Selbsttest ausführen (Eingabe: `samples/quickstart/input/descriptions.csv`):

```bash
node samples/quickstart/run.mjs --check
```

Bei Erfolg wird `quickstart ok` ausgegeben. Im Chat können Sie direkt fragen:

> Ich habe 20 Produktbeschreibungen – gib mir jeweils die Top-3-HS-Kandidatencodes und prüfe, ob alle 12 Einreihungsmerkmale vollständig sind.

![dsh-hs-candidate Schnellstart](docs/assets/quickstart.png)

## Kernfunktionen

- **Prüfung der 12 Einreihungsmerkmale (`hs_elements`)**: prüft `product_name`, `material`, `function`, `use`, `composition`, `processing`, `packaging`, `brand`, `model`, `spec`, `origin` und `unit`.
- **Top-3-HS-Kandidaten mit lokaler Protokollierung (`hs_classify`)**: gibt Top-3-HS-Kandidatencodes und `gir_basis` aus und speichert die SHA-256-`classification_id` lokal in der Tabelle `classifications` unter `$DSH_HOME/storages/hs/`.
- **Tarifsuche und Formatprüfung (`hs_lookup` / `hs_code_check` / `hs_tariff_version`)**: durchsucht eine vom Aufrufer bereitgestellte öffentliche HS-Tabelle (max. 5 Zeilen), prüft 2/4/6/8/10-stellige Codes sowie Kapitel `01–97` (lehnt `00`/`98`/`99` ab) und gibt die Tarifversion (`TARIFF_VERSION=2026.1`) zurück.
- **RVC-Berechnung (`hs_rvc_check` / `hs_rvc_report`)**: Einzelmethoden-Prüfung (Standard `threshold_pct=40`) sowie Vergleichsbericht aus einfacher Quote, Abzugsmethode (build-down) und Aufbaumethode (build-up).

## Funktionsweise

![dsh-hs-candidate Ablauf](docs/assets/dsh-hs-candidate-flow-v5-light.svg)

Alle Merkmalsprüfungen, Kandidatenabgleiche, RVC-Berechnungen und lokalen Speicherungen laufen vollständig offline in der lokalen Node.js-Laufzeit ohne externe Netzwerkanfragen.

## Befehle, Tools und Oberfläche

Das Plugin registriert 7 Tools:

| Tool-Name | Risikostufe | Beschreibung |
| --- | --- | --- |
| `hs_elements` | R0 | Prüft die Vollständigkeit der 12 Einreihungsmerkmale |
| `hs_classify` | R1 | Erzeugt Top-3-HS-Kandidaten samt `gir_basis` und speichert SHA-256-`classification_id` lokal in `classifications` |
| `hs_lookup` | R0 | Durchsucht eine vom Aufrufer übergebene öffentliche HS-Tabelle (max. 5 Zeilen) |
| `hs_tariff_version` | R0 | Gibt die aktuelle Tarifversion (`TARIFF_VERSION=2026.1`) zurück |
| `hs_rvc_check` | R0 | Einzelmethoden-RVC-Prüfung (Standard `threshold_pct=40`) |
| `hs_code_check` | R0 | Prüft 2/4/6/8/10-stelliges HS-Format und Kapitel `01–97` |
| `hs_rvc_report` | R0 | Erstellt RVC-Bericht mit einfacher Quote, Build-Down und Build-Up |

## Konfiguration

Es sind keine globalen Konfigurationsschlüssel erforderlich (0 Schemastery-Schlüssel). RVC-Schwellenwerte und Ursprungsparameter (`threshold_pct`, `domestic_origins`, `labour_overhead_cents`) werden pro Aufruf übergeben; die lokale Ablage nutzt `$DSH_HOME/storages/hs/`.

## Sicherheitsgrenzen, Berechtigungen und bekannte Einschränkungen

- **Kein Netzwerkzugriff**: keinerlei ausgehende HTTP-Anfragen. Nur `hs_classify` schreibt lokal nach `$DSH_HOME/storages/hs/` (R1); die übrigen 6 Tools sind rein lesend (R0).
- **Alpha-Status und eingebaute Tabelle**: die mitgelieferte Beispieltabelle umfasst nur 5 repräsentative Einträge (Kunststoff, Stahl, Elektromotor, Baumwollhose, Laptop). Im Produktiveinsatz sollte eine vollständige Zolltarif-Tabelle übergeben werden; empfohlene CSV-Größe <= 1 MB.
- **Compliance-Grenze**: alle Kandidatencodes und RVC-Ergebnisse dienen nur der Vorprüfung und ersetzen keine verbindliche Zolltarifauskunft.

## Kompatibilität

- **Node.js**: `^24.22.3 || >=26.13.1`
- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (angepasst an den `0.4.1-alpha.1` PTC-Standardmodus)
- **Laufzeitabhängigkeiten**: `fflate`, `zod`

## Erweiterungen und fortgeschrittene Nutzung

- Übergeben Sie branchenspezifische Auszüge Ihrer öffentlichen HS-Tabelle an `hs_lookup`.
- Kombinieren Sie `hs_elements` und `hs_classify` in Batch-CSV-Prüfläufen zur Erstellung von Fehlteillisten und Prüfblättern vor der Anmeldung.
- Weitere Architektur- und Kompatibilitätsdetails finden Sie unter `docs/`.

## Häufige Fragen

**Warum werden Top-3-Kandidaten statt eines einzelnen endgültigen Codes ausgegeben?**
Die Zolleinreihung hängt von physischen Wareneigenschaften und behördlicher Auslegung ab; Top-3-Kandidaten mit `gir_basis` ermöglichen eine nachvollziehbare fachliche Freigabe.

**Warum lehnt `hs_code_check` die Kapitel `00`, `98` und `99` ab?**
Das internationale Harmonisierte System umfasst die Kapitel `01–97`; `00`, `98` und `99` sind nationale Sonder- bzw. Reservekapitel und werden zur Fehlervermeidung abgewiesen.

## Ökosystem und Interoperabilität

`dsh-hs-candidate` lässt sich mit `dsh-hs-classify` (Hierarchieprüfung Kapitel/Position/Unterposition) sowie `dsh-customs-doc-check` oder `dsh-origin-rvc-check` für die nachgelagerte Dokumenten- und Ursprungsprüfung verbinden.

## Entwicklung und Lizenz

Übliche Entwicklungsbefehle:

```bash
pnpm run check
pnpm run test
node samples/quickstart/run.mjs --check
```

Veröffentlicht unter der `Apache-2.0`-Lizenz; Details siehe `LICENSE`.
