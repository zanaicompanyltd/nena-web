/* Nena core: sign features, matching, automatic start/stop, and Swahili text rules.
   No camera and no page code here, so everything in this file can be tested with Node (tests/core.test.js).
   The numbers must stay equal to tools/sign.py, which prepares signs.json. */
(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make();
  else root.NenaCore = make();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const FPS = 12;

  /* ---------- small helpers ---------- */
  const hyp = Math.hypot;
  function percentile(list, p) {
    const a = Array.from(list).sort((x, y) => x - y), k = (a.length - 1) * p / 100, i = Math.floor(k);
    return a[i] + ((a[i + 1] === undefined ? a[i] : a[i + 1]) - a[i]) * (k - i);
  }
  const median = (list) => percentile(list, 50);

  /* A frame is {t: seconds, P: [33 x [x,y,z]], L: [21 x [x,y,z]] or null, R: same}.
     x and z are already multiplied by width/height, so one unit is the picture height. */
  function resample(frames) {
    const n = frames.length, t0 = frames[0].t, T = frames[n - 1].t - t0;
    const m = Math.max(4, Math.round(T * FPS) + 1), out = [];
    let i = 0;
    const mix = (A, B, f) => {
      if (A && B) return A.map((p, k) => [p[0] * (1 - f) + B[k][0] * f, p[1] * (1 - f) + B[k][1] * f, p[2] * (1 - f) + B[k][2] * f]);
      return A || B || null;
    };
    for (let k = 0; k < m; k++) {
      const t = t0 + T * k / (m - 1);
      while (i < n - 2 && frames[i + 1].t <= t) i++;
      const a = frames[i], b = frames[Math.min(i + 1, n - 1)], span = b.t - a.t;
      const f = span > 0 ? Math.min(1, Math.max(0, (t - a.t) / span)) : 0;
      out.push({ P: mix(a.P, b.P, f), L: mix(a.L, b.L, f), R: mix(a.R, b.R, f) });
    }
    return out;
  }
  /* fill missing hands between the frames where the hand was seen */
  function fillHand(list) {
    const seen = list.map((h) => !!h), idx = [];
    seen.forEach((s, i) => { if (s) idx.push(i); });
    if (!idx.length) return { seen, H: null };
    const H = list.map((h, i) => {
      if (h) return h;
      let b = idx.findIndex((k) => k > i);
      if (b < 0) return list[idx[idx.length - 1]];
      if (b === 0) return list[idx[0]];
      const i0 = idx[b - 1], i1 = idx[b], f = (i - i0) / (i1 - i0);
      return list[i0].map((p, k) => p.map((v, c) => v * (1 - f) + list[i1][k][c] * f));
    });
    return { seen, H };
  }
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const len3 = (a) => hyp(a[0], a[1], a[2]);
  const CHAINS = [[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12], [13, 14, 15, 16], [17, 18, 19, 20]];
  function handShape(h) {
    const w = h[0], palm = len3(sub(h[9], w)) + 1e-6;
    const ext = CHAINS.map((c) => {
      let seg = 1e-6;
      for (let k = 0; k < 3; k++) seg += len3(sub(h[c[k + 1]], h[c[k]]));
      return len3(sub(h[c[3]], h[c[0]])) / seg;
    });
    const pin = [len3(sub(h[4], h[8])) / palm, len3(sub(h[8], h[12])) / palm].map((v) => Math.min(2.5, Math.max(0, v)));
    const a = sub(h[5], w), b = sub(h[17], w);
    let n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const nl = len3(n) + 1e-6; n = n.map((v) => v / nl);
    let d = sub(h[9], w); const dl = len3(d) + 1e-6; d = d.map((v) => v / dl);
    return { ext, pin, n, d };
  }

  /* One row per moment, 34 numbers: left hand (17) then right hand (17):
     wrist x y | finger tips from the mouth x y | stretch of 5 fingers | 2 pinch distances | palm direction | pointing direction */
  function features(frames) {
    const F = resample(frames), T = F.length;
    const sh = F.map((f) => [(f.P[11][0] + f.P[12][0]) / 2, (f.P[11][1] + f.P[12][1]) / 2]);
    const sw = percentile(F.map((f) => hyp(f.P[11][0] - f.P[12][0], f.P[11][1] - f.P[12][1])), 80) + 1e-6;
    const rows = F.map(() => new Float64Array(34)), info = { sw, seen: {} };
    [['L', 15], ['R', 16]].forEach(([side, wr], s) => {
      const { seen, H } = fillHand(F.map((f) => f[side]));
      info.seen[side] = seen.filter(Boolean).length / T;
      for (let i = 0; i < T; i++) {
        const h = H ? H[i] : Array(21).fill(F[i].P[wr]), sp = handShape(h);
        const w = seen[i] ? h[0] : F[i].P[wr];
        const face = [(F[i].P[9][0] + F[i].P[10][0]) / 2, (F[i].P[9][1] + F[i].P[10][1]) / 2];
        const tip = seen[i] ? [(h[8][0] + h[12][0]) / 2, (h[8][1] + h[12][1]) / 2] : w;
        rows[i].set([(w[0] - sh[i][0]) / sw, (w[1] - sh[i][1]) / sw, (tip[0] - face[0]) / sw, (tip[1] - face[1]) / sw, ...sp.ext, ...sp.pin, ...sp.n, ...sp.d], s * 17);
      }
    });
    return { rows, info };
  }
  const gradient = (v, i) => i === 0 ? v(1) - v(0) : v(i + 1) === undefined ? v(i) - v(i - 1) : (v(i + 1) - v(i - 1)) / 2;
  function activeSpan(rows) {
    const T = rows.length, act = Array(T).fill(false);
    for (const o of [0, 17]) for (let i = 0; i < T; i++) {
      const gx = gradient((k) => rows[k] && rows[k][o], i), gy = gradient((k) => rows[k] && rows[k][o + 1], i), y = rows[i][o + 1];
      if (y < 1.15 && (hyp(gx, gy) > 0.035 || y < 0.85)) act[i] = true;
    }
    const idx = act.map((a, i) => a ? i : -1).filter((i) => i >= 0);
    if (idx.length < 4) return [0, T];
    return [Math.max(0, idx[0] - 1), Math.min(T, idx[idx.length - 1] + 2)];
  }
  function usage(rows, side) {
    const o = side === 'L' ? 0 : 17, X = rows.map((r) => r[o]), Y = rows.map((r) => r[o + 1]);
    const travel = Math.max(...X) - Math.min(...X) + Math.max(...Y) - Math.min(...Y);
    const high = Math.min(1, Math.max(0, (1.25 - percentile(Y, 20)) / 0.5));
    return Math.min(1, Math.max(0, Math.min(travel / 0.8, 1) * 0.6 + high * 0.6));
  }
  function prepare(frames) {
    const { rows, info } = features(frames), [a, b] = activeSpan(rows), cut = rows.slice(a, b);
    return { rows: cut, u: [usage(cut, 'L'), usage(cut, 'R')], info };
  }
  /* the same movement made by a left-handed person */
  function mirror(q) {
    return {
      u: [q.u[1], q.u[0]], info: q.info,
      rows: q.rows.map((r) => {
        const m = new Float64Array(34);
        for (const [from, to] of [[0, 17], [17, 0]]) {
          for (let k = 0; k < 17; k++) m[to + k] = r[from + k];
          for (const k of [0, 2, 12, 13, 14]) m[to + k] *= -1; // x of wrist, tip and pointing; y and z of the palm normal
        }
        return m;
      })
    };
  }
  const WEIGHT = [1.6, 1.6, 1, 1, .9, .9, .9, .9, .9, .35, .35, .45, .45, .45, .6, .6, .6];
  function frameCost(a, b, o) {
    let c = 0;
    for (let k = 0; k < 17; k++) { const d = a[o + k] - b[o + k]; c += WEIGHT[k] * d * d; }
    return Math.sqrt(c);
  }
  /* dynamic time warping: the same sign may be made faster or slower */
  function dtw(A, B, wl, wr, limit) {
    const n = A.length, m = B.length, r = Math.max(Math.trunc(.35 * Math.max(n, m)), Math.abs(n - m) + 2);
    let D = new Float64Array(m + 1).fill(Infinity), K = new Int32Array(m + 1); D[0] = 0;
    for (let i = 1; i <= n; i++) {
      const E = new Float64Array(m + 1).fill(Infinity), J = new Int32Array(m + 1), jc = i * m / n;
      for (let j = Math.max(1, Math.trunc(jc - r)); j <= Math.min(m, Math.trunc(jc + r)); j++) {
        let b = D[j - 1], k = K[j - 1];
        if (D[j] < b || (D[j] === b && K[j] < k)) { b = D[j]; k = K[j]; }
        if (E[j - 1] < b || (E[j - 1] === b && J[j - 1] < k)) { b = E[j - 1]; k = J[j - 1]; }
        E[j] = b + wl * frameCost(A[i - 1], B[j - 1], 0) + wr * frameCost(A[i - 1], B[j - 1], 17); J[j] = k + 1;
      }
      D = E; K = J;
    }
    return D[m] / Math.max(K[m], 1);
  }
  function distance(q, tpl) {
    const a = .12 + .88 * tpl.u[0], b = .12 + .88 * tpl.u[1];
    return dtw(q.rows, tpl.rows, a / (a + b), b / (a + b)) + .35 * (Math.abs(tpl.u[0] - q.u[0]) + Math.abs(tpl.u[1] - q.u[1]));
  }

  /* Knows the signs and learns from people.
     Every example carries a score. A right answer is a reward (+1) for the example that gave it, a wrong answer a penalty (-1.5):
     examples with a good score count as closer, examples with a bad score as further away. The person's own movement is kept as a new example. */
  const pull = (w) => 1 - .22 * Math.tanh((w || 0) / 2), KEEP = 10;
  class Recognizer {
    constructor(data) { this.signs = []; this.byId = new Map(); this.care = {}; for (const s of data.signs) this.addSign(s); }
    addSign(s) {
      const old = this.byId.get(s.id), sign = old || { id: s.id, sw: s.sw, g: s.g, tpls: [] };
      if (!old) { this.signs.push(sign); this.byId.set(s.id, sign); }
      if (s.f) sign.tpls.push({ ...Recognizer.unpack(s.f, s.u, s.n), key: s.id + '#0', w: 0 });
      (s.x || []).forEach((e, i) => sign.tpls.push({ ...Recognizer.unpack(e.f, e.u, e.n), key: s.id + '#' + (i + 1), w: e.w || 0 }));
      return sign;
    }
    removeSign(id) { this.signs = this.signs.filter((s) => s.id !== id); this.byId.delete(id); }
    static unpack(flat, u, n) {
      const w = flat.length / n, rows = [];
      for (let i = 0; i < n; i++) rows.push(Float64Array.from(flat.slice(i * w, (i + 1) * w), (v) => v / 100));
      return { rows, u };
    }
    static pack(q) { return { u: q.u.map((v) => Math.round(v * 100) / 100), n: q.rows.length, f: q.rows.flatMap((r) => Array.from(r, (v) => Math.round(v * 100))) }; }
    /* a new example made by this person, kept on this phone */
    teach(id, packed, key, w) { const s = this.byId.get(id); if (s) s.tpls.push({ ...Recognizer.unpack(packed.f, packed.u, packed.n), own: true, key: key || id + '@' + s.tpls.length, w: w || 0 }); }
    forget() { for (const s of this.signs) { s.tpls = s.tpls.filter((t) => !t.own); s.tpls.forEach((t) => { if (!t.own) t.w = 0; }); } this.care = {}; }
    score(key, add) { for (const s of this.signs) for (const t of s.tpls) if (t.key === key) { t.w = Math.max(-4, Math.min(4, (t.w || 0) + add)); return t.w; } return 0; }
    classify(frames) { return this.match(Array.isArray(frames) ? prepare(frames) : frames); }
    match(q) {
      const m = mirror(q);
      const list = this.signs.filter((s) => s.tpls.length).map((s) => {
        let d = Infinity, raw = Infinity, tpl = null;
        for (const t of s.tpls) { const r = Math.min(distance(q, t), t.own ? Infinity : distance(m, t) + .05), e = r * pull(t.w); raw = Math.min(raw, r); if (e < d) { d = e; tpl = t; } }
        return { id: s.id, sw: s.sw, d, raw, key: tpl && tpl.key };
      }).sort((a, b) => a.d - b.d);
      const gap = list[1] ? list[1].d - list[0].d : 1, care = this.care[list[0].id] || 0;
      /* sure = close enough, and clearly closer than the next sign; after a wrong answer the app is more careful with that sign */
      const sure = list[0].d < .62 ? gap > .06 + care : list[0].d < .85 ? gap > .14 + care : list[0].d < 1 ? gap > .28 + care : false;
      return { list, best: list[0], gap, sure, query: q, frames: q.rows.length };
    }
    /* the person says which sign it really was; returns what changed, so that it can be stored and undone */
    learn(result, id, key) {
      const best = result.best, right = best.id === id, mine = result.list.find((x) => x.id === id), done = { id, right, scores: [], care: null, add: null };
      const give = (k, v) => { if (k) { this.score(k, v); done.scores.push([k, v]); } }, setCare = (sid, v) => { done.care = [sid, this.care[sid] || 0]; this.care[sid] = Math.max(0, Math.min(.35, v)); };
      if (right) { give(best.key, 1); setCare(id, (this.care[id] || 0) - .03); }
      else { give(best.key, -1.5); if (mine) give(mine.key, .5); if (result.sure) setCare(best.id, (this.care[best.id] || 0) + .1); }
      if (!mine || mine.raw > .16) { // the movement brings something new
        const s = this.byId.get(id), own = s.tpls.filter((t) => t.own); let out = null;
        if (own.length >= KEEP) { out = own.reduce((a, b) => ((b.w || 0) < (a.w || 0) ? b : a)); s.tpls.splice(s.tpls.indexOf(out), 1); done.out = out.key; }
        const packed = Recognizer.pack(result.query); this.teach(id, packed, key, right ? 0 : .5); done.add = { key: s.tpls[s.tpls.length - 1].key, ...packed, w: right ? 0 : .5 };
      }
      return done;
    }
    undo(done) { done.scores.forEach(([k, v]) => this.score(k, -v)); if (done.care) this.care[done.care[0]] = done.care[1]; if (done.add) { const s = this.byId.get(done.id); if (s) s.tpls = s.tpls.filter((t) => t.key !== done.add.key); } }
    /* how close two movements are, for "make the sign three times" */
    static apart(a, b) { return (distance(a, b) + distance(b, a)) / 2; }
  }

  /* thumb up = yes, thumb down = no; the other four fingers are closed */
  function thumb(f) {
    for (const h of [f.R, f.L]) {
      if (!h) continue; const palm = hyp(h[9][0] - h[0][0], h[9][1] - h[0][1], h[9][2] - h[0][2]) + 1e-6, e = handShape(h).ext;
      if ((e[1] + e[2] + e[3] + e[4]) / 4 > .8 || e[0] < .8) continue;
      const rest = h.filter((_, i) => i < 1 || i > 4).map((q) => q[1]), y = h[4][1];
      if (y < Math.min(...rest) - .22 * palm && h[4][1] < h[2][1]) return 'up';
      if (y > Math.max(...rest) + .22 * palm && h[4][1] > h[2][1]) return 'down';
    }
    return null;
  }

  /* The movement of a person for the drawn figure (the same numbers as tools/add_sign.py): 57 points, 15 pictures a second */
  const BODY = [0, 2, 5, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 23, 24];
  function figure(frames) {
    const { rows } = features(frames), [a, b] = activeSpan(rows), t0 = frames[0].t, T = frames[frames.length - 1].t, from = t0 + Math.max(0, a - 1) / FPS, to = Math.min(T, t0 + b / FPS);
    const n = Math.max(3, Math.round((to - from) * 15) + 1), hands = {}; for (const s of ['L', 'R']) hands[s] = fillHand(frames.map((f) => f[s]));
    const width = percentile(frames.map((f) => hyp(f.P[11][0] - f.P[12][0], f.P[11][1] - f.P[12][1])), 80) + 1e-6, bx = median(frames.map((f) => (f.P[11][0] + f.P[12][0]) / 2)), by = median(frames.map((f) => (f.P[11][1] + f.P[12][1]) / 2));
    const all = frames.map((f, i) => {
      const P = f.P.map((p) => p.slice(0, 2)), H = [['L', 15], ['R', 16]].map(([s, w]) => {
        const { seen, H: h } = hands[s]; if (!h) return Array(21).fill(P[w]);
        const dx = seen[i] ? 0 : P[w][0] - h[i][0][0], dy = seen[i] ? 0 : P[w][1] - h[i][0][1]; const q = h[i].map((p) => [p[0] + dx, p[1] + dy]); P[w] = q[0]; return q;
      });
      return [...BODY.map((k) => P[k]), ...H[0], ...H[1]].flat();
    });
    const smooth = all.map((v, i) => { const p = all[Math.max(0, i - 1)], q = all[Math.min(all.length - 1, i + 1)]; return v.map((x, k) => (p[k] + 2 * x + q[k]) / 4); }), out = []; let i = 0;
    for (let k = 0; k < n; k++) {
      const t = from + (to - from) * k / (n - 1); while (i < frames.length - 2 && frames[i + 1].t <= t) i++;
      const A = smooth[i], B = smooth[Math.min(i + 1, smooth.length - 1)], span = frames[Math.min(i + 1, frames.length - 1)].t - frames[i].t, f = span > 0 ? Math.min(1, Math.max(0, (t - frames[i].t) / span)) : 0;
      for (let c = 0; c < A.length; c++) out.push(Math.round(Math.max(-600, Math.min(600, (A[c] + (B[c] - A[c]) * f - (c % 2 ? by : bx)) / width * 100))));
    }
    return { m: n, a: out };
  }

  /* Finds the beginning and the end of one sign in the live picture, so that both hands stay free. */
  class Segmenter {
    constructor(o) { this.o = Object.assign({ up: 1.0, rest: 1.15, still: .9, down: .25, max: 5, min: .45 }, o); this.reset(); }
    reset() { this.buf = []; this.on = false; this.held = false; this.after = false; this.upSince = null; this.downSince = null; this.moveAt = 0; this.last = null; }
    push(f) {
      const P = f.P, sw = hyp(P[11][0] - P[12][0], P[11][1] - P[12][1]) + 1e-6, sy = (P[11][1] + P[12][1]) / 2, sx = (P[11][0] + P[12][0]) / 2;
      const pos = [['L', 15], ['R', 16]].map(([s, w]) => { const p = f[s] ? f[s][0] : P[w]; return [(p[0] - sx) / sw, (p[1] - sy) / sw]; });
      const dt = this.last ? Math.max(.02, f.t - this.last.t) : .1;
      const speed = this.last ? Math.max(...pos.map((p, i) => hyp(p[0] - this.last.pos[i][0], p[1] - this.last.pos[i][1]))) / dt : 0;
      this.last = { t: f.t, pos };
      const y = Math.min(pos[0][1], pos[1][1]), isUp = y < this.o.up || (y < this.o.rest && speed > .9), isDown = y > this.o.rest;
      this.buf.push(f);
      if (!this.on) {
        while (this.buf.length > 1 && f.t - this.buf[0].t > .5) this.buf.shift();
        if (isDown) this.held = false;
        if (!isUp) { this.upSince = null; return null; }
        if (this.upSince === null) this.upSince = f.t;
        if (f.t - this.upSince < .08 && speed < 1.2) return null;
        if (this.held && speed < .9) return null;                 // hands still up after a sign that ended by standing still
        this.after = !!this.held; this.held = false;
        this.on = true; this.start = f.t; this.moveAt = f.t; this.downSince = null;
        return { type: 'start' };
      }
      if (speed > .55) this.moveAt = f.t;
      if (isDown) { if (this.downSince === null) this.downSince = f.t; } else this.downSince = null;
      const dur = f.t - this.start;
      const down = this.downSince !== null && f.t - this.downSince >= this.o.down;
      const end = down || (dur > .5 && f.t - this.moveAt >= this.o.still) || dur >= this.o.max;
      if (!end) return null;
      this.held = !down;
      // only lowering the hands after a sign is not a new sign
      if (down && this.after && dur < 1.1) { this.buf = [f]; this.on = false; this.upSince = null; this.downSince = null; return { type: 'lowered' }; }
      const frames = this.buf; this.buf = [f]; this.on = false; this.upSince = null; this.downSince = null;
      return dur < this.o.min || frames.length < 5 ? { type: 'short' } : { type: 'end', frames };
    }
  }

  /* ---------- Swahili: from words to signs ---------- */
  const PRON = ['mimi', 'wewe', 'yeye', 'sisi', 'nyinyi', 'wao'];
  const VERBS = [['la', 'kula', 1], ['nywa', 'kunywa', 1], ['lala', 'kulala'], ['soma', 'kusoma'], ['andika', 'kuandika'], ['tembea', 'kutembea'], ['kimbia', 'kukimbia'], ['fanya', 'kufanya_kazi'], ['cheza', 'kucheza'], ['imba', 'kuimba'], ['ona', 'kuona'], ['sikia', 'kusikia'], ['nunua', 'kununua'], ['uza', 'kuuza'], ['penda', 'kupenda'], ['saidia', 'kusaidia'], ['jifunza', 'kujifunza']];
  const NOUNS = {
    habari: 'habari', nzuri: 'nzuri mzuri zuri mazuri wazuri vizuri kizuri pazuri njema', mbaya: 'mbaya baya mabaya wabaya vibaya kibaya', asante: 'asante ahsante asanteni ahsanteni shukrani shukran',
    maji: 'maji', tafadhali_au_samahani: 'tafadhali samahani samahanini', chakula: 'chakula vyakula', kwaheri: 'kwaheri kwaherini', kufanya_kazi: 'kazi', usafiri: 'usafiri',
    mama: 'mama', baba: 'baba', familia: 'familia', vipi: 'vipi', kwanini: 'kwanini', lini: 'lini', wapi: 'wapi', nini: 'nini',
    mimi: 'mimi niko', wewe: 'wewe uko', yeye: 'yeye yuko', sisi: 'sisi tuko', nyinyi: 'nyinyi ninyi mko', wao: 'wao',
    babu: 'babu', bibi: 'bibi nyanya', dada: 'dada', kaka: 'kaka', mjomba: 'mjomba', shangazi: 'shangazi', mke: 'mke wake_', mume: 'mume waume', mtoto: 'mtoto watoto', rafiki: 'rafiki marafiki',
    mwanafunzi: 'mwanafunzi wanafunzi', mwalimu: 'mwalimu walimu', daktari: 'daktari madaktari', muuguzi: 'muuguzi wauguzi nesi', dereva: 'dereva madereva', polisi: 'polisi', mkuu: 'mkuu wakuu', mfanyakazi: 'mfanyakazi wafanyakazi', mgeni: 'mgeni wageni'
  };
  const PHRASES = [[['jina', 'langu'], ['jina_langu']], [['kwa', 'nini'], ['kwanini']], [['kwa', 'heri'], ['kwaheri']]];
  const PEOPLE = new Set('mama baba babu bibi dada kaka mjomba shangazi mke mume mtoto rafiki mwanafunzi mwalimu daktari muuguzi dereva polisi mkuu mfanyakazi mgeni familia'.split(' '));
  const LITTLE = new Set('na ya wa la za cha vya pa kwa ni je kwenye katika hii hiyo hizo hizi ile zile hili hilo hiki hicho huyu huyo hawa hao huu huo hapa hapo pale kama pia tu sana basi kisha halafu ndio au a e i o u'.split(' '));
  const NO = new Set('si hapana sio siyo hakuna usi'.split(' '));

  function buildForms() {
    const map = new Map();
    const add = (w, signs, neg) => { if (!map.has(w)) map.set(w, { signs, neg: !!neg }); };
    for (const [id, forms] of Object.entries(NOUNS)) for (const w of forms.split(' ')) if (!w.endsWith('_')) add(w, [id]);
    const vowel = (s) => 'aeiou'.includes(s[0]), e = (s) => s.replace(/a$/, 'e'), i = (s) => s.replace(/a$/, 'i');
    const S = ['ni', 'u', 'a', 'tu', 'm', 'wa'], N = ['si', 'hu', 'ha', 'hatu', 'ham', 'hawa'];
    // object markers that stand for a person, and the ones for things
    const O = [['ni', 0], ['ku', 1], ['m', 2], ['mu', 2], ['mw', 2], ['tu', 3], ['wa', 5]], OT = ['u', 'i', 'ki', 'vi', 'li', 'ya', 'zi'];
    for (const [stem, id, mono] of VERBS) {
      const ku = mono ? 'ku' : '';
      add('ku' + stem, [id]); if (stem === 'fanya') continue;
      if (!mono) { add(stem, [id]); add(e(stem) + 'ni', [id]); } else add('ku' + e(stem) + 'ni', [id]);
      add('hu' + stem, [id]);
    }
    for (const [stem, id, mono] of VERBS) {
      const ku = mono ? 'ku' : '';
      const objs = [['', null], ...OT.map((o) => [o, null])];
      for (const [o, p] of O) {
        if (o === 'm' && vowel(stem)) continue;
        if (o === 'mw' && !vowel(stem)) continue;
        objs.push([o, PRON[p]]);
      }
      S.forEach((s, k) => {
        for (const [o, who] of objs) {
          if (who === PRON[k] && k !== 2 && k !== 5) continue;
          const signs = [PRON[k], id].concat(who ? [who] : []), body = o + (o ? '' : ku) + stem;
          for (const t of ['na', 'li', 'ta', 'me', 'nge', 'ngali', 'mesha']) add(s + t + body, signs);
          add(s + 'ki' + o + stem, signs);
          if (k === 0) add('na' + body, signs);                                    // spoken: nakula, nasoma
          const ss = s === 'm' && vowel(o + stem) ? 'mw' : s;
          if (!(mono && !o && stem === 'la' && k !== 3)) add(ss + o + e(stem), signs); // subjunctive; "nile, ule, ale, wale" mean other things
          add(s + 'si' + o + e(stem), signs, true);
          const n = N[k];
          if (!(stem === 'la' && !o && k === 2)) add(n + o + i(stem), signs, true); // "hali" also means condition
          add(n + 'ku' + o + stem, signs, true); add(n + 'ja' + o + stem, signs, true); add(n + 'ja' + body, signs, true); add(n + 'ta' + body, signs, true);
        }
      });
    }
    // help me, help us: said to another person
    for (const [w, who] of [['nisaidie', 'mimi'], ['nisaidieni', 'mimi'], ['tusaidie', 'sisi'], ['tusaidieni', 'sisi']]) map.set(w, { signs: ['kusaidia', who], neg: false });
    ['nina', 'una', 'ana', 'tuna', 'mna', 'wana'].forEach((w, k) => map.set(w, { signs: [PRON[k]], neg: false, part: true }));
    ['sina', 'huna', 'hana', 'hatuna', 'hamna', 'hawana'].forEach((w, k) => map.set(w, { signs: [PRON[k]], neg: true, part: true }));
    return map;
  }
  const FORMS = buildForms();

  /* new signs bring their own words: signs.json may hold  "w": ["hapana", "la"] */
  /* a file from another phone is only accepted if every part of it has the right form */
  const nums = (a, n) => Array.isArray(a) && a.length === n && a.every((v) => Number.isFinite(v) && Math.abs(v) < 5000);
  const goodExample = (x) => !!x && typeof x.id === 'string' && x.n > 3 && x.n < 200 && nums(x.f, x.n * 34) && nums(x.u, 2);
  const goodSign = (s) => !!s && /^[a-z0-9_']{1,40}$/.test(s.id) && typeof s.sw === 'string' && s.sw.length > 0 && s.sw.length < 60 && s.m > 2 && s.m < 200 && nums(s.a, s.m * 114);

  const LEARNED = []; // words that were added on this phone, so that they can be taken away again
  function learn(signs) {
    for (const s of signs) for (const w of s.w || []) {
      const p = w.toLowerCase().split(/\s+/).filter(Boolean); if (!p.length) continue;
      if (p.length > 1) { const x = [p, [s.id]]; PHRASES.unshift(x); LEARNED.push({ id: s.id, x }); } else { LEARNED.push({ id: s.id, k: p[0], old: FORMS.get(p[0]) }); FORMS.set(p[0], { signs: [s.id], neg: false }); }
    }
  }
  function unlearn(id) {
    for (let i = LEARNED.length - 1; i >= 0; i--) { const l = LEARNED[i]; if (l.id !== id) continue; LEARNED.splice(i, 1); if (l.x) PHRASES.splice(PHRASES.indexOf(l.x), 1); else if (l.old) FORMS.set(l.k, l.old); else FORMS.delete(l.k); }
  }

  /* "Ninakunywa maji" -> [{w:"Ninakunywa", signs:["mimi","kunywa"]}, {w:"maji", signs:["maji"]}]
     neg: the word says NO, which has no sign yet, so the screen must show it.
     little: a small word that needs no sign.  none: there is no sign for it yet. */
  function toSigns(text) {
    const words = text.replace(/[’`]/g, "'").split(/\s+/).map((w) => w.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '')).filter(Boolean);
    const low = words.map((w) => w.toLowerCase()), out = [];
    let lastPerson = null, pendingNo = false;
    for (let k = 0; k < words.length; k++) {
      const ph = PHRASES.find(([p]) => p.every((x, j) => low[k + j] === x));
      let item;
      if (ph) { item = { w: words.slice(k, k + ph[0].length).join(' '), signs: ph[1].slice() }; k += ph[0].length - 1; }
      else if (NO.has(low[k]) && !FORMS.has(low[k])) { item = { w: words[k], signs: [], neg: true, no: true }; }
      else {
        const f = FORMS.get(low[k]);
        if (f) {
          item = { w: words[k], signs: f.signs.slice() };
          if (f.neg) item.neg = true;
          if (f.part) item.part = true;
          if (item.signs.includes('kufanya_kazi') && low[k] !== 'kazi' && low[k + 1] === 'kazi') { item.w += ' ' + words[k + 1]; k++; }
          else if (item.signs.includes('kufanya_kazi') && low[k].endsWith('fanya') ) item.part = true; // "do" without "work"
          // the person is already named: "Mama anakula" = mama, kula
          if (item.signs.length > 1 && PRON.includes(item.signs[0]) && lastPerson && (item.signs[0] === lastPerson || (PEOPLE.has(lastPerson) && ['yeye', 'wao'].includes(item.signs[0])))) item.signs.shift();
        } else if (LITTLE.has(low[k])) item = { w: words[k], signs: [], little: true };
        else item = { w: words[k], signs: [], none: true };
      }
      if (pendingNo && !item.little && item.signs.length) { item.neg = true; pendingNo = false; }
      if (item.no) pendingNo = low[k] === 'si' || low[k] === 'sio' || low[k] === 'siyo';
      const person = item.signs.find((s) => PRON.includes(s) || PEOPLE.has(s));
      if (person) lastPerson = item.signs.length === 1 ? person : lastPerson && item.signs[0] !== person ? lastPerson : person;
      out.push(item);
    }
    return out;
  }

  /* ---------- Swahili: from signs to a sentence that can be spoken ---------- */
  const STEM = Object.fromEntries(VERBS.map(([s, id, m]) => [id, { s: id === 'kufanya_kazi' ? 'fanya kazi' : s, m }]));
  const SUBJ = { mimi: 'ni', wewe: 'u', yeye: 'a', sisi: 'tu', nyinyi: 'm', wao: 'wa', familia: 'i' };
  const OBJ = { mimi: 'ni', wewe: 'ku', yeye: 'm', sisi: 'tu', nyinyi: 'wa', wao: 'wa' };
  const PLACE = { mimi: 'Niko', wewe: 'Uko', yeye: 'Yuko', sisi: 'Tuko', nyinyi: 'Mko', wao: 'Wako', maji: 'Maji yako', chakula: 'Chakula kiko', usafiri: 'Usafiri uko', familia: 'Familia iko' };
  const MANY = { mwanafunzi: 'wanafunzi', mwalimu: 'walimu', daktari: 'madaktari', muuguzi: 'wauguzi', dereva: 'madereva', mkuu: 'wakuu', mfanyakazi: 'wafanyakazi', mgeni: 'wageni', rafiki: 'marafiki', mtoto: 'watoto' };
  const TAKES = new Set(['kupenda', 'kusaidia', 'kuona', 'kusikia']), ASK = new Set(['nini', 'lini', 'wapi', 'kwanini', 'vipi']);
  function sentence(ids) {
    const word = (id) => id.replace(/_/g, ' ');
    const out = []; let ask = false;
    for (let i = 0; i < ids.length; i++) {
      const a = ids[i], b = ids[i + 1], c = ids[i + 2];
      if (ASK.has(a)) ask = true;
      if ((SUBJ[a] || PEOPLE.has(a)) && STEM[b]) {
        const v = STEM[b], isPron = PRON.includes(a);
        let o = '', extra = [];
        if (TAKES.has(b) && c && c !== a && !STEM[ids[i + 3]]) {
          if (OBJ[c]) { o = OBJ[c]; i++; if (c === 'nyinyi') extra = ['nyinyi']; }
          else if (PEOPLE.has(c) && c !== 'familia') { o = 'm'; extra = [c]; i++; }
        }
        if (o === 'm' && 'aeiou'.includes(v.s[0])) o = 'mw';
        if (!isPron) out.push(a);
        out.push((SUBJ[a] || 'a') + 'na' + o + (v.m && !o ? 'ku' : '') + v.s, ...extra); i++;
      } else if (b === 'wapi' && (PLACE[a] || PEOPLE.has(a))) { out.push(PLACE[a] || a + ' yuko', 'wapi'); ask = true; i++; }
      else if (PRON.includes(a) && PEOPLE.has(b) && b !== 'familia') { out.push(a, 'ni', ['sisi', 'nyinyi', 'wao'].includes(a) ? MANY[b] || b : b); i++; }
      else if (a === 'tafadhali_au_samahani') out.push(b ? 'tafadhali,' : 'samahani');
      else out.push(word(a));
    }
    if (!out.length) return '';
    let s = out.map((w, i) => i ? w.replace(/^[A-Z]/, (x) => x.toLowerCase()) : w).join(' ');
    s = s[0].toUpperCase() + s.slice(1);
    if (ids.length === 1 && ids[0] === 'habari') ask = true;
    return s + (ask ? '?' : ids[ids.length - 1] === 'jina_langu' ? '' : '.');
  }

  return { FPS, Recognizer, Segmenter, figure, thumb, features, prepare, mirror, distance, resample, activeSpan, usage, percentile, median, toSigns, sentence, learn, unlearn, goodExample, goodSign, PRON, PEOPLE, FORMS };
});
