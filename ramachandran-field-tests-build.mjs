// Recomputes ramachandran-field-tests.json from the two published angle files.
// Run: node ramachandran-field-tests-build.mjs   (about a minute, no network, no dependency)
import fs from 'node:fs';
import { createRequire } from 'node:module';
const S = createRequire(import.meta.url)('./ramachandran-field-stats.js');
const load = f => JSON.parse(fs.readFileSync(new URL(f, import.meta.url), 'utf8')).comparisons;
export const DRAWS = 20000;
export function build(draws = DRAWS) {
  const cases = [...load('ramachandran-data.json'), ...load('ramachandran-expansion-data.json')], r3 = x => Number.isFinite(x) ? +x.toFixed(4) : null;
  const map = (rows, o) => { const t = S.mapTest(rows, { draws, ...o }); return { coherence: r3(t.coh), chance: r3(t.chance), p: r3(t.p), occupied: t.occupied, single: t.single, testable: t.testable, hits: t.hits }; };
  const chain = rows => { const p = S.peptides(rows), t = S.turnShare(p); return { turnShare: r3(t.share), pairs: p.length, flips: p.filter(x => x.flip).map(x => x.n) }; };
  const site = (rows, sites) => { const w = S.siteWindow(rows, sites); return { near: r3(w.near), rest: r3(w.rest), residues: w.residues, windows: w.windows, atLeast: w.atLeast, p: r3(w.p) }; };
  const one = (rows, sites) => ({ residues: rows.length, median: r3(S.median(rows.map(r => r.shift))), map: map(rows, {}), mapFromStart: map(rows, { place: 'ref' }), chain: chain(rows), site: site(rows, sites) });
  const controls = {}, comparisons = cases.map(c => {
    const isControl = c.label.includes('crystal-copy control'), rows = S.withDelta(c.rows), cs = S.controlsFor(c, cases);
    for (const k of cs) controls[k.id] ??= { label: k.label, ...one(S.withDelta(k.rows), c.sites) };
    return { label: c.label, isControl, sites: c.sites, controls: cs.map(k => k.id), ...one(rows, c.sites) };
  });
  const tested = comparisons.filter(c => !c.isControl), q1 = S.bh(tested.map(c => c.map.p)), q2 = S.bh(tested.map(c => c.site.p));
  tested.forEach((c, i) => { c.map.q = r3(q1[i]); c.site.q = r3(q2[i]); });
  // Settings the map test could have been run with instead.
  const sens = tested.map(c => { const rows = S.withDelta(cases.find(x => x.label === c.label).rows); return { label: c.label, block1: map(rows, { block: 1 }).p, block15: map(rows, { block: 15 }).p, step45: map(rows, { step: 45 }).p, step60: map(rows, { step: 60 }).p }; });
  const g = s => S.withDelta(cases.find(x => x.label === 'AtGAPC1: ' + s + ')').rows), ag = (name, a, b, shared) => { const x = S.agreement(g(a), g(b)); return { name, shared, value: r3(x.value), n: x.n, p: r3(x.p) }; };
  const G = 'reduced → glutathionylated Cys149 (chain ', F = 'reduced → Cys149 sulfinate (chain ', H = 'sulfinate → glutathionylated (chain ';
  const agreement = [ag('Glutathionylated, chain O against chain R', G + 'O', G + 'R', 'same two crystals'), ag('Sulfinate, chain O against chain R', F + 'O', F + 'R', 'same two crystals'), ag('Sulfinate to glutathionylated, chain O against chain R', H + 'O', H + 'R', 'same two crystals'),
    ag('Glutathionylated chain O against sulfinate chain R', G + 'O', F + 'R', 'no shared coordinates'), ag('Glutathionylated chain R against sulfinate chain O', G + 'R', F + 'O', 'no shared coordinates')];
  return { method: { draws, seed: 20261231, binDegrees: 30, runLength: 8, placement: 'midpoint', wholeMapMinimum: 3, singleBinMinimum: 6, siteWindow: 3, turnShareCap: 60, multiple: 'Benjamini-Hochberg across the 20 comparisons that are not the crystal-copy control, separately for the map test and the site test. Rows that share a structure are not independent.' }, comparisons, controls, sensitivity: sens, agreement };
}
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  const out = build(); fs.writeFileSync(new URL('ramachandran-field-tests.json', import.meta.url), JSON.stringify(out, null, 1) + '\n');
  for (const c of [...out.comparisons, ...Object.entries(out.controls).map(([k, v]) => ({ ...v, label: 'COPY ' + k }))]) console.log(c.label.slice(0, 62).padEnd(63), 'med', c.median.toFixed(1), '| start p', c.mapFromStart.p, '| mid', c.map.coherence, c.map.chance, 'p', c.map.p, 'q', c.map.q, 'hits', c.map.hits + '/' + c.map.testable, '| site', c.site.near.toFixed(1), c.site.rest.toFixed(1), c.site.atLeast + '/' + c.site.windows, 'q', c.site.q, '| turn', c.chain.turnShare, c.chain.flips.join(' '));
  console.log(out.agreement); console.log(out.sensitivity.map(s => [s.label.slice(0, 60), s.block1, s.block15, s.step45, s.step60].join(' | ')).join('\n'));
}
