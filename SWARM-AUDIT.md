# Adductome atlas review and integration — 2026-12-31

This review separates independently developed improvements and their validation limits. Scientific hypotheses and pedagogical simulations are not represented as new experimental measurements.

| Workstream | Outcome | Source branch commit |
|---|---|---|
| navigation | Six research questions and prominent structure catalogue; original 355 protein cards preserved. | [5a2824c](https://github.com/InquilineKea/bioadductomics-atlas/commit/5a2824cd527c50b89af3e405d23dc12b691ce852) |
| visual-ux | Structure-first gallery, dynamic resolution and evidence filters, three-record aligned comparison, persistent compare links and magnification. | [1a839f0](https://github.com/InquilineKea/bioadductomics-atlas/commit/1a839f07f95cdc155c93f88821eeec9349cd762c) |
| measurement-rigor | Isotope timing and recovery model, measurement uncertainty bounds, localization exercise and six source-linked audits. | [bb0cc88](https://github.com/InquilineKea/bioadductomics-atlas/commit/bb0cc887a44a0296f4222f4868a99675c4039656) |
| chemistry-accuracy | 45 records revised, 16 verified molecular references, 16 new local bond records, 32 contextual precursors separated; source IDs preserved. | [f9a4ede](https://github.com/InquilineKea/bioadductomics-atlas/commit/f9a4edee06af86bda7f155cf63efb205d447a8da) |
| mechanistic-network | Nine pathway routes, 60 nodes and 52 evidence links; mass-balanced synthetic recovery and clearance simulation. | [e42650d](https://github.com/InquilineKea/bioadductomics-atlas/commit/e42650dd6bed800128b479e360644313e5746bdd) |
| coverage-audit | 28 prioritized gaps/extensions, 55 distinct PMID references, seven local drawings and 14 referenced structures. | [109c2f5](https://github.com/InquilineKea/bioadductomics-atlas/commit/109c2f5d3b8476691a5a98d5bcb8c9c32ed87c26) |

The original 551 record IDs and underlying literature remain separate from coverage priorities; the latter do not silently count as 28 newly confirmed species. Molecular reference images, related precursor examples, chemically explicit local connectivity and unassigned products are different resolution tiers. The structural validator checks file completeness, identifiers and local paths, not the validity of the underlying chemical claims.

Reported individual tests include 1,296 numerical measurement-grid cases, 120 mechanistic parameter cases, 16 visual interaction checks, and a reconciliation of the original catalogue identifiers. Full integrated verification is separate from branch-local checks.

Integrated checkout: 551/551 original records, 28 coverage priorities (55 distinct source identifiers), 251 unique checked local assets, no validation failures; 1,296 measurement parameter cases passed. All seven linked entry pages had no missing local file paths or duplicate HTML IDs. The generated landing page rebuilt byte-for-byte. Non-PMID source keys are retained but not independently verified by the structural checker. Browser checks follow deployment.

## Second independent pass

| Workstream | Change | Source commit |
|---|---|---|
| navigation-second-pass | Earlier workbench choice, consolidated reference rows and worked 4-HNE–PE handoff, preserving the original card corpus. | [e2858d5](https://github.com/InquilineKea/bioadductomics-atlas/commit/e2858d5834eb472a0362dfae834ee21f95260f41) |
| visual-second-pass | Nine contrast axes, exact matched-record discovery, seven presets, shareable comparison links, optional graph descriptors and JSON export. | [ea7ad07](https://github.com/InquilineKea/bioadductomics-atlas/commit/ea7ad077d0c1c47031c513ed25a987741dc2f28c) |
| measurement-second-pass | Measured 8-oxodG matrix calibration, 19,440 bounded-uncertainty cases, orthogonal checks and eight troubleshooting trees. | [34e7ffc](https://github.com/InquilineKea/bioadductomics-atlas/commit/34e7ffc9d72bf4f88c536969d2c97c1c4a48a8e4) |
| network-second-pass | 13 routes, 90 nodes, 76 evidence-scoped edges and 61 studies; coupled secondary-product and sensitivity-identifiability lab. | [e23839a](https://github.com/InquilineKea/bioadductomics-atlas/commit/e23839a21edbdcb95472b4e5dd831330ca768025) |
| chemistry-second-pass | 30 records refined, 23 molecular references from 22 CIDs and seven improved local product plates. | [8ad4bf4](https://github.com/InquilineKea/bioadductomics-atlas/commit/8ad4bf4761b4f9f1390cd76fd58923c556e97f3b) |
| coverage-second-pass | 45 priorities, 89 primary-paper identifiers, 18 human-specimen records and 27 native-human validation priorities; eleven cached official PubChem depictions. | [1f690b1](https://github.com/InquilineKea/bioadductomics-atlas/commit/1f690b15108c2d06d8a788a50940f5e14443d5ec) |

Deterministic RDKit descriptors were computed for 192 valid, source-linked illustrated molecular reference graphs; all declared formulas matched. These are properties of the graph represented by the source picture, not adduct mass shifts, concentrations, reactivity, kinetics or protein-level geometry. The measurement calibration example explicitly preserves the paper’s reported results separately from calculations based on the printed fits. 

Second-pass branch tests include 573 regression evaluations, 19,440 bounded-model combinations, 360 mechanistic parameter cases, 74 coverage filter checks and 21 visual behavior checks. All workstream branch commits remain intact and traceable. The integrated checkout receives separate validation before deployment.

Integrated second-pass checkout: all 551 original records, 45 coverage priorities, 89 coverage-paper identifiers, 192 reference-graph descriptor sets and 291 unique local assets passed structural checks. The original 1,296 measurement cases, 573 published-fit evaluations, 19,440 uncertainty combinations and 360 mechanistic cases passed on the integrated files. All seven primary page entrypoints had zero duplicate IDs or missing local link paths. Both the landing HTML and computed descriptor JSON reproduced byte-for-byte from their source code. These tests are not biological validation.
