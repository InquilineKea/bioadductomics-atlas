// Supplemental references are appended to the bibliography after the 2.6 snapshot.
export const surveySources={
  '29363306':{author:'Shuck SC et al.',journal:'Chem Res Toxicol',year:'2018',doi:'10.1021/acs.chemrestox.7b00274',pmc:'PMC8842848',
    title:'Product Studies and Mechanistic Analysis of the Reaction of Methylglyoxal with Deoxyguanosine.'},
  '40806349':{author:'Chatgilialoglu C et al.',journal:'Int J Mol Sci',year:'2025',doi:'10.3390/ijms26157203',pmc:'PMC12346816',
    title:'Assessment of Hydroxyl Radical Reactivity in Sulfur-Containing Amino Acid Models Under Acidic pH.'},
  '27518876':{author:'Köchling T et al.',journal:'J Phys Chem B',year:'2016',doi:'10.1021/acs.jpcb.6b05442',
    title:'Magnetic Resonance Characterization of One-Electron Oxidized Cyclic Dipeptides with Thioether Groups.'},
  '31070216':{author:'Reid LO et al.',journal:'Photochem Photobiol Sci',year:'2019',doi:'10.1039/c9pp00182d',
    title:'Photochemistry of tyrosine dimer: when an oxidative lesion of proteins is able to photoinduce further damage.'},
  '30143533':{author:'Hudson DM et al.',journal:'J Biol Chem',year:'2018',doi:'10.1074/jbc.ra118.004829',pmc:'PMC6177574',
    title:'Glycation of type I collagen selectively targets the same helical domain lysine sites as lysyl oxidase-mediated cross-linking.'},
  '38531647':{author:'Pajdzik K et al.',journal:'RNA',year:'2024',doi:'10.1261/rna.079966.124',
    title:'Chemical manipulation of m¹A mediates its detection in human tRNA.'},
  '31504804':{author:'Wang J et al.',journal:'Nucleic Acids Res',year:'2019',doi:'10.1093/nar/gkz751',
    title:'Quantifying the RNA cap epitranscriptome reveals novel caps in cellular and viral RNA.'},
  '20691798':{author:'Eckstein F et al.',journal:'Osteoarthritis Cartilage',year:'2010',doi:'10.1016/j.joca.2010.07.010',pmc:'PMC2982217',
    title:'Reference values and Z-scores for subregional femorotibial cartilage thickness--results from a large population-based sample (Framingham) and comparison with the non-exposed Osteoarthritis Initiative reference cohort.'},
  '27780246':{author:'Gottardi R et al.',journal:'PLoS One',year:'2016',doi:'10.1371/journal.pone.0163552',pmc:'PMC5079628',
    title:'Supramolecular Organization of Collagen Fibrils in Healthy and Osteoarthritic Human Knee and Hip Joint Cartilage.'},
  '29929535':{author:'Legrand C et al.',journal:'Arthritis Res Ther',year:'2018',doi:'10.1186/s13075-018-1636-6',pmc:'PMC6013878',
    title:'Glycation marker glucosepane increases with the progression of osteoarthritis and correlates with morphological and functional changes of cartilage in vivo.'},
  '16808627':{author:'Kundu LM et al.',journal:'Photochem Photobiol',year:'2007',doi:'10.1562/2006-04-15-ra-876',
    title:'Direct detection of 8-oxo-deoxyguanosine using UV resonance Raman spectroscopy.'},
  '30240974':{author:'Sjöberg B et al.',journal:'J Photochem Photobiol B',year:'2018',doi:'10.1016/j.jphotobiol.2018.09.009',
    title:'Methionine oxidation by hydrogen peroxide in peptides and proteins: A theoretical and Raman spectroscopy study.'},
  '35296914':{author:'Su Y et al.',journal:'Amino Acids',year:'2022',doi:'10.1007/s00726-022-03144-6',
    title:'Crystalline structures of L-cysteine and L-cystine: a combined theoretical and experimental characterization.'}
};
export const studySources={
  '27092586':{title:'Computational study of glucosepane-water and hydrogen bond formation: an electron topology and orbital analysis.',
    author:'Nash A et al.',journal:'J Biomol Struct Dyn',year:'2017',doi:'10.1080/07391102.2016.1172026'},
  '35626991':{title:'Insight on a Competitive Nucleophilic Addition Reaction of Nε-(Carboxymethyl) Lysine or Different Amino Acids with 4-Methylbenzoquinone.',
    author:'Zhang Z et al.',journal:'Foods',year:'2022',doi:'10.3390/foods11101421',pmc:'PMC9140783'},
  '10706276':{title:'Structural basis for recognition and repair of the endogenous mutagen 8-oxoguanine in DNA.',
    author:'Bruner SD et al.',journal:'Nature',year:'2000',doi:'10.1038/35002510'},
  '32820897':{title:'Covalent Capture of Collagen Triple Helices Using Lysine-Aspartate and Lysine-Glutamate Pairs.',
    author:'Hulgan SAH et al.',journal:'Biomacromolecules',year:'2020',doi:'10.1021/acs.biomac.0c00878'}
};

export const adductBench={
  hydration:{
    ref:'27092586',source:'Nash et al. · Tables 1 and 3 · complexes I–X',
    archive:'https://eprints.whiterose.ac.uk/id/eprint/159331/',
    pdfSha256:'0c2ef6a1e8edfedc4fd87fabb2537c7541dfb1a8518f812a827f790a25fdc852',
    method:'Gaussian 09 · ωB97X-D/6-311++G(2df,2p) geometry and vibrations · MP2/aug-cc-pVDZ single points with DFT zero-point correction · IEF-PCM water',
    scope:'Methyl-capped glucosepane fragment, not the full PM7 model. Relative interaction energies, not binding free energies.',
    columns:['complex','explicit waters','site','glucosepane energy control','DFT kcal/mol','MP2 kcal/mol','O-H bands [label, cm-1, tabulated intensity]'],
    bandNote:'Table 1 calls the frequency column scaled but the text describes unadjusted frequencies. Values as printed; no scaling applied here. No eigenvectors supplied.',
    waterOH:3881.25,
    rows:[
      ['I',1,'Imidazole N1','I',-5.33,-6.59,[['O–H',3510.44,1245.93]]],
      ['II',1,'Imidazole N2','I',-6.73,-6.93,[['O–H',3299.45,2018.00]]],
      ['III',1,'Hydroxyl','I',-3.94,-4.67,[['O1–H1',3625.92,1223.40]]],
      ['IV',1,'Hydroxyl','II',-5.87,-6.55,[['O1–H1/O2–H2',3769.40,990.33]]],
      ['V',1,'Hydroxyl','II',-4.16,-4.42,[['O3–H3/O3–H4',3760.87,197.81]]],
      ['VI',1,'Hydroxyl','I',-3.33,-4.25,[['O3–H3',3695.61,224.12]]],
      ['VII',2,'Both imidazole N','I',-11.60,-12.95,[['O1–H1',3525.72,1161.01],['O2–H2',3330.83,1903.58]]],
      ['VIII',2,'Hydroxyl','II',-7.19,-8.94,[['O1–H1',3670.19,994.47],['O2–H2',3703.29,540.14]]],
      ['IX',2,'Hydroxyl','II',-8.45,-9.47,[['O1–H1',3634.16,805.57],['O2–H2',3737.26,646.61]]],
      ['X',2,'Hydroxyl','II',-5.24,-8.49,[['O3–H3',3711.67,607.45],['O4–H4',3685.35,643.84]]]
    ]
  },
  quinone:{
    ref:'35626991',source:'Zhang et al., Tables 3 and 1, respectively',
    method:'Gaussian 09 D.01 · B3LYP geometry (basis printed as 6-311G+(d,p)); M06-2X/def2-TZVP single points',
    columns:['name','global nucleophilic index','global electrophilic index','fitted 4-MBQ response AUC'],
    // Use the tabulated index scales, not an inferred unit conversion.
    rows:[
      ['Cys',.0910,.0249,6611.0294],['Pro',.0852,.0209,5613.1525],['His',.1143,.0177,5256.3847],
      ['CML',.0639,.0293,4765.1886],['Val',.0657,.0258,3782.85],['Ile',.0713,.0237,3737.7741],
      ['Met',.1103,.0238,3418.3037],['Arg',.1297,.0188,2763.1127],['Asn',.0546,.0286,2550.7153],
      ['Lys',.0841,.0238,2446.4263],['Thr',.0700,.0239,2436.15446],['Gly',.0624,.0253,2389.0043],
      ['Phe',.0720,.0276,2349.8997],['Asp',.0545,.0289,2214.9758],['Ala',.0647,.0252,2192.8232],
      ['Trp',.1261,.0220,1848.3408],['Glu',.0553,.0284,1720.8173],['Leu',.0664,.0256,1639.2518],
      ['Ser',.0665,.0244,1526.9632],['Gln',.0545,.0280,1518.9773],['Tyr',.1004,.0241,null],
      ['CEL',.0665,.0366,null],['Pentosidine',.1510,.0320,null],['Pyrraline',.0914,.0346,null]
    ],
    marks:{CML:'cml',CEL:'cel',Pentosidine:'pentosidine',Pyrraline:'pyrr'}
  },
  rings:{
    ref:'22591136',source:'Wang et al., Table 2 · R = Orn for NMR; R = Me for DFT',
    method:'Gaussian 09 · B3LYP, water continuum · 6-31+G(d) geometry, 6-311++G(2df,2p) single points',
    columns:['isomer','compound','NMR pKa','calculated pKa','C-H BDE (kcal/mol)','IE (kcal/mol)','oxidation free energy (kcal/mol)'],
    rows:[
      ['MG-H1',36,4.58,3.58,76.2,153.2,26],
      ['MG-H2',37,4.68,3.81,76.5,150.6,22.3],
      ['MG-H3',38,7.70,7.44,68.3,141,23.8],
      ['MG-H3 protonated',39,null,null,76.4,186.9,null]
    ]
  }
};

export const scheckData={
  dial:{
    ref:'40827554',source:'Martin et al. · Fig. 2b, S4, S10',
    columns:['variant','unmodified intact % at 24 h','unmodified intact % at 48 h',
      'R42 +54 at 24 h','R42 +72 at 24 h','R42 +144 at 24 h'],
    siteUnit:'% of AGEs at R42 [estimate, reported ±]; not site occupancy',
    rows:[
      ['WT',42.5,39.8,[73,1.1],[18.9,1.2],[8.1,1.5]],
      ['Q49Y',30.7,27,[73.9,5.4],[19.2,4.3],[6.8,3]],
      ['Q49E',56.3,48.5,[84.2,4.8],[12.7,3.9],[3.1,1.3]]
    ]
  },
  peptide:{
    ref:'34083524',source:'McEwen et al. · Ac-LESRHYA, Figs. 2–4 and Supplementary Figs. 8, 14–16',
    columns:['series','hours within series','product','% modified','reported ±','qualifier'],
    rows:[
      ['Continuous',3,'mgdh',25.3,4.4,''],['Continuous',3,'mgh1',5.4,.9,''],
      ['Continuous',48,'mgdh',1,null,'<'],['Continuous',48,'mgh1',19.3,.3,''],
      ['Continuous',72,'pool',56.3,1.3,''],['Continuous',336,'mgh1',26.2,1.5,''],
      ['Continuous',672,'pool',11.8,.8,''],
      ['After dilution',3,'mgdh',13.3,4.8,''],['After dilution',3,'mgh1',13.88,1.22,'']
    ]
  },
  bridge:{
    ref:'41678812',source:'Jacob-Dolan et al. · peptide 3, Supplementary Figs. S11–12',
    columns:['series','hours','percent','reported ±'],
    rows:[['MGO present',24,40.2,4.8],['MGO present',48,20.3,3.1],['Purified · remaining',96,43.7,3]],
    reportedHalfDays:3.3
  }
};
