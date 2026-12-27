# Bioadductomics Atlas

**[Launch the interactive atlas](https://inquilinekea.github.io/bioadductomics-atlas/)**

[Explore 3D molecules](https://inquilinekea.github.io/bioadductomics-atlas/#molecules) ·
[Explore DNA damage](https://inquilinekea.github.io/bioadductomics-atlas/#bases) ·
[Open adductomics](https://inquilinekea.github.io/bioadductomics-atlas/#omics) ·
[Download PDF](https://github.com/InquilineKea/bioadductomics-atlas/raw/refs/heads/main/Protein%20Damage%20Atlas.pdf)

**Residua** is an illustrated reference to protein and DNA damage. The live
atlas runs in your browser without an account or installation. For offline
use, open [the HTML file on GitHub](Protein%20Damage%20Atlas.html), choose
**Download raw file**, then open the downloaded file in a modern browser.

## Explore

- **3D lab**: choose a structure, rotate by dragging, zoom with the wheel
  or pinch, pan with Shift-drag and double-click to reset. Arrow keys,
  `+`, `-` and Home also work. Select two atoms for an equilibrium distance.
  Switch between ball and stick, sticks, and space filling.
- **Vibrations**: select a stick or step through the mode list. Use the
  spectrum's zoom controls to separate nearby frequencies. Play, scrub the
  phase, show vectors or center on a moving atom. Export a 32-frame XYZ
  trajectory or all mass-weighted eigenvectors as JSON.
- **Open file**: inspect the first frame of XYZ or the first V2000 MOL/SDF
  record locally. Up to 500 atoms and 2 MB. XYZ bonds are inferred from
  distances; aromatic V2000 bonds are drawn as single sticks. Imported
  coordinates do not contain a Hessian, so they do not get a synthetic spectrum.
- **DNA damage**: compare pairing, copying and repair across 137 entries.
  For example, compare the G-C, 8-oxoG-C and 8-oxoG-A models. The collection
  includes artifacts and alternative routes, not 137 unique chemical species.
- **Crosslinks and adductomics**: inspect partners, search neutral mass
  differences, export candidates and compare condition-specific rates
  and equilibrium-derived free energies. A mass match is not identification.

## What is calculated

The 44 built-in models include four isolated base pairs, free bases,
amino acids, crosslink products and reactive carbonyls. All 2,448 internal
modes come from [OpenMOPAC](https://doi.org/10.21105/joss.08025) PM7
geometry optimizations followed by harmonic FORCE calculations. These are
unscaled semiempirical predictions for single neutral gas-phase structures,
not experimental IR spectra, solvated ensembles or whole macromolecules.
Low-frequency motions are particularly conformer-sensitive. A small gradient
and positive internal frequencies do not prove a global energy minimum.

- `sources/conformers.json` preserves the PubChem 3D starting structures,
  indexed by CID within each record. Proton relocations for selected
  tautomers and the starting pair alignments are in `normal-modes.mjs`.
  The optimizer is unconstrained. Contact dashes mark selected donor-acceptor
  pairs, not new covalent bonds. Atom numbers follow array order, not locants.
- `sources/modes.json` stores optimized coordinates (angstroms) in the FORCE
  frame, atomic masses (amu), formal connectivity (zero-based), gradient norm,
  the first 3N-6 modes, wavenumbers `f` (inverse centimeters), transition
  dipoles `dip` (MOPAC units), and mass-weighted XYZ components `u` stored
  as integers in units of 0.0001. Six rigid-body modes are omitted.
  The renderer divides by the square root of each atom's mass before scaling
  the motion for visibility. Playback speed does not represent physical time.
- `records.txt` and `lesions.txt` are the curated protein and DNA records.
  `sources/references.json` is the portable metadata snapshot. The published
  source library is generated from the cited keys, not from search results.
  Evidence context does not establish clinical relevance, frequency or causation.

## Build and check

Use Node.js 23.6 or a compatible newer version. No package installation is
required. `node build.mjs` rebuilds both `index.html` and the identical
`Protein Damage Atlas.html` offline. Commit both files to `main` to update
the GitHub Pages site and the offline download together.
`node proof/verify.mjs` on Windows uses installed Microsoft Edge and
`pdftotext` on PATH to test navigation, the renderer, mouse and touch input,
data, print overflow and text order, and regenerate the PDF. Browser state
under `proof/viewer/` and screenshots under `proof/` are not build inputs.
The browser's Print atlas command also prints the full reference.

Normal-mode recalculation is optional, not part of a normal build. The job
runner is pinned to the preinstalled Windows OpenMOPAC executable used for
this edition (MOE distribution labelled 23.2.4; calculation banner 23.2.0).
Its SHA-256 is checked by the script. No executable is distributed. With the
matching reviewed installation, `node normal-modes.mjs gc` recalculates
one named model; without IDs it fills missing entries. Raw jobs stay under
`proof/mopac/`. `--archive` is a separate optional PubChem retrieval step
for missing starting records; it is not needed to read or build the atlas.
