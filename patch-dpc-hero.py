from pathlib import Path
import hashlib, re
p=Path('Protein Damage Atlas.html')
old=p.read_bytes()
s=old.decode('utf-8')
svg=Path('hmces-6oe7.svg').read_text().strip()
assert len(svg)<150000 and svg.startswith('<svg xmlns=') and '</svg>' in svg and '`' not in svg and '${' not in svg
oldhero="""<div class="strandArt">${cover('dna')}</div></div>`;"""
newhero="""<div class="strandArt">"""+svg+"""<p class="note"><b>Actual experimental example:</b> human HMCES SRAP domain crosslinked to a DNA abasic site (<a href="https://www.rcsb.org/structure/6OE7" target="_blank" rel="noopener noreferrer">PDB 6OE7</a>, 2.20 Å). Projected deposited backbone atoms and annotated secondary structure rather than a generic protein block. Highlighted bonds are the N-terminal Cys2 α-amino nitrogen and sulfur to the ring-opened AP sugar C1′ (thiazolidine); this structure is not a claim about unrelated DPCs.</p></div></div>`;"""
assert s.count(oldhero)==1, 'exact DNA hero anchor did not match; refusing to modify'
s=s.replace(oldhero,newhero)
oldnode="""const type=armType(r,arms[i],i),name=armName(arms[i]);
    return `<g class="endpoint" transform="translate(${x} ${y})" ${control(i,`${name}, ${type} ${i+1}`)}>`
"""
# Endpoint template exact tested below, use three localized replacements in function only.
a=s.index('function bondDiagram(');b=s.index('const diagramLabel=',a)
x=s[a:b]
oldtype="const type=armType(r,arms[i],i),name=armName(arms[i]);"
assert x.count(oldtype)==1
x=x.replace(oldtype,oldtype+"\n    const dpcProtein=r.family==='D'&&type==='Protein';")
oldrect='<rect x="-75" y="-52" width="150" height="104" rx="20"/>'
newrect="""${dpcProtein?`<rect x="-75" y="-52" width="150" height="104" rx="20" style="fill:transparent;stroke:none"/><path d="M-42 -25C-54 -49 -16 -56 8 -47S46 -37 43 -22S22 -2 -1 -6S-37 -3 -42 -25Z" fill="#ecf5e8" stroke="#86ad94" stroke-width="1.4"/>`:'"""+oldrect+"""'}"""
assert x.count(oldrect)==1
x=x.replace(oldrect,newrect)
oldicon='${siteIcon(type)}'
newicon="""${dpcProtein?`<g aria-label="Stylized folded protein ribbon, not a resolved molecule"><path d="M-34 2Q-16 -17 -12 -7T6 14Q29 16 31 -3T9 -13T-18 12" fill="none" stroke="#176c5e" stroke-width="5.5" stroke-linecap="round"/><path d="M-25 -12L-12 5L-4 -12L8 -2L20 -15" fill="none" stroke="#7bad88" stroke-width="6.5" stroke-linejoin="round"/><path d="M-34 2L-46 7" stroke="#b5782d" stroke-width="2.8" stroke-linecap="round"/><circle cx="-46" cy="7" r="3.2" fill="#c98930"/></g>`:siteIcon(type)}"""
assert x.count(oldicon)==1
x=x.replace(oldicon,newicon)
# Shift the schematic protein arm to highlighted illustrative contact, away from the residue label.
oldpaths="d=\"M${x} ${y} C"
newpaths="d=\"M${r.family==='D'&&armType(r,arms[i],i)==='Protein'?x-46:x} ${r.family==='D'&&armType(r,arms[i],i)==='Protein'?y-21:y} C"
assert x.count(oldpaths)==1
x=x.replace(oldpaths,newpaths)
s=s[:a]+x+s[b:]
# Preserve standalone CSP, all unrelated record data, and no external SVG runtime.
assert s.count("PDB 6OE7 · 2.20 Å · experimental coordinate-derived trace")==1
assert old.count(b'Content-Security-Policy')==s.encode().count(b'Content-Security-Policy')
p.write_text(s,encoding='utf-8')
print('patched exactly one DNA hero and one reusable DPC protein endpoint; input',hashlib.sha256(old).hexdigest(),'output',hashlib.sha256(p.read_bytes()).hexdigest())
