// Statistics behind the directional map, the along-the-chain view and the distance view on
// adduct-ramachandran.html. One file, used unchanged by the page (window.RamaStats), by
// ramachandran-field-tests-build.mjs and by ramachandran-field-tests.test.mjs, so the numbers on
// the page, in the published table and in the tests come from the same code.
// No dependency, no network, seeded random numbers: every run gives the same answer.
(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make(); else root.RamaStats = make();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const wrap = v => ((v + 180) % 360 + 360) % 360 - 180;
  const len = (a, b) => Math.sqrt(a * a + b * b);
  const quantile = (xs, p) => {
    const v = [...xs].sort((a, b) => a - b); if (!v.length) return NaN;
    const i = (v.length - 1) * p, lo = Math.floor(i);
    return v[lo] + (v[Math.min(lo + 1, v.length - 1)] - v[lo]) * (i - lo);
  };
  const median = xs => quantile(xs, .5);
  const circMean = xs => Math.atan2(xs.reduce((s, x) => s + Math.sin(x * Math.PI / 180), 0),
    xs.reduce((s, x) => s + Math.cos(x * Math.PI / 180), 0)) * 180 / Math.PI;
  // mulberry32: small seeded generator, identical in every browser and in Node.
  const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

  // rows: {n, res, ref:[phi,psi], mod:[phi,psi]} -> adds wrapped change, its length and the midpoint.
  function withDelta(rows, swap) {
    return rows.map(r => {
      const a = swap ? r.mod : r.ref, b = swap ? r.ref : r.mod, d = [wrap(b[0] - a[0]), wrap(b[1] - a[1])];
      return { n: r.n, res: r.res, ref: a, mod: b, delta: d, shift: len(d[0], d[1]), mid: [wrap(a[0] + d[0] / 2), wrap(a[1] + d[1] / 2)] };
    });
  }

  // ---- same molecule, second copy -------------------------------------------------------------
  // Every control is built from angles already published in the two data files.
  function controlsFor(c, cases) {
    const find = s => cases.find(x => x.label.includes(s));
    const pair = (id, label, entry, A, B, extra = {}) => {
      const b = new Map(B.map(r => [r.n, r.v]));
      return { id, label, entry, ...extra, rows: A.filter(r => b.has(r.n)).map(r => ({ n: r.n, res: r.res, ref: r.v, mod: b.get(r.n) })) };
    };
    const side = (x, k) => x.rows.map(r => ({ n: r.n, res: r.res, v: r[k] }));
    if (c.label.startsWith('FABP4')) {
      const k = cases.find(x => x.label.includes('crystal-copy control'));
      if (k === c) return [];
      const standIn = c.modPdb !== '3JS1';
      return [{ id: '3JS1:A-B', entry: '3JS1', label: '3JS1 chain A → chain B, both with HNE bound' + (standIn ? ' (sibling crystal)' : ''), standIn, rows: k.rows }];
    }
    if (c.label.startsWith('Collagen IV')) {
      const ch = ['A', 'B', 'D', 'E'], S = Object.fromEntries(ch.map(x => [x, side(find('native α1 chain ' + x), 'mod')])), out = [];
      const own = c.modChain;
      for (const x of ch) if (x !== own) out.push(pair('1LI1:' + own + '-' + x, '1LI1 chain ' + own + ' → chain ' + x + ', both native', '1LI1', S[own], S[x]));
      // A/D and B/E sit in matching places in the hexamer and are near-identical, so show a cross pair first.
      return out.sort((p, q) => median(withDelta(q.rows).map(r => r.shift)) - median(withDelta(p.rows).map(r => r.shift)));
    }
    if (c.label.startsWith('AtGAPC1')) {
      const g = { '4Z0H': ['reduced → glutathionylated Cys149 (chain ', 'ref', 'reduced'], '6QUN': ['reduced → Cys149 sulfinate (chain ', 'mod', 'sulfinate'], '6QUQ': ['reduced → glutathionylated Cys149 (chain ', 'mod', 'glutathionylated'] };
      return [c.refPdb, c.modPdb].map(p => pair(p + ':O-R', p + ' chain O → chain R, both ' + g[p][2], p, side(find(g[p][0] + 'O)'), g[p][1]), side(find(g[p][0] + 'R)'), g[p][1])));
    }
    if (c.ensemble) {
      const half = (k, odd) => c.rows.map(r => ({ n: r.n, res: r.res, v: [0, 1].map(j => circMean(r[k].filter((_, i) => i % 2 === (odd ? 0 : 1)).map(a => a[j]))) }));
      return [['refSamples', c.refPdb, 'reduced'], ['modSamples', c.modPdb, 'oxidized']].map(([k, p, t]) => pair(p + ':halves', p + ' odd models → even models, both ' + t, p, half(k, true), half(k, false), { halves: true }));
    }
    return [];
  }

  // ---- map test -------------------------------------------------------------------------------
  // place 'mid': each change sits at the midpoint of its two positions. Swapping which structure is
  // called the start leaves every midpoint where it was and only reverses the arrow, so reversing
  // arrows at random is the matching null. Neighbours move together, so whole runs of `block`
  // residues are reversed as one, with a random offset for the run boundaries on every draw.
  function binIndex(r, place, step) {
    const p = place === 'mid' ? r.mid : r.ref, k = Math.round(360 / step);
    return [0, 1].map(j => Math.min(k - 1, Math.floor((p[j] + 180) / step)));
  }
  function makeBins(rows, place, step) {
    const bins = new Map();
    rows.forEach((r, q) => { const [i, j] = binIndex(r, place, step), k = i + ',' + j; if (!bins.has(k)) bins.set(k, { i, j, r: [], q: [] }); const b = bins.get(k); b.r.push(r); b.q.push(q); });
    return [...bins.values()].sort((a, b) => a.i - b.i || a.j - b.j).map(b => {
      const n = b.r.length, sx = b.r.reduce((s, r) => s + r.delta[0], 0), sy = b.r.reduce((s, r) => s + r.delta[1], 0), sum = b.r.reduce((s, r) => s + r.shift, 0), ss = b.r.reduce((s, r) => s + r.shift * r.shift, 0);
      return { ...b, n, dx: sx / n, dy: sy / n, sum, ss, mean: sum / n, coh: sum ? len(sx, sy) / sum : 0, x: -180 + (b.i + .5) * step, y: -180 + (b.j + .5) * step };
    });
  }
  function signs(rows, block, rand) {
    const off = Math.floor(rand() * block), m = new Map(), n0 = rows.length ? rows[0].n : 0;
    return rows.map(r => { const k = Math.floor((r.n - n0 + off) / block); if (!m.has(k)) m.set(k, rand() < .5 ? -1 : 1); return m.get(k); });
  }
  function mapTest(rows, { place = 'mid', step = 30, block = 8, draws = 4000, seed = 20261231, minWhole = 3, minBin = 6 } = {}) {
    rows = [...rows].sort((a, b) => a.n - b.n);
    const bins = makeBins(rows, place, step), use = bins.filter(b => b.n >= minWhole), out = { bins, draws, used: use.reduce((s, b) => s + b.n, 0), occupied: bins.length, single: bins.filter(b => b.n === 1).length, testable: bins.filter(b => b.n >= minBin).length };
    if (!use.length) return { ...out, coh: NaN, chance: NaN, p: NaN, hits: 0 };
    const den = use.reduce((s, b) => s + b.sum, 0), stat = b => len(b.dx * b.n, b.dy * b.n) / Math.sqrt(b.ss || 1);
    const obs = use.reduce((s, b) => s + len(b.dx * b.n, b.dy * b.n), 0) / den, big = use.filter(b => b.n >= minBin), t0 = big.map(stat), own = big.map(() => 0), fam = big.map(() => 0), rand = rng(seed);
    let more = 0, total = 0;
    for (let k = 0; k < draws; k++) {
      const s = signs(rows, block, rand); let num = 0, mx = 0; const t = [];
      for (const b of use) {
        let x = 0, y = 0; for (let u = 0; u < b.n; u++) { const g = s[b.q[u]], d = b.r[u].delta; x += g * d[0]; y += g * d[1]; }
        const l = len(x, y); num += l; if (b.n >= minBin) { const z = l / Math.sqrt(b.ss || 1); t.push(z); if (z > mx) mx = z; }
      }
      num /= den; total += num; if (num >= obs - 1e-12) more++;
      for (let u = 0; u < big.length; u++) { if (t[u] >= t0[u] - 1e-12) own[u]++; if (mx >= t0[u] - 1e-12) fam[u]++; }
    }
    big.forEach((b, u) => { b.p = (own[u] + 1) / (draws + 1); b.pFamily = (fam[u] + 1) / (draws + 1); b.hit = b.pFamily < .05; });
    return { ...out, coh: obs, chance: total / draws, p: (more + 1) / (draws + 1), hits: big.filter(b => b.hit).length };
  }
  // One draw from the same null, for showing what chance alone looks like.
  function chanceDraw(rows, seed, block = 8) {
    rows = [...rows].sort((a, b) => a.n - b.n); const s = signs(rows, block, rng(seed));
    return rows.map((r, i) => s[i] > 0 ? { n: r.n, res: r.res, ref: r.ref, mod: r.mod } : { n: r.n, res: r.res, ref: r.mod, mod: r.ref });
  }

  // ---- along the chain ------------------------------------------------------------------------
  // The peptide plane between residues i and i+1 is turned by psi(i) and phi(i+1). Equal and opposite
  // changes turn the plane and leave the chain's path alone; what is left over is the net twist.
  // turn and net are scaled so that turn^2 + net^2 = dpsi^2 + dphi^2.
  function peptides(rows) {
    const m = new Map(rows.map(r => [r.n, r])), out = [];
    for (const r of rows) {
      const q = m.get(r.n + 1); if (!q) continue;
      const dpsi = r.delta[1], dphi = q.delta[0], sum = wrap(dpsi + dphi), half = wrap(dpsi - sum / 2);
      out.push({ n: r.n, res: r.res, next: q.res, dpsi, dphi, turn: half * Math.SQRT2, net: sum / Math.SQRT2, size: len(half * Math.SQRT2, sum / Math.SQRT2),
        // Hayward 2001: absolute changes add to more than 200 deg while the signed sum stays under 50 deg.
        flip: 2 * Math.abs(half) > 200 && Math.abs(sum) < 50 });
    }
    return out;
  }
  function turnShare(ps, cap = 60) {
    const u = ps.filter(p => p.size < cap), t = u.reduce((s, p) => s + p.turn * p.turn, 0), e = u.reduce((s, p) => s + p.net * p.net, 0);
    return { share: t / (t + e), used: u.length, left: ps.length - u.length };
  }

  // ---- distance from the chemical site ---------------------------------------------------------
  // The median change within +-w of the site(s), ranked against the same window slid along the whole
  // chain. Sliding keeps runs of busy or quiet residues intact, which shuffling residues does not.
  function siteWindow(rows, sites, w = 3) {
    const lo = Math.min(...sites), off = sites.map(s => s - lo), m = new Map(rows.map(r => [r.n, r.shift])), ns = rows.map(r => r.n);
    const at = s => { const hit = new Set(); for (const o of off) for (let k = -w; k <= w; k++) if (m.has(s + o + k)) hit.add(s + o + k); return [...hit].map(n => m.get(n)); };
    const own = at(lo), need = .8 * own.length, first = Math.min(...ns), last = Math.max(...ns) - Math.max(...off), all = [];
    for (let s = first; s <= last; s++) { const v = at(s); if (v.length >= need) all.push(median(v)); }
    const near = median(own), inside = new Set(); for (const o of off) for (let k = -w; k <= w; k++) inside.add(lo + o + k);
    return { near, rest: median(rows.filter(r => !inside.has(r.n)).map(r => r.shift)), residues: own.length, windows: all.length, atLeast: all.filter(v => v >= near - 1e-9).length, p: all.filter(v => v >= near - 1e-9).length / all.length };
  }
  // Agreement of two sets of changes, residue by residue: 1 same, 0 unrelated, -1 opposite.
  function agreement(a, b, cap = 30) {
    const m = new Map(b.map(r => [r.n, r])), P = a.filter(r => m.has(r.n)).map(r => [r, m.get(r.n)]), c = r => { const k = Math.min(1, cap / (r.shift || 1)); return [r.delta[0] * k, r.delta[1] * k]; };
    const X = P.map(p => c(p[0])), Y = P.map(p => c(p[1])), dot = (u, v, k = 0) => u.reduce((s, x, i) => { const y = v[(i + k) % v.length]; return s + x[0] * y[0] + x[1] * y[1]; }, 0), z = Math.sqrt(dot(X, X) * dot(Y, Y));
    const obs = dot(X, Y) / z; let more = 0, t = 0; for (let k = 10; k < X.length - 10; k++) { t++; if (dot(X, Y, k) / z >= obs) more++; }
    return { value: obs, n: X.length, p: (more + 1) / (t + 1) };
  }
  // Benjamini-Hochberg adjusted p values.
  function bh(ps) {
    const o = ps.map((p, i) => [p, i]).sort((a, b) => a[0] - b[0]), q = []; let low = 1;
    for (let k = o.length - 1; k >= 0; k--) { low = Math.min(low, o[k][0] * o.length / (k + 1)); q[o[k][1]] = low; } return q;
  }
  return { wrap, len, quantile, median, circMean, rng, withDelta, controlsFor, makeBins, mapTest, chanceDraw, peptides, turnShare, siteWindow, agreement, bh };
});
