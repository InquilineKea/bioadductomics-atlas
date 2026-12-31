// Figure patches applied to the generated offline atlas, inside the build.
//
// These were previously applied once by patch-dpc-hero.py after the build and were not wired
// into it, so a clean `node build.mjs` silently reverted them. They now run as part of the build.
// Each replacement asserts its anchor appears exactly once and throws otherwise, so a template
// change upstream fails the build loudly instead of quietly dropping the figure.
import fs from 'fs';
import assert from 'assert';

// Marker that build.mjs checks for in the finished file. Also present in hmces-6oe7.svg.
export const HMCES_MARKER = 'PDB 6OE7 \u00b7 2.20 \u00c5 \u00b7 experimental coordinate-derived trace';

export function applyFigurePatches(html) {
  const before = html;
  const svg = fs.readFileSync('hmces-6oe7.svg', 'utf8').trim();
  assert(svg.length < 150000 && svg.startsWith('<svg xmlns=') && svg.includes('</svg>'), 'hmces-6oe7.svg is not the expected standalone SVG');
  assert(!svg.includes('`') && !svg.includes('${'), 'hmces-6oe7.svg would break the template literal it is inlined into');

  // 1. Replace the generic DNA cover art with the experimental HMCES SRAP / abasic-site crosslink.
  const oldHero = '<div class="strandArt">${cover(\'dna\')}</div></div>`;';
  const newHero = '<div class="strandArt">' + svg +
    '<p class="note"><b>Actual experimental example:</b> human HMCES SRAP domain crosslinked to a DNA abasic site ' +
    '(<a href="https://www.rcsb.org/structure/6OE7" target="_blank" rel="noopener noreferrer">PDB 6OE7</a>, 2.20 \u00c5). ' +
    'Projected deposited backbone atoms and annotated secondary structure rather than a generic protein block. ' +
    'Highlighted bonds are the N-terminal Cys2 \u03b1-amino nitrogen and sulfur to the ring-opened AP sugar C1\u2032 (thiazolidine); ' +
    'this structure is not a claim about unrelated DPCs.</p></div></div>`;';
  assert.equal(html.split(oldHero).length - 1, 1, 'exact DNA hero anchor did not match; refusing to modify');
  html = html.replace(oldHero, () => newHero);

  // 2. Inside bondDiagram() only, draw a DNA-protein-crosslink endpoint as a folded ribbon.
  const a = html.indexOf('function bondDiagram(');
  const b = html.indexOf('const diagramLabel=', a);
  assert(a !== -1 && b > a, 'bondDiagram block not found');
  let x = html.slice(a, b);

  const once = (hay, needle, what) => {
    assert.equal(hay.split(needle).length - 1, 1, what + ' anchor did not match exactly once');
  };

  const oldType = 'const type=armType(r,arms[i],i),name=armName(arms[i]);';
  once(x, oldType, 'endpoint type');
  x = x.replace(oldType, () => oldType + "\n    const dpcProtein=r.family==='D'&&type==='Protein';");

  const oldRect = '<rect x="-75" y="-52" width="150" height="104" rx="20"/>';
  const newRect = '${dpcProtein?`<rect x="-75" y="-52" width="150" height="104" rx="20" style="fill:transparent;stroke:none"/>'
    + '<path d="M-42 -25C-54 -49 -16 -56 8 -47S46 -37 43 -22S22 -2 -1 -6S-37 -3 -42 -25Z" fill="#ecf5e8" stroke="#86ad94" stroke-width="1.4"/>`:\''
    + oldRect + '\'}';
  once(x, oldRect, 'endpoint rect');
  x = x.replace(oldRect, () => newRect);

  const oldIcon = '${siteIcon(type)}';
  const newIcon = '${dpcProtein?`<g aria-label="Stylized folded protein ribbon, not a resolved molecule">'
    + '<path d="M-34 2Q-16 -17 -12 -7T6 14Q29 16 31 -3T9 -13T-18 12" fill="none" stroke="#176c5e" stroke-width="5.5" stroke-linecap="round"/>'
    + '<path d="M-25 -12L-12 5L-4 -12L8 -2L20 -15" fill="none" stroke="#7bad88" stroke-width="6.5" stroke-linejoin="round"/>'
    + '<path d="M-34 2L-46 7" stroke="#b5782d" stroke-width="2.8" stroke-linecap="round"/>'
    + '<circle cx="-46" cy="7" r="3.2" fill="#c98930"/></g>`:siteIcon(type)}';
  once(x, oldIcon, 'endpoint icon');
  x = x.replace(oldIcon, () => newIcon);

  // Shift the schematic protein arm clear of the residue label.
  const oldPaths = 'd="M${x} ${y} C';
  const newPaths = 'd="M${r.family===\'D\'&&armType(r,arms[i],i)===\'Protein\'?x-46:x} ${r.family===\'D\'&&armType(r,arms[i],i)===\'Protein\'?y-21:y} C';
  once(x, oldPaths, 'endpoint path');
  x = x.replace(oldPaths, () => newPaths);

  html = html.slice(0, a) + x + html.slice(b);

  // Preserve the standalone content security policy and the figure marker.
  assert.equal(html.split(HMCES_MARKER).length - 1, 1, 'HMCES figure marker missing after patching');
  assert.equal(before.split('Content-Security-Policy').length, html.split('Content-Security-Policy').length,
    'patching changed the Content-Security-Policy count');
  return html;
}
