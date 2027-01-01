// Guards the directional map on adduct-ramachandran.html: the published results must come out of the
// published angles, the map test must not depend on which structure is called the start, and the
// figures quoted in the page text must match the results file. Run: node --test ramachandran-field-tests.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { build } from './ramachandran-field-tests-build.mjs';
const S = createRequire(import.meta.url)('./ramachandran-field-stats.js');
const json = f => JSON.parse(fs.readFileSync(new URL(f, import.meta.url), 'utf8'));
const saved = json('ramachandran-field-tests.json'), page = fs.readFileSync(new URL('adduct-ramachandran.html', import.meta.url), 'utf8');
const cases = [...json('ramachandran-data.json').comparisons, ...json('ramachandran-expansion-data.json').comparisons];
const get = s => saved.comparisons.find(c => c.label.includes(s)), raw = s => cases.find(c => c.label.includes(s));

test('the published results are what the published angles give', () => assert.deepEqual(JSON.parse(JSON.stringify(build())), saved));

test('swapping start and end leaves the midpoint test unchanged and reverses every arrow', () => {
  for (const c of [raw('reduced → glutathionylated Cys149 (chain R)'), raw('apo → covalent')]) {
    const a = S.mapTest(S.withDelta(c.rows), { draws: 500 }), b = S.mapTest(S.withDelta(c.rows, true), { draws: 500 });
    assert.equal(a.p, b.p); assert.ok(Math.abs(a.coh - b.coh) < 1e-9);
    a.bins.forEach((x, i) => assert.ok(Math.abs(x.dx + b.bins[i].dx) < 1e-9 && x.n === b.bins[i].n));
  }
});

test('turn and net twist together keep the whole change, and a pure crankshaft has no net twist', () => {
  for (const p of S.peptides(S.withDelta(raw('apo → covalent').rows))) assert.ok(Math.abs(S.wrap(p.turn / Math.SQRT2 + p.net / Math.SQRT2 - p.dpsi)) < 1e-9);
  const r = S.peptides(S.withDelta([{ n: 1, ref: [-60, 120], mod: [-60, 150] }, { n: 2, ref: [-60, 0], mod: [-90, 0] }]))[0];
  assert.ok(Math.abs(r.net) < 1e-9 && Math.abs(Math.abs(r.turn) - 30 * Math.SQRT2) < 1e-9);
});

test('a map with one residue per square can never beat chance', () => {
  const rows = S.withDelta([-150, -90, -30, 30, 90].map((v, i) => ({ n: 10 * i, ref: [v, v], mod: [v + 20, v + 5] }))), t = S.mapTest(rows, { draws: 100 });
  assert.equal(t.single, 5); assert.equal(t.hits, 0); assert.ok(Number.isNaN(t.p));
});

test('figures quoted in the page text match the results', () => {
  const r2 = x => x.toFixed(2), r3 = x => x.toFixed(3), quote = t => assert.ok(page.includes(t), 'page no longer says: ' + t);
  const G = 'reduced → glutathionylated Cys149 (chain ', F = 'reduced → Cys149 sulfinate (chain ', H = 'sulfinate → glutathionylated (chain ';
  assert.ok(get(G + 'R').mapFromStart.p < .001); quote(`this gives p = ${r3(get(G + 'O').mapFromStart.p)} and p &lt; 0.001`);
  quote(`p = ${r2(get(G + 'O').map.p)} and ${r2(get(G + 'R').map.p)} for glutathionylation, ${r3(get(F + 'O').map.p)} and ${r3(get(F + 'R').map.p)} for the sulfinate`);
  quote(`(p = ${r3(get(H + 'O').map.p)} and ${r3(get(H + 'R').map.p)})`);
  quote(`(p = ${r2(get('Human thioredoxin').map.p)} human, ${r2(get('E. coli').map.p)} <i>E. coli</i>)`);
  const h = get('Human thioredoxin').site, e = get('E. coli').site;
  assert.equal(h.atLeast, 1); quote(`busiest of ${h.windows} (median ${h.near.toFixed(1)}° against ${h.rest.toFixed(1)}° elsewhere)`); quote(`ranks ${e.atLeast}th of ${e.windows} (${e.near.toFixed(1)}° against ${e.rest.toFixed(1)}°)`);
  quote(`only ${saved.controls['1XOB:halves'].site.near.toFixed(1)}° and ${saved.controls['1XOA:halves'].site.near.toFixed(1)}°`); quote(`(adjusted p = ${r2(h.q)})`);
  quote(`(p = ${r2(get('covalent HNE (chain A)').map.p)} and ${r2(get('covalent HNE (chain B)').map.p)})`); quote(`(p = ${r3(get('apo → covalent').map.p)})`);
  quote(`differ by a median ${saved.controls['4Z0H:O-R'].median.toFixed(1)}°`); quote(`(agreement ${r2(saved.agreement[3].value)} and −${r2(-saved.agreement[4].value)})`); quote(`agree with each other (${r2(saved.agreement[2].value)})`);
  quote(`(p = ${r3(get('chain A').isControl ? 0 : get('native α1 chain A').map.p)} and ${r3(get('native α1 chain D').map.p)})`); quote(`(p = ${r3(saved.controls['1LI1:A-E'].map.p)} and ${r3(saved.controls['1LI1:D-E'].map.p)} in two of the six pairs)`);
  quote(`(p = ${r3(get('lysozyme').map.p)}, adjusted ${r2(get('lysozyme').map.q)})`); quote(`(${get('lysozyme').site.atLeast} of ${get('lysozyme').site.windows} stretches`);
  const fa = json('ramachandran-field-false-alarms.json'), lv = fa.levels.find(x => x.medianChange === 10.3); quote(`typical change of ${lv.medianChange}°`); quote(`ordered in ${Math.round(100 * lv.falseAlarmsStart)}% of ${fa.runs} runs`); quote(`ordered in ${Math.round(100 * lv.falseAlarmsMidpoint)}%, the rate`);
  const tested = saved.comparisons.filter(c => !c.isControl); assert.equal(tested.length, 20);
  assert.ok(tested.every(c => c.site.q > .05)); assert.ok(tested.every(c => c.map.q >= .05 || c.label.startsWith('Myoglobin')), 'another comparison now passes correction');
  const t = saved.comparisons.map(c => Math.round(100 * c.chain.turnShare)); assert.deepEqual([Math.min(...t), Math.max(...t)], [72, 87]);
});

test('no AtGAPC1 full flip happens in both chains, and each is a position where two copies also flip', () => {
  const copies = new Set(['4Z0H:O-R', '6QUN:O-R', '6QUQ:O-R'].flatMap(k => saved.controls[k].chain.flips));
  for (const k of ['reduced → glutathionylated Cys149', 'reduced → Cys149 sulfinate', 'sulfinate → glutathionylated']) {
    const [o, r] = ['O', 'R'].map(x => get(k + ' (chain ' + x).chain.flips);
    assert.ok(!o.some(n => r.includes(n))); for (const n of [...o, ...r]) assert.ok(copies.has(n), 'flip at ' + n);
  }
});
