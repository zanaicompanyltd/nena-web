/* Nena figure: draws the recorded movement of a sign (only points, no video, no face of a real person),
   and a mouth that says the Swahili word. */
(function (root) {
  'use strict';
  const L0 = 15, R0 = 36, N = 57;
  const FINGERS = [[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12], [13, 14, 15, 16], [17, 18, 19, 20]];
  const C = { skin: '#9a6644', dark: '#3b2013', palm: '#b07a56', shirt: '#7cc8e6', shirt2: '#4ea9cf', hair: '#1d1512', white: '#fff', pants: '#24506b' };

  /* ---------- the mouth ----------
     Swahili is said the way it is written, so the shapes of the lips come from the spelling.
     o = how open, w = wide (+) or narrow (-), r = round, c = lips closed, t = teeth, u = tongue, b = teeth on the lip */
  const sh = (o, w, r, x) => Object.assign({ o, w, r, c: 0, t: 0, u: 0, b: 0 }, x);
  const SHAPE = {
    a: sh(.95, .1, 0), e: sh(.55, .75, 0, { t: .7 }), i: sh(.26, 1, 0, { t: .9 }), o: sh(.7, -.45, .8), u: sh(.34, -.75, 1),
    closed: sh(0, 0, 0, { c: 1 }), lip: sh(.12, .15, 0, { t: 1, b: 1 }), w: sh(.2, -.85, 1), ch: sh(.24, -.4, .65, { t: 1 }),
    s: sh(.13, .65, 0, { t: 1 }), t: sh(.32, .15, 0, { t: .8, u: 1 }), th: sh(.24, .2, 0, { t: 1, u: 2 }), k: sh(.4, .1, 0), y: sh(.2, .8, 0, { t: .6 })
  };
  const CONS = { m: 'closed', b: 'closed', p: 'closed', f: 'lip', v: 'lip', w: 'w', ch: 'ch', sh: 'ch', j: 'ch', s: 's', z: 's', c: 's', t: 't', d: 't', n: 't', l: 't', r: 't', th: 'th', dh: 'th', k: 'k', g: 'k', h: 'k', q: 'k', x: 's', gh: 'k', kh: 'k', "ng'": 'k', y: 'y', ny: 'y' };
  const isVowel = (g) => 'aeiou'.includes(g);
  const sounds = (word) => String(word).toLowerCase().replace(/[’‘]/g, "'").match(/ng'|ch|sh|th|dh|gh|kh|ny|[a-z]/g) || [];
  /* "chakula" -> cha ku la, "mtoto" -> m to to */
  function syllables(word) {
    const out = []; let cur = [];
    const G = sounds(word);
    G.forEach((g, i) => {
      cur.push(g);
      const next = G[i + 1];
      if (isVowel(g) || !next || (cur.length === 1 && g === 'm' && !isVowel(next) && !['b', 'v', 'w', 'y'].includes(next))) { out.push(cur); cur = []; }
    });
    return out;
  }
  /* keys in time (0..1) for one word */
  function plan(word) {
    const S = syllables(word), keys = [], parts = [];
    S.forEach((syl, n) => syl.forEach((g, i) => {
      const v = isVowel(g), alone = syl.length === 1 && !v, stress = v && n === S.length - 2; // Swahili stresses the syllable before the last
      let shape = SHAPE[v ? g : CONS[g] || 'k'];
      const after = syl.slice(i + 1).find(isVowel);
      if (!v && after && 'kt'.includes(CONS[g]) && 'ou'.includes(after)) shape = { ...shape, w: SHAPE[after].w * .7, r: SHAPE[after].r * .7 };
      parts.push({ shape, len: v ? (stress ? 2.7 : 1.9) : alone ? 1.8 : 1.15, n });
    }));
    const total = parts.reduce((a, p) => a + p.len, 0) + 1; let t = .4;
    keys.push({ t: 0, shape: SHAPE.closed, n: 0 });
    for (const p of parts) { keys.push({ t: (t + p.len * .25) / total, shape: p.shape, n: p.n }, { t: (t + p.len * .75) / total, shape: p.shape, n: p.n }); t += p.len; }
    keys.push({ t: 1, shape: SHAPE.closed, n: Math.max(0, S.length - 1) });
    return { word, keys, syl: S.map((x) => x.join('')), units: total };
  }
  function at(p, x) {
    const K = p.keys; let i = 0; while (i < K.length - 2 && x > K[i + 1].t) i++;
    const a = K[i], b = K[i + 1], f = Math.max(0, Math.min(1, (x - a.t) / Math.max(1e-6, b.t - a.t))), m = {};
    for (const k in a.shape) m[k] = a.shape[k] + (b.shape[k] - a.shape[k]) * f;
    return { shape: m, i: f < .5 ? a.n : b.n, syl: p.syl };
  }
  function lips(g, x, y, half, m) { // one mouth, centre (x, y), half = half of its width when at rest
    const W = half * (1 + .26 * m.w - .3 * m.r), H = half * 1.05 * m.o * (1 - m.c), T = half * (.2 + .12 * m.r), k = .5 + .4 * m.r;
    const hole = (dw, up, down) => { g.beginPath(); g.moveTo(x - W - dw, y); g.bezierCurveTo(x - W * k - dw * .6, y - up, x + W * k + dw * .6, y - up, x + W + dw, y); g.bezierCurveTo(x + W * k + dw * .6, y + down, x - W * k - dw * .6, y + down, x - W - dw, y); g.closePath(); };
    hole(T * .7, H * .62 + T * 1.25, H * .92 + T * 1.45); g.fillStyle = '#8c372f'; g.fill(); g.lineWidth = half * .045; g.strokeStyle = '#3b1410'; g.stroke();
    if (H > half * .04) {
      hole(0, H * .62, H * .92); g.fillStyle = '#2a0b08'; g.fill(); g.save(); g.clip();
      if (m.t > .05) { g.fillStyle = '#fff'; g.fillRect(x - W, y - H * .5, W * 2, Math.min(H * .55, half * .26) * Math.min(1, m.t) + half * .02); }
      if (m.u < .5 && m.o > .3) { g.beginPath(); g.ellipse(x, y + H * .72, W * .6, H * .3, 0, 0, 7); g.fillStyle = '#c4605a'; g.fill(); }
      g.restore();
      if (m.u > .3) { const out = m.u > 1.3; g.beginPath(); g.ellipse(x, y + (out ? H * .02 : -H * .05), W * .42, Math.max(half * .09, H * (out ? .24 : .32)), 0, 0, 7); g.fillStyle = '#d97a70'; g.fill(); g.lineWidth = half * .03; g.strokeStyle = '#7d2b25'; g.stroke(); }
    } else { g.beginPath(); g.moveTo(x - W, y); g.quadraticCurveTo(x, y + half * .06, x + W, y); g.lineWidth = half * .09; g.strokeStyle = '#2a0b08'; g.stroke(); }
    if (m.b > .4) { g.fillStyle = '#fff'; const w = W * .62, h = half * .24; g.beginPath(); g.moveTo(x - w, y - h * .35); g.lineTo(x + w, y - h * .35); g.quadraticCurveTo(x + w * .9, y + h, x, y + h); g.quadraticCurveTo(x - w * .9, y + h, x - w, y - h * .35); g.fill(); g.lineWidth = half * .03; g.strokeStyle = '#7d5a50'; g.stroke(); }
  }
  /* the mouth seen from near, with the syllables under it. (cx, top) = top centre, R = radius */
  function close(g, cx, top, R, m, font, room) {
    const cy = top + R;
    g.save(); g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fillStyle = C.skin; g.fill(); g.clip();
    g.strokeStyle = C.dark; g.lineWidth = R * .045; g.beginPath(); g.moveTo(cx - R * .2, cy - R * .66); g.quadraticCurveTo(cx - R * .3, cy - R * .46, cx - R * .1, cy - R * .47); g.quadraticCurveTo(cx, cy - R * .39, cx + R * .1, cy - R * .47); g.quadraticCurveTo(cx + R * .3, cy - R * .46, cx + R * .2, cy - R * .66); g.stroke();
    lips(g, cx, cy + R * .12, R * .56, m.shape); g.restore();
    g.beginPath(); g.arc(cx, cy, R, 0, 7); g.lineWidth = R * .07; g.strokeStyle = '#fff'; g.stroke();
    let px = R * .42; g.textBaseline = 'middle'; g.textAlign = 'left';
    const set = () => { g.font = `800 ${px}px ${font}`; return m.syl.map((x, i) => g.measureText((i ? '·' : '') + x).width); };
    let widths = set(), sum = widths.reduce((a, b) => a + b, 0); const most = room || R * 2; if (sum > most) { px *= most / sum; widths = set(); sum = widths.reduce((a, b) => a + b, 0); }
    const y = cy + R + px * .75; let x = cx - sum / 2;
    g.beginPath(); if (g.roundRect) g.roundRect(x - px * .3, y - px * .7, sum + px * .6, px * 1.4, px * .5); else g.rect(x - px * .3, y - px * .7, sum + px * .6, px * 1.4); g.fillStyle = 'rgba(255,255,255,.94)'; g.fill();
    m.syl.forEach((s, i) => { g.fillStyle = i === m.i ? '#c2410c' : '#0b2a3a'; g.fillText((i ? '·' : '') + s, x, y); x += widths[i]; });
  }
  /* a small mouth of its own, for a word that Nena says aloud */
  function say(canvas, words) {
    const k = Math.min(3, root.devicePixelRatio || 1), r = canvas.getBoundingClientRect(); if (!r.width) return;
    canvas.width = Math.round(r.width * k); canvas.height = Math.round(r.height * k);
    const g = canvas.getContext('2d'), W = canvas.width, H = canvas.height, R = Math.min(W * .44, H * .36), font = getComputedStyle(canvas).fontFamily;
    const list = words.map(plan), my = (canvas.run = (canvas.run || 0) + 1); let start = null, n = 0;
    const tick = (now) => {
      if (my !== canvas.run) return; if (start === null) start = now;
      const p = list[n], d = Math.max(.6, p.units * .12), x = (now - start) / 1000 / d;
      g.clearRect(0, 0, W, H); close(g, W / 2, R * .08, R, at(p, Math.min(1, x)), font, W * .9);
      if (x >= 1) { if (n + 1 < list.length) { n++; start = now; } else return; }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  class Figure {
    constructor(canvas, data) {
      this.cv = canvas; this.g = canvas.getContext('2d'); this.data = new Map(data.signs.map((s) => [s.id, s])); this.fps = data.figFps;
      this.rest = Float32Array.from(data.rest, (v) => v / 100); this.pose = this.rest.slice(); this.speed = 1; this.run = 0; this.mouth = null; this.zoom = true; this.font = getComputedStyle(canvas).fontFamily;
      this.fit = () => { const r = canvas.getBoundingClientRect(), k = Math.min(3, devicePixelRatio || 1); if (r.width && (canvas.width !== Math.round(r.width * k) || canvas.height !== Math.round(r.height * k))) { canvas.width = Math.round(r.width * k); canvas.height = Math.round(r.height * k); } this.draw(this.pose); };
      if (root.ResizeObserver) { this.ro = new ResizeObserver(this.fit); this.ro.observe(canvas); }
      this.fit();
    }
    frame(id, k) { const a = this.data.get(id).a; return Float32Array.from(a.slice(k * N * 2, (k + 1) * N * 2), (v) => v / 100); }
    add(sign) { this.data.set(sign.id, sign); }
    /* steps: [{ids:['mimi','kunywa'], say:[words the mouth says instead]}], onStep(i) is called when step i begins,
       onWord(word, id) when the mouth begins a word */
    play(steps, onStep, onEnd, onWord) {
      const my = ++this.run, line = [], talk = []; let t = 0, prev = this.pose.slice(); this.mouth = null;
      const add = (from, to, d, step) => { line.push({ t, d, from, to, step }); t += d; };
      steps.forEach((st, i) => {
        st.ids.forEach((id, n) => {
          const s = this.data.get(id); if (!s) return;
          const F = Array.from({ length: s.m }, (_, k) => this.frame(id, k));
          add(prev, F[0], .3, i); line.push({ t, d: (s.m - 1) / this.fps, F, step: i }); t += (s.m - 1) / this.fps;
          const word = (st.say && st.say[n]) || String(s.sw || '').split(' / ')[0];
          if (word) { // the mouth says the word while the hands make the sign
            const p = plan(word), long = (s.m - 1) / this.fps, d = Math.max(p.units * .1, Math.min(p.units * .17, long * .85));
            talk.push({ from: t - long - .1, to: t - long - .1 + d, p, id, word, side: this.freeSide(F) });
          }
          add(F[s.m - 1], F[s.m - 1], Math.max(.18, talk.length ? talk[talk.length - 1].to - t : 0), i); prev = F[s.m - 1];
        });
        if (!st.ids.length) { // no sign for this word yet: the mouth says it, the hands wait
          const word = st.say && st.say[0];
          if (word) { const p = plan(word), d = p.units * .14; talk.push({ from: t + .1, to: t + .1 + d, p, id: null, word, side: 1 }); add(prev, prev, d + .3, i); } else add(prev, prev, .7, i);
        }
      });
      add(prev, this.rest, .4, -1);
      let seen = -2, said = null, clock = 0, last = null;
      const tick = (now) => {
        if (my !== this.run) return;
        if (last !== null) clock += Math.min(.1, (now - last) / 1000) * this.speed; last = now;
        let k = line.findIndex((s) => clock < s.t + s.d); const end = k < 0; if (end) k = line.length - 1;
        const s = line[k], f = s.d ? Math.min(1, (clock - s.t) / s.d) : 1;
        if (s.step !== seen) { seen = s.step; if (seen >= 0 && onStep) onStep(seen); }
        if (s.F) { const x = f * (s.F.length - 1), i = Math.min(s.F.length - 1, Math.floor(x)), j = Math.min(s.F.length - 1, i + 1); this.pose = mix(s.F[i], s.F[j], x - i); }
        else this.pose = mix(s.from, s.to, f * f * (3 - 2 * f));
        const w = end ? null : talk.find((x) => clock >= x.from && clock < x.to);
        this.mouth = w ? Object.assign(at(w.p, (clock - w.from) / (w.to - w.from)), { side: w.side }) : null;
        if (w && w !== said) { said = w; if (onWord) onWord(w.word, w.id); }
        this.draw(this.pose);
        if (end) { if (onEnd) onEnd(); } else requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }
    /* where the large mouth stands: top right, unless the hands of this sign go there, then top left */
    corner(side) {
      const W = this.cv.width, H = this.cv.height, s = Math.min(W / 3.5, H / 3.2), R = Math.min(.44 * s, W * .17, H * .2), x = side > 0 ? W - R - .06 * s : R + .06 * s;
      return { s, R, x, top: .08 * s, bx: (x - W / 2) / s, by: (.08 * s + R - (H - 1.88 * s)) / s, br: R / s };
    }
    freeSide(F) {
      if (!this.cv.width) return 1;
      const hidden = (c) => F.reduce((n, f) => { for (let i = 15; i < N; i++) if (Math.hypot(f[i * 2] - c.bx, f[i * 2 + 1] - c.by) < c.br + .04) return n + 1; return n; }, 0);
      const right = hidden(this.corner(1)); return right && hidden(this.corner(-1)) < right ? -1 : 1;
    }
    stop() { this.run++; this.mouth = null; this.draw(this.pose); }
    draw(p) {
      const { g, cv } = this, W = cv.width, H = cv.height; if (!W) return;
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H);
      const s = Math.min(W / 3.5, H / 3.2); g.setTransform(s, 0, 0, s, W / 2, H - 1.88 * s);
      g.lineCap = g.lineJoin = 'round';
      const P = (i) => [p[i * 2], p[i * 2 + 1]], line = (pts, w, col) => { g.beginPath(); pts.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.lineWidth = w; g.strokeStyle = col; g.stroke(); };
      const lerp = (a, b, f) => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
      const LS = P(7), RS = P(8), LE = P(9), RE = P(10), LH = P(13), RH = P(14), mid = lerp(LS, RS, .5), hip = lerp(LH, RH, .5);
      // neck, body
      const ear = lerp(P(3), P(4), .5), eye = lerp(P(1), P(2), .5), head = [ear[0] * .55 + eye[0] * .45, ear[1] - .05];
      line([[mid[0], mid[1] + .04], [head[0], head[1] + .2]], .25, C.dark); line([[mid[0], mid[1] + .04], [head[0], head[1] + .2]], .21, C.skin);
      const hw = .47, by = Math.max(hip[1], 1.35) + .7;
      g.beginPath(); g.moveTo(RS[0] - .02, RS[1] - .13); g.quadraticCurveTo(mid[0] - .2, mid[1] - .2, mid[0] - .14, mid[1] - .1); g.quadraticCurveTo(mid[0], mid[1] + .08, mid[0] + .14, mid[1] - .1); g.quadraticCurveTo(mid[0] + .2, mid[1] - .2, LS[0] + .02, LS[1] - .13);
      g.quadraticCurveTo(LS[0] + .17, LS[1] - .08, LS[0] + .14, LS[1] + .2); g.lineTo(hip[0] + hw, by); g.lineTo(hip[0] - hw, by); g.lineTo(RS[0] - .14, RS[1] + .2); g.quadraticCurveTo(RS[0] - .17, RS[1] - .08, RS[0] - .02, RS[1] - .13); g.closePath();
      g.fillStyle = C.shirt; g.fill(); g.lineWidth = .025; g.strokeStyle = C.shirt2; g.stroke();
      // head
      const tilt = Math.atan2(P(3)[1] - P(4)[1], P(3)[0] - P(4)[0]), turn = Math.max(-.16, Math.min(.16, (P(0)[0] - ear[0]) * .8)), nod = Math.max(-.08, Math.min(.14, (P(0)[1] - ear[1] - .06) * .8));
      g.save(); g.translate(head[0], head[1]); g.rotate(Math.max(-.6, Math.min(.6, tilt)));
      const oval = (x, y, a, b, col, st) => { g.beginPath(); g.ellipse(x, y, a, b, 0, 0, 7); if (col) { g.fillStyle = col; g.fill(); } if (st) { g.lineWidth = .022; g.strokeStyle = st; g.stroke(); } };
      oval(-.25 - turn * .3, .02, .045, .07, C.skin, C.dark); oval(.25 - turn * .3, .02, .045, .07, C.skin, C.dark);
      oval(0, 0, .25, .33, C.skin, C.dark);
      g.beginPath(); g.ellipse(0, 0, .255, .335, 0, Math.PI * 1.04, Math.PI * 1.96); g.quadraticCurveTo(turn * .5, -.17 + nod * .4, -.246, -.06); g.closePath(); g.fillStyle = C.hair; g.fill();
      for (const e of [-1, 1]) { const x = turn + e * .1, y = -.02 + nod; oval(x, y, .036, .026, C.white); oval(x + turn * .12, y, .017, .02, C.dark); g.beginPath(); g.moveTo(x - .05, y - .07); g.quadraticCurveTo(x, y - .095, x + .05, y - .07); g.lineWidth = .022; g.strokeStyle = C.hair; g.stroke(); }
      g.beginPath(); g.moveTo(turn * 1.25 - .012, .03 + nod); g.lineTo(turn * 1.3 + .02, .085 + nod); g.lineTo(turn * 1.25 - .02, .09 + nod); g.lineWidth = .018; g.strokeStyle = C.dark; g.stroke();
      if (this.mouth) lips(g, turn, .175 + nod, .092, this.mouth.shape);
      else { g.beginPath(); g.moveTo(turn - .065, .165 + nod); g.quadraticCurveTo(turn, .195 + nod, turn + .065, .165 + nod); g.lineWidth = .024; g.strokeStyle = '#5a2a20'; g.stroke(); }
      g.restore();
      // arms and hands: the left one first, the right one in front
      for (const [S, E, o] of [[LS, LE, L0], [RS, RE, R0]]) {
        const Wr = P(o), up = lerp(S, E, .62);
        line([S, E, Wr], .2, C.dark); line([S, E], .175, C.skin); line([E, Wr], .15, C.skin);
        line([S, up], .27, C.shirt2); line([S, up], .235, C.shirt);
      }
      for (const o of [L0, R0]) this.hand(p, o, line);
      if (this.mouth && this.zoom) { // the mouth again, large, in the corner where the hands almost never go
        const c = this.corner(this.mouth.side || 1);
        g.setTransform(1, 0, 0, 1, 0, 0); close(g, c.x, c.top, c.R, this.mouth, this.font);
      }
    }
    hand(p, o, line) {
      const g = this.g, P = (i) => [p[(o + i) * 2], p[(o + i) * 2 + 1]], palm = [0, 1, 2, 5, 9, 13, 17].map(P);
      const shape = () => { g.beginPath(); palm.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); };
      const size = Math.hypot(P(9)[0] - P(0)[0], P(9)[1] - P(0)[1]), w = Math.max(.052, Math.min(.075, size * .24 + .025));
      shape(); g.lineWidth = .1; g.strokeStyle = C.dark; g.stroke();
      for (const f of FINGERS) line([f[0] === 1 ? P(1) : P(f[0]), ...f.slice(1).map(P)], w + .036, C.dark);
      shape(); g.lineWidth = .062; g.strokeStyle = C.palm; g.stroke(); g.fillStyle = C.palm; g.fill();
      for (const f of [4, 3, 2, 1, 0]) { const q = FINGERS[f].map(P); line(q, w + .036, C.dark); line(q, w, C.palm); }
    }
  }
  const mix = (a, b, f) => { const o = new Float32Array(a.length); for (let i = 0; i < o.length; i++) o[i] = a[i] + (b[i] - a[i]) * f; return o; };
  root.NenaFigure = Figure;
  root.NenaMouth = { say, plan, syllables, at, close };
})(typeof self !== 'undefined' ? self : this);
