import assert from 'node:assert/strict';

// Neutral monoisotopic mass differences, not the mass of a detached amino acid.
export const mass={C:12,H:1.00782503223,N:14.00307400443,O:15.99491461957,S:31.9720711744,
  P:30.97376199842,Cl:34.968852682,Br:78.9183376};
export function delta(formula){
  if(formula==='0')return 0;
  const parts=formula.split('-');
  assert(parts.length<=2,formula);
  return parts.reduce((sum,part,i)=>{
    const atoms=[...part.matchAll(/([A-Z][a-z]?)(\d*)/g)];
    assert.equal(atoms.map(m=>m[0]).join(''),part);
    for(const [,symbol,num] of atoms){
      assert(mass[symbol],formula);
      sum+=(i?-1:1)*mass[symbol]*Number(num||1);
    }
    return sum;
  },0);
}
export const shifts=[];
function shift(ids,formula,basis,sites='',ref=''){
  for(const id of ids.split(' '))shifts.push({id,formula,basis,sites,ref,da:delta(formula)});
}
shift('fl schiff heyns hba1c','C6H10O5','One hexose minus water; Schiff base and rearranged forms overlap.');
shift('cml gala cma ghdh','C2H2O2','Net two-carbon addition; isobaric structures require other evidence.');
shift('cmc','C2H2O2','Carboxymethylcysteine; hydrolysis and sample handling matter.');
shift('cmc','C3H4O2','Carboxyethylcysteine; a hydrolysate assignment.');
shift('cel lactyl cea mgdh hemithio','C3H4O2','Net C₃H₄O₂ addition. The shift cannot resolve the reaction route.');
shift('gh1','C2O','Glyoxal less water.');
shift('mgh1 mgh2 mgh3','C3H2O','Methylglyoxal less water; positional isomers overlap.');
shift('thp','C6H8O4','Two retained methylglyoxal equivalents.');
shift('apy','C5H4O','Mature argpyrimidine, not its +144 precursor.');
shift('midal','C6H8O4','Across two Arg sites. Two separate +72 additions are isobaric.');
shift('glucosepane','C6H4O2','Relative to a Lys + Arg pair.','KR','42035904');
shift('pentosidine','C5-H2','Neutralized linker convention, Lys + Arg.','KR','42035904');
shift('gola','C2O','Across two lysines: glyoxal minus water.');
shift('soh meto phe dopa oxohis oxindole','O','One oxygen; DOPA here is the catechol, not quinone.');
shift('hyp3 hyp4 hypox hyl hyl3 hyl4 hyasn hyasp hyarg hyhis hyleu','O','Replace one C-H with C-OH. Mass alone cannot identify the carbon, stereochemistry or formation route.');
shift('so2 meto2 nfk','O2','Two oxygen atoms relative to the native residue.');
shift('so3','O3','Cysteine sulfonic acid.');
shift('ss ses diTyr diTrp tyrtrp','-H2','Across the pair for simple oxidative coupling; excludes further oxidation.');
shift('dopa5 dopa2','O-H2','Relative to Tyr + Cys, including Tyr hydroxylation.');
shift('ssg','C10H15N3O6S','Protein versus protein–SSG; incorporates GSH minus two H.');
shift('sscy','C3H5NO2S','Relative to reduced albumin alone: free cysteine minus two H.');
shift('persulfide','S','One additional sulfur.');
shift('sacetyl','C2H2O','S-acetyl thioester; transfer to a nearby amine retains the chain mass.');
shift('ddo','C6H8O4','Net glucose less two waters. Calculated for the open dicarbonyl, not the trapped derivative.');
shift('dhagly','C5H8N2O3','DHA-Gly addition, not intact glutathione.');
shift('polyacr','C3H4O','Cysteine Michael product only, not the lysine imine.','C');
shift('diclo','C14H9Cl2NO','N-acylation only: diclofenac less water. Does not include glucuronide glycation.','K');
shift('nos','O-H2','Net oxygen insertion and loss of two H across Lys + Cys.');
shift('allysine lox','O-NH3','Lysine to allysine only, before condensation.');
shift('hyald','O-NH3','Relative to hydroxylysine, not bare lysine.');
shift('dehlnl','-NH5','Two Lys: one oxidative deamination, then loss of water.');
shift('lnl','-NH3','Two Lys: reduced form of the aldimine.');
shift('dehhlnl','-NH5','Relative to Lys + hydroxylysine; unreduced imine.');
shift('hlknl','-NH5','Relative to two hydroxylysines, before analytical reduction.');
shift('aldol','O-N2H8','Two Lys: two deaminations and one dehydration; enal form.');
shift('merodes','-N2H10','Three Lys: two deaminations and two dehydrations.');
shift('mdes','-N2H8','Three Lys: reduced dehydromerodesmosine.');
shift('deam gln','O-NH','Deamidation; Asp versus isoAsp is unresolved.');
shift('rasp isoasp','0','Relative to Asp before stereochemical or linkage change.','D');
shift('rasp isoasp','O-NH','Relative to Asn before deamidation and isomerization.','N');
shift('rser','0','Relative to L-serine before racemization.');
shift('proiso','0','The cis and trans peptide bonds have identical composition. This is not an added group.');
shift('succi','-NH3','Asn to succinimide.','N');
shift('pyro','-NH3','N-terminal Gln to pyroglutamate.','Q^');
shift('succi','-H2O','Asp to succinimide.','D');
shift('pyro','-H2O','N-terminal Glu to pyroglutamate.','E^');
shift('dha','-H2O','From unphosphorylated Ser.','S');
shift('dha','-H2S','From cysteine.','C');
shift('dhb','-H2O','Relative to unphosphorylated Thr.','T');
for(const [id,other] of [['lal','K'],['lan','C'],['hal','H']]){
  shift(id,'-H2O','Across a Ser-derived Dha site plus its capture partner.','S'+other);
  shift(id,'-H2S','Across a Cys-derived Dha site plus its capture partner.','C'+other);
}
shift('isopep','-NH3','Across Asn + Lys.','NK');
shift('isopep','-H2O','Across Asp + Lys.','DK');
shift('glnlys tg2','-NH3','Across Gln + Lys.','QK');
shift('glnlys','-H2O','Across Glu + Lys.','EK');
shift('sulfil','-H2','Across pre-existing Met + hydroxylysine.');
shift('hne hnec hneh hnek','C9H16O2','One intact HNE Michael addition; no reduction.');
shift('hneimine','C9H14O','One HNE condensation minus H₂O.');
shift('hnex','C9H14O','Proposed HNE Michael–imine bridge across two sites.');
shift('hpdpi','C9H10O','Relative to two lysines: HNE minus water and four hydrogens.');
shift('hnep','C9H12','HNE minus two waters; pentylpyrrole.');
shift('hhe','C6H10O2','One intact HHE Michael addition.');
shift('one','C9H14O2','ONE addition; isobaric ketoamide possible.');
shift('onex','C9H10','ONE pyrrole bridge across two sites, minus two waters.');
shift('acrolein acrma','C3H4O','One acrolein addition, not a Schiff base.');
shift('crotonma','C4H6O','One crotonaldehyde addition.');
shift('fdp','C6H6O','Two acroleins minus water.');
shift('mda','C3H2O','One N-propenal adduct only.','','20378541');
shift('mdax','C3','MDA minus two waters across two amines.','','20378541');
shift('nitrolipid','C18H31NO4','Addition of one nitro-conjugated linoleic acid.');
shift('cyPG','C20H28O3','Intact 15-deoxy-Δ¹²,¹⁴-PGJ₂ addition only.');
shift('acetyl aspirin','C2H2O','Acetyl transfer; chemical source unresolved.');
shift('kme1 rme1 cysme lenshis his1me his3me','CH2','One methyl substitution; localize the site and distinguish ring isomers.');
shift('kme2 adma sdma','C2H4','Two methyl substitutions. ADMA and SDMA share this shift.');
shift('kme3','C3H6','Neutral peptide convention; 0.0364 Da above acetylation.');
shift('propionyl','C3H4O','Lysine amide; isobaric with acrolein addition.','K','30369833');
shift('butyryl isobutyryl','C4H6O','Straight or branched lysine amide; also fits crotonaldehyde addition.');
shift('crotonyl','C4H4O','Unsaturated lysine amide, not cysteine crotonation.');
shift('bhb','C4H6O2','Hydroxybutyryl transfer. The shift does not specify stereochemistry.');
shift('succinyl h3succ','C4H4O3','Lysine amide; distinct from cysteine succination.');
shift('methylmalonyl','C4H4O3','Branched lysine amide; isobaric with succinylation.');
shift('acetonyl','C3H4O','Acetonyl substitution from citrate photochemistry, not the aldimine.');
shift('d2hg l2hg','C5H6O4','Net esterification; enantiomer unresolved. Also fits itaconation.');
shift('hmg','C6H8O4','HMG transfer onto one lysine; not an Arg–Arg bridge.');
shift('mgc','C6H6O3','Unsaturated methylglutaconyl group, net of water.');
shift('mgl','C6H8O3','Saturated methylglutaryl transfer.');
shift('glutaryl','C5H6O3','Lysine amide.');
shift('malonyl','C3H2O3','Lysine amide.');
shift('formyl','CO','Formylation.');
shift('carb','CHNO','Addition of isocyanic acid.');
shift('co2','CO2','Neutral carbamic acid convention; labile.');
shift('homocys','C4H7NOS','Homocysteine thiolactone addition.');
shift('pyrophos','HPO3','Addition to phosphoserine, not to bare Ser.');
shift('succination aco2sc keap2sc','C4H4O4','Fumarate addition to one thiol; not an acyl transfer.');
shift('ita','C5H6O4','Free itaconate, not an ester probe.');
shift('nitro nitrow nitrohf snitro','NO2-H','Replacement of one H by NO₂.');
shift('nitro2','N2O4-H2','Replacement of two H by two nitro groups.');
shift('sno','NO-H','Nitrosothiol formation.');
shift('chloro cltrp chloramine rscl','Cl-H','One chlorine substitution; light isotope.');
shift('chloro','Cl2-H2','Two chlorine substitutions.');
shift('bromo chloramine','Br-H','One bromine substitution; light isotope.');
shift('bromo','Br2-H2','Two bromine substitutions.');
shift('hbv','C2H4O','Ethylene oxide addition.');
shift('aa','C3H5NO','Acrylamide addition.');
shift('dglys dgcys dgtrp dahis dacys dccys','C','Across the protein AND nucleic acid: formaldehyde minus water.');
shift('fc','-H2O','Imine relative to protein plus DNA already bearing 5fC.');
shift('ogly oglc ngly','C8H13NO5','One HexNAc only, not an entire branched glycan.');
shift('cman','C6H10O5','One mannose residue.');
shift('siamove','0','Position change, not loss or gain of acetyl.');
shift('sialact','-H2O','One lactone closure on an existing chain.');
shift('hscl','Cl-H','Monochlorination of the free amino sugar only.');
shift('xylonyl lyxonyl','C5H8O5','Pentonic acid amide, minus water; stereochemistry unresolved.');
shift('thiosulfinate','O','Relative to the existing disulfide, not two reduced cysteines.');
shift('crphsa isodityr','-H2','Across both reduced partners.');
shift('trityr pulcher','-H4','Three free tyrosyl partners; two couplings.');
shift('trpooh tyrooh','O2','Net oxygen uptake; a peroxide requires independent evidence.');

// kd is a molar dissociation constant for the named reversible addition.
// A rate, a percent endpoint or a half-life never supplies a missing equilibrium.
export const experiments=[];
function measure(id,system,conditions,rate,ref,equilibrium=null,sites=''){
  experiments.push({id,system,conditions,rate,ref:String(ref),equilibrium,sites});
}
const kd=(c,molar,source='reported Kd')=>({c,molar,source});
measure('kme1','Lysine + SAM · uncatalyzed','25 °C · solution benchmark, not a protein-site rate','Reported t½ ≈ 7 weeks',33667085);
measure('schiff','Glucose + albumin amine','37 °C, pH 7.4 · mean Schiff base formation, review §5',
  'kon 4.2×10⁻⁴ M⁻¹ s⁻¹ · koff 1.1×10⁻⁴ s⁻¹',23891854,kd(37,1/3.9,'1/Ka; Ka = 3.9 M⁻¹'));
experiments.at(-1).kinetics={on:.00042,off:.00011};
measure('fl','Albumin imine → Amadori product','37 °C, pH 7.4 · rearrangement, not initial binding','k ≈ 7.2×10⁻⁶ s⁻¹',23891854);
measure('sscy','Albumin-SH + cystine ⇌ albumin-SSCys + Cys','Purified albumin · 37 °C, pH 7.4 · Tables 1–2',
  'kf 0.6 ± 0.1 · kr 6.6 ± 0.4 M⁻¹ s⁻¹',30028086,{c:37,K:0.6/6.6,source:'estimated kf/kr for exchange'});
measure('ssg','Albumin-SH + GSSG','Purified albumin · 37 °C, pH 7.4 · Table 2','kox 0.10 ± 0.02 M⁻¹ s⁻¹',30028086);
const gsh='GSH model · 20 °C, pH 7.4 · 66 mM phosphate · Table II';
for(const [id,name,on,off,k] of [
  ['acrolein','Acrolein',121,1.76e-6,1.40e-8],
  ['crotonma','Crotonaldehyde',0.785,3.01e-5,4.16e-5],
  ['hhe','4-Hydroxyhexenal',1.56,4.10e-7,2.63e-7],
  ['hne','4-Hydroxynonenal',1.09,9.60e-7,8.85e-7]
]){
  measure(id,name+' + glutathione',gsh,`kon ${on} M⁻¹ s⁻¹ · koff ${off.toExponential(2)} s⁻¹`,241172,kd(20,k,'tabulated Kd'),'C');
  experiments.at(-1).kinetics={on,off};
}
for(const [thiol,phase,on,off,k] of [
  ['Glutathione','β',34,'0.10',2.8e-3],['Glutathione','δ',3.5,'0.0003',9e-5],
  ['Cysteine','β',32.6,'0.196',6e-3],['Cysteine','δ',2.8,'0.0006',2e-4],
  ['Homocysteine','β',18.9,'0.03',2e-3],['Homocysteine','δ',1.4,'0.0001',1e-4],
  ['Cysteinylglycine','β',51,'0.28',5e-3],['Cysteinylglycine','δ',10,'0.001',1e-4]
]){
  measure('nitrolipid',`${thiol} + nitro-CLA · ${phase}`,'9/12 isomer mixture · 25 °C, pH 7.4 · Table 1',
    `kon ${on} M⁻¹ s⁻¹ · koff ${off} s⁻¹`,27923813,kd(25,k,'kinetic Kd'));
  experiments.at(-1).kinetics={on,off:Number(off)};
}
measure('hemithio','MGO + N-acetylcysteine','25 °C · pH 7.0 · NMR, Table 1','koff 0.153 ± 0.030 s⁻¹',37060572,kd(25,1.70e-3));
measure('hemithio','MGO + N-acetylcysteine','35 °C · pH 7.0 · Table 1','koff 0.313 ± 0.042 s⁻¹',37060572);
measure('hemithio','MGO + glutathione','37 °C · UV equilibrium fit; dilution relaxation','t½ ≈ 12 s after dilution, not intrinsic koff',31653696,kd(37,1/510,'1/Ka; Ka = 510 M⁻¹'));
measure('hba1c','Pre-A1c ⇌ HbA1c','Human red cells · 37 °C · historical two-state model',
  'k₂ 1.42×10⁻⁵ s⁻¹ · k₋₂ 1.7×10⁻⁶ s⁻¹',6640948,{c:37,K:8.4,source:'apparent step K; not overall glucose binding'});
measure('hne','HNE trapping · whole albumin','Human albumin · pooled sites; no site-specific fit','k₂ 50.61 ± 1.89 M⁻¹ s⁻¹',18324789);
measure('hnec','HNE · albumin Cys34','Human albumin · site estimate · abstract','k₂ 29.37 M⁻¹ s⁻¹',18324789);
experiments.at(-1).siteEstimate={chain:'1AO6',seq:34,k:29.37};
for(const [seq,value] of [[105,'0.020 ± 0.003'],[367,'0.029 ± 0.001'],[67,'0.085 ± 0.008'],[null,'0.2 ± 0.1'],[288,'0.2 ± 0.1']]){
  const site=seq?'His'+seq:'His242/247 region';
  measure('hne','HNE · albumin '+site,'37 °C, pH 7.4 · PBS · approximate early-time fit',`k₂ ≈ ${value} M⁻¹ s⁻¹`,22689617,null,'H');
  if(seq)experiments.at(-1).siteEstimate={chain:'1AO6',seq,k:parseFloat(value)};
}
measure('mgh3','Oxidized MG-H3 derivative → Arg','MG-I3 peptide 34 · hydrolysis, not MG-H3 formation','kobs 1.84×10⁻⁵ s⁻¹ · t½ 10.5 h',22591136);
measure('midal','MIDAL loss · peptide 3','37 °C, pH 7.4 · PBS, no added MGO · Fig. S12','t½ 3.3 d · equivalent k ≈ 2.43×10⁻⁶ s⁻¹',41678812);
measure('deam','Asn–Gly → succinimide','VYPNGA peptide · 37 °C, pH 7.4','t½ 1.4 d · equivalent k ≈ 5.73×10⁻⁶ s⁻¹',3805008);
measure('succi','Succinimide hydrolysis','VYPNGA-derived imide · 37 °C, pH 7.4','t½ 2.3 h · equivalent k ≈ 8.37×10⁻⁵ s⁻¹',3805008,null,'N');
measure('rasp','Succinimide racemization','VYPNGA-derived imide · 37 °C, pH 7.4','Reported half-time 19.5 h',3805008,null,'N');
measure('diTyr','Tyrosyl radical self-reaction','Radical disappearance · C–C and C–O products · review','2k ≈ 5×10⁸ M⁻¹ s⁻¹',27026395);
measure('diTrp','Free Trp radical dimerization','Free radical pair · not a folded protein · review','k ≈ 7.3×10⁸ M⁻¹ s⁻¹',27026395);
measure('fc','5fC–histone H2A dissociation','37 °C · purified DNA–histone conjugate','t½ 1.8 h · equivalent k ≈ 1.07×10⁻⁴ s⁻¹',28898504);
measure('dglys','Formaldehyde DPC reversal','Yeast lysate · pooled DPCs, not a Lys-specific rate','t½ 179 h at 4 °C; 11.3 h at 47 °C · zero-order fit',24848408);
for(const [position,k,half] of [[89,'2.3×10⁻⁵','8.5'],[207,'6.1×10⁻⁶','31.6']])
  measure('ap','Abasic site loss · AP'+position,'α-Satellite nucleosome · 37 °C, pH 7.5 · net loss, not imine formation',`kdis ${k} s⁻¹ · t½ ${half} h`,23480734);
measure('loxl2el','LOXL2 · tropoelastin oxidation','Wild-type recombinant enzyme · 37 °C, pH 8 · borate, Table 1','kcat 11.2 ± 0.5 min⁻¹ · Km 0.28 ± 0.04 µM',30499665);
for(const [id,site,value] of [['rscl','Cys','3.6×10⁸'],['meto','Met','3.4×10⁷'],['rscl','N-acetylcysteine','2.9×10⁷'],['meto','N-acetylmethionine','1.7×10⁸']])
  measure(id,`HOCl + ${site}`,'Competition assay · initial attack, not final product yield',`k₂ ${value} M⁻¹ s⁻¹`,24794410);
for(const [id,site,value] of [['chloramine','Lys','5.0×10³'],['chloramine','α-amine','1.0×10⁵'],['chloro','Tyr','44'],['ss','cystine','1.6×10⁵']])
  measure(id,`HOCl + ${site}`,'Physiological pH · initial attack on model sites, not final yield',`k₂ ${value} M⁻¹ s⁻¹`,11599938,null,id==='chloramine'?(site==='Lys'?'K':'^'):'');
for(const [site,k] of [['GlcNH₂ → monochloramine','3.1×10⁵'],['monochloramine → dichloramine','9'],['N-sulfated glucosamine','0.05'],['GlcNAc','0.01']])
  measure('hscl',`HOCl · ${site}`,'Heparan sulfate · 37 °C · N-chlorination, not chain cleavage',`k₂ ≈ ${k} M⁻¹ s⁻¹`,15932347);

for(const e of experiments){
  const eq=e.equilibrium;
  if(eq){
    const K=eq.K??1/eq.molar;
    eq.dg=-0.008314462618*(eq.c+273.15)*Math.log(K);
    assert(Number.isFinite(eq.dg));
  }
}
