# Adductome Atlas — The Molecular Damage Encyclopedia (Residua 3.0)

**[The Chemical Lives of Amino Acids](https://inquilinekea.github.io/bioadductomics-atlas/#studio?tool=lineage)** ·
[Invisible damage](https://inquilinekea.github.io/bioadductomics-atlas/#studio?tool=isomers) ·
[Blood adducts](https://inquilinekea.github.io/bioadductomics-atlas/#studio?tool=exposome&view=dark) ·
[Site susceptibility](https://inquilinekea.github.io/bioadductomics-atlas/#studio?tool=outcomes&view=access)

**[Open the Adductome Atlas](https://inquilinekea.github.io/bioadductomics-atlas/)** · [Launch the full interactive atlas directly](https://inquilinekea.github.io/bioadductomics-atlas/Protein%20Damage%20Atlas.html#home)

<p align="center">
  <a href="https://inquilinekea.github.io/bioadductomics-atlas/#links?group=bridge&amp;id=diTyr">
    <img src="crosslink.svg" width="560" alt="Dityrosine crosslink between two proteins. The gold bond connects the two tyrosine rings.">
  </a>
</p>

[Explore the human proteome](https://inquilinekea.github.io/bioadductomics-atlas/#studio?tool=proteome) ·
[Find glycation overlaps](https://inquilinekea.github.io/bioadductomics-atlas/#studio?tool=proteome&view=sites&chem=glycation&partner=functional&life=retained) ·
[Age a collagen bridge](https://inquilinekea.github.io/bioadductomics-atlas/#studio?tool=architecture) ·
[Explore hydroxyproline](https://inquilinekea.github.io/bioadductomics-atlas/#studio?tool=hyp) ·
[Crosslink gallery](https://inquilinekea.github.io/bioadductomics-atlas/#studio?tool=architecture&view=gallery&id=glucosepane) ·
[Explore 3D molecules](https://inquilinekea.github.io/bioadductomics-atlas/#molecules) ·
[Explore DNA damage](https://inquilinekea.github.io/bioadductomics-atlas/#bases) ·
[Open adductomics](https://inquilinekea.github.io/bioadductomics-atlas/#omics)

**Residua** is an illustrated reference to protein, DNA and RNA damage. The live
atlas runs in your browser without an account or installation. The landing page provides a static, searchable index of all protein catalogue records, source links, a clickable chemistry-by-residue record matrix, a side-by-side source-record comparator, and three guided demonstrations without downloading the full 21 MB offline runtime. Original root hash links are forwarded to the identical standalone app. For offline
use, open [the HTML file on GitHub](Protein%20Damage%20Atlas.html), choose
**Download raw file**, then open the downloaded file in a modern browser.
That one file contains the visualization, coordinate data, calculations,
audio controls and reference metadata. No separate document is needed.

This atlas was built with AI assistance and has not been peer reviewed. [How this was built](#how-this-was-built) says what the commit history shows, and [Data sources and credits](#data-sources-and-credits) lists the external data it reuses and under what terms.

## Experimental Ramachandran shifts after adduction and crosslinking

[Explore paired experimental protein backbone torsions](https://inquilinekea.github.io/bioadductomics-atlas/adduct-ramachandran.html): mouse FABP4 apo, noncovalent and covalent 4-HNE; human and E. coli thioredoxin redox disulfides; human collagen IV NC1 native–recombinant structural context. Twenty-one comparisons, true deposited coordinates, circular angular differences, matched controls and NMR model clouds, plus an individual/binned directional vector field. [Local peptide torsion-energy simulations](https://inquilinekea.github.io/bioadductomics-atlas/adduct-torsion-simulation.html) add eleven MMFF94s surfaces around documented modification sites. Not ab initio simulation or a causal damage score.

**[Rowan selective torsion benchmark proposal](https://inquilinekea.github.io/bioadductomics-atlas/rowan-torsion-benchmark.html):** seven native/adduct comparisons, 66 paired target coordinates, 114 unique chemical-state cells and 228 regenerated XYZ/SDF launch candidates. First 12 constrained xTB jobs proposed, with optional targeted DFT only after a gate; no Rowan computation has been submitted.

## Taurine conjugation and bile-acid chemistry

[Explore 14 illustrated structures](https://inquilinekea.github.io/bioadductomics-atlas/taurine-conjugation.html) covering BAAT bile acid amidation, microbial deconjugation, short/long-chain N-acyl taurines, chlorotaurine and mitochondrial tRNA modification. These are physiological and reactive-context comparators, not additions to counts of protein damage.

## Protein lipidation and fatty acylation

[23 illustrated modification comparisons](https://inquilinekea.github.io/bioadductomics-atlas/protein-lipidation.html), including S-acyl chain variants, N-myristoylation, prenylation, Wnt and Hedgehog lipidation, ghrelin octanoylation, lysine lipoylation, LC3–PE/PS and GPI anchoring. Models and mass increments are explicitly distinguished from measured protein structures and damage. The original 29-record expanded catalogue retains its counts.

## Measurement evidence audit

[Open the measurement audit](https://inquilinekea.github.io/bioadductomics-atlas/#measurement-evidence) in the lightweight entrance. Selected human T3 feature rows reproduce the published same-charge neutral difference and thiolate mass convention, with guards for a 6+ dimer, a sodium-associated signal and a non-Cys34 feature whose reported mass already uses the neutral subtraction. A source-scoped comparison of three collagen crosslinks and an explicitly hypothetical response-factor slider distinguish abundance and occupancy from raw ion signal. The original standalone application and source data are preserved. Run `node --test evidence-lens.test.mjs` for arithmetic and domain-boundary checks.

## Hear a molecular vibration

Open [propionyllysine, mode 34](https://inquilinekea.github.io/bioadductomics-atlas/#molecules?id=propionyl&mode=34)
and select **Hear mode**. The calculated 995.76 cm⁻¹ vibration corresponds to
29.852 THz. The default mapping plays it as a 995.76 Hz sine tone. Move
the slider under the molecule, choose a mode or click a spectral stick.
The same selection changes the tone and the atomic displacement vectors.
**Mute** keeps the animation running; **Pause** stops both. No sound plays
without opting in.

The animation follows the audio clock while sound is playing. At 1x,
every 1,024 cycles of the mapped tone correspond to one visible cycle
(about 0.97 cycles/s in this example). **Pulse with motion** swells the
tone at the positive peak of each displayed cycle. Uncheck it for a steady
tone. The sign of a normal mode is arbitrary; the pulse is a timing cue,
not an intensity measurement. Changing visual speed changes the slowdown
and pulse rate, not the pitch.

**Down 35 octaves** instead starts from the physical frequency in Hz
(wavenumber in cm⁻¹ times 29,979,245,800 cm/s), divided by 2³⁵. In either
mapping, pitches below 80 Hz are raised by whole octaves, displayed beside
the pitch. This makes soft modes easier to hear but can change pitch ordering.
Motion follows the displayed pitch including any octave lift, not the
physical vibration rate. Web Audio works offline. In [lysine vs. n-butyryllysine](https://inquilinekea.github.io/bioadductomics-atlas/#studio?tool=compare&id=butyryl),
select **Hear modes** to listen to the before model, the after model or both.
Each side follows its own mode and rate. Click a molecule's name to open
the selected mode in the full 3D lab.

## Deleteriome metabolites

[Open the small-molecule deleteriome catalogue](https://inquilinekea.github.io/bioadductomics-atlas/deleteriome-metabolites.html): 62 source-linked entries spanning metabolite repair, reactive precursors, covalent products, context-dependent metabolites and dark-metabolome leads. Includes calculation and experimental validation guidance, search/filter/JSON export and a hypothetical site-occupancy comparison. This is separate from the 355 original protein records; no normal-aging harm is inferred from rarity alone.

[Detailed chemical monographs](https://inquilinekea.github.io/bioadductomics-atlas/cyclic-adduct-chemistry.html) — 31 formula/identity records for cyclic homocysteine/adducts, NAD(P)HX epimers and cyclized forms, dGSH anomers/disulfides, 4-PE and kynurenine lens chemistry. Includes measured pKa, specified structure/analytical evidence, exact neutral and ion-mass comparisons, and links to source structures. Original protein catalogue remains separate.

## Metabolite chemistry

- [Protein methylation](https://inquilinekea.github.io/bioadductomics-atlas/#studio?tool=network&id=sam):
  distinguish enzyme-directed lysine, arginine and histidine marks from
  possible spontaneous methylation of long-lived lens proteins.
- [Short-chain acylation](https://inquilinekea.github.io/bioadductomics-atlas/#studio?tool=network&id=scfa):
  propionate and butyrate can supply activated donors. Neither exposure
  nor mass alone proves a pathway. Compare propionylation with acrolein
  addition at [the same mass](https://inquilinekea.github.io/bioadductomics-atlas/#omics?mass=56.026215).
- [TCA cycle](https://inquilinekea.github.io/bioadductomics-atlas/#studio?tool=network&id=tca):
  separate direct fumarate capture at cysteine from succinyl-CoA transfer
  to lysine, downstream metabolites and citrate buffer artifacts. This is
  selected evidence, not an assertion that every intermediate forms an adduct.

## Research lab

All 41 tools run in the offline file. No runtime API, plugin or package is
needed. This edition contains 355 catalogue entries (including 50 DNA-protein
records), 137 DNA records, 30 RNA records and 490 bibliography entries. Some entries are
comparators, alternate routes or artifacts, not unique damage products.

**Read the labels first.** A reported result belongs to its cited sample or
model system. A calculation is a derived quantity, not an observation.
Scenarios use editable assumptions. A missing assignment is not a negative
result.

### Chemical lives · 13 connected views

Choose **Chemical lives** on the overview. The following fragments work
on the standalone HTML file. The selected view, filters and record can
be revisited from the address bar. **Evidence → Atlas JSON** includes a
`chemicalLives` section; the individual JSON downloads include their own
source dictionaries.

| Tool | Views and examples |
| --- | --- |
| Chemical lives (`#studio?tool=lineage`) | **Derivative trees** for the 20 standard residues and selenocysteine. Switch glucosepane from lysine to arginine. **Reverse genealogy** follows four routes to CML. **Secondary chemistry** traces up to six steps forward. |
| Invisible damage (`#studio?tool=isomers`) | **Mass-invisible changes** compares ten pairs, including rearrangements and conformational controls. **Stereochemistry** separates inversion from linkage and substitution position. The Asp family uses Asp, not Asn, as its mass reference. |
| Exposome (`#studio?tool=exposome`) | Filter **Electrophile routes** by origin and evidence. Compare albumin and red-cell persistence under **Blood recorders**. Explore measured peaks under **Chemical dark matter** or select sample-history steps under **Preparation artifacts**. |
| Consequences (`#studio?tool=outcomes`) | **Damage census** preserves study denominators and ranges. **Protein function** separates assays, associations, mimics and models. **Repair landscape** distinguishes chemical restoration from replacement. **Site susceptibility** compares five target filters, measured sites and calculated neighborhoods. |

The residue tree groups records by indexed participation, including
partners and enzyme comparators. It does not infer reaction edges from
similarity. Reverse paths merge the CML and glutathionylation route-specific
endpoints without adding a fictitious reaction between identical products.
Edges from different systems are not a measured joint trajectory.

**Blood data.** `blood-features.js` transcribes selected columns in table
order from [Grigoryan et al., Table 1](https://pmc.ncbi.nlm.nih.gov/articles/PMC5555296/)
(43 T3 signals) and [Carlsson et al., Table 4](https://pmc.ncbi.nlm.nih.gov/articles/PMC6473736/)
(25 valine derivative signals). The 13 unresolved albumin features include
five unknowns, seven features outside Cys34 and a labile signal. The review
lists 11 unknown hemoglobin entries. These are the publications' assessments,
not a current claim of 24 novel structures. Use
`#studio?tool=exposome&view=dark&carrier=hb&id=H3` to compare the two
519.1 peaks. Never pool the source-convention additions. Only compatible
3+ T3 ions offer a neutral difference from the measured A7 reference.

**Structural scope.** The neighborhood view uses 1,243 C-alpha positions
in seven chain traces from six structures, with 21 mapped anchors. It
counts same-chain neighbors at a chosen radius and highlights compatible
residue types, not calibrated reaction risk. Observations require a separate
match at a canonical coordinate. In type I collagen the Buehler group’s
[14 candidate pairs](https://pubmed.ncbi.nlm.nih.gov/24060753/) and
[fibril mechanics model](https://pubmed.ncbi.nlm.nih.gov/25153614/) are
not site matches to [the human bone data](https://pubmed.ncbi.nlm.nih.gov/42035904/).
No chain-resolved retrospective validation is inferred.

### Human proteome · damage by residue

Open **Research lab → Human proteome**. All 20,414 reviewed human reference
sequences (11,414,110 residues) are searchable offline. There are **999
distinct positions on 295 proteins** in the experimental site search, not
20,414 proteins with measured damage. Counts include cell and model systems
and selected UniProt annotations with experimental citations. An empty track
means no matching annotation in this snapshot.

- **Sequence atlas** (`#studio?tool=proteome&id=P02511&pos=92`). Search by
  gene, accession, PDB code, featured protein group or an exact substring
  such as `pep:AHDGGR`. The first occurrence is selected. Choose a residue
  or jump between annotated positions. Toggle modification, hydroxylation, lysine PTM,
  function, binding, accessibility, same-site, evidence, lifetime, tissue
  protein and tissue RNA layers. The nine featured groups are crystallins,
  collagen, elastin, albumin, hemoglobin, histones, aconitase, tubulin and
  ubiquitin. Only the structure directory requires the network for external
  entries; the selected coordinates and annotations are embedded.
- **Find same-site marks** (`#studio?tool=proteome&view=sites&chem=glycation&partner=ptm`).
  Of 390 glycation positions on 175 proteins, 56 positions on 46 proteins
  also have a separately cited lysine PTM at the same accession and position.
  This includes glycoxidation endpoints such as CML, not proof of origin
  from a particular sugar. A reported accession does not guarantee that a
  shared peptide distinguishes a single isoform.
- **Which sites have a functional study and a long-lived tissue context?**
  (`#studio?tool=proteome&view=sites&chem=glycation&grade=human&partner=functional&life=retained`).
  One candidate here is αB-crystallin K92. [Glycation](https://pubmed.ncbi.nlm.nih.gov/25636230/)
  and [acetylation](https://pubmed.ncbi.nlm.nih.gov/11369851/) were reported
  in human lenses. A [separate experiment](https://pubmed.ncbi.nlm.nih.gov/24128140/)
  tested an acetylation mimic. This does **not** show that the two marks
  competed in a lens, or that glycation altered chaperone function. αA K166
  and αB K166 do not join. The tissue filter refers to nuclear crystallins,
  dermal collagen or lung elastin, not an individual molecule's lifetime.
  The adjustable primary-cell half-life filter is a separate question.
- **Export and revisit.** JSON includes site windows, studies, identifiers,
  source URLs, methods and sample context. CSV has one row per matching
  observation; a position may have multiple products. The position export
  includes the full canonical sequence and hidden annotations. **Show link
  fragment** selects the part beginning with `#studio` for use with another
  copy of this edition. Positions are one-based canonical coordinates;
  mature-chain and PDB author labels are shown separately.

### Hydroxyproline and related modifications

- [Find hydroxyproline](https://inquilinekea.github.io/bioadductomics-atlas/#studio?tool=proteome&view=sites&chem=hydroxylation&aa=P).
  The search returns 367 positions on 32 proteins: 274 labeled 4-Hyp,
  four 3-Hyp and 89 without a ring position. The full hydroxylation
  filter covers 468 positions across Pro, Lys, Arg, Asn, Asp, His and Leu.
  The independent sequence layer also shows annotations without qualifying
  experimental citations; these are excluded from the site search.
- [COL1A1 P1164](https://inquilinekea.github.io/bioadductomics-atlas/#studio?tool=proteome&id=P02452&pos=1164)
  is Pro986 in the collagen helix. The human bone evidence comes from
  [Weis et al., Fig. 1](https://pmc.ncbi.nlm.nih.gov/articles/PMC2807315/),
  not the UniProt similarity annotation. At the same proline, 3-Hyp and
  4-Hyp both add 15.994915 Da, with identical simple b/y mass predictions.
  [Nonenzymatic Pro/Lys hydroxylation](https://doi.org/10.1038/289310a0)
  is a separate model result, not the assigned origin of these sites.
- [Select a 4-Hyp geometry](https://inquilinekea.github.io/bioadductomics-atlas/#studio?tool=hyp).
  Explore 52 calculated geometries of capped (2S,4R)-Hyp: a ring pucker
  scan and four backbone scans. At exo psi = -90 degrees, CHARMM36m is
  3.79 kcal/mol above gas DFT relative to the respective exo references.
  Energies are single points on GFN2-xTB geometries, not DFT optimizations.
  The 13-point ddCOSMO scan is distinct from explicit-water dynamics.
- Five force fields, two 20 ns simulations each, 19 ns analyzed per run.
  The two CHARMM variants have very few transitions. The NMR comparison
  (6% endo for Hyp, 58% for Pro) concerns a triple helix at 310.15 K, not
  the capped peptide at 300 K. Electronic energies are not MD free energies.

`sources/hyp-benchmark.json` is a compact extract from the
[pinned calculation archive](https://github.com/InquilineKea/hyp-pucker-benchmark-continuation/tree/df47bb469624631a9212a321085bf3463e556d97).
Optional `node compile-hyp.mjs` reads four SHA-256-pinned JSON files, checks
the geometry indices, angles and solvent scan, and rebuilds the extract.
The upstream ledger reports 73 completed jobs, not 73 independent scan
points. No external code, trajectory files or new calculations are needed.

### How old is a crosslink?

The **Collagen time machine** is a scenario, not a fitted aging curve.
Each station represents part of an idealized collagen molecule, not a
measured residue pair. The published skin measurement is separate.

- [Stop new captures at 50](https://inquilinekea.github.io/bioadductomics-atlas/#studio?tool=architecture&age=50&stop=50).
  At the default seven-year interval, four bridges have closed. Advance to
  52: the sugar already captured at 48 completes bridge 5. The first capture
  at age 20, four-year delay, eight-event limit and persistent carriers are
  assumptions. The cutoff is inclusive.
- [Inspect bridge 5 at age 85](https://inquilinekea.github.io/bioadductomics-atlas/#studio?tool=architecture&age=85&bridge=5&color=source).
  These two carriers have persisted for 73 and 68 years. The sugar carbons
  have been retained for 37 years, but the bridge has existed for 33.
  Toggle **Time retained** and **Chemical origin**. Carbon and nitrogen
  follow the proposed glucose map and the two arms connected to the alpha
  carbons. Oxygen and hydrogen are deliberately undated. This is time since
  incorporation, not an isotope measurement or an atom's absolute age.
- [Cut after A4](https://inquilinekea.github.io/bioadductomics-atlas/#studio?tool=architecture&age=85&cut=4).
  With eight bridges, the distributed layout keeps the cut ends tethered;
  the cluster does not. Change the cut to A8 and compare again. Stiffness
  is the reciprocal scalar compliance between A1 and B16, divided by that
  of the corresponding unbridged network. Each backbone has 16 stations,
  unit neighbor springs and 0.02 contacts between rows. Covalent
  connectivity ignores those contacts. The `strength` fragment parameter
  is in tenths of a backbone spring. No isolated force constant is used to
  calibrate this network. JSON and SVG exports preserve the assumptions.
- [Select a bond in six crosslinks](https://inquilinekea.github.io/bioadductomics-atlas/#studio?tool=architecture&view=gallery&id=diTyr).
  Compare dityrosine, glucosepane, pentosidine, cystine, lanthionine and
  lysinoalanine. Flat drawings and 3D views share the PM7 bond graph.
  Choose a bond by clicking it or using the atom-number menu. Follow it
  into the force lab or hear the mode contributing most to its compliance.
  This is a single-geometry calculation, not a conformer distribution.

### Connected visualizations (2.7)

- **Explore 11 scales** (`#studio?tool=universe`). Follow the knee through
  cartilage and collagen to a single molecular vibration. Select a scale
  or play the journey. Scene 5 switches to deposited coordinates of the
  synthetic collagen mimetic 6VZX. Scene 7 switches from an engineered
  isopeptide to isolated glucosepane, not another view of the same sample.
  Rotate the molecule, adjust the density contour, compare HOMO and LUMO,
  then select one of 180 modes and choose **Hear mode**. Sound is opt-in.
- **Unknown chemistry** (`#studio?tool=knowledge&id=glucosepane`). Explore
  eight evidence fields for all 522 records. Select a cell for its sources,
  limits and research question. The matrix distinguishes a studied but
  unresolved question, a missing measurement in the indexed sources and
  a field not yet assessed. Descriptions alone are not structural evidence.
  Six filters identify examples, not a systematic census. One-team support
  refers to the specified finding in this collection, not all literature.
- **Second generation** (`#studio?tool=secondary&chapter=1`). Browse eleven
  chapters, move forward or back along a chemical history, and export a
  path or the whole register. Each of the 87 steps has independent sources
  and a label for its evidence. Comparisons are not reaction arrows.
- **[Branch clock](https://inquilinekea.github.io/bioadductomics-atlas/#studio?tool=fork&id=fl&exposure=0)**.
  Pick one of 20 branch points, then two sourced exits. Switch off new marks
  and ask how many later products still descend from marks present at the
  switch. The model tracks one tagged site. Initial marking, early return,
  competing conversions and whole-carrier renewal are hypothetical Poisson
  processes. Products persist until replacement by assumption. Only initial
  marking responds to the switch. Changing the order of the two products
  does not swap the slider values. The URL restores the scenario; the JSON
  includes settings, sources, the trajectory and three counterfactuals.

### Four questions to try

The overview links four investigations across the existing tools.

- **What survives a drop in exposure?** Molecular age now dates the mark
  separately from the carrier. The median mark age conditions on marks that
  survived without intervening removal or replacement. Pass the elapsed
  time and compatible rates into the branch clock. The site simulator also
  compares the pool attributed to each stressor with a separate simulation
  omitting just that input.
- **Where do the donor carbons go?** Try
  [succinyl transfer](https://inquilinekea.github.io/bioadductomics-atlas/#studio?tool=mechanism&id=succinyl)
  or the propionyl and n-butyryl thioester schematics. Follow a carbon to
  the PM7 endpoint. Sound lab ranks modes by the fraction of squared
  mass-weighted components on a selected fragment, not IR intensity.
  Metabolism and Cell map match **record IDs**, not inferred locations.
  The chemical table can overlay any of the eight knowledge fields.
- **Can one mass hide two marks?** In the
  [two-lysine example](https://inquilinekea.github.io/bioadductomics-atlas/#studio?tool=competition&example=methyl),
  compare Kme2 at K2 with Kme1 at both K2 and K10. Only cleavages
  between the lysines distinguish their intact-shift b/y predictions.
  Unknown adduct checks one- and two-residue explanations separately from
  its single-adduct filters. The peptide comparison requires a light
  precursor, excludes bridges and groups equivalent permutations. A mass
  match is not proof of joint occurrence. Sequences and spectra stay local.
- **What lets a bridge stretch?** In the
  [force lab](https://inquilinekea.github.io/bioadductomics-atlas/#studio?tool=force&id=glucosepane),
  vary separation by up to 2 pm. The static view sums signed displacements
  from all positive modes for equal and opposite axial forces. Bond changes
  use resting-axis projections; the image alone is magnified. Force is
  stiffness times extension, energy is half their force-extension product.
  This linear model cannot establish a breaking force. AdductBench compares
  hydration energies only within matching controls and water counts.
  Quantum lab compares six assigned formaldehyde fundamentals to PM7,
  B3LYP/cc-pVTZ and published scaled B3LYP values, not a method ranking
  for damaged proteins. No new external quantum jobs are needed.

**Density provenance.** `sources/glucosepane-density.json` contains the 62
same-atom blocks of the PM7 valence density matrix. The optional offline
`node density-data.mjs` rebuilds it from the pinned OpenMOPAC 23.2.0 FORCE
job in `proof/mopac/glucosepane-0.aux`. It checks the geometry, 152 basis
functions, lower-triangle indexing, populations and per-atom charges. The
display evaluates the same-center terms on a 0.165 angstrom grid. It omits
core density and products between centers. This is not a measurement,
a charge-potential map or a frontier-orbital phase plot.

### Molecular forces and hydration (2.6)

- [Force lab](https://inquilinekea.github.io/bioadductomics-atlas/#studio?tool=force&id=ss).
  Switch between cystine's two alpha carbons and the S-S bond. Select a
  contribution to hear the corresponding vibration and see the motion.
  Pick any two distinct atoms in any of the 65 isolated models. The six
  crosslink presets use one-based alpha-carbon indices in `forceAnchors`.
  The comparison table stays on the original PM7 models.
- [Glucosepane hydration](https://inquilinekea.github.io/bioadductomics-atlas/#studio?tool=bench&id=glucosepane).
  Compare the ten one- and two-water models of
  [Nash et al.](https://doi.org/10.1080/07391102.2016.1172026).
  `studies.mjs` records the source PDF digest, selected O-H bands and
  intensities (Table 1), and relative interaction energies (Table 3).
  The paper uses two controls and a capped fragment; do not interpret
  differences between water counts as stepwise binding free energies.
  The MP2 single points use DFT zero-point corrections. The reported
  frequencies are not paired with motions from a different model.

**Response calculation.** For unit vector `e` along the resting pair and
mass-weighted unit eigenvector `u`, the projection is
`p = e · (u_a / sqrt(m_a) - u_b / sqrt(m_b))`. Sum `p² / (2π c ν)²`
over vibrations, with mass in kg, `c` in cm/s and wavenumber in cm⁻¹.
This gives compliance in m/N (numerically also pm/pN). Its reciprocal is
the relaxed axial stiffness in N/m. This small-displacement model can be
dominated by soft torsions. Isotope substitution changes individual modes
but should leave the static compliance unchanged at fixed force constants,
up to finite precision in the archived modes. Do not use these numbers as
fitted constants in the tissue or Cα network simulations.

**Local ORCA comparison.** Start from the AdductBench input, check the
chemical state, and run your calculation separately. In Force lab, select
the same molecule and open the local `.hess` file (8 MiB limit). The
reader expects a full symmetric `$hessian` in Eh/bohr², zero-based blocks,
and `$atoms` in u and bohr in the original order. It mass-weights the
matrix, projects out translations and rotations of a nonlinear molecule,
and diagonalizes the result. Incomplete, unstable and unresolved mode
sets are rejected. Match positive modes to PM7 with an all-atom rigid fit
and maximum total squared Cartesian overlap. A match is not a validation
of the electronic method, ordering of equivalent atoms or convergence.
The analysis JSON includes the input SHA-256, optional user-entered method,
active geometry, masses, eigenvectors and matching information. It does
not modify the archive or upload the input. Test coverage uses an analytic
synthetic matrix in [ORCA's block format](https://www.faccts.de/docs/orca/6.1/manual/contents/spectroscopyproperties/vibrations.html),
not an independently executed ORCA job.

### Bound structures and study data (2.5)

- **Structural cinema** (`#studio?tool=tour&id=2L7U`). Inspect the
  [CEL peptide and RAGE](https://www.rcsb.org/structure/2L7U) complex.
  Move among all 25 deposited NMR models, compare the closest heavy atoms
  and count models with a contact within an editable cutoff. Each receptor
  residue counts at most once per model. The NMR models are not frames in
  a trajectory. Select [1EBM](https://www.rcsb.org/structure/1EBM) to
  follow 8-oxoG from the engineered OGG1 complex to the separate, isolated
  PM7 base with synchronized motion and optional sound. View changes are
  camera moves and cuts, not a simulated chemical transformation.
- **Directional mechanics** (`#studio?tool=tour&id=6VZX&scene=3`).
  [6VZX](https://www.rcsb.org/structure/6VZX) is a covalently captured
  synthetic triple helix. Toggle extra Cα springs at its three deposited
  Lys–Glu isopeptide pairs. The model uses identical masses, 12 Å contact
  cutoff, unit backbone weight and 0.12 for other contacts. Each central
  spring contributes a rank-one stiffness along its rest direction. The
  pseudoinverse excludes six rigid-body modes; its trace is the total
  fluctuation proxy and projecting it onto an equal-and-opposite unit load
  gives pair compliance. No physical units, inferred AGE chemistry, or
  measured mechanical effects are implied. The baseline keeps the bound
  geometry. The ten displayed modes are ranked, not tracked across changes.
- **Human proteome** (`#studio?tool=proteome&id=Q15109`). Search 20,414
  reviewed reference-proteome entries by gene, accession or PDB code;
  8,963 have at least one PDB link. The 76,610 distinct PDB IDs are a
  directory, not downloaded models or evidence of modified sites. Nine
  accessions have selected offline examples, including two human proteins
  recognizing damage on their binding partners.
- **Scheck studies** (`#studio?tool=scheck&id=21`). Explore eight papers,
  including the provisional GH-DH report. The three downloadable datasets
  separate intact unmodified protein from site-specific product shares,
  continuous exposure from post-dilution time, and reaction-mixture
  abundance from survival after isolation. No missing points are imputed.
- **AdductBench** (`#studio?tool=bench&id=cml`). Compare Zhang et al.
  [Tables 1 and 3](https://pmc.ncbi.nlm.nih.gov/articles/PMC9140783/)
  with average ranks for ties, using only the 20 paired entries. The
  global electronic indices are on the authors' scale, not occupancies.
  [Wang et al., Table 2](https://pmc.ncbi.nlm.nih.gov/articles/PMC3397831/)
  compares different substituents in NMR and DFT. The pH slider is an
  illustrative single equilibrium. ORCA input generation starts from a
  PM7 geometry; no external job is executed. Published DFT descriptors
  do not replace the PM7 eigenvectors.
- **Replay an albumin carrier** (`#studio?tool=twins&id=hne`). The
  five fitted 4-HNE site estimates feed a separate two-state scenario.
  Compare exact marginal occupancies and a seeded sample. Select a
  surviving carrier, step through events and compare each mark's current
  age with its carrier's age. Site rates combine studies and early-time
  fits; exposure, removal, replacement and joint proteoforms are scenarios.
  The other five presets retain the earlier three-state model where
  maturation is defined.

### Connected research tools (2.1–2.4)

Use these fragments with the locally built HTML.

- **Knowledge graph** (`#studio?tool=graph&id=glucosepane`). Navigate
  1,200 nodes and 2,432 typed relationships. Compare the evidence through
  2005 with the latest snapshot; filter records by missing site, tissue,
  kinetic, repair or claim annotations. Years limit linked sources, not
  the modern interpretation or the node dictionary. Empty fields are
  curation gaps, not evidence of absence. The washout panel compares
  13 entries with reported first-order off-rates across all years. Its
  time-dependent dissociation fractions are **not** repair probabilities.
- **Spectroscopy** (`#studio?tool=sound&id=propionyl&mode=20`). Select
  Label element, then Isotope glissando. The ramp integrates linear pitch
  over four seconds at a shared octave lift, with sign-aligned endpoint
  motion on the same clock. Intermediate vectors are illustrative blends.
  Hear beating selects nearby tones in the same octave mapping. Compare
  isotopes to trace a frequency pair, export the matrix, and see signed
  projections `J = L_after^T sqrt(M_after / M_before) L_before`. This
  fixed-frame, zero-displacement transform maps normal coordinates, not
  transition probabilities. The export stores `Jtranspose`, indexed by
  input then output. The 3D comparison across different molecules still
  uses mapped Cartesian cosines, not a full Duschinsky transform.
- **Chemical space** (`#studio?tool=space&id=propionyl`). Map all 65 models
  by heavy-atom neighborhood similarity to two references. Equal counts
  can hide stereoisomers and chemically distinct structures. SVG exports
  here, in mode tracking and in IR spectra contain JSON in `metadata`.
  An IR export includes the selected reference or local peak list.
  The ambiguity audit separately checks every visible pair for overlapping
  standard windows and reports missing standards.
- **Digital twins** (`#studio?tool=twins&id=1AO6`). Select a reference
  chain or a three-chain collagen peptide, edit rates and run 500–2,500
  carriers. The time since the last replacement is an exponential draw
  censored at the start. Sites share that replacement time. First-order
  marking, early removal and maturation then compete until the observation
  time; a switch changes marking only. Inspect a numbered survivor or export
  the population counts. The fixed-seed one-at-a-time sensitivity analysis
  is not a confidence interval. The standard error describes sampling only.
  The rates and site combinations are scenarios, not patient estimates.
- **Structural mechanics** (`#studio?tool=springs&model=1QSU`). Compare
  deposited model peptides [1QSU](https://www.rcsb.org/structure/1QSU)
  and [1BKV](https://www.rcsb.org/structure/1BKV). Select side-chain
  anchors, inspect availability, and add hypothetical pair constraints.
  The Cα network has unit backbone springs and 0.12 contacts below 8 Å.
  Motion is scalar and dimensionless, not an all-atom spectrum. Lys NZ
  is missing at 1QSU C74, so no anchor span is shown for that position.
  A span inside the assumed reach does not establish crosslink formation.

**Local structure import** (`#studio?tool=springs&import=1`): select
AlphaFold only for files carrying pLDDT in the B-factor field. Use Other
for experimental coordinates. PDB and simple one-row-per-atom mmCIF
files up to 8 MB are read in memory. Only standard residues and HYP,
blank/A alternates, and the first PDB model or mmCIF model 1 are used.
Require a connected window of 12–128 Cα positions. The exposure estimate
uses available protein heavy atoms in the whole file, not just the selected
window. No upload, remote search, automatic identity assignment or PAE
analysis. Confidence tests use synthetic mmCIF data, not a retrieved
AlphaFold prediction.

### Five linked investigations

- **Molecular archaeology** (`#studio?tool=clock`). Compare carriers made
  by a cutoff with marks acquired before an exposure change. With constant
  pool size and exponential renewal rate `d`, the share present at age `A`
  that already existed at `C` is `exp(-d*(A-C))` for founding age ≤ C ≤ A.
  Advance occupancy within that cohort without further replacement, including
  repair. Differences of cumulative cohorts give synthesis bins. The founding
  population is a point mass, not an estimate of childhood growth. Contrast
  [D-Asp estimates](https://pubmed.ncbi.nlm.nih.gov/10976109/) with
  [radiocarbon retention](https://pubmed.ncbi.nlm.nih.gov/27384346/) and
  [formation age](https://pubmed.ncbi.nlm.nih.gov/33147986/).
- **Track motion** (`#studio?tool=sound&id=propionyl&mode=20`). Label all H
  and compare the original and deuterated modes: 20 maps to 22, not 20.
  The signed overlap matrix uses normalized mass-weighted components at
  each isotope mass, or aligned Cartesian motion on mapped atoms across
  modifications. A maximum-weight assignment on squared overlaps prevents
  duplicate partners. Unmatched rows are null in the export. Inspect the
  projection onto a nearby band of modes when individual directions mix.
  Neither a large local cosine nor a forced pair proves a common assignment.
- **Repair** (`#studio?tool=repair&id=fl`). Compare the substrate, access
  limits, fate and evidence of two marks. The 57 curated profiles supplement
  record-specific notes. Unprofiled is not equivalent to irreparable.
- **Second generation** (`#studio?tool=secondary&id=fl&carbon=4`). Inspect 87 sourced
  steps involving 128 records. Follow glucose C4 toward cleavage or a bridge.
  Only the glucose example maps individual carbons; other steps describe
  retained groups qualitatively. The tree does not infer a joint trajectory
  or kinetics from separate studies. The original route notes include
  comparisons that are deliberately not drawn as direct reactions.
- **Ambiguity audit** (`#studio?tool=unknown&id=midal`). Compare four
  assignments at +144.042259 Da. Filtering by Arg alone retains two; requiring
  a residue bridge leaves MIDAL within this library, not a proven identity.
  Distinguish untested references from conflicts and inspect whether two
  reference windows overlap. Counts refer to assignments, not probabilities.

Each view exports its current comparison or scenario as local JSON.
Nothing requires Rowan or a login.

### Fourteen investigations

Use the Research lab selector or append the indicated fragment to the open
HTML file. The original ten tools below supply complementary views.

| Investigation | Fragment | Coverage and boundary |
| --- | --- | --- |
| 1. Sound lab | `#studio?tool=sound&id=formaldehyde` | Listen to a mode, chord or sweep; rank bond motion, label atoms, view the FFT, export WAV. The difference plot compares broadened counts, not absorbances. |
| 2. Atom tracing | `#studio?tool=mechanism&id=glucosepane` | Eight worked routes, 33 endpoint comparisons. Follow proposed donor-carbon maps into the isotope lab. Fragments, arrows and neutral ledgers do not locate transition states. |
| 3. Metabolism | `#studio?tool=metabolism` | Filter 26 metabolic branches by target, evidence and donor relationship. Compare direct capture with activation, indirect supply and preparation artifacts. Not a flux model. |
| 4. Site simulator | `#studio?tool=accumulation&id=1AO6&rates=hne` | Five published albumin HNE rate estimates from two studies. Compare an expected population with a seeded molecular history. The separate multi-exposure model uses hypothetical rates and site factors. |
| 5. Molecular age | `#studio?tool=clock` | Change exposure partway through life. Compare surviving older marks, total occupancy and molecular ages under replacement. Not an individual aging test. |
| 6. Repair | `#studio?tool=repair&id=dgmgo` | Search reversal, processing, persistence and unresolved fates. Destruction of the carrier is not chemical repair. |
| 7. Mechanics | `#studio?tool=springs&id=glucosepane` | Add constraints to a bundle or ubiquitin. Compare collective modes, mobility, relative stiffness and connectivity after a cut. The chemistry label is an analogy, not a fitted force constant. |
| 8. Proteoforms | `#studio?tool=competition` | Compare first-event competition with known overlapping, sequential and neighboring marks. Combine one supported shift per position on a peptide; no joint prevalence inferred. |
| 9. Chemical table | `#studio?tool=periodic` | Arrange all catalogue tiles by 18 facets. Mass uses the first listed assignment. Polarity, charge, persistence and fluorescence are qualitative and sparsely annotated. |
| 10. Unknown adduct | `#studio?tool=unknown` | Compare isobars, bounded formulas, retained carbon labels, diagnostic ions, local standards, fragments and two-peptide bridges. A match is not an identification or a probability. |
| 11. Quantum lab | `#studio?tool=quantum` | Inspect published DFT, Raman where available, two acrolein conformers, optical examples, PM7 solvent and charge response, and harmonic free energies. The pH model is an illustrative ampholyte. |
| 12. Cell map | `#studio?tool=cell&id=aco2sc` | Nine environments with linked examples. An organelle is a reading guide, not a measured localization or an assigned concentration. |
| 13. Later products | `#studio?tool=secondary&id=ddo` | Follow 26 sequences and comparisons, including damage to existing marks, DNA and RNA. Filtering keeps the full route visible rather than implying new direct steps. |
| 14. Evidence | `#studio?tool=evidence&id=hemithio` | Compare interpretations of DJ-1, inspect direct citations and shared author names, review corrections, filter the 27 Scheck publications, and export BibTeX or a versioned JSON snapshot. |

For a connected example, open **Atom tracing**, choose glucosepane and label
C6. At the last step, **Hear this ¹³C substitution** takes the proposed
product atom into the sound lab. Return to the route to compare the skin
study, molecular clock and mechanics. The tissue data do not calibrate the
simulation. For a counterexample, choose C6 on the CML route: that carbon
leaves with erythronic acid, so no labelled CML model is offered.

### Other starting points

| Tool | What to try |
| --- | --- |
| [Before and after](https://inquilinekea.github.io/bioadductomics-atlas/#studio?tool=compare&id=ogc) | Align G-C and 8-oxoG-C, select shared atoms, blend the endpoints and match modes by motion. |
| [Electronic surfaces](https://inquilinekea.github.io/bioadductomics-atlas/#studio?tool=electrons&id=og) | Rotate the HOMO, LUMO and point-charge potential for any of 65 models. |
| [Reaction map](https://inquilinekea.github.io/bioadductomics-atlas/#studio?tool=network&id=glucose&node=fl) | Follow fructoselysine toward CML or glucosepane, or explore 25 other starting points. |
| [Aging in tissue](https://inquilinekea.github.io/bioadductomics-atlas/#studio?tool=aging) | Compare ten study panels in seven anatomical regions, with source-specific units. |
| [Kinetics and equilibrium](https://inquilinekea.github.io/bioadductomics-atlas/#studio?tool=kinetics&id=hne) | Start from one of 13 measured systems, change concentration or turnover and export a hypothetical curve. |
| [Protein sites](https://inquilinekea.github.io/bioadductomics-atlas/#studio?tool=protein&id=1AO6) | Inspect 21 mapped sites on six experimental structures, including histones H3 and H4 and the αB-crystallin domain. |
| [RNA damage](https://inquilinekea.github.io/bioadductomics-atlas/#studio?tool=rna&id=u2585) | Compare the effects of hydroxylating two 23S rRNA uridines or search all 30 RNA entries. |
| [Peptide MS/MS](https://inquilinekea.github.io/bioadductomics-atlas/#studio?tool=ms&id=cml) | Compare CML and GALA, change sites, calculate isotope clusters and match b/y ions. |
| [IR spectroscopy](https://inquilinekea.github.io/bioadductomics-atlas/#studio?tool=spectra&id=formaldehyde) | Compare gas-phase band centers for three carbonyls, or supply a local peak list for another model. |
| [Uncommon chemistry](https://inquilinekea.github.io/bioadductomics-atlas/#studio?tool=unusual) | Browse thiosulfinates, pulcherosine, dehydromethionine and other rare cases. |

Peak lists are read locally. Use a two-column CSV or TSV with `mz,intensity`
for MS/MS or `wavenumber,intensity` (inverse centimeters) for IR. The header
is optional. Use positive positions and nonnegative intensities, at most
10,000 rows and 1 MB. The precursor and fragments assume a linear peptide
with free termini, one retained modification and positive protonation.
Peak matches are exploratory, not validated identifications.

**Unknown adduct** also reads local mzML up to 12 MB, with explicit MS level
and binary array CV parameters. Select an MS2 ordinal, not a scan ID. Use
centroid data, 32/64-bit floats, uncompressed or zlib, at most 10,000 peaks
per spectrum; no profile data or Numpress. Retention time and inverse mobility
require matched standards supplied by the reader. Missing axes are unscored.
Candidate ranking prioritizes fewer standard conflicts, more agreements,
diagnostic-ion presence and then mass error. Fragment counts are shown
separately. No files are uploaded.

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

The 65 built-in models include four isolated base pairs, free bases,
amino acids, crosslink products and reactive carbonyls. All 4,191 internal
modes come from [OpenMOPAC](https://doi.org/10.21105/joss.08025) PM7
geometry optimizations followed by harmonic FORCE calculations. These are
unscaled semiempirical predictions for single neutral gas-phase structures,
not experimental IR spectra, solvated ensembles or whole macromolecules.
Low-frequency motions are particularly conformer-sensitive. A small gradient
and positive internal frequencies do not prove a global energy minimum.

- `sources/conformers.json` preserves the PubChem 3D starting structures,
  indexed by CID within each record. Where the default rotamer did not
  converge reliably, the file also specifies the chosen PubChem conformer ID.
  `normal-modes.mjs` records the alternative starts optimized by eigenvector
  following, proton relocations for selected tautomers and pair alignments.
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
  `field-data.mjs` holds RNA records, tissue observations and pathway groups.
  `sources/references.json` is the portable metadata snapshot. The published
  source library is generated from the cited keys, not from search results.
  Evidence context does not establish clinical relevance, frequency or causation.
- `sources/electrons.json` holds FORCE-job frontier coefficients, orbital
  energies (eV), atomic charges and dipole vectors (D). `node electronic-data.mjs`
  can refresh it when all matching local AUX files exist. It checks the frame,
  atom order, charge sum and coefficient orthonormality. The displayed Slater
  contours use the printed NDDO coefficients without overlap correction.
  The van der Waals surface shows a partial-charge approximation, not a
  quantum electrostatic potential. The orbital gap is not an optical energy.
- `sources/pockets.json` contains excerpts of PDB entries
  [1AO6](https://www.rcsb.org/structure/1AO6), [1UBQ](https://www.rcsb.org/structure/1UBQ),
  [1HK0](https://www.rcsb.org/structure/1HK0), [3L1G](https://www.rcsb.org/structure/3L1G),
  [2HHB](https://www.rcsb.org/structure/2HHB)
  and [2CV5](https://www.rcsb.org/structure/2CV5). `node protein-data.mjs`
  optionally refreshes these text data from RCSB PDB, checking deposited-file
  hashes and anchor identities. The C-alpha traces and neighborhoods are
  reference coordinates, **not** solved structures of the listed adducts.
  Anchor accessibility is a 960-point estimate against deposited ATOM
  records with a 1.4 angstrom probe. Sticks are inferred from distances.
- The 33 structural comparisons fit mapped heavy atoms by a proper rigid
  rotation. Motion matching uses the absolute normalized Cartesian dot
  product on that subset only. Neither the blend nor the matched modes
  describe a calculated reaction path. The IR tool gives band positions
  from the NIST Chemistry WebBook (Shimanouchi), not measured intensities;
  its nearest-frequency offsets are not assignments.
- The simulator assumes constant free reactant and first-order removal.
  A temperature change requires explicit hypothetical forward and reverse
  activation energies; no activation barrier is inferred from equilibrium.
  The tissue explorer shows cross-sectional contrasts and separately
  labeled estimates, not interpolated longitudinal patient curves.
- Isotope substitution reweights the mass matrix at fixed force constants,
  reorthogonalizes the rounded vectors and solves for the nonzero modes.
  Rank can change. For fully deuterated formaldehyde the strongest calculated
  C=O projection is 1772.75 cm⁻¹, versus the [NIST gas band](https://webbook.nist.gov/cgi/cbook.cgi?ID=C1664988&Mask=800&Units=SI)
  at 1700 cm⁻¹. Thermal weighting is relative within a performance. WAV is
  mono, 24 kHz, 16-bit PCM; stereo before/after is a separate live control.
- `sources/benchmarks.json` archives five NIST CCCBDB B3LYP/cc-pVTZ geometries
  for four carbonyls. No local DFT engine is required. Published S1 internal
  coordinates and calculated vertical excitations are separate examples.
  The transition-density decomposition accepts an orthonormal MO basis
  (up to 64 by 128); the default matrix is synthetic. Imported XYZ files
  must match the selected NIST atom order and be at most 50 kB.
- `sources/solution.json` holds 44 PM7 single points on 11 fixed geometries:
  neutral gas, COSMO (dielectric 78.4), cation and anion. Heat differences
  are not hydration free energies. Bond indices and condensed charge
  differences are approximate and do not establish site selectivity.
- `sources/literature.json` supplements the reference snapshot with Europe PMC
  metadata and selected citation lists. The graph is incomplete; repeated
  author names are not verified identities. Claim-by-claim reviews cover
  selected cases, not every paper. See the notices on the O6-carboxymethylguanine
  report and the separate colon-cell study. The 4PM preprint and abstract do
  not establish a spontaneous protein bridge or a functional consequence.
- `sources/collagen.json` holds polymer heavy-atom coordinate excerpts,
  resolutions, PMIDs and source digests. `node collagen-data.mjs` is an
  optional data-only refresh from RCSB. It rejects a changed PDB digest.
  `coordinates.js` maps curated reference sites to UniProt positions via
  [PDBe SIFTS](https://www.ebi.ac.uk/pdbe/docs/sifts/) UniProt chain
  segments and PDBe residue listings. Do not assume a constant offset in
  author numbering. The 1UBQ mapping selects one polyubiquitin C repeat.
- `sources/structure-atlas.json` stores excerpts of three wwPDB entries
  (Cα/C1′ traces and polymer heavy atoms of residues within 5 Å of the
  indicated groups; blank/A alternatives) and a reformatted index from
  [UniProt Consortium](https://www.uniprot.org/proteomes/UP000005640),
  release 2026_04, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
  `node structure-atlas.mjs` is an optional data-only refresh with source
  URL, SHA-256, release, identifier, count and LINK checks. The offline
  build uses the checked-in excerpts. `studies.mjs` records the source
  tables, field units and evidence boundaries for the new study panels.
- `sources/residue-index.json` is a derived offline snapshot. The optional
  `py compile_residue_index.py` refresh uses the Python standard library,
  verifies SHA-256 digests before parsing data, and regenerates this file.
  A changed source needs manual review. `residue-data.mjs` adds curated
  observations, source-specific numbering, evidence classes and retention
  contexts. `node build.mjs` checks residue identities and embeds the verified snapshot
  in the standalone file (about 21.6 MB). The separate landing uses only the lightweight catalogue.
- [UniProt Consortium](https://www.uniprot.org/proteomes/UP000005640)
  2026_04, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/):
  sequences, versions and selected features on 7,565 entries. Feature rows
  are `[start,end,layer,label,PMIDs]`. Only explicit ECO:0000269 or
  ECO:0007744 PubMed links qualify for the experimental citation filter.
  Site detection does not establish a non-enzymatic route. Uncertain
  coordinates and inferred PTMs do not qualify for the overlap report.
- [Di Sanzo et al., 2021](https://doi.org/10.1038/s41467-021-26982-6),
  Supplementary Data 1, HUVEC sheet: 293 sequence-matched K positions on
  166 accessions. Only explicit lysines are imported, not N-terminal calls.
  Three bovine entries and two unmatched PI4KA coordinates are excluded
  and listed in the snapshot. [Mathieson et al., 2018](https://doi.org/10.1038/s41467-018-03106-1),
  Supplementary Data 2: 4,908 entries with paired half-life estimates, using
  unique gene-symbol matches, two positive finite replicates and both R²
  values above 0.85 within a human cell type. Mouse neurons are excluded.
  Both tables are adapted under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- [Human Protein Atlas v25.1](https://v25.proteinatlas.org/humanproteome/tissue/data)
  ([Uhlén et al.](https://doi.org/10.1126/science.1260419),
  [CC BY 4.0](https://www.proteinatlas.org/about/licence)): top three positive
  values and ties per assay, matched by unambiguous gene symbol. The
  [bulk MS](https://v25.proteinatlas.org/humanproteome/tissue/method/MS+based)
  panel has 20 tissues from one donor and positive values for 12,495 matched
  entries. Consensus RNA covers 51 tissues, with 18,981 gene matches and
  18,695 positive profiles. These are independent contexts, not abundance
  measurements of modified peptides. Neither panel samples the eye lens.
- **Evidence → Atlas JSON** exports schema `residua/2.8` with source IDs,
  records, pathways, models, selected claims, notices and measurements.
  DNA and RNA keys in cross-domain lists use `d:` and `r:` prefixes.
  Product atom indices in `donorMap` are zero-based, unlike the viewer labels.
  The `graph` object has `nodes` and directed `edges` with namespaced
  identifiers (`record:d:og`, `paper:10976109`, `site:1AO6:34`), a relation,
  scope, first linked year and source keys into `refs`. The standalone graph
  export filters edges and their source keys by year; the Atlas JSON is full.

## Build and check

Use Node.js 23.6 or a compatible newer version. No package installation is
required. `node build.mjs` rebuilds the lightweight `index.html` and the full standalone
`Protein Damage Atlas.html` offline. Commit both files and the landing assets to `main` to update
the GitHub Pages site and the offline download together.
`node proof/science.mjs` checks the full embedded build, completeness of the public entrance, atom and formula
maps, isotope scaling, geometry, NTO reconstruction, site kinetics, spring
solutions, literature links, standards and synthesized audio peaks.
`node proof/verify.mjs` on Windows uses installed Microsoft Edge to test
navigation, the renderer, mouse and touch input, Web Audio pitch and playback,
data and exports. The check samples the audio signal before the browser's
muted output; it does not require listening through speakers. Browser state
under `proof/viewer/` and screenshots under `proof/` are not build inputs.
Neither building nor verifying the visualization generates a PDF. The
legacy archive export requires an explicit `--pdf` flag on the verifier
and `pdftotext` on PATH.

Normal-mode recalculation is optional, not part of a normal build. The job
runner is pinned to the preinstalled Windows OpenMOPAC executable used for
this edition (MOE distribution labelled 23.2.4; calculation banner 23.2.0).
Its SHA-256 is checked by the script. No executable is distributed. With the
matching reviewed installation, `node normal-modes.mjs gc` recalculates
one named model; without IDs it fills missing entries. Raw jobs stay under
`proof/mopac/`. `--archive` is a separate optional PubChem retrieval step
for missing starting records; it is not needed to read or build the atlas.
`node solution-data.mjs` optionally refreshes the 44 single points using
the same pinned executable. `node archive-research.mjs nist` and
`node archive-research.mjs papers` are optional networked metadata refreshes.
Review changed source data before rebuilding; neither is part of the offline build.


### Lightweight public entrance

The GitHub Pages root is generated by `node build-entrance.mjs` from the unchanged public records, referenced source metadata and existing schematic cover. The complete single-file atlas remains `Protein Damage Atlas.html`; the full build now writes that file and regenerates the landing. Existing root hash links (including saved parameterized views) redirect to the corresponding standalone hash. Run `node proof/entrance.mjs` for landing completeness checks and `node entrance-browser-test.mjs` with a local HTTP server (port 19157) and a Chrome CDP session (port 18941), or set BASE_URL/CDP_PORT. The lightweight catalogue includes every protein record and supports browser-local pagination and chemistry, residue, evidence and text filters. It retains the source evidence labels and does not claim that records represent independent, native or pathogenic lesions.

### Expanded chemistry families

[29 additional source-linked records](https://inquilinekea.github.io/bioadductomics-atlas/expanded-chemistry.html) in eight underrepresented families: aromatic electrophiles, industrial biomarkers, small-carbonyl and thiol capture, drug haptens, nucleotide-derived PTMs, enzyme-directed lipidation, protein conjugation, and other regulatory chemistry. The extension includes 16 human-blood records, two experimental-model records and 11 regulated PTM comparators. These are curated evidence records, not 29 unique structures or an estimate of human damage. The original 355-record catalogue, 137 DNA and 30 RNA entries and 41 tools remain unchanged; the extension has its own filters, exact target matrix, comparator and JSON export.


### Illustrated catalogue

[Browse all 551 core and expanded records with pictures](https://inquilinekea.github.io/bioadductomics-atlas/visual-catalogue.html). The searchable gallery distinguishes molecular references/isolated-residue models (183 records), local bond and ring-core illustrations (167), context-only molecular references standing as the primary picture (9), and starting-site or unresolved product entries (192). Those four tiers account for all 551 records, and a further 32 records carry a precursor reference alongside whichever picture is primary. The live gallery computes these labels from record data and is the count to trust if this paragraph drifts. These are not 551 unique resolved molecular graphs. Images are generated from database-listed structures or stated linkage models; schematics are explicitly non-atom-resolved. Source identifiers and links are in `visual-catalogue-data.json`; images are local, not hotlinked. On catalogue revisions, update this data and the accompanying images alongside the source records.


## Oxidative stress, radical chemistry and adduct formation

A useful foundational reference for the chemistry behind several branches of this atlas is **Barry Halliwell and John M. C. Gutteridge, _Free Radicals in Biology and Medicine_ (5th ed., Oxford University Press, 2015; ISBN 9780198717478)**. This is not an adductome catalogue itself; its value here is the mechanistic bridge from reactive oxygen/nitrogen species to the molecular lesions and downstream products that adductomics measures.

The most relevant connections are:

- **Lipid peroxidation and electrophilic lipid products:** radical initiation and propagation in PUFA-containing membranes; lipid hydroperoxides; fragmentation into reactive aldehydes and related electrophiles (including 4-HNE, MDA and acrolein); protein and DNA adduction; phospholipid oxidation and oxidized-lipid signaling.
- **Protein oxidation:** carbonylation, oxidation of cysteine and methionine, tyrosine nitration, dityrosine formation, disulfide changes and oxidative crosslinking. Distinguish direct ROS-mediated modifications from secondary adduction by lipid- or sugar-derived electrophiles.
- **Nucleic-acid damage:** oxidized bases (especially 8-oxo-dG/8-oxoG), strand lesions and secondary aldehyde-derived DNA adducts; connect lesion formation to repair and mutational consequences.
- **Reactive nitrogen species:** peroxynitrite-derived nitration and oxidation, with careful separation of direct nitration chemistry from downstream radical-chain and metal-catalyzed pathways.
- **Metal-catalyzed oxidation:** Fenton/Haber–Weiss chemistry and local transition-metal effects as routes to site-selective protein, lipid and nucleic-acid damage.
- **Redox defenses and repair:** glutathione, SOD, catalase, peroxiredoxins, thioredoxin and repair systems as context for interpreting adduct burden, not as a simplistic “more antioxidants = better” score.

**Atlas design implication:** organize each oxidative lesion by (1) initiating species/pathway, (2) primary molecular target, (3) stable lesion or secondary electrophile, (4) measurable adduct/biomarker, (5) repair or clearance route, and (6) analytical method and artifact risk. Keep mechanistic plausibility, measured human adducts and in-vitro model products visibly distinct.

Further reading from the LongevityBase reading thread includes _Aging, Oxidative Stress, and Dietary Antioxidants_ and _Tocotrienols: Vitamin E Beyond Tocopherols_ (2nd ed.). The thread also points toward lipid chemistry, toxicology, environmental health and damage-assay methods as useful neighboring literatures.

Source: [“Must-read” books on aging/longevity? (LongevityBase, 2021)](https://forum.longevitybase.org/t/must-read-books-on-aging-longevity-or-exceptionally-well-written-articles-that-shold-be-counted-as-books/107).


## Research extensions and quality controls

- [Measurement rigor](https://inquilinekea.github.io/bioadductomics-atlas/measurement-rigor.html): Isotope timing, workup artifacts, occupancy bounds and mass-isomer localization.
- [Damage control network](https://inquilinekea.github.io/bioadductomics-atlas/damage-control-network.html): Nine mechanistic routes with measured-edge evidence and a pulse/clearance simulator.
- [Coverage audit](https://inquilinekea.github.io/bioadductomics-atlas/coverage-audit.html): 45 prioritized gaps and route extensions, including lipid headgroups, RNA/DNA chemistry, exposure adducts, sanitation and metabolite repair.

See [the audit and integration log](SWARM-AUDIT.md) for the changes, limits, and original branch pointers. Run `node validate-visual-catalogue.mjs` offline before future gallery edits; see [maintainer guidance](CONTRIBUTING.md).


The structure comparison now includes exact matched-record discovery, graph-specific descriptors computed by RDKit (192 source-linked molecular graphs, no inferred native adduct mass increments), published matrix calibration, and coupled byproduct/repair sensitivity. Regenerate the descriptor file with `python compute-structure-descriptors.py` (RDKit installed). See the second-pass section in [SWARM-AUDIT.md](SWARM-AUDIT.md).

## Target reactivity and calibration

The [target-reactivity map](https://inquilinekea.github.io/bioadductomics-atlas/target-reactivity.html) connects 551 catalogue records to susceptible target groups, conditional selectivity evidence and 13 kinetic datasets. The [carbonyl hydration lab](https://inquilinekea.github.io/bioadductomics-atlas/carbonyl-hydration-kinetics.html) includes four completed matched calculations, downloadable atom-index data and a measured-rate model. Electronic indices are not experimental rate constants.

## Reaction fate and time

[Adduct fate atlas](https://inquilinekea.github.io/bioadductomics-atlas/adduct-fate-atlas.html): 11 source-linked routes, 37 catalogue IDs, and a five-state reversible methylglyoxal time model with exact small-state matrix propagation. Human collagen product abundance is shown separately from kinetic modeling. The stage cards are evidence-linked, not fully measured serial pathways.

## Mass ambiguity

[Mass ambiguity lab](https://inquilinekea.github.io/bioadductomics-atlas/mass-ambiguity-lab.html): exact-mass search of 161 neutral reference graph representations (187 linked records); 18 same-formula families, 17 separate peptide mass-delta candidates, synthetic resolving-power comparison and six source-linked cases. Charged graphs are excluded from simplified protonation matching; isomers, shareable reference structures and peptide deltas are not confused with confirmed biological products.

## Research console

[Research console](https://inquilinekea.github.io/bioadductomics-atlas/research-console.html) joins canonical gallery, target, descriptor, curated fate and mass ambiguity files at runtime using catalogue IDs. It includes family × target coverage counts and up to three pinned aligned record comparisons. Optional descriptors/fates never imply absence when missing, and relations are explicitly labelled as shared reference graph, formula, source, or family/target—not inferred biochemical connections. No browser analytics.

## Audited crosslink topology atlas

[Crosslink Atlas](https://inquilinekea.github.io/bioadductomics-atlas/crosslink-atlas.html) includes 191 candidate and comparator entries (145 non-mark/change protein junction records plus 46 selected additional entries), with split partner scopes, uncertainty, and source evidence. This is not a count of verified crosslinks. The site retains legacy collagen navigation and distinguishes residue positions from chain count, true DPCs from protective/trapped intermediates and residual analytical artifacts. Two independent agent reviews formed the audit, with the 2026 MIDAL and COSMIc primary studies, a model half-life plot and illustrative pair-vs-spectrum aggregation exercise.

## Dynamic crosslinks

[Dynamic Crosslinks](https://inquilinekea.github.io/bioadductomics-atlas/dynamic-crosslinks.html) distinguishes direct chemical reversal/rebinding, redox switching, maturation, and carrier processing. Eight primary-study lifetime conditions are retained separately (including apparent disappearance and fitted relaxation, not universal k_off). The pulse-chase state model and transient-network mechanical illustration are hypothetical, not fits to tissue or individual outcomes.

## Deposited crosslink geometry

[Crosslink 3D Geometry Explorer](https://inquilinekea.github.io/bioadductomics-atlas/crosslink-geometry.html) contains thirteen public deposited PDB coordinate subsets, 3,965 trace points and 514 site heavy atoms (alternate conformers retained). Seventy-nine distances are calculated from source coordinates, with explicit deposited LINK and SSBOND records separated from proximity-only comparisons, including distinct labels for metal coordination. `build-crosslink-geometry.py` downloads public original coordinate files and reproduces the JSON. No inferred covalent bond or whole-tissue kinetics are claimed.


## How this was built

This section is written from this repository's own commit log, so it can be checked against it.

The repository holds 81 commits made between 27 and 31 December 2026. It was built with Claude
(Anthropic) working in parallel workstreams, and the branches those workstreams ran on are kept
rather than squashed: 16 `swarm/*` branches survive on the remote, and
[SWARM-AUDIT.md](SWARM-AUDIT.md) links the source commit for each one. Three commits carry a
`Co-Authored-By: Claude` trailer and two are authored "Claude"; one is from `github-actions[bot]`.
The remaining commits carry the repository owner's name.

**Those author lines do not separate hand-written work from generated work, and neither does
anything else in the history.** The commit shape makes the scale of the machine contribution plain
on its own: 30 December alone has 37 commits between 19:54 and 22:43, several of them a minute
apart. Nobody should read a commit attributed to the owner as evidence that a human wrote those
lines.

What a reader can rely on: the record counts, the reference keys and the declared molecular
formulas are all checked by `node build.mjs` and by the test suite, which fail loudly rather than
drift. What a reader should not assume: that any individual record, number or conclusion has been
reviewed by a domain expert. It has not.

No commit in this repository was written by Devin, despite its use on some of this author's other
repositories.

## Data sources and credits

External data is reused here, cached locally rather than hotlinked, and each record links back to
the entry it came from. The terms below are the publishers' own; follow the links for the current
text.

- **PubChem** (NCBI / U.S. National Library of Medicine) — molecular depictions, SMILES and
  compound identifiers behind the illustrated catalogue. PubChem's own data is in the public
  domain; individual depositor contributions may carry their own terms. Every illustrated record
  links its PubChem CID. See the [PubChem data usage policy](https://www.ncbi.nlm.nih.gov/home/about/policies/).
- **RCSB Protein Data Bank** — deposited structural coordinates used by the Ramachandran, crosslink
  geometry, ubiquitin topology and torsion pages. PDB coordinate data is released without
  restriction under [CC0 1.0](https://www.rcsb.org/pages/usage-policy). Each data file records the
  entry IDs it used, and the newer ones also record the SHA-256 of the file downloaded.
- **UniProt** — protein sequence and residue annotation, released under
  [CC BY 4.0](https://www.uniprot.org/help/license).
- **AlphaFold Protein Structure Database** (EMBL-EBI and Google DeepMind) — predicted structures
  where referenced, released under [CC BY 4.0](https://alphafold.ebi.ac.uk/about).
- **PubMed** (NCBI) and **Europe PMC** — bibliographic metadata for the 490 cited sources. The
  cited papers themselves remain under their publishers' terms; this repository stores only
  metadata and links.

Primary papers are credited individually on the record and page that uses them.
