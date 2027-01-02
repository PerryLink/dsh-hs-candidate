# dsh-hs-candidate

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Proposez les 3 meilleurs codes HS candidats par description produit, contrôlez les 12 éléments de classement et calculez le RVC** — plugin DeepSeek Harness 100 % hors ligne et sans appel réseau externe.

<!-- automd:compat -->
Node ^24.22.3 || >=26.13.1 · DSH >=0.4.0-rc.1 <0.5.0-0 (adapté au mode PTC par défaut de 0.4.1-alpha.1) · License: Apache-2.0
<!-- /automd:compat -->

![Carte outil dsh-hs-candidate](docs/assets/dsh-hs-candidate-tool-card-2026-12-13.png)

## Présentation

`dsh-hs-candidate` accompagne les équipes commerce international et douane dans le pré-contrôle du classement tarifaire et le calcul de la teneur en valeur régionale (RVC). Il vérifie la complétude des 12 éléments de classement (`product_name`, `material`, `function`, `use`, `composition`, `processing`, `packaging`, `brand`, `model`, `spec`, `origin`, `unit`), propose les 3 meilleurs codes HS candidats avec la base `gir_basis` et un identifiant SHA-256 `classification_id` traçable, et réalise des calculs RVC mono-méthode ou comparatifs sur trois méthodes. Tous les résultats sont fournis à titre indicatif ; seule l'autorité douanière décide du classement officiel.

## Démarrage rapide

Installez le plugin :

```bash
dsh plugin --profile <profile> add dsh-hs-candidate
```

Exécutez l'auto-vérification hors ligne intégrée (entrée : `samples/quickstart/input/descriptions.csv`) :

```bash
node samples/quickstart/run.mjs --check
```

En cas de succès, la commande affiche `quickstart ok`. Dans le chat, vous pouvez demander :

> J'ai 20 descriptions de produits ; donne-moi les 3 meilleurs codes HS candidats pour chacune et vérifie si les 12 éléments de classement sont complets.

![Démarrage rapide dsh-hs-candidate](docs/assets/quickstart.png)

## Capacités clés

- **Contrôle des 12 éléments (`hs_elements`)** : vérifie `product_name`, `material`, `function`, `use`, `composition`, `processing`, `packaging`, `brand`, `model`, `spec`, `origin` et `unit`.
- **Top-3 candidats HS avec journalisation locale (`hs_classify`)** : renvoie les 3 meilleurs codes HS candidats et la base `gir_basis`, puis enregistre le `classification_id` SHA-256 dans la table locale `classifications` sous `$DSH_HOME/storages/hs/`.
- **Recherche tarifaire et contrôle de format (`hs_lookup` / `hs_code_check` / `hs_tariff_version`)** : interroge une table HS publique fournie par l'appelant (5 lignes max), vérifie les formats à 2/4/6/8/10 chiffres et les chapitres `01–97` (rejetant `00`/`98`/`99`), et retourne la version tarifaire (`TARIFF_VERSION=2026.1`).
- **Calcul RVC (`hs_rvc_check` / `hs_rvc_report`)** : prend en charge le calcul RVC simple (`threshold_pct=40` par défaut) et un rapport comparatif ratio simple, méthode déductive (build-down) et méthode cumulative (build-up).

## Fonctionnement

![Flux de travail dsh-hs-candidate](docs/assets/dsh-hs-candidate-flow-v5-light.svg)

L'ensemble des vérifications d'éléments, recherches, calculs RVC et stockages locaux s'exécute hors ligne dans Node.js sans aucune requête externe.

## Commandes, outils et interface

Ce plugin enregistre 7 outils :

| Outil | Niveau de risque | Description |
| --- | --- | --- |
| `hs_elements` | R0 | Contrôle la complétude des 12 éléments de classement |
| `hs_classify` | R1 | Génère le Top-3 HS et `gir_basis`, et persiste `classification_id` SHA-256 dans la table locale `classifications` |
| `hs_lookup` | R0 | Recherche dans une table HS publique fournie par l'appelant (5 lignes max) |
| `hs_tariff_version` | R0 | Retourne la version tarifaire active (`TARIFF_VERSION=2026.1`) |
| `hs_rvc_check` | R0 | Calcul RVC mono-méthode (`threshold_pct=40` par défaut) |
| `hs_code_check` | R0 | Vérifie le format HS 2/4/6/8/10 chiffres et les chapitres `01–97` |
| `hs_rvc_report` | R0 | Produit un rapport RVC (ratio simple, build-down, build-up) |

## Configuration

Aucune clé de configuration globale n'est requise (0 clé Schemastery). Les paramètres RVC et d'origine (`threshold_pct`, `domestic_origins`, `labour_overhead_cents`) sont passés à chaque appel, et l'historique local est stocké dans `$DSH_HOME/storages/hs/`.

## Limites de sécurité, permissions et restrictions connues

- **Zéro réseau** : aucun appel HTTP sortant. Seul `hs_classify` écrit dans `$DSH_HOME/storages/hs/` (R1) ; les 6 autres outils sont strictement en lecture seule (R0).
- **Phase alpha et table intégrée** : la table embarquée ne contient que 5 entrées représentatives (plastique, acier, moteur électrique, pantalon en coton, ordinateur portable). Fournissez votre propre table tarifaire en production ; taille CSV recommandée <= 1 Mo.
- **Portée réglementaire** : les candidats et calculs RVC sont purement consultatifs et ne remplacent pas un renseignement tarifaire contraignant des douanes.

## Compatibilité

- **Node.js** : `^24.22.3 || >=26.13.1`
- **DeepSeek Harness** : `>=0.4.0-rc.1 <0.5.0-0` (adapté au mode PTC par défaut de `0.4.1-alpha.1`)
- **Dépendances d'exécution** : `fflate`, `zod`

## Extensions et usage avancé

- Transmettez votre propre extrait de table HS publique à `hs_lookup` pour un ciblage sectoriel.
- Enchaînez `hs_elements` et `hs_classify` sur un lot CSV afin de produire la liste des champs manquants et la feuille de revue avant déclaration.
- Consultez l'architecture et la compatibilité détaillées dans `docs/`.

## Questions fréquentes

**Pourquoi renvoyer 3 candidats au lieu d'un code unique ?**
Le classement douanier dépend des caractéristiques physiques et de l'appréciation douanière ; le Top-3 accompagné de `gir_basis` permet une validation humaine traçable.

**Pourquoi `hs_code_check` rejette-t-il les chapitres `00`, `98` et `99` ?**
Le Système harmonisé standard couvre les chapitres `01–97` ; `00`, `98` et `99` sont des chapitres spéciaux ou réservés au niveau national et sont rejetés pour éviter les erreurs de saisie.

## Écosystème et interopérabilité

`dsh-hs-candidate` s'articule avec `dsh-hs-classify` (cohérence hiérarchique chapitre/position/sous-position) ainsi qu'avec `dsh-customs-doc-check` ou `dsh-origin-rvc-check` pour le contrôle documentaire et d'origine.

## Développement et licence

Commandes de développement courantes :

```bash
pnpm run check
pnpm run test
node samples/quickstart/run.mjs --check
```

Distribué sous licence `Apache-2.0` ; voir `LICENSE`.
