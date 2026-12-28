// The site index includes precursors. These are the actual partners in a junction.
// A slash denotes alternatives at ONE position; spaces add independent arms.
const junctions={};
annotate('thiosulfinate','C C','S(O)–S','One oxygen on the pre-existing disulfide; the two sulfur atoms remain joined.');
annotate('crphsa','C Cys34','S–S','CRP Cys36 and the free albumin thiol form a reducible bridge in the reported plasma model.');
annotate('isodityr','Y Y','Aryl ether','A phenolic oxygen joins the second aromatic ring.','aromatic');
annotate('trityr','Y Y Y','Two C–C links','Three tyrosyl units. The central ring participates in two couplings.','aromatic');
annotate('pulcher','Y Y Y','Ether + C–C','Mixed connectivity; a single core symbol collects two distinct linkages.','aromatic');
annotate('oxssg','C GSH','S–S','Glutathione can replace a partner of the oxidized disulfide.');
function annotate(ids,sites,center,detail,kind='bond'){
  for(const id of ids.split(' '))junctions[id]={arms:sites.split(' '),center,detail,kind};
}
annotate('midal','R R','Hemiacetal','Two methylglyoxal units contribute to a reversible junction. A +144 Da shift alone could also represent two independent +72 adducts.','ring');
annotate('mica','C R','MICA','A cysteine sulfur and an arginine-derived imidazole share a mercaptomethyl linkage.','ring');
annotate('glucosepane','K R','Glucosepane','The glucose-derived core links a lysine nitrogen to an arginine-derived ring. It is not CML.','fused');
annotate('pentosidine','K R','Pentosidine','This aromatic fused ring fluoresces. A fluorescence measurement alone cannot specify either attachment site.','fused');
annotate('pentosinane','K R','Pentosinane','The less oxidized bicyclic precursor can convert to pentosidine without changing the pair of residues.','fused');
annotate('gold','K K','Imidazolium','Both ring nitrogens come from lysine side chains. Glyoxal can also leave a single CML mark without a second lysine.','ring');
annotate('mold','K K','Methyl ring','A methyl substituent distinguishes this methylglyoxal-derived imidazolium from GOLD.','ring');
annotate('godic','K R','GO ring','Glyoxal joins an amine and a guanidino group rather than two amines.','ring');
annotate('modic','K R','MGO ring','A methylglyoxal-derived ring links two different side-chain types. Compare MOLD and MIDAL.','ring');
annotate('dopdic','K R','C₅ ring adduct','A three-carbon dihydroxypropyl arm projects from the heterocycle.','ring');
annotate('dogdic','K R','C₆ ring adduct','A four-carbon trihydroxybutyl arm distinguishes this product from DOPDIC.','ring');
annotate('dold','K K','3-DG dimer','The isolated lysine dimer reflects 3-deoxyglucosone chemistry. Reduction during characterization complicates assignment of the native species.','ring');
annotate('gola','K K','NH–CH₂–C(O)–NH','An amide joins the second lysine. The carboxyl group in CML, by contrast, does not connect to a second residue.');
annotate('gla','K K','Amidine','An amidine rather than an amide connects the two lysines in this model compound.');
annotate('crossline','K K','Crossline','Both lysine residues contribute to an extended fluorescent product of glucose chemistry.','ring');
annotate('vesper','K K','Vesperlysines','This diagram represents the shared two-lysine connectivity of the family, not one specific isomer.','fused');
annotate('glucold','K K','Polyol ring','The ring carries a tetrahydroxybutyl branch. Compare the smaller glyoxal-derived GOLD.','ring');
annotate('lystrio','K K','Pyridinium','One nitrogen enters the six-membered ring. The second is on an aminomethyl substituent.','six');
annotate('argtrio','K R','Triosidine','Glyceraldehyde supplies carbon to the fused nitrogen-containing core.','fused');
annotate('ppg1 ppg2','K K','Pyrrolopyridinium','These distinct AGE products share a two-lysine topology. Protein recognition and photosensitization do not add covalent arms.','fused');
annotate('k2p','K K','Dihydropyridinium','Only one lysine nitrogen is in the ring. The precursor is not assigned by this diagram.','six');
annotate('ss','C C','S–S','Two cysteine thiols lose two hydrogens in forming the disulfide. A change of partners can also occur through exchange.');
annotate('sscy','Cys34 FreeCys','S–S','Exchange with cystine links one cysteine to albumin and liberates another. This is distinct from an irreversible C–S thioether.');
annotate('ssg','C GSH','S–S','The second sulfur belongs to a tripeptide. Compare the non-disulfide links to glutathione through ONE or dehydroalanine.');
annotate('sulfenamide','C Backbone','S–N','A backbone amide can close a ring with cysteine sulfur. The least oxidized form is shown.');
annotate('nos','K C','N–O–S','An oxygen atom sits between a lysine nitrogen and a cysteine sulfur. This is not a disulfide.');
annotate('sonos','K C C','N(–O–S)₂','A single lysine nitrogen connects to two cysteines through separate oxygen atoms. This is a proposed three-site topology.');
annotate('ses','U C','Se–S','The selenium of selenocysteine replaces one of the sulfur atoms of a conventional disulfide.');
annotate('diTyr','Y Y','Aryl C–C','The common carbon-linked product joins two aromatic rings. C–O coupling is a distinct possibility.','aromatic');
annotate('diTrp','W W','C–C or C–N','Indoles can couple at different positions. The figure does not select a regioisomer.','aromatic');
annotate('tyrtrp','Y W','Ring coupling','An aromatic radical on each partner can form a direct heterotypic junction.','aromatic');
annotate('hisx','H H/K/R/C','Oxidized His','Choose the second nucleophile. The residue alternatives are different products, not one five-arm structure.');
annotate('tyrlys','Y K','Tyr–Lys','The oxidized aromatic residue and lysine are the assigned pair. Exact ring connectivity is not implied.');
annotate('hislys','H K','His–Lys','Oxidation makes an imidazole-derived site susceptible to capture by lysine.');
annotate('hisarg','H R','His–Arg','The partner is guanidino rather than a lysine ε-amine. The modified peptide pair is the evidence here.');
annotate('dopa5','DOPA C','C5–S','Cysteine sulfur connects to carbon 5 of a tyrosine-derived catechol.','aromatic');
annotate('dopa2','DOPA C','C2–S','The same two partners connect at carbon 2 instead of carbon 5.','aromatic');
annotate('isopep','N/D K','C(O)–NH','Opening of an internal succinimide by lysine can form an isopeptide bond.');
annotate('lal','DHA K','Cβ–N','Lysine adds across the dehydroalanine double bond to form a new C–N bond.');
annotate('lan','DHA C','Cβ–S','This thioether has one sulfur in the bridge rather than two.');
annotate('hal','DHA H','Cβ–N','An imidazole nitrogen captures dehydroalanine. Histidine takes the place of the lysine in lysinoalanine.');
annotate('gshdha','DHA/DHB GSH','Cβ–S','The cysteine of glutathione adds to a dehydro residue on the protein.');
annotate('cysdha','DHA/DHB FreeCys','Cβ–S','A free cysteine caps the double bond; the second partner is not a protein chain.');
annotate('glnlys','Q/E K','C(O)–NH','A six-membered glutarimide can open on attack by a lysine amine.');
annotate('glnterm','Q Nterm','C(O)–NH','The chain end of truncated phakinin supplies nitrogen, even though that chain starts with cysteine.');
annotate('aspterm','EndAsp K','C(O)–NH','An amine captures the reactive chain end created by truncation after Asp.');
annotate('dcil','K K','DCIL–DCIL','Two DOPAL-derived lysine adducts couple. This is not direct attachment of a single DOPAL to two lysines.','aromatic');
annotate('tg2','Q K','C(O)–NH','Transglutaminase replaces the glutamine amide nitrogen with a lysine ε-nitrogen, releasing ammonia.');
annotate('ublys','K UbGly76','NH–C(O)','Ubiquitin contributes its terminal glycine carboxyl. This is an enzyme-directed comparator, not an AGE.');
annotate('hnex','C/H K','HNE · imine','The first partner adds to the alkene. Capture of the residual aldehyde by a second amine is a proposed subsequent step.','possible');
annotate('onex','C/H K','ONE pyrrole','The first nucleophile adds to ONE. The remaining ketoaldehyde condenses with lysine to form a pyrrole.','ring');
annotate('mdax','K K','MDA · C₃','Two amino groups can be linked by the three-carbon dialdehyde. The precise chemical form can depend on processing.');
annotate('hpdpi','K K','HPDPI','Two lysine nitrogens participate in a fluorescent product derived from one HNE molecule.','ring');
annotate('isoam','K K','NH–CH(R)–NH','Both nitrogens attach to the same carbon. R denotes the rest of the lipid-derived scaffold.');
annotate('isobi','K K','Bispyrrole','Two modified lysines contribute pyrrole rings that couple to each other.','aromatic');
annotate('isotri','K K K','Trispyrrole','Three modified side chains contribute. The hub shows membership, not a shared central atom.','aromatic');
annotate('onegsh','GSH K','ONE pyrrole','The sulfur of a small peptide and a protein lysine are linked through an electrophilic lipid fragment.','ring');
annotate('onecar','Carnosine K','ONE pyrrole','A histidine-containing dipeptide is one of the two partners in this lipid-mediated tether.','ring');
annotate('gstpg','C C','Dienone model','Cys101 dependence supports a thiol-based mechanism. The second contacts and the final atomic structure are not fully resolved.','possible');
annotate('aia','His165 Lys93','oxPL pyrrole','Two apoA-I sites are connected through a damaged phospholipid. The sites shown use mouse numbering.','ring');
annotate('aib','H K','oxPL pyrrole','ApoA-I supplies histidine and apoA-II supplies lysine. The oxidized acyl chain supplies the bridge.','ring');
annotate('aiv','His154 Lys149','oxPL pyrrole','The partners are apoA-I and apoA-IV in a mouse model, not two sites on the same protein.','ring');
annotate('aiie','Lys30 His227','oxPL pyrrole','The mouse apoA-II lysine and apoE histidine meet at a lipid-derived pyrrole.','ring');
annotate('loxl2','7S 7S','Lysyl link','LOXL2 is implicated in assembly of this domain. A particular aldehyde condensation product was not assigned.','possible');
annotate('ltq','K Y','LTQ cofactor','These residues are inside the amine oxidase. They form its cofactor, not a link between substrate proteins.','six');
annotate('aldol','Allysine Allysine','Aldol C–C','The two aldehyde-bearing side chains form a carbon–carbon bond after enzyme-initiated deamination.');
annotate('dehlnl','Allysine K','CH=N','A lysine amine and an allysine aldehyde lose water to form an imine.');
annotate('lnl','Allysine K','CH₂–NH','The saturated secondary amine distinguishes this link from the early aldimine.');
annotate('dehhlnl','Allysine Hyl','CH=N','The amine-bearing site is hydroxylysine. A reduced hydrolysate is not a snapshot of the native imine.');
annotate('hlknl','Hylald Hyl','Ketoamine','The initial condensation can rearrange. Its analytical reduction product is DHLNL.');
annotate('hp','Hylald Hylald Hyl','Pyridinium · HP','Two aldehyde-derived telopeptide sites and one helical hydroxylysine contribute to the mature ring.','six');
annotate('lp','Hylald Hylald K','Pyridinium · LP','The third site retains lysine rather than hydroxylysine. Compare HP.','six');
annotate('pyrbone','LysSite LysSite LysSite','Bone pyrrole','Three lysine-derived sites participate. The diagram does not assign a hydroxylation state to each arm.','ring');
annotate('arginoline','Hylald Hyl FreeArg','+188 model','Two collagen sites form the parent ketoamine; the extra free-arginine contribution is proposed.','possible');
annotate('merodes','Allysine Allysine K','Aldol + imine','An aldol formed from two allysines can recruit another amine. Three arms indicate three residues, not necessarily three chains.');
annotate('mdes','Allysine Allysine K','Reduced MDES','Reduction changes the imine of the three-site precursor to a secondary amine. No fourth lysine is involved.');
annotate('des','Allysine Allysine Allysine K','DES ring','Three oxidized side chains and one amine contribute to the pyridinium junction in elastin.','six');
annotate('isodes','Allysine Allysine Allysine K','IDES ring','Same four partners as DES; this connectivity diagram does not resolve positions on the pyridinium ring.','six');
annotate('hhl','K Hyl H','HHL · workup','These are the partners recovered after processing, not a proposed native three-arm link.','possible');
annotate('hhmd','Allysine Allysine Hyl H','HHMD · workup','The imidazole addition can occur during reduction. The recovered junction should not be counted as a native four-arm structure.','possible');
annotate('sulfil','Met93 Hyl211','S=N','The sulfilimine spans neighboring NC1 domains. It does not use a LOX-generated aldehyde.');
annotate('hsamine','anMan K/Nterm','CH=N ?','A fragment with an aldehyde end could capture an amine. The particular protein atom remains unconfirmed.','possible');
annotate('avidinox','Avidin K/Nterm','CH=N','The covalently attached, deliberately oxidized sugar serves as an extension of avidin. The amine on the other protein is not site-mapped here.');
annotate('glucosidase','Glycan K','Imine model','In this proposed loop both partners are on the same glycoprotein.','possible');
annotate('hcha','EndAsp GlcNAc','C(O)–O','The terminal carboxyl group is esterified to a hydroxyl on hyaluronan. The sugar is the acceptor.');
annotate('bikunin','Bikunin EndAsp','Chondroitin','A sulfated glycan spans the two proteins, with an ester at the heavy-chain end.','sugar');
annotate('tsg','EndAsp Ser28','C(O)–O','A temporary Asp–Ser ester carries a heavy chain between glycan acceptors.');

// In a DPC the DNA end is specified independently of the residue search tags.
function dnaBond(id,site,partner,center,kind){
  annotate(id,`${site} ${partner}`,center,`The DNA contact is ${site}. ${kind==='possible'?'The precise connection is uncertain. ':''}${center} refers to the contact in this example, not all lesions made by the same agent.`,kind);
}
for(const [id,base,residue] of [['dglys','dG','K'],['dgcys','dG','C'],['dgtrp','dG','W'],['dahis','dA','H'],['dacys','dA','C'],['dccys','dC','C']])
  dnaBond(id,base,residue,'CH₂');
for(const spec of [
  ['triazino','dG','K','Triazino ring','fused'],['dgmgo','dG','K','MGO adduct'],
  ['acetaldehyde','Poly-dG','K','Aldehyde link','possible'],['acrdna','γ-HOPdG','Nterm','Imine'],
  ['croton','Cr-dG','Nterm','Imine'],['hnedna','HNE-dG','Nterm','Imine'],['mdadna','DNA','Histone','MDA link','possible'],
  ['ap','AP','K','C1′ imine'],['pua','3′-PUA','K','Imine'],['tfam','3′-PUA','C','C–S'],
  ['c4ap','C4-AP','K','Transient link'],['dob','5′-DOB','K','Transient link'],['tal','T-al','K','Transient imine'],
  ['lactone','5′-dL','Lys72','C(O)–NH'],['parp','AP','K','Sugar capture'],
  ['fc','5fC','K/Nterm','CH=N'],['mdg','7-Me-dG','K','C8 capture','possible'],
  ['oxo','Oxanine','K/R','Amide route'],['oxos','Oxanine','C','C(O)–S'],
  ['sp','dG','K','C5 or C8','ring'],['spr','dG','R','Spiro adduct','ring'],
  ['ogtyr','8-oxo-dG','Y','Tricyclic core','fused'],['ogh','8-oxo-dG','Nterm/K','Amine capture'],
  ['hole','DNA','K/Nterm','Hole capture'],['thytyr','Thymine','Y','CH₂–aryl'],['thylys','Thymine','K','Radical pair'],
  ['uvt','Thymine','K/Y/P','UV contact'],['uvc','dC','K','UV · NH₃ loss'],['uvag','dG/dA','Histone','UV contact','possible'],
  ['tg','6-TG','C/Nterm','UVA capture'],['deb','G-N7','C','Butanediol'],['dbe','dG/dA','C','CH₂–CH₂'],
  ['mustard','G-N7','C','Mustard arm'],['musth','dG','K','Mustard arm'],['mebac','dG','K','MEBAC'],
  ['pt','G-N7','C/R/K','Pt coordination','metal'],['cr','Phosphate/dG','Protein','Cr(III)','metal'],
  ['otherdpc','DNA','Protein','Unassigned','possible'],['top1','3′-end','Y','P–O'],
  ['top2','5′-end','Y','P–O'],['spo11','5′-end','Y','P–O'],['dnmt','Cytosine','C','C6–S'],
  ['hmces','AP','N-Cys','Thiazolidine','ring'],['lyase','AP','N-Pro','C1′ imine']
])dnaBond(...spec);

const michaelIds=new Set('hne hnec hneh hnek hnex hpdpi hhe one onex onegsh onecar crotonma acrma acrolein oxplma hoda koda aia aib aiv aiie nitrolipid cyPG gstpg lal lan hal gshdha cysdha ita succination aco2sc keap2sc aa hhmd'.split(' '));
function adduct(ids,sites,center,detail,kind='mark'){
  annotate(ids,sites,center,detail,kind);
}
adduct('cml cmlfl cmllipid cmlmpo cmllens cmlrage','K Carbon','NH–CH₂–COO⁻','One lysine bears a carboxymethyl group. GOLD and GOLA require an additional lysine. Receptor recognition is not a second covalent contact.');
adduct('cmltub','Lys163/Lys164 Carbon','CML','These are alternative α-tubulin sites. Neither the other lysine nor a receptor is part of the adduct.');
adduct('cmlh4','H4K92 Carbon','CML','One carboxymethyl group modifies Lys92 of H4. DNA is not part of this junction.');
adduct('hne hhe one','C/H/K Enal','β addition','Michael addition uses the double bond rather than the aldehyde carbon. Alternative reaction classes can also occur, especially for lysine.');
adduct('hnec','Cys34 HNE','S–Cβ','The cysteine sulfur adds to the β carbon of HNE. The aldehyde remains available in the open form.');
adduct('hneh','His146 HNE','N–Cβ','The imidazole adds to HNE. Other albumin histidines have different reaction rates.');
adduct('hnek','Lys199 HNE','N–Cβ','The Michael addition shown here competes with direct condensation of the amine at the aldehyde.');
adduct('crotonma','C/H/K Crotonal','Nu–Cβ','The β carbon bears a methyl group. Nu is the attacking protein nitrogen or sulfur.');
adduct('acrolein','C Acrolein','S–Cβ','The thiol adds across the unsaturated aldehyde, leaving a three-carbon substituent.');
adduct('acrma','H/K Acrolein','N–Cβ','A protein nitrogen adds to acrolein. This is not a Schiff base.');
adduct('sacetyl','C Acyl','S–C(O)','Thioester formation precedes transfer to a nearby amine. The cysteine and lysine are not crosslinked.');
adduct('polyacr','C Acrolein','S–Cβ','This drawing selects the thiol addition, not the separate lysine imine.');
adduct('dhagly','K DHAGly','N–Cβ','The lysine amine captures a dehydro residue. The drawing represents the final two-residue remnant.');
adduct('diclo mefamp','K Acyl','NH–C(O)','The amide is shown. This does not cover imine chemistry or imply a site on an intact protein.');
adduct('oxplma','H oxPC','N–Cβ','Histidine captures an electrophilic acyl chain. This alone does not show that another apoprotein has been caught.');
adduct('hoda','H/K HODA','Michael adduct','The oxidized chain originates in a phospholipid. Detection of a cleavage remnant is not equivalent to measuring the full lipid.');
adduct('koda','H/K KODA','Addition model','For lysine a ketoamide is an alternative to this Michael interpretation.','possible');
adduct('povpc','K POVPC','N=CH · C₅','The shortened five-carbon acyl tail remains attached to phosphatidylcholine. The carbonyl, not a double bond, captures lysine.');
adduct('ponpc','K PONPC','N=CH · C₉','A terminal imine connects an amine to the nine-carbon acyl chain of a phospholipid.');
adduct('cep cpp chp','K Lipid','Pyrrole','The protein retains a carboxyalkylpyrrole remnant. The original phospholipid head group is no longer part of that remnant.');
adduct('nitrolipid','C Nitro-CLA','C–S','A reversible addition to a nitroalkene is not the same as noncovalent albumin binding.');
adduct('cyPG','C CyPG','C–S','The thiol captures an electrophilic prostaglandin. A single encounter is not proof of oligomerization.');
adduct('ita succination aco2sc keap2sc','C Carbon','C–S','A dicarboxylic electrophile modifies one cysteine. The product is a thioether, not an acylated lysine.');
adduct('kme1 kme2 kme3','K Methyl','N–CH₃','Count the methyl groups on one ε-nitrogen, not the number of lysines.');
adduct('rme1 adma sdma','R Methyl','N–CH₃','One or both terminal guanidino nitrogens can carry the methyl groups. Compare their positions in 3D.');
adduct('cysme','C Methyl','S–CH₃','Thiol methylation gives a thioether without adding a second protein partner.');
adduct('lenshis his1me his3me','H Methyl','N–CH₃','The two ring nitrogens give distinct isomers. A mass increment alone cannot localize the methyl.');
adduct('acetyl propionyl butyryl isobutyryl crotonyl bhb','K Acyl','NH–C(O)','The carbonyl carbon bonds directly to the ε-nitrogen. The donor and its cellular effects are separate questions.');
adduct('malonyl succinyl h3succ methylmalonyl glutaryl hmg mgc mgl','K Acyl','NH–C(O)','An acidic acyl group modifies one lysine. The distal carboxyl is not a second covalent link.');
adduct('d2hg l2hg','S/T/Y Acyl','O–C(O)','Esterification of a side-chain hydroxyl. The mass alone cannot distinguish D from L.');
adduct('acetonyl','K/Nterm Carbon','N–CH₂–C(O)','A methylene separates nitrogen and carbonyl. Compare the isobaric propionyl amide.');
adduct('aa','Val1 Acrylamide','N–Cβ','The terminal nitrogen, not the valine side chain, adds to the alkene.');
adduct('lox loxl1 loxl2el loxl3','K Aldehyde','Deamination','The enzyme converts an amine into an aldehyde on one site. No second protein has yet been captured.','change');
adduct('hyald','Hyl Hylald','Deamination','Hydroxylation precedes oxidative deamination. The hydroxylysine aldehyde can participate in subsequent matrix crosslinks.','change');
adduct('loxl4','Amine Aldehyde','Oxidase assay','A small-amine assay is shown. No protein substrate site was assigned by that assay.','change');
adduct('ngly','N GlcNAc','N–C1','Glycan installation is enzyme-driven. The core sugar anchors a chain that can be damaged independently.');
adduct('ogly','S/T GalNAc','O–C1','A hydroxyl group anchors the first sugar of a mucin-type chain.');
adduct('oglc','S/T GlcNAc','O–C1','A single GlcNAc is attached to oxygen. The GalNAc epimer has the same mass.');
adduct('cman','W Mannose','C2–C1','The indole and the sugar share a direct carbon–carbon bond.');
for(const [id,a,b,c] of [
  ['igggal','Gal','GlcNAc','Unmasking'],['ngcut','N-glycan','Fragment','Cleavage'],
  ['siaox','Sialic','Oxidized','Oxidation'],['siamove','7-OAc','8-OAc/9-OAc','Migration'],
  ['sialact','PolySia','Lactone','Cyclization'],['hscl','GlcN','N-Cl','Chlorination'],
  ['hacut','Hyaluronan','Fragment','Cleavage'],['hscut','HS','anMan','Deamination'],
  ['siac7','Sialic','C7 end','Oxidation'],['nrelease','N-glycan','Free chain','Release'],
  ['orelease','O-glycan','Glycan acid','Anchor loss']
])adduct(id,a+' '+b,c,'These labels compare glycan states, not a new protein–protein bond.','change');

const siteInfo={
  Methyl:['Methyl','Each transfer replaces a hydrogen with a methyl group in the neutral mass convention.'],
  Acyl:['Acyl','The retained group includes a carbonyl. A free acid is not equivalent to its activated thioester.'],
  K:['Lys','The ε-amino group is at the end of the lysine side chain. Its nitrogen can be retained or removed by deamination.'],
  R:['Arg','The guanidino group has several nitrogen atoms. A residue assignment need not specify one nitrogen.'],
  C:['Cys','The thiol side chain provides sulfur. A C–S link has different redox chemistry from S–S.'],
  H:['His','Histidine presents an imidazole ring. It can supply a nitrogen or become an electrophilic site after oxidation.'],
  W:['Trp','The indole contains both aromatic carbons and a nitrogen. Exact atom assignments require structural evidence.'],
  Y:['Tyr','The phenolic ring and oxygen are chemically distinct points of contact.'],
  U:['Sec','Selenocysteine provides a reactive selenium atom.'],Nterm:['N-term','A chain end supplies the α-amino group, not a lysine side chain.'],
  GSH:['GSH','Glutathione contributes its cysteine sulfur. It is a tripeptide, not another folded protein.'],
  UbGly76:['Ub Gly76','C-terminal glycine of the ubiquitin chain.'],
  DHAGly:['DHA-Gly','Dehydroalanine and glycine derived from glutathione.'],
  Hyl:['Hyl','Hydroxylysine is a hydroxylated lysine and can retain a reactive ε-amine.'],
  Hylald:['Hyl-ald','Hydroxyallysine is the aldehyde derived from hydroxylysine.'],
  LysSite:['Lys site','This lysine-derived site may have undergone hydroxylation or deamination.'],
  DHA:['Dha','Dehydroalanine is an unsaturated residue derived here from serine or cysteine.'],
  DHB:['Dhb','Dehydrobutyrine is the methyl-substituted electrophile derived from threonine.'],
  Allysine:['Allysine','A lysine side chain ends in an aldehyde after loss of the amino nitrogen.'],
  EndAsp:['End Asp','This aspartate is at a chain terminus. The backbone carboxyl and the side-chain carboxyl are distinct.'],
  Carbon:['Fragment','A small carbon-derived group contributes to one protein mark; it is not a second amino acid.'],
  DOPA:['DOPA','Oxidation of a tyrosine-derived catechol can create an electrophilic quinone.'],
  anMan:['anMan','Anhydromannose can expose an aldehyde at the reducing end of a heparan sulfate fragment.'],
  AP:['AP sugar','The base is missing, but the damaged sugar remains.'],FreeArg:['Free Arg','This is a proposed free amino acid contribution, not a third peptide.'],
  FreeCys:['Free Cys','This cysteine comes from a small molecule, not a second protein.'],
  Backbone:['Backbone','The nitrogen is part of a peptide bond, not the exposed end of a lysine side chain.']
};
const armName=a=>siteInfo[a]?.[0]||names[a]?.split(' ')[0]||a;
const isJunction=r=>r.type!=='Other change';
const chainContext={
  midal:'Intrachain in the peptide model',mica:'Interchain in the KEAP1 example',
  ss:'Intra- or interchain',diTyr:'Intra- or interchain',sulfenamide:'Intrachain ring closure',
  mdax:'Intrachain in the apoA-I example',gstpg:'Interchain model',dcil:'Interchain dimer model',
  aia:'Two apoA-I sites; chain count unresolved',aib:'Interprotein',aiv:'Interprotein',aiie:'Interprotein',
  ltq:'Intrachain cofactor',loxl2:'Interchain 7S assembly',sulfil:'Between collagen IV protomers',
  aldol:'Intra- or interchain',lnl:'Intra- or interchain',dehlnl:'Intra- or interchain',
  dehhlnl:'Intermolecular collagen junction',hlknl:'Intermolecular collagen junction',
  lp:'Intermolecular collagen junction',hp:'Intermolecular collagen junction',pyrbone:'Intermolecular collagen junction',
  arginoline:'Collagen junction plus proposed free Arg',des:'Four sites; three domains in one example',
  avidinox:'Interprotein via an attached glycan',glucosidase:'Proposed intramolecular loop',
  bikunin:'Interprotein via chondroitin sulfate',tsg:'Interprotein enzyme intermediate',
  hcha:'Protein to polysaccharide',hsamine:'Proposed fragment to protein',
  hhl:'Recovered after hydrolysis',hhmd:'Recovered after reduction'
};
function topology(r){
  if(chainContext[r.id])return chainContext[r.id];
  if(r.type==='Residue bridge')return 'Chain arrangement not assigned here';
  if(r.type==='Peptide or amino acid link')return 'Small partner, not two protein chains';
  if(r.type==='Lipid tether')return 'One protein site';
  return '';
}
const miniBond=r=>bondDiagram(r,junctions[r.id].arms.map(a=>a.split('/')[0]),true);
function armType(r,a,i){
  if(r.family==='D'&&!i)return 'DNA';
  if(r.family==='Y'&&(junctions[r.id].kind==='change'||['anMan','Glycan','Avidin','GlcNAc','GalNAc','Mannose','Bikunin'].includes(a)))return 'Glycan';
  if(r.family==='L'&&i===1&&r.type!=='Residue bridge'&&r.type!=='Peptide or amino acid link')return 'Lipid';
  if(['Carbon','Aldehyde','Amine','Acrylamide','Methyl','Acyl'].includes(a))return 'Group';
  if(['GSH','Carnosine'].includes(a))return 'Peptide';
  return a.startsWith('Free')?'Free amino acid':'Protein';
}
function armDescription(r,a,i){
  const type=armType(r,a,i);
  if(siteInfo[a])return siteInfo[a][1];
  if(type==='DNA')return `${a} is the DNA side of the contact. ${r.group} · ${r.driver}.`;
  if(type==='Glycan')return `${armName(a)} is the carbohydrate or glycan-bearing component in this example. ${r.motif}.`;
  if(type==='Lipid')return `${armName(a)} represents the lipid or lipid-derived fragment. Source: ${r.driver}.`;
  return `${armName(a)}${names[a]?' ('+long(a)+')':''} · ${r.motif}. ${r.driver}.`;
}

function polygon(n,r,x=0,y=0,angle=-Math.PI/2){
  return `<polygon points="${Array.from({length:n},(_,i)=>{
    const t=angle+2*Math.PI*i/n;
    return `${x+r*Math.cos(t)},${y+r*Math.sin(t)}`;
  }).join(' ')}" fill="none" stroke="currentColor" stroke-width="2.8"/>`;
}
function glycanSymbol(){
  const branch=(x,y)=>`<g transform="translate(${x} ${y})">${dot(0,0,6,'#25836b')}${line(0,-6,0,-15)}<rect x="-5" y="-24" width="10" height="10" fill="#3179a2"/>${line(0,-24,0,-35)}${dot(0,-35,6,'#dc9731')}</g>`;
  return `<g stroke="#214a47" stroke-width="1">${line(0,24,0,4)}${line(0,4,-16,-8)}${line(0,4,16,-8)}${dot(0,4,6,'#25836b')}${branch(-16,-8)}${branch(16,-8)}<rect x="-6" y="17" width="12" height="12" fill="#3179a2"/></g>`;
}
function familySymbol(k){
  if(k==='Y')return svg(144,114,'Branched glycan motif: GlcNAc squares, mannose circles and terminal galactose circles',`<g transform="translate(72 66) scale(1.28)">${glycanSymbol()}</g>`);
  if(k==='E')return svg(144,114,'Four lysine-derived arms around an elastin junction, schematic',`<g transform="translate(72 57)">${polygon(6,21)}${[0,90,180,270].map(a=>`<g transform="rotate(${a})">${line(13,14,32,32)}${dot(34,34,5,'currentColor')}</g>`).join('')}${txt(0,5,'4',16)}</g>`);
}
const motifIcons={
  ring:()=>polygon(5,19),six:()=>polygon(6,19),
  fused:()=>polygon(6,18,-12)+polygon(5,17,17,0,Math.PI),
  aromatic:()=>polygon(6,14,-19)+polygon(6,14,19)+line(-7,0,7,0),
  possible:()=>`<circle r="18" stroke="currentColor" stroke-width="2" fill="none" stroke-dasharray="4 3"/>${txt(0,7,'?',21)}`,
  metal:()=>dot(0,0,9,'currentColor')+[-1,1].map(d=>line(-20,17*d,20,-17*d)).join(''),
  sugar:()=>`<g transform="translate(0 3) scale(.55)">${glycanSymbol()}</g>`,
  change:()=>`<path d="M-23 0H23L12 -11M23 0L12 11" fill="none" stroke="currentColor" stroke-width="3"/>`,
  mark:()=>polygon(6,14,12)+line(-18,0,0,0)+dot(-19,0,6,'currentColor'),
  bond:()=>line(-18,0,18,0,'currentColor',4)+dot(-18,0,7,'currentColor')+dot(18,0,7,'currentColor')
};
function siteIcon(type){
  if(type==='DNA')return `<path d="M-30 -12C-8 -12 -13 12 0 12S13 -12 30 -12M-30 12C-8 12 -13 -12 0 -12S13 12 30 12" fill="none" stroke="currentColor" stroke-width="4"/>${[-24,0,24].map(x=>line(x,-9,x,9)).join('')}`;
  if(type==='Glycan')return `<g transform="translate(0 5) scale(.49)">${glycanSymbol()}</g>`;
  if(type==='Lipid')return `<path d="M-17 -4L-6 -9L5 -4L16 -9L27 -4M-17 4L-6 9L5 4L16 9L27 4" stroke="currentColor" stroke-width="3" fill="none"/>${dot(-22,0,8,'currentColor')}`;
  if(type==='Group'||type==='Free amino acid')return polygon(6,13);
  return `<path d="M-34 10C-16 -27 -12 21 0 -3S22 -9 14 4S20 19 33 -7" stroke="currentColor" stroke-width="5" stroke-linecap="round" fill="none"/>`;
}
function bondDiagram(r,arms,compact=false){
  const data=junctions[r.id],n=arms.length;
  const positions=n===2?[[83,100],[477,100]]:n===3?[[83,100],[477,58],[477,184]]:[[83,58],[477,58],[83,184],[477,184]];
  const cy=n===2?100:121;
  const label=arms.map(armName).join(', ')+': '+data.center;
  if(compact){
    const points=n===2?[[35,28],[207,28]]:n===3?[[35,28],[207,12],[207,44]]:[[35,12],[207,12],[35,44],[207,44]];
    return svg(242,56,label,points.map(([x,y],i)=>line(x<100?x+31:x-31,y,121,28,'#657773',2)+txt(x,y+5,armName(arms[i]),Math.min(15,104/armName(arms[i]).length))).join('')+
      `<g transform="translate(121 28) scale(.83)">${dot(0,0,30,'var(--tint)')}${motifIcons[data.kind]()}</g>`);
  }
  const control=(i,aria)=>`role="button" tabindex="0" aria-label="Inspect ${esc(aria)}" data-focus="${i}"`;
  const paths=positions.map(([x,y],i)=>`<path class="armPath" d="M${x} ${y} C${x<280?210:350} ${y} ${x<280?191:369} ${cy} 280 ${cy}" data-arm="${i}" />`).join('');
  const nodes=positions.map(([x,y],i)=>{
    const type=armType(r,arms[i],i),name=armName(arms[i]);
    return `<g class="endpoint" transform="translate(${x} ${y})" ${control(i,`${name}, ${type} ${i+1}`)}>
      <rect x="-75" y="-52" width="150" height="104" rx="20"/>
      <g transform="translate(0 -28)">${siteIcon(type)}</g>
      ${txt(0,10,name,Math.min(24,204/name.length))}${txt(0,35,type,15)}</g>`;
  }).join('');
  return svg(560,cy*2,label,`<g class="strands ${data.kind}">${paths}</g>${nodes}
    <g class="centerNode" transform="translate(280 ${cy})" ${control('center',data.center)}>
      <rect x="-90" y="-45" width="180" height="90" rx="45"/>
      <g transform="translate(0 -13)">${motifIcons[data.kind]()}</g>
      ${txt(0,25,data.center,Math.min(21,260/data.center.length))}</g>`).replace('role="img"','role="group"');
}
const diagramLabel=r=>r.level==='Artifact'?'Preparation product':r.type==='DNA link'?'DNA–protein contact':
  r.type==='Residue bridge'?`${junctions[r.id].arms.length} participating sites`:r.type!=='Other change'?r.type:
  junctions[r.id].kind==='change'?'Chemical change':'Single-site adduct';
function viewer(r){
  const j=junctions[r.id],choice=j.arms.map(a=>a.split('/')[0]);
  const options=j.arms.map((a,i)=>a.includes('/')?`<label>Site ${i+1} <select data-choice="${i}">${a.split('/').map(v=>`<option value="${v}">${armName(v)}</option>`).join('')}</select></label>`:'').join('');
  return `<div class="bondView" data-view="${r.id}" ${tone(r.family)}>
    <div class="bondBar"><b>${diagramLabel(r)}</b><button type="button" data-separate aria-pressed="false">Isolate partners</button></div>
    <div class="bondCanvas">${bondDiagram(r,choice)}</div>
    ${options?`<div class="armOptions">${options}<small>Choose an alternative partner</small></div>`:''}
    <div class="inspectNote" aria-live="polite"><b>${j.center}</b> · ${j.detail}</div>
    <small class="tap">${topology(r)?`<strong>${topology(r)}.</strong> `:''}Select any label to inspect it. Schematic, not to scale.</small></div>`;
}
function inspectRegion(view,region){
  const r=byId(view.dataset.view),j=junctions[r.id];
  const arms=j.arms.map((a,i)=>view.querySelector(`[data-choice="${i}"]`)?.value||a);
  const solo=view.classList.contains('separate');
  if(region==='center'&&solo){
    view.classList.remove('separate');
    view.querySelector('[data-separate]').setAttribute('aria-pressed','false');
    view.querySelector('[data-separate]').textContent='Isolate partners';
  }
  for(const target of view.querySelectorAll('[data-focus],[data-arm]')){
    target.classList.toggle('selected',(target.dataset.focus??target.dataset.arm)===region);
  }
  view.querySelector('.inspectNote').innerHTML=region==='center'?`<b>${j.center}</b> · ${j.detail}`:
    region==='separate'?`<b>Partners in isolation</b> · ${arms.map(armName).join(' + ')}. This view hides the connection; it does not imply chemical reversibility.`:
    `<b>${armName(arms[region])}</b> · ${armDescription(r,arms[region],Number(region))}`;
}
document.addEventListener('keydown',ev=>{
  if(ev.target.matches('[data-focus]')&&['Enter',' '].includes(ev.key)){
    ev.preventDefault();
    inspectRegion(ev.target.closest('[data-view]'),ev.target.dataset.focus);
  }
});
document.addEventListener('click',ev=>{
  const view=ev.target.closest('[data-view]');
  if(!view)return;
  const target=ev.target.closest('[data-focus]');
  if(target)inspectRegion(view,target.dataset.focus);
  if(ev.target.matches('[data-separate]')){
    const on=view.classList.toggle('separate');
    ev.target.setAttribute('aria-pressed',String(on));
    ev.target.textContent=on?'Show connection':'Isolate partners';
    inspectRegion(view,on?'separate':'center');
  }
});
document.addEventListener('change',ev=>{
  if(!ev.target.matches('[data-choice]'))return;
  const view=ev.target.closest('[data-view]'),r=byId(view.dataset.view);
  const arms=junctions[r.id].arms.map((a,i)=>view.querySelector(`[data-choice="${i}"]`)?.value||a);
  view.querySelector('.bondCanvas').innerHTML=bondDiagram(r,arms);
  inspectRegion(view,ev.target.dataset.choice);
});

const bondGroups={
  bridge:['Residue bridges',r=>r.type==='Residue bridge'],
  direct:['Direct AA–AA',r=>['O','A','E','B','Y'].includes(r.family)&&r.type==='Residue bridge'&&r.level!=='Artifact'&&r.id!=='loxl2'],
  ages:['AGE bridges',r=>r.family==='G'&&r.type==='Residue bridge'&&r.id!=='k2p'],
  cml:['CML',r=>r.id.startsWith('cml')],
  lipid:['Lipid chemistry',r=>r.family==='L'],
  michael:['Michael routes',r=>michaelIds.has(r.id)],
  metabolic:['Metabolites',r=>r.family==='M'],
  lox:['Matrix & LOX',r=>r.family==='E'],
  glycan:['Glycans',r=>r.family==='Y'],
  dna:['DNA links',r=>r.family==='D'],
  small:['Small partners',r=>r.type==='Peptide or amino acid link'],
  all:['All diagrams',()=>true]
};
function linksPage(){
  return `<section class="wrap linksPage">${head('Interactive plates','Crosslink explorer','Select a partner or the central connection. Compare true residue bridges with one-site adducts and enzyme-initiated links.')}
  <div class="linkTopics">${Object.entries(bondGroups).map(([k,[name]])=>`<button data-topic="${k}">${name}</button>`).join('')}</div>
  <div class="bondLayout"><div class="linkList">${searchBox('Search this collection')}
  <div class="linkCount"></div><div class="linkChoices"></div></div><article id="focusPlate"></article></div></section>`;
}
function initLinks(params){
  let group=Object.hasOwn(bondGroups,params.get('group'))?params.get('group'):'bridge';
  const list=$('.linkChoices'),focus=$('#focusPlate'),query=$('#query');
  query.value=params.get('q')||'';
  function refresh(id){
    const terms=normalize(query.value).split(' ');
    const hits=rows.filter((r,i)=>junctions[r.id]&&bondGroups[group][1](r)&&terms.every(t=>searchable[i].includes(t)));
    const current=hits.find(r=>r.id===id)||hits[0],index=hits.indexOf(current);
    const url=new URLSearchParams({group});
    if(current)url.set('id',current.id);
    if(query.value)url.set('q',query.value);
    history.replaceState(null,'','#links?'+url);
    for(const el of page.querySelectorAll('[data-topic]'))el.setAttribute('aria-pressed',el.dataset.topic===group);
    $('.linkCount').textContent=`${hits.length} diagrams`;
    list.innerHTML=hits.map(r=>`<button data-show="${r.id}" ${r===current?'aria-current="true"':''}><span>${r.name}</span><small>${junctions[r.id].arms.map(a=>a.split('/').map(armName).join('/')).join(junctions[r.id].kind==='change'?' → ':' · ')}</small></button>`).join('');
    if(!current){focus.innerHTML='<p class="note">No diagrams match. Clear the search or choose another collection.</p>';return;}
    const r=current;
    focus.innerHTML=`<div class="browseTop"><span class="eyebrow">${families[r.family][0]} / ${r.level}</span><div><button data-show="${hits[(index+hits.length-1)%hits.length].id}" aria-label="Previous diagram">←</button> ${index+1} / ${hits.length} <button data-show="${hits[(index+1)%hits.length].id}" aria-label="Next diagram">→</button></div></div>
      <h2>${displayName(r)}</h2>${viewer(r)}<p>${r.text} ${cite(r.refs)}</p>${modelLinks(r.id)}<div class="actions">${linkTo(r.id,'Full record')}${bridgePlates[r.id]?jump('Select a bond in 3D',galleryHref(r.id)):''}${jump(recordMass(r).length?'Compare this mass':'Related measurements',exploreHref(r))}</div>`;
    const active=list.querySelector('[aria-current]');
    if(active.offsetTop<list.scrollTop||active.offsetTop+active.offsetHeight>list.scrollTop+list.clientHeight)list.scrollTop=active.offsetTop-list.clientHeight/3;
  }
  query.oninput=()=>refresh();
  $('.linksPage').onclick=ev=>{
    const btn=ev.target.closest('[data-topic],[data-show]');
    if(!btn)return;
    if(btn.dataset.topic){group=btn.dataset.topic;query.value='';list.scrollTop=0;}
    refresh(btn.dataset.show);
    if(btn.dataset.show){
      const active=btn.closest('.linkList')?list.querySelector('[aria-current]'):focus.querySelector(`[aria-label="${btn.getAttribute('aria-label')}"]`);
      active?.focus({preventScroll:true});
      if(btn.closest('.linkList')&&matchMedia('(max-width:850px)').matches)focus.scrollIntoView({block:'start'});
    }
  };
  refresh(params.get('id'));
}
