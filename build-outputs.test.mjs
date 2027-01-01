// Guards against four silent regressions.
//
// 1. Figures and links that reach the published files only through the build. Both of these were
//    once applied by hand or by a one-off script after the build, so a clean `node build.mjs`
//    removed them and still exited 0. They are now produced by the build; these checks fail if a
//    future change drops them again.
// 2. The within-crystal control figures quoted on the Ramachandran page, recomputed here from the
//    deposited angles the page ships, so the text and the data cannot drift apart.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = f => fs.readFileSync(f, 'utf8');
const wrap = v => ((v + 180) % 360 + 360) % 360 - 180;
const shift = (a, b) => Math.hypot(wrap(b[0] - a[0]), wrap(b[1] - a[1]));
const quantile = (xs, p) => {
  const v = [...xs].sort((a, b) => a - b), i = (v.length - 1) * p, lo = Math.floor(i);
  return v[lo] + (v[Math.min(lo + 1, v.length - 1)] - v[lo]) * (i - lo);
};

const DECLARED = [
  ['Protein Damage Atlas.html', 'PDB 6OE7 \u00b7 2.20 \u00c5 \u00b7 experimental coordinate-derived trace',
    'experimental HMCES 6OE7 DNA-protein crosslink figure'],
  ['Protein Damage Atlas.html', 'Stylized folded protein ribbon, not a resolved molecule',
    'DNA-protein-crosslink folded-ribbon endpoint'],
  ['index.html', 'adduct-ramachandran.html">Ramachandran shifts',
    'Ramachandran shifts entry in the main navigation'],
  ['index.html', 'crosslink-atlas.html#research-bench',
    'crosslink research bench link'],
];

test('every build-only figure and link survives in the published files', () => {
  for (const [file, marker, what] of DECLARED) {
    const n = read(file).split(marker).length - 1;
    assert.equal(n, 1, `${what} appears ${n} times in ${file}, expected once`);
  }
});

test('the generator, not a hand edit, is what produces those links', () => {
  const gen = read('build-entrance.mjs');
  for (const marker of ['adduct-ramachandran.html', 'crosslink-atlas.html#research-bench'])
    assert.ok(gen.includes(marker), `build-entrance.mjs no longer emits ${marker}, so a rebuild would drop it`);
  assert.ok(read('build.mjs').includes('applyFigurePatches'),
    'build.mjs no longer applies the figure patches, so a rebuild would drop the HMCES figure');
  assert.ok(read('build.mjs').includes('DECLARED_OUTPUTS'),
    'build.mjs no longer verifies its declared outputs, so a dropped figure would exit 0');
});

const data = JSON.parse(read('ramachandran-data.json'));
const byLabel = Object.fromEntries(data.comparisons.map(c => [c.label, c]));
const rows = c => c.rows.map(r => ({ n: r.n, d: shift(r.ref, r.mod) }));
const at = (label, n) => rows(byLabel[label]).find(r => r.n === n).d;

test('the FABP4 within-crystal control still bounds the Cys117 claim on the page', () => {
  const ctrl = byLabel['FABP4: covalent chain A \u2192 covalent chain B (crystal-copy control)'];
  const d = rows(ctrl).map(r => r.d);
  assert.equal(quantile(d, 0.5).toFixed(2), '4.01');
  assert.equal(quantile(d, 0.9).toFixed(2), '8.92');

  const covalentA = at('FABP4: noncovalent HNE \u2192 covalent HNE (chain A)', 117);
  const covalentB = at('FABP4: noncovalent HNE \u2192 covalent HNE (chain B)', 117);
  const control = at('FABP4: covalent chain A \u2192 covalent chain B (crystal-copy control)', 117);
  assert.equal(covalentA.toFixed(1), '7.1');
  assert.equal(covalentB.toFixed(1), '4.7');
  assert.equal(control.toFixed(1), '6.5');
  // The point the page now makes: the reported shift is not larger than the control.
  assert.ok(covalentA < control * 1.2 && covalentB < control,
    'the Cys117 shift is no longer inside its control; the page text needs revisiting');

  const page = read('adduct-ramachandran.html');
  assert.ok(page.includes('sits inside its own control'),
    'the Ramachandran page no longer states that the Cys117 shift sits inside its control');
});

test('the collagen IV Met93 comparison still clears its within-crystal control', () => {
  // All four collagen comparisons share one reference, so their modified angles are the four
  // native 1LI1 chains. Comparing those with each other bounds crystallographic copy variation.
  const native = {};
  for (const [label, c] of Object.entries(byLabel))
    if (label.startsWith('Collagen IV NC1'))
      native[label.trim().slice(-1)] = Object.fromEntries(c.rows.map(r => [r.n, r.mod]));
  const chains = Object.keys(native).sort();
  assert.equal(chains.length, 4);

  const within = [];
  for (let i = 0; i < chains.length; i++)
    for (let j = i + 1; j < chains.length; j++)
      within.push(shift(native[chains[i]][93], native[chains[j]][93]));
  const against = Object.keys(byLabel).filter(l => l.startsWith('Collagen IV NC1')).map(l => at(l, 93));

  assert.ok(Math.max(...within) < 3.1, `within-crystal Met93 spread grew to ${Math.max(...within).toFixed(2)}`);
  assert.ok(Math.min(...against) > 8.6, `recombinant-vs-native Met93 shift fell to ${Math.min(...against).toFixed(2)}`);
  assert.ok(Math.min(...against) > Math.max(...within) * 2.5,
    'the Met93 shift no longer clearly clears its within-crystal control; the page text needs revisiting');
});

test('every residue column that has a drawing on disk shows it in the matrix', () => {
  const page = read('index.html');
  const letters = [...page.matchAll(/<th scope="col">(?:<img class="residue-art" src="site-reference\/([A-Z])\.svg"[^>]*>)?<abbr title="([^"]+)">([^<]+)<\/abbr>/g)];
  assert.ok(letters.length >= 20, `expected the residue matrix header, found ${letters.length} columns`);
  for (const [, drawn, name, letter] of letters) {
    const onDisk = fs.existsSync('site-reference/' + letter + '.svg');
    assert.equal(
      Boolean(drawn), onDisk,
      onDisk
        ? `site-reference/${letter}.svg exists but column ${letter} (${name}) does not show it`
        : `column ${letter} (${name}) shows a drawing, but site-reference/${letter}.svg is not on disk`
    );
    if (drawn) assert.equal(drawn, letter, `column ${letter} shows ${drawn}.svg`);
  }
  const shown = letters.filter(m => m[1]).length;
  assert.equal(shown, 21, `expected 21 residue drawings wired into the matrix, found ${shown}`);
});

test('every published page asks for the site icon, so none falls back to a 404 favicon request', () => {
  const pages = fs.readdirSync('.').filter(f => f.endsWith('.html'));
  assert.ok(pages.length > 30, `expected the full page set, found ${pages.length}`);
  const missing = pages.filter(f => !/rel="(?:shortcut )?icon"/.test(read(f)));
  assert.deepEqual(missing, [], `these pages declare no icon and will request /favicon.ico: ${missing.join(', ')}`);
});
