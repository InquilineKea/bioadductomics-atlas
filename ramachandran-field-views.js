// Draws the directional map with its control, the along-the-chain view, the distance view and the
// results table on adduct-ramachandran.html. All statistics come from ramachandran-field-stats.js.
(() => {
  'use strict';
  const S = window.RamaStats, $ = id => document.getElementById(id), fmt = (x, d = 1) => Number(x).toFixed(d);
  const safe = x => String(x).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  const INK = '#163a37', GRAY = '#7b8c85', PALE = '#eef1ec', RUST = '#bd5535', GREEN = '#137a6b', GRID = '#e3eae3';
  const pText = p => !Number.isFinite(p) ? 'not testable' : p < .001 ? 'p < 0.001' : 'p = ' + (p < .1 ? p.toFixed(3) : p.toFixed(2));
  let st = null, tests = null, chanceSeed = 1; const cache = new Map();
  const hue = (a, b) => (Math.atan2(b, a) * 180 / Math.PI + 360) % 360, col = (a, b, k = 80, l = 40) => 'hsl(' + hue(a, b).toFixed(1) + ' ' + Math.round(k) + '% ' + l + '%)';

  function test(key, rows, opt) {
    const k = key + '|' + opt.place + '|' + opt.step + '|' + opt.filter;
    if (!cache.has(k)) { if (cache.size > 60) cache.clear(); cache.set(k, S.mapTest(rows, { place: opt.place, step: opt.step, draws: 4000 })); }
    return cache.get(k);
  }

  // ---- directional map -------------------------------------------------------------------------
  function drawMap(svg, rows, result, opt, onPick) {
    const W = Math.max(280, Math.round(svg.clientWidth || 560)), L = 50, R = W - 20, T = 10, B = T + (R - L), H = B + 44, s = (R - L) / 360, X = v => L + (v + 180) * s, Y = v => B - (v + 180) * s, id = svg.id + 'Clip';
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    let h = '<defs><clipPath id="' + id + '"><rect x="' + L + '" y="' + T + '" width="' + (R - L) + '" height="' + (B - T) + '"/></clipPath></defs><rect x="' + L + '" y="' + T + '" width="' + (R - L) + '" height="' + (B - T) + '" fill="#fff" stroke="#a3b6ad"/>';
    for (let v = -180; v <= 180; v += 60) h += '<path d="M' + X(v) + ' ' + T + 'V' + B + ' M' + L + ' ' + Y(v) + 'H' + R + '" stroke="' + (v ? GRID : '#b8c6bf') + '"/>' + (v % 120 === 60 || v % 120 === -60 || W > 420 ? '<text x="' + X(v) + '" y="' + (B + 16) + '" text-anchor="middle">' + v + '°</text><text x="' + (L - 6) + '" y="' + (Y(v) + 4) + '" text-anchor="end">' + v + '°</text>' : '');
    const where = opt.place === 'mid' ? 'Midpoint ' : opt.swap ? 'Comparison ' : 'Reference ';
    h += '<text class="axis" x="' + (L + R) / 2 + '" y="' + (B + 36) + '" text-anchor="middle">' + where + 'φ</text><text class="axis" transform="translate(13,' + (T + B) / 2 + ') rotate(-90)" text-anchor="middle">' + where + 'ψ</text><g clip-path="url(#' + id + ')">';
    // (x,y) is where the change is anchored; centred arrows straddle it, others start from it.
    const arrow = (x, y, dx, dy, c, thick) => {
      dx *= opt.scale; dy *= opt.scale; const full = Math.hypot(dx, dy); if (opt.mode === 'bins' && full > 60) { dx *= 60 / full; dy *= 60 / full; } if (opt.place === 'mid') { x -= dx / 2; y -= dy / 2; }
      const l = Math.hypot(dx, dy); if (l < .4) return '<circle cx="' + X(x) + '" cy="' + Y(y) + '" r="1.6" fill="' + c + '"/>';
      const head = Math.min(8, Math.max(3.2, l * s * .3)), ux = dx / l, uy = -dy / l; let o = '';
      for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
        const a = X(x + 360 * i), b = Y(y + 360 * j), ex = a + dx * s, ey = b - dy * s;
        if (Math.max(a, ex) < L - 8 || Math.min(a, ex) > R + 8 || Math.max(b, ey) < T - 8 || Math.min(b, ey) > B + 8) continue;
        const qx = ex - head * ux, qy = ey - head * uy;
        o += '<path d="M' + fmt(a) + ' ' + fmt(b) + 'L' + fmt(ex) + ' ' + fmt(ey) + '" stroke="' + c + '" stroke-width="' + thick + '" fill="none"/><path d="M' + fmt(ex) + ' ' + fmt(ey) + 'L' + fmt(qx - head * .48 * uy) + ' ' + fmt(qy + head * .48 * ux) + 'L' + fmt(qx + head * .48 * uy) + ' ' + fmt(qy - head * .48 * ux) + 'Z" fill="' + c + '"/>';
      } return o;
    };
    if (opt.mode === 'bins') {
      const w = opt.step * s, every = opt.colour === 'every';
      const tip = b => 'n=' + b.n + (b.n === 1 ? ' (one residue, so agreement means nothing)' : b.n < 6 ? ' (too few to test)' : b.hit ? ' (beats chance)' : ' (consistent with chance)') + ' | mean Δφ ' + fmt(b.dx) + '°, Δψ ' + fmt(b.dy) + '° | mean size ' + fmt(b.mean) + '°';
      result.bins.forEach((b, i) => {
        const on = b.hit || every && b.n > 1, fill = b.n === 1 ? '#fff' : on ? col(b.dx, b.dy, Math.max(12, b.coh * 85), 48) : PALE;
        h += '<rect data-b="' + i + '" x="' + X(b.x - opt.step / 2) + '" y="' + Y(b.y + opt.step / 2) + '" width="' + w + '" height="' + w + '" fill="' + fill + '" fill-opacity="' + (on ? .3 : .95) + '" stroke="' + (b.hit ? INK : '#b9c6bf') + '" stroke-width="' + (b.hit ? 2.4 : .8) + '"' + (b.n === 1 ? ' stroke-dasharray="2 3"' : '') + ' style="cursor:pointer"><title>' + tip(b) + '</title></rect>';
      });
      result.bins.forEach((b, i) => {
        const on = b.hit || every && b.n > 1, c = on ? col(b.dx, b.dy, Math.max(30, b.coh * 90), 32) : GRAY;
        h += '<g style="pointer-events:none">' + (b.n === 1 ? '<circle cx="' + X(b.x) + '" cy="' + Y(b.y) + '" r="2.6" fill="#fff" stroke="#8d9b95"/>' : arrow(b.x, b.y, b.dx, b.dy, c, b.hit ? 3 : b.n >= 6 ? 2 : 1.1)) + '</g>';
      });
    } else for (const r of rows) {
      const p = opt.place === 'mid' ? r.mid : r.ref, c = col(...r.delta), hi = r.n === st.picked;
      h += '<g data-r="' + r.n + '" style="cursor:pointer" opacity="' + (hi ? 1 : .72) + '"><title>' + safe(r.res) + ' ' + r.n + ': Δφ ' + fmt(r.delta[0]) + '°, Δψ ' + fmt(r.delta[1]) + '°</title><circle cx="' + X(p[0]) + '" cy="' + Y(p[1]) + '" r="6" fill="transparent"/><circle cx="' + X(p[0]) + '" cy="' + Y(p[1]) + '" r="' + (hi ? 4 : 1.8) + '" fill="' + c + '"/>' + arrow(p[0], p[1], r.delta[0], r.delta[1], c, hi ? 3 : 1.5) + '</g>';
    }
    svg.innerHTML = h + '</g>';
    svg.querySelectorAll('[data-b]').forEach(el => el.addEventListener('click', () => onPick(result.bins[+el.dataset.b])));
    svg.querySelectorAll('[data-r]').forEach(el => el.addEventListener('click', () => st.choose(+el.dataset.r)));
  }
  const summary = (t, n) => !Number.isFinite(t.coh) ? '<b>' + n + ' residues, ' + t.occupied + ' occupied bins.</b> No bin holds the three residues the test needs, so nothing can be said about agreement here.' : '<b>' + n + ' residues, ' + t.occupied + ' occupied bins.</b> ' + t.single + ' hold one residue. Agreement within bins is ' + fmt(t.coh, 2) + '; chance alone gives ' + fmt(t.chance, 2) + ' (' + pText(t.p) + '). ' + (t.testable ? (t.hits ? t.hits : 'None') + ' of the ' + t.testable + ' bins with six or more residues beat' + (t.hits === 1 ? 's' : t.hits ? '' : 's') + ' chance.' : 'No bin has the six residues a test needs.');

  function drawVector() {
    const c = st.current, opt = { mode: $('vector-mode').value, step: +$('vector-bin').value, scale: +$('vector-scale').value || ($('vector-mode').value === 'bins' ? 4 : 1), place: $('vector-place').value, colour: $('vector-colour').value, swap: $('vector-swap').checked };
    const min = +$('vector-min').value, keep = new Set(st.rows.map(r => r.n)), cid = st.cases.indexOf(c); opt.filter = $('window').value + min;
    const prep = (rows, swap = opt.swap) => S.withDelta(rows.filter(r => keep.has(r.n)), swap).filter(r => r.shift >= min);
    const rows = prep(c.rows), t = test(cid + (opt.swap ? 's' : ''), rows, opt), cs = S.controlsFor(c, st.cases), sel = $('vector-control');
    if (sel.dataset.for !== String(cid)) { sel.dataset.for = cid; sel.replaceChildren(...cs.map(k => new Option('Second copy: ' + k.label, k.id)), new Option('Chance: arrows reversed at random', 'chance')); sel.value = cs.length ? cs[0].id : 'chance'; }
    const say = b => { $('vectorDetail').textContent = 'Bin centred at φ ' + b.x + '°, ψ ' + b.y + '°: ' + b.n + ' residue' + (b.n > 1 ? 's' : '') + ', mean change Δφ ' + fmt(b.dx) + '°, Δψ ' + fmt(b.dy) + '°, mean size ' + fmt(b.mean) + '°, agreement ' + fmt(b.coh, 2) + '. ' + (b.n === 1 ? 'With one residue, agreement is always 1.' : b.n < 6 ? 'Too few residues to test.' : (b.hit ? 'Beats chance' : 'Consistent with chance') + ' after allowing for all testable bins in this map (p = ' + fmt(b.pFamily, 3) + ').') + ' Residues: ' + b.r.map(r => r.res + ' ' + r.n).join(', ') + '.'; };
    drawMap($('vectorPlot'), rows, t, opt, say);
    const k = cs.find(x => x.id === sel.value), raw = k ? k.rows : S.chanceDraw(S.withDelta(c.rows), chanceSeed), cr = prep(raw), ct = test(k ? 'c' + k.id + (opt.swap ? 's' : '') : 'x' + cid + '#' + chanceSeed + (opt.swap ? 's' : ''), cr, opt);
    drawMap($('controlPlot'), cr, ct, opt, say);
    $('vectorTitle').textContent = c.label; $('controlTitle').textContent = k ? k.label : 'One draw of chance: same sizes, random directions';
    $('vectorStats').innerHTML = summary(t, rows.length); $('controlStats').innerHTML = summary(ct, cr.length);
    $('vector-redraw').hidden = !!k;
    $('controlNote').textContent = k ? (k.halves ? 'The models of one NMR ensemble are split in two. Nothing chemical differs between the halves.' : k.standIn ? 'Neither structure in this comparison has a second copy, so this is the sibling crystal’s pair. It shows how much two copies differ there, not here.' : 'Same protein, same chemistry, same crystal. Whatever shows here is not the modification.') : cs.length ? 'Each run of eight neighbouring residues keeps its changes and is pointed forwards or backwards by a coin toss.' : 'This data set has no second copy for this comparison, so only chance can be shown beside it.';
    $('vectorBins').innerHTML = [...t.bins].sort((a, b) => b.n - a.n).map(b => '<tr><td>' + b.x + '°, ' + b.y + '°</td><td>' + b.n + '</td><td>' + fmt(b.dx) + '°, ' + fmt(b.dy) + '°</td><td>' + fmt(b.mean) + '°</td><td>' + (b.n > 1 ? fmt(b.coh, 2) : '–') + '</td><td>' + (b.pFamily ? fmt(b.pFamily, 3) + (b.hit ? ' beats chance' : '') : 'too few') + '</td></tr>').join('');
  }

  function drawKey() {
    let k = ''; const r = 46, cx = 80, cy = 72, rad = x => x * Math.PI / 180;
    for (let a = 0; a < 360; a += 12) k += '<path d="M' + cx + ' ' + cy + 'L' + (cx + r * Math.cos(rad(a))) + ' ' + (cy - r * Math.sin(rad(a))) + 'A' + r + ' ' + r + ' 0 0 0 ' + (cx + r * Math.cos(rad(a + 12))) + ' ' + (cy - r * Math.sin(rad(a + 12))) + 'Z" fill="hsl(' + a + ' 80% 42%)"/>';
    $('vectorKey').innerHTML = k + '<circle cx="80" cy="72" r="22" fill="#fbfcf8"/><text x="131" y="76">+φ</text><text x="29" y="76" text-anchor="end">−φ</text><text x="80" y="18" text-anchor="middle">+ψ</text><text x="80" y="136" text-anchor="middle">−ψ</text>';
  }

  // ---- along the chain -------------------------------------------------------------------------
  function pickControl() { const cs = S.controlsFor(st.current, st.cases), k = cs.find(x => x.id === $('vector-control').value) || cs[0]; return k; }
  function drawChain() {
    const c = st.current, ps = S.peptides(S.withDelta(c.rows)), k = pickControl(), cp = k ? S.peptides(S.withDelta(k.rows)) : [], cap = [15, 30, 60].find(v => v >= S.quantile([...ps, ...cp].map(p => p.size), .95)) || 60, svg = $('chainPlot');
    const W = Math.max(660, Math.round($('chainScroll').clientWidth || 900)), L = 46, R = W - 12, ph = 74, tops = [26, 26 + 2 * ph + 44], H = tops[1] + 2 * ph + 42, n0 = Math.min(...ps.map(p => p.n)), n1 = Math.max(...ps.map(p => p.n)), X = n => L + 4 + (n + .5 - n0) / (n1 - n0 + 1) * (R - L - 8), bw = Math.max(1, Math.min(5, (R - L) / (n1 - n0 + 1) - .8));
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.style.minWidth = '660px'; let h = '';
    [['turn', 'Turn of the peptide plane (paired, cancels along the chain)'], ['net', 'Net twist left over (changes where the chain goes)']].forEach(([f, name], i) => {
      const m = tops[i] + ph, y = v => Math.min(cap, Math.abs(v)) / cap * (ph - 4);
      h += '<text class="axis" x="' + L + '" y="' + (tops[i] - 9) + '">' + name + '</text><rect x="' + L + '" y="' + tops[i] + '" width="' + (R - L) + '" height="' + 2 * ph + '" fill="#fff" stroke="#d5dfd8"/>';
      for (const v of [cap / 2, cap]) for (const g of [-1, 1]) h += '<path d="M' + L + ' ' + (m + g * y(v)) + 'H' + R + '" stroke="' + GRID + '"/><text x="' + (L - 5) + '" y="' + (m + g * y(v) + 4) + '" text-anchor="end">' + v + '°</text>';
      for (const s of c.sites) h += '<path d="M' + X(s - .5) + ' ' + tops[i] + 'v' + 2 * ph + '" stroke="' + GREEN + '" stroke-width="1.6" stroke-dasharray="4 4"/>';
      for (const p of ps) h += '<rect x="' + fmt(X(p.n) - bw / 2, 2) + '" y="' + fmt(m - y(p[f]), 2) + '" width="' + fmt(bw, 2) + '" height="' + fmt(y(p[f]), 2) + '" fill="' + RUST + '"/>' + (Math.abs(p[f]) > cap ? '<path d="M' + X(p.n) + ' ' + (tops[i] - 1) + 'l-4 7h8Z" fill="' + INK + '"/>' : '');
      for (const p of cp) h += '<rect x="' + fmt(X(p.n) - bw / 2, 2) + '" y="' + m + '" width="' + fmt(bw, 2) + '" height="' + fmt(y(p[f]), 2) + '" fill="#8a9993"/>' + (Math.abs(p[f]) > cap ? '<path d="M' + X(p.n) + ' ' + (tops[i] + 2 * ph + 1) + 'l-4 -7h8Z" fill="' + INK + '"/>' : '');
      if (!k) h += '<text x="' + (L + R) / 2 + '" y="' + (m + ph / 2 + 4) + '" text-anchor="middle">No second copy in this data set</text>';
      h += '<path d="M' + L + ' ' + m + 'H' + R + '" stroke="' + INK + '"/>';
    });
    for (let i = 0; i <= 6; i++) { const n = Math.round(n0 + (n1 - n0) * i / 6); h += '<text x="' + X(n) + '" y="' + (H - 24) + '" text-anchor="middle">' + n + '</text>'; }
    h += '<text class="axis" x="' + (L + R) / 2 + '" y="' + (H - 5) + '" text-anchor="middle">Residue number</text>';
    for (const p of ps) h += '<rect data-r="' + p.n + '" x="' + (X(p.n) - 3) + '" y="' + tops[0] + '" width="6" height="' + (tops[1] + 2 * ph - tops[0]) + '" fill="transparent" style="cursor:pointer"><title>' + safe(p.res) + ' ' + p.n + ' to ' + safe(p.next) + ' ' + (p.n + 1) + ': Δψ ' + fmt(p.dpsi) + '°, then Δφ ' + fmt(p.dphi) + '°. Turn ' + fmt(Math.abs(p.turn)) + '°, net twist ' + fmt(Math.abs(p.net)) + '°</title></rect>';
    svg.innerHTML = h; svg.querySelectorAll('[data-r]').forEach(el => el.addEventListener('click', () => st.choose(+el.dataset.r)));
    const a = S.turnShare(ps), b = k && S.turnShare(cp), fl = ps.filter(p => p.flip), all = S.controlsFor(c, st.cases).flatMap(x => S.peptides(S.withDelta(x.rows)).filter(p => p.flip).map(p => p.n));
    $('chainCap').textContent = cap + '°';
    $('turnShare').textContent = fmt(100 * a.share, 0) + '%'; $('turnShareCopy').textContent = b ? fmt(100 * b.share, 0) + '%' : 'no copy'; $('flipCount').textContent = fl.length;
    $('chainLegend').textContent = k ? 'second copy: ' + k.label : 'second copy: none in this data set';
    $('flipText').textContent = fl.length ? 'Full flips in this comparison: ' + fl.map(p => p.res + ' ' + p.n + '–' + p.next + ' ' + (p.n + 1) + (all.includes(p.n) ? ' (also flips between two copies)' : '')).join(', ') + '.' : 'No full flip in this comparison.';
    // neighbour scatter
    const q = $('pairPlot'), w = Math.max(260, Math.min(420, Math.round(q.clientWidth || 340))), l = 46, r = w - 20, t = 10, bt = t + r - l, sc = (r - l) / (2 * cap), px = v => l + (v + cap) * sc, py = v => bt - (v + cap) * sc; let g = '<rect x="' + l + '" y="' + t + '" width="' + (r - l) + '" height="' + (bt - t) + '" fill="#fff" stroke="#a3b6ad"/>';
    for (const v of [-cap, -cap / 2, 0, cap / 2, cap]) g += '<path d="M' + px(v) + ' ' + t + 'V' + bt + 'M' + l + ' ' + py(v) + 'H' + r + '" stroke="' + (v ? GRID : '#b8c6bf') + '"/><text x="' + px(v) + '" y="' + (bt + 16) + '" text-anchor="middle">' + v + '°</text><text x="' + (l - 5) + '" y="' + (py(v) + 4) + '" text-anchor="end">' + v + '°</text>';
    g += '<path d="M' + px(-cap) + ' ' + py(cap) + 'L' + px(cap) + ' ' + py(-cap) + '" stroke="' + INK + '" stroke-dasharray="5 4"/>'; let out = 0;
    for (const p of ps) { if (Math.max(Math.abs(p.dpsi), Math.abs(p.dphi)) > cap) { out++; continue; } g += '<circle cx="' + fmt(px(p.dpsi)) + '" cy="' + fmt(py(p.dphi)) + '" r="3" fill="' + RUST + '" fill-opacity=".5"><title>' + safe(p.res) + ' ' + p.n + '</title></circle>'; }
    q.setAttribute('viewBox', '0 0 ' + w + ' ' + (bt + 42)); q.innerHTML = g + '<text class="axis" x="' + (l + r) / 2 + '" y="' + (bt + 36) + '" text-anchor="middle">Δψ at this residue</text><text class="axis" transform="translate(12,' + (t + bt) / 2 + ') rotate(-90)" text-anchor="middle">Δφ at the next</text>';
    $('pairNote').textContent = 'Points on the dashed line are pure plane turns: what ψ does, the next φ undoes.' + (out ? ' ' + out + ' larger change' + (out > 1 ? 's fall' : ' falls') + ' outside the frame.' : '');
  }

  // ---- distance from the site ------------------------------------------------------------------
  const STEPS = [[0, 3, '0–3'], [4, 7, '4–7'], [8, 15, '8–15'], [16, 31, '16–31'], [32, 1e9, '32+']];
  function drawDistance() {
    const c = st.current, k = pickControl(), A = S.withDelta(c.rows), C = k ? S.withDelta(k.rows) : [], svg = $('distancePlot'), W = Math.max(300, Math.round(svg.clientWidth || 560)), H = 330, L = 46, R = W - 8, T = 12, B = H - 52;
    const lo = Math.log10(.3), hi = Math.log10(200), Y = v => B - (Math.log10(Math.max(.3, v)) - lo) / (hi - lo) * (B - T), dist = r => Math.min(...c.sites.map(s => Math.abs(s - r.n))), cw = (R - L) / STEPS.length, rand = S.rng(7); let h = '<rect x="' + L + '" y="' + T + '" width="' + (R - L) + '" height="' + (B - T) + '" fill="#fff" stroke="#a3b6ad"/>';
    for (const v of [1, 3, 10, 30, 100]) h += '<path d="M' + L + ' ' + Y(v) + 'H' + R + '" stroke="' + GRID + '"/><text x="' + (L - 5) + '" y="' + (Y(v) + 4) + '" text-anchor="end">' + v + '°</text>';
    STEPS.forEach(([a, b, name], i) => {
      h += '<text x="' + (L + cw * (i + .5)) + '" y="' + (B + 17) + '" text-anchor="middle">' + name + '</text>' + (i ? '<path d="M' + (L + cw * i) + ' ' + T + 'V' + B + '" stroke="' + GRID + '"/>' : '');
      [[A, RUST, .3], [C, '#6f807a', .7]].forEach(([set, colour, at]) => {
        const v = set.filter(r => dist(r) >= a && dist(r) <= b); if (!v.length) return; const cx = L + cw * (i + at), hw = cw * .15;
        for (const r of v) h += '<circle cx="' + fmt(cx + (rand() - .5) * 2 * hw) + '" cy="' + fmt(Y(r.shift)) + '" r="' + (v.length > 90 ? 2 : 2.8) + '" fill="' + colour + '" fill-opacity=".38"><title>' + safe(r.res) + ' ' + r.n + ': ' + fmt(r.shift) + '°</title></circle>';
        const m = S.median(v.map(r => r.shift)); h += '<path d="M' + (cx - hw - 3) + ' ' + Y(m) + 'h' + (2 * hw + 6) + '" stroke="' + (colour === RUST ? '#8a3417' : '#3f4f49') + '" stroke-width="3"><title>median ' + fmt(m) + '°, n=' + v.length + '</title></path>';
      });
    });
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.innerHTML = h + '<text class="axis" x="' + (L + R) / 2 + '" y="' + (H - 10) + '" text-anchor="middle">' + (W < 420 ? 'Residues from the nearest site' : 'Residues along the chain from the nearest site') + '</text><text class="axis" transform="translate(12,' + (T + B) / 2 + ') rotate(-90)" text-anchor="middle">Size of change</text>';
    const w = S.siteWindow(A, c.sites), v = C.length ? S.siteWindow(C, c.sites) : null;
    $('siteText').innerHTML = 'Within three residues of the site the median change is <b>' + fmt(w.near) + '°</b>, against ' + fmt(w.rest) + '° elsewhere. ' + (w.atLeast === 1 ? 'No other stretch of the same shape along this chain is as busy (1 of ' + w.windows + ').' : w.atLeast + ' of the ' + w.windows + ' stretches of the same shape along this chain are at least as busy.') + (v ? ' Between two copies, the same residues differ by ' + fmt(v.near) + '°.' : ' There is no second copy to compare with.');
    $('distanceCopy').textContent = k ? k.label : 'none in this data set';
  }

  function fillTables() {
    if (!tests) return; const pc = s => 100 * (1 - s.atLeast / s.windows), cut = l => l.replace(', 20-model NMR ensembles', ' (NMR)').replace(' (crystal-copy control)', '');
    $('rankList').innerHTML = tests.comparisons.map((c, i) => { const cs = c.isControl ? [] : c.controls.map(k => tests.controls[k].site); return '<button class="rank-row" data-case="' + i + '"><span>' + safe(cut(c.label)) + (c.isControl ? ' <em>(control)</em>' : '') + '</span><span class="track">' + cs.map(s => '<i class="copy" style="left:' + pc(s) + '%"></i>').join('') + '<i class="' + (c.isControl ? 'copy' : 'case') + '" style="left:' + pc(c.site) + '%"></i></span><span class="num">' + (c.site.atLeast) + ' of ' + c.site.windows + '</span></button>'; }).join('');
    $('rankList').querySelectorAll('button').forEach(b => b.addEventListener('click', () => setCase(b.dataset.case)));
    const q = x => x === undefined ? '–' : x.toFixed(2), p = x => x < .001 ? '<0.001' : x.toFixed(3);
    $('allTests').innerHTML = tests.comparisons.map(c => '<tr><td>' + safe(c.label) + '</td><td>' + c.residues + '</td><td>' + fmt(c.median) + '°</td><td>' + p(c.mapFromStart.p) + '</td><td>' + p(c.map.p) + '</td><td>' + q(c.map.q) + '</td><td>' + c.map.hits + ' of ' + c.map.testable + '</td><td>' + c.site.atLeast + ' of ' + c.site.windows + '</td><td>' + q(c.site.q) + '</td><td>' + fmt(100 * c.chain.turnShare, 0) + '%</td></tr>').join('');
    const seen = new Set(); $('copyTests').innerHTML = Object.entries(tests.controls).filter(([id]) => { const [e, x] = id.split(':'), key = e + [...x.split('-')].sort().join(); return !seen.has(key) && seen.add(key); }).map(([, c]) => '<tr><td>' + safe(c.label.replace(' (sibling crystal)', '')) + '</td><td>' + c.residues + '</td><td>' + fmt(c.median) + '°</td><td>' + p(c.map.p) + '</td><td>' + c.site.atLeast + ' of ' + c.site.windows + '</td><td>' + fmt(100 * c.chain.turnShare, 0) + '%</td></tr>').join('');
  }
  function setCase(i) { const s = $('case'); s.value = String(i); s.dispatchEvent(new Event('change')); }
  function drawAll() { if (!st) return; document.querySelectorAll('.field-case').forEach(s => { if (!s.options.length) s.replaceChildren(...st.cases.map((c, i) => new Option(c.label, i))); s.value = String(st.cases.indexOf(st.current)); }); drawVector(); drawChain(); drawDistance(); }
  window.RamaField = { update(s) { st = s; drawAll(); } };

  // Long explanations start folded on a phone and open on a wide screen.
  if (matchMedia('(max-width:620px)').matches) document.querySelectorAll('details.fold').forEach(d => { d.open = false; });
  drawKey();
  document.querySelectorAll('.field-case').forEach(s => s.addEventListener('change', () => setCase(s.value)));
  ['vector-mode', 'vector-bin', 'vector-scale', 'vector-min', 'vector-place', 'vector-colour', 'vector-swap'].forEach(id => $(id).addEventListener('change', () => st && drawVector()));
  $('vector-control').addEventListener('change', () => st && drawAll());
  $('vector-redraw').addEventListener('click', () => { chanceSeed++; if (st) drawVector(); });
  let last = innerWidth, timer; addEventListener('resize', () => { if (innerWidth === last) return; last = innerWidth; clearTimeout(timer); timer = setTimeout(drawAll, 120); });
  fetch('ramachandran-field-tests.json').then(r => { if (!r.ok) throw Error(r.status); return r.json(); }).then(j => { tests = j; fillTables(); }).catch(e => { $('rankList').textContent = 'The table of results could not load: ' + e.message; });
})();
