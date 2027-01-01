// How often does each way of placing the arrows call pure noise "ordered"?
// Two equally noisy readings of ONE structure (AtGAPC1 4Z0H chain O) are compared, so nothing real
// differs. Noise is mostly paired between psi(i) and phi(i+1), as in the real comparisons.
// Run: node ramachandran-field-false-alarms.mjs   -> writes ramachandran-field-false-alarms.json
import fs from 'node:fs';
import { createRequire } from 'node:module';
const S = createRequire(import.meta.url)('./ramachandran-field-stats.js');
const base = JSON.parse(fs.readFileSync(new URL('ramachandran-expansion-data.json', import.meta.url), 'utf8')).comparisons.find(c => c.label.includes('reduced → glutathionylated Cys149 (chain O')).rows;
const RUNS = 300, DRAWS = 200, out = { structure: '4Z0H chain O', runs: RUNS, draws: DRAWS, threshold: .05, levels: [] };
for (const sd of [3, 5.5, 8]) {
  const r = S.rng(Math.round(sd * 10)), g = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
  const noisy = () => { const turn = new Map(); return base.map(x => { const a = sd * g(), before = turn.get(x.n - 1) ?? sd * g(); turn.set(x.n, a); return [S.wrap(x.ref[0] - before + sd / 2 * g()), S.wrap(x.ref[1] + a + sd / 2 * g())]; }); };
  let mid = 0, start = 0; const med = [], share = [];
  for (let i = 0; i < RUNS; i++) {
    const a = noisy(), b = noisy(), rows = S.withDelta(base.map((x, j) => ({ n: x.n, res: x.res, ref: a[j], mod: b[j] })));
    med.push(S.median(rows.map(x => x.shift))); share.push(S.turnShare(S.peptides(rows)).share);
    if (S.mapTest(rows, { draws: DRAWS, seed: i }).p < .05) mid++; if (S.mapTest(rows, { draws: DRAWS, seed: i, place: 'ref' }).p < .05) start++;
  }
  out.levels.push({ medianChange: +S.median(med).toFixed(1), turnShare: +S.median(share).toFixed(2), falseAlarmsMidpoint: +(mid / RUNS).toFixed(3), falseAlarmsStart: +(start / RUNS).toFixed(3) });
}
fs.writeFileSync(new URL('ramachandran-field-false-alarms.json', import.meta.url), JSON.stringify(out, null, 1) + '\n'); console.log(JSON.stringify(out));
