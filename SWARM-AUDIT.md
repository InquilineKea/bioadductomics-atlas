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
