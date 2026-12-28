// Site papers append to the catalogue without renumbering earlier references.
export const residueSources=Object.fromEntries([
  ['1201013','Bunn HF','Biochem Biophys Res Commun',1975,'10.1016/0006-291X(75)90289-2',null,'Further identification of the nature and linkage of the carbohydrate in hemoglobin A1c.'],
  ['16857017','Kawakami A','FEBS J',2006,'10.1111/j.1742-4658.2006.05341.x',null,'Identification and characterization of oxidized human serum albumin. A slight structural change impairs its ligand-binding and antioxidant functions.'],
  ['19818714','Yan Q','Mol Cell',2009,'10.1016/j.molcel.2009.08.019','PMC2913878','BBAP monoubiquitylates histone H4 at lysine 91 and selectively modulates the DNA damage response.'],
  ['25636230','Kielmas M','Anal Bioanal Chem',2015,'10.1007/s00216-015-8487-7','PMC4365289','Comparison of modification sites in glycated crystallin in vitro and in vivo.'],
  ['22120592','Nagaraj RH','Biochim Biophys Acta',2012,'10.1016/j.bbadis.2011.11.011','PMC3249504','Acetylation of αA-crystallin in the human lens: effects on structure and chaperone function.'],
  ['24128140','Nahomi RB','Biochemistry',2013,'10.1021/bi400638s','PMC3889837','Acetylation of lysine 92 improves the chaperone and anti-apoptotic activities of human αB-crystallin.'],
  ['11369851','Lapko VN','Protein Sci',2001,'10.1110/ps.40901','PMC2374008','In vivo carbamylation and acetylation of water-soluble human lens alphaB-crystallin lysine 92.'],
  ['7852288','Fujii N','J Biochem',1994,'10.1093/oxfordjournals.jbchem.a124577',null,'Simultaneous stereoinversion and isomerization at specific aspartic acid residues in alpha A-crystallin from human lens.'],
  ['17022627','Wilmarth PA','J Proteome Res',2006,'10.1021/pr050473a','PMC2536618','Age-related changes in human crystallins determined from comparative analysis of post-translational modifications in young and aged lens: does deamidation contribute to crystallin insolubility?'],
  ['37082268','Voziyan P','BBA Adv',2023,'10.1016/j.bbadva.2023.100079','PMC10074956','Mapping glycation and glycoxidation sites in collagen I of human cortical bone.'],
  ['10642505','Gineyts E','Biochem J',2000,'10.1042/bj3450481','PMC1220781','Racemization and isomerization of type I collagen C-telopeptides in human bone and soft tissues: assessment of tissue turnover.'],
  ['30858579','Rønnow SR','Sci Rep',2019,'10.1038/s41598-019-40785-2','PMC6412140','Specific elastin degradation products are associated with poor outcome in the ECLIPSE COPD cohort.'],
  ['21726534','Umeda H','Biochem Biophys Res Commun',2011,'10.1016/j.bbrc.2011.06.124','PMC3148299','Liberation of desmosine and isodesmosine as amino acids from insoluble elastin by elastolytic proteases.'],
  ['21612289','Zhang Q','J Proteome Res',2011,'10.1021/pr200040j','PMC3128674','Comprehensive identification of glycated peptides and their glycation motifs in plasma and erythrocytes of control and diabetic subjects.'],
  ['20568812','Pimenova T','J Proteome Res',2010,'10.1021/pr100252e',null,'Quantitative mass spectrometry defines an oxidative hotspot in hemoglobin that is specifically protected by haptoglobin.'],
  ['35294181','Ray DM','ACS Chem Biol',2022,'10.1021/acschembio.1c00864','PMC9124041','Chemical labeling and enrichment of histone glyoxal adducts.'],
  ['37237858','Kisty EA','Antioxidants (Basel)',2023,'10.3390/antiox12050992','PMC10215197','Identifying redox-sensitive cysteine residues in mitochondria.'],
  ['29449567','Mathieson T','Nat Commun',2018,'10.1038/s41467-018-03106-1','PMC5814408','Systematic analysis of protein turnover in primary cells.'],
  ['25613900','Uhlén M','Science',2015,'10.1126/science.1260419',null,'Proteomics. Tissue-based map of the human proteome.']
].map(([id,author,journal,year,doi,pmc,title])=>[id,{author:author+' et al.',journal,year:String(year),doi,pmc,title}]));

// Separate batch: integer PMID keys would otherwise reorder the earlier bibliography.
export const hydroxySources=Object.fromEntries([
  ['6256661','Trelstad RL et al.','Nature',1981,'10.1038/289310a0',null,'Nonenzymatic hydroxylations of proline and lysine by reduced oxygen derivatives.'],
  ['19940144','Weis MA et al.','J Biol Chem',2010,'10.1074/jbc.M109.068726','PMC2807315','Location of 3-hydroxyproline residues in collagen types I, II, III, and V/XI implies a role in fibril supramolecular assembly.'],
  ['28006962','Gjaltema RAF & Bank RA','Crit Rev Biochem Mol Biol',2017,'10.1080/10409238.2016.1269716',null,'Molecular insights into prolyl and lysyl hydroxylation of fibrillar collagens in health and disease.'],
  ['16277536','Hodges JA & Raines RT','J Am Chem Soc',2005,'10.1021/ja054674r',null,'Stereoelectronic and steric effects in the collagen triple helix: toward a code for strand association.'],
  ['26220399','Chow WY et al.','Sci Rep',2015,'10.1038/srep12556','PMC4518226','Hydroxyproline Ring Pucker Causes Frustration of Helix Parameters in the Collagen Triple Helix.'],
  ['40534127','Pantelopulos GA & Best RB','Biophys J',2025,'10.1016/j.bpj.2025.06.013','PMC12414705','Evaluation and refinement of all-atom force fields for reproducing collagen structure and dynamics.'],
  ['11566883','Masson N et al.','EMBO J',2001,'10.1093/emboj/20.18.5197','PMC125617','Independent function of two destruction domains in hypoxia-inducible factor-alpha chains activated by prolyl hydroxylation.'],
  ['24550447','Singleton RS et al.','Proc Natl Acad Sci U S A',2014,'10.1073/pnas.1314482111','PMC3964040','OGFOD1 catalyzes prolyl hydroxylation of RPS23 and is involved in translation control and stress granule formation.'],
  ['29915238','Markolovic S et al.','Nat Chem Biol',2018,'10.1038/s41589-018-0071-y','PMC6027965','The Jumonji-C oxygenase JMJD7 catalyzes (3S)-lysyl hydroxylation of TRAFAC GTPases.'],
  ['24486019','Feng T et al.','Mol Cell',2014,'10.1016/j.molcel.2013.12.028','PMC3991326','Optimal translational termination requires C4 lysyl hydroxylation of eRF1.'],
  ['21177872','Yang M et al.','J Biol Chem',2011,'10.1074/jbc.M110.193540','PMC3045019','Asparagine and aspartate hydroxylation of the cytoskeletal ankyrin family is catalyzed by factor-inhibiting hypoxia-inducible factor.'],
  ['2820791','Arlaud GJ et al.','FEBS Lett',1987,'10.1016/0014-5793(87)80205-3',null,'Identification of erythro-beta-hydroxyasparagine in the EGF-like domain of human C1r.'],
  ['6688526','McMullen BA et al.','Biochem Biophys Res Commun',1983,'10.1016/0006-291X(83)90961-0',null,'The occurrence of beta-hydroxyaspartic acid in the vitamin K-dependent blood coagulation zymogens.'],
  ['29563586','Wilkins SE et al.','Nat Commun',2018,'10.1038/s41467-018-03410-w','PMC5862942','JMJD5 is a human arginyl C-3 hydroxylase.'],
  ['27226634','Rhein VF et al.','J Biol Chem',2016,'10.1074/jbc.M116.734970','PMC4938201','NDUFAF5 Hydroxylates NDUFS7 at an Early Stage in the Assembly of Human Complex I.'],
  ['23103944','Ge W et al.','Nat Chem Biol',2012,'10.1038/nchembio.1093','PMC4972389','Oxygenase-catalyzed ribosome hydroxylation occurs in prokaryotes and humans.'],
  ['16858410','Sundheim O et al.','EMBO J',2006,'10.1038/sj.emboj.7601219','PMC1523172','Human ABH3 structure and key residues for oxidative demethylation to reverse DNA/RNA damage.']
].map(([id,author,journal,year,doi,pmc,title])=>[id,{author,journal,year:String(year),doi,pmc,title}]));

// The offset is for the displayed chain only. Store every result in one-based canonical coordinates.
export const landmarks={
  P02511:{group:'Crystallins',name:'αB-crystallin',focus:92,retention:'lens'},
  P02489:{group:'Crystallins',name:'αA-crystallin',focus:166,retention:'lens'},
  P07320:{group:'Crystallins',name:'γD-crystallin',focus:111,offset:1,retention:'lens'},
  P02452:{group:'Collagen',name:'Type I collagen · α1',focus:781,retention:'skin'},
  P08123:{group:'Collagen',name:'Type I collagen · α2',focus:177,retention:'skin'},
  P15502:{group:'Elastin',name:'Elastin',focus:241,retention:'lung'},
  P02768:{group:'Albumin',name:'Serum albumin',focus:223,offset:24},
  P68871:{group:'Hemoglobin',name:'Hemoglobin · β',focus:83,offset:1},
  P69905:{group:'Hemoglobin',name:'Hemoglobin · α',focus:12,offset:1},
  P68431:{group:'Histones',name:'Histone H3.1',focus:80,offset:1},
  P62805:{group:'Histones',name:'Histone H4',focus:92,offset:1},
  Q99798:{group:'Aconitase',name:'Mitochondrial aconitase',focus:385},
  P68363:{group:'Tubulin',name:'Tubulin · α1B',focus:163},
  P07437:{group:'Tubulin',name:'Tubulin · β',focus:58},
  P68371:{group:'Tubulin',name:'Tubulin · β4B',focus:58},
  P0CG48:{group:'Ubiquitin',name:'Polyubiquitin C',focus:650,offset:608}
};
export const tissueClocks={
  lens:['Lens nucleus','Carbon retained for decades in the nuclear crystallin pool. Soluble and insoluble fractions can differ. Not a half-life for one site or for crystallin in muscle.',['18231610','23441119']],
  skin:['Skin collagen','About 15 years, a dermal collagen half-life estimate from Asp racemization. Not a measurement in the cortical bone glycation samples or an individual chain.',['10976109']],
  lung:['Lung elastin','Mean carbon residence 74 years (95% limits 40–174) in lung parenchyma. Neither a half-life nor a measurement on aortic elastin.',['2022748']]
};
export const siteStudies=[];
function add(id,sites,layer,label,grade,ref,note,record,mark){
  for(const site of sites.split(' ')){
    const n=+site.slice(1);
    siteStudies.push({id,aa:site[0],start:n,end:n,layer,label,grade,refs:[ref],note,record,mark});
  }
}
add('P02452','P1164','hydroxylation','3-Hydroxyproline · A1','human','19940144',
  'Human bone collagen α1(I), Fig. 1. Helical Pro986 is precursor P1164, the first Pro of the adjacent pair in GLPGPIGPPGPR. This site assignment comes from the study, not the homology annotation.','hyp3');
const lens='Human lens';
add('P02511','K92','glycation','Fructosyllysine','human','25636230','Cataract lens · glycated peptide 91–103, compared with a synthetic standard.','fl');
add('P02489','K166','glycation','Fructosyllysine','human','25636230','Cataract lens · confirmed by comparison with a synthetic standard.','fl');
add('P02511','K92','other','Carbamyllysine','human','11369851','Carbamylated and acetylated K92 occurred in separate populations of soluble lens protein.','carb');
add('P02511','K92','function','Chaperone activity · acetylation mimic','model','24128140','An engineered K92 acetyllysine mimic increased chaperone activity. This is not a glycation experiment or proof of regulation in vivo.',null,'N6-acetyllysine');
add('P02489','D58 D151','aging','D-Asp / β-aspartyl linkage','human','7852288',lens+' · stereoinversion and isomerization observed at both sites.','rasp');
add('P02489','S173','aging','Loss of terminal Ser','human','7852288','Cleavage of the terminal residue in aged lens αA-crystallin.');
add('P07320','N50 N161','aging','Asn deamidation','human','17022627','Aged human lenses · mature N49 and N160. The young-lens comparison lacked statistical power.','deam');
add('P07320','Q67 Q68','aging','Gln deamidation','human','17022627','Aged human lenses · mature Q66 and Q67. Low abundance in the young lens limits comparisons.','gln');
add('P07320','C111','other','S-methylcysteine','human','22542751','Mature C110 in human lens, not C110 in the precursor.','cysme');

// Voziyan et al., Table 1. Collapse duplicate spectra and peptide variants, not distinct products.
for(const [record,label,alpha1,alpha2] of [
  ['fl','Fructosyllysine','K586 K742 K751 K781 K984 K1096','K1064'],
  ['cml','Carboxymethyllysine','K277 K468 K505 K520 K586 K742 K751 K759 K781 K984 K1096','K177 K510 K621 K657 K974 K1064'],
  ['cel','Carboxyethyllysine','K277 K505 K520 K751','K1064'],
  [null,'Carboxymethylhydroxylysine','K277 K742','K177 K657'],
  ['mgh1','MG-H1','R244 R312 R493 R511 R598 R865 R967 R970 R1093','R156 R224 R405 R588 R591 R675 R693 R822 R1067'],
  ['gh1','G-H1','R1093','']
])for(const [id,sites] of [['P02452',alpha1],['P08123',alpha2]])if(sites)
  add(id,sites,'glycation',label,'human','37082268','Human cortical bone · Table 1. Reported product assignment, not site occupancy or proof of a unique precursor.',record);
for(const [id,sites,label] of [
  ['P02452','R312 R493 R511 R598 R967 R970 R1093','HSP47'],
  ['P02452','K781','COMP / dermatan sulfate proteoglycan'],
  ['P02452','R967 R970','DDR2'],['P02452','R967','Fibronectin'],
  ['P08123','R156 R224 R405','HSP47'],['P08123','R675 R693','COMP']
])add(id,sites,'binding',label,'context','37082268','Table 2 · overlap with a reported binding region, not a measured change in affinity.');
add('P08123','K177','function','Intermolecular crosslink site','context','37082268','Table 2 · normal collagen maturation site. The MS observation is glycation, not an assigned crosslink partner.','hyl');
add('P02452','D1211','aging','C-telopeptide racemization / isomerization','human','10642505','AHDGGR in type I collagen · human connective tissues, including bone and dermis.','rasp');
add('P15502','K104 K225','bridge','Lysinonorleucine · K104–K225','human','31102572','Crosslinked human elastin peptides from domains 6 and 13. A maturation link is not necessarily damage.','lnl');
add('P15502','K225 K241','bridge','Allysine aldol · K225–K241','human','31102572','Human elastin domains 13 and 14. The repeated domains do not specify a single global topology.','aldol');
add('P15502','K241','bridge','Desmosine / isodesmosine','human','31102572','Domain 14 has one lysine. Reporter ions did not distinguish the two isomers.','des');
for(const [peptide,label] of [['LPGGYGLPYT','Proteinase 3'],['LGGVAARPGF','Cathepsin G'],['GGPGFGPGVV','Neutrophil elastase'],['IKAPKLPGGY','MMP7'],['GVAPGIGPGG','MMP12 / MMP9']]){
  siteStudies.push({id:'P15502',peptide,layer:'function',label:label+' fragment',grade:'context',refs:['30858579'],
    note:'Table 3 · elastin degradation marker. The sequence denotes the epitope, not a modification at every residue.'});
}

// Zhang et al., Table 3, mature numbering. The four starred sites were in vitro only.
for(const [id,numbers,grade] of [
  ['P02768','12 51 64 73 93 159 162 174 181 190 195 199 205 225 233 240 262 274 276 281 313 323 351 359 378 389 402 414 444 466 519 524 525 534 541 545 557','human'],
  ['P02768','136 137 413 500','model'],['P68871','8 59 66 82 120 132','human'],['P69905','11 16 40 56 60 61 99 127 139','human']
])for(const n of numbers.split(' '))add(id,'K'+(+n+landmarks[id].offset),'glycation','Amadori product',grade,'21612289',
  `Table 3 · mature K${n}. ${grade==='human'?'Human blood study.':'Starred site: only detected in plasma glycated in vitro.'}`,'fl');
add('P02768','C58','redox','S-cysteinylation','human','16857017','Mixed disulfide at mature albumin C34 in human plasma. Exchange and storage can affect the signal.','sscy');
add('P02768','C58','carbonyl','HNE · Michael addition','model','16888752','Human serum albumin in vitro.','hnec');
add('P02768','H91 H170 H266 H312 H534','carbonyl','HNE · Michael addition','model','16888752','Human serum albumin in vitro. The anchor atom does not establish regioselectivity.','hneh');
add('P02768','K223 K549','carbonyl','HNE · Michael addition','model','16888752','Human serum albumin in vitro.','hnek');
add('P02768','K219 K223 K549','carbonyl','HNE · Schiff base','model','16888752','Human serum albumin in vitro.','hneimine');
add('P68871','V2','glycation','HbA1c · N-terminal glycation','human','1201013','Mature β-Val1. Glycation occurs on the terminal amine, not on the valine side chain.','hba1c');
add('P68871','C94','redox','Oxidation hotspot','model','20568812','Mature β-Cys93 in peroxide-exposed hemoglobin. Not an estimate in circulating cells.');
add('P68431','K80','glycation','Carboxymethyllysine','cells','35294181','Figure 1d · H3K79 in glyoxal-exposed HEK293T cells. Shown on H3.1; the peptide does not establish variant specificity.','cml');
add('P68431','K80','function','H3K79 dimethylation · transcription','context','25921540','DOT1L recruitment affects H3K79 methylation at target genes. Site overlap does not establish displacement by glycation.','kme2','N6,N6-dimethyllysine');
add('P62805','K92','function','H4K91 monoubiquitylation · DNA damage response','cells','19818714','BBAP-dependent modification of mature H4 Lys91. This study did not measure competition with CML.','ublys','Ubiquitin linkage');
add('Q99798','C385 C448 C451','other','Succination · human ACO2 in mouse cells','model','23499446','The study mapped tagged human ACO2 expressed in Fh1-deficient mouse fibroblasts, as well as endogenous mouse Aco2. Not a human tissue observation.','aco2sc');
add('Q99798','C385','redox','Redox-sensitive cysteine','model','37237858','HEK293T mitochondrial lysate · peroxide-sensitive thiol labeling, not assignment of one oxidized species.');
add('P68371','K58','function','Acetylation and CML signals','cells','34795246','The study reports opposite changes at β-tubulin K58. Shared peptides limit isoform attribution; not proof of direct competition.');
add('P0CG48','R650 R662','glycation','Methylglyoxal products','model','40827554','dialAGE ubiquitin · R42 and R54 mapped to one repeat for display, not proof of origin in UBC or a single isomer.','mgh1');
add('P0CG48','R680 R682','other','Pooled R72 / R74 signal','pooled','40827554','One combined glycation signal. Neither residue is counted as an individually localized hit.');
add('P0CG48','R650','function','Chain formation assay','model','40827554','Changes near R42 shifted glycation without disrupting the tested polyubiquitin chain formation assay.');
