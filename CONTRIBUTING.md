# Maintaining the Adductome Atlas

The atlas is a scientific reference and set of research tools, not a diagnosis, a list of universally harmful molecules or a census of damage in living humans.

## Keep the chemical distinctions intact

- An atlas record is an observation, comparator, mechanism, artifact or candidate, not necessarily an independent molecular species. Keep its stable ID when revising descriptions.
- A complete reference structure, a precursor, a product fragment, a generic local bond, and a starting-site depiction are different evidence objects. Do not call a precursor picture a product picture. Explain precisely what a drawing represents.
- A molecular graph derived from a name or motif is not an experimental structure. Specify when stereochemistry, regioisomer, protonation, tautomer or sequence context has not been established.
- A local fragment can be more useful than an invented whole adduct: R groups are unknown substituents unless explicitly identified. An unresolved product should remain unresolved rather than receive a decorative chemical-looking image.
- Retain primary citations and species/material context. Distinguish isolated standards, model chemistry, in-vitro assays, cells, animal tissues, human samples and inferred mechanisms.
- Detection, measured abundance, site occupancy, formation flux, clearance, functional impairment and clinical outcomes are separate endpoints. Numerical simulations are labeled model examples unless calibrated and independently validated.

## Local quality checks (no paid service)

Run `node validate-visual-catalogue.mjs` in a checkout. It reconciles the gallery against the four original catalogues, checks IDs, required provenance, local SVG asset paths, original-record destinations, and reports coverage categories. A passing check is structural integrity, not chemical validation.

When changing visual data, also test the actual entry page, gallery search, evidence filters, deep links, enlargement, and small-screen layout. For additions to `chemical-plates/`, retain a reproducible SMILES manifest and explain the scope of each local model. Prefer exact compound identity and evidence over sheer picture count.

When adding companion sections, include a concrete question the section answers; link to exact existing records and source papers. Avoid decorative cross-links and duplicate pages. Preserve unlisted pages and `noindex` choices in the sitemap.

When the molecular catalogue changes, regenerate `structure-descriptors.json` with `python compute-structure-descriptors.py` (RDKit installed). Match the descriptor to the exact depiction path and SMILES. Do not apply a computed property to a different tautomer, isomer or product, or treat the reference graph mass as the adduct addition mass. Local R-group illustrations are excluded.
