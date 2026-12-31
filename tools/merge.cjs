/* Joins what Deaf teachers taught on their own phones into signs.json, so that every phone learns it.

     node tools/merge.cjs files/*.txt            shows what would change, changes nothing
     node tools/merge.cjs files/*.txt --write    writes signs.json (the old one stays as signs.before.json)

   The files come from the app: Fundisha, "Tuma kwa timu". They hold points of hands and answers, no pictures and no names.
   Rules: nothing is taken over from one person alone. A movement, a new word or a correction needs two people who agree,
   or one person and the film of the team. No installation needed, Node 16 or newer. */
'use strict';
const fs = require('fs'), path = require('path');
const AGREE = 1.1, NEW = .25, MOST = 6; // how close two people must be (different signs are almost never closer than this), how new an example must be, extra examples per sign

function merge(C, data, files) {
  const say = [], people = new Map();
  for (const { name, text } of files) {
    let f; try { f = JSON.parse(text); } catch (e) { say.push(`${name}: not a file from Nena, left out`); continue; }
    if (f.nena !== 1 && f.nena !== 2) { say.push(`${name}: not a file from Nena, left out`); continue; }
    const who = f.who || name, ex = (f.examples || []).filter(C.goodExample), own = (f.own || []).filter(C.goodSign), lost = (f.examples || []).length - ex.length + (f.own || []).length - own.length;
    if (lost) say.push(`${name}: ${lost} damaged parts left out`);
    const old = people.get(who); if (old && old.ex.length >= ex.length) { say.push(`${name}: an older file of the same phone, left out`); continue; }
    if (old) say.push(`${old.name}: an older file of the same phone, left out`);
    people.set(who, { name, who, ex: ex.map((x) => ({ ...x, who, q: C.Recognizer.unpack(x.f, x.u, x.n) })), own, votes: f.votes || {} });
  }
  const P = [...people.values()], apart = C.Recognizer.apart, all = P.flatMap((p) => p.ex.filter((x) => (x.w || 0) > -1)), result = join(C, data, P, all);
  /* honest check: every person is tested with what the OTHER people taught */
  let n = 0, before = 0, after = 0; const old = new C.Recognizer(data);
  for (const p of P) {
    const rest = P.filter((x) => x !== p), others = new C.Recognizer(join(C, data, rest, all.filter((x) => x.who !== p.who)).data);
    for (const x of p.ex) { if (!old.byId.has(x.id)) continue; n++; before += old.match(x.q).best.id === x.id; after += others.match(x.q).best.id === x.id; }
  }
  const now = new C.Recognizer(result.data), wrong = result.data.signs.filter((s) => s.f && now.match(C.Recognizer.unpack(s.f, s.u, s.n)).best.id !== s.id).map((s) => s.sw);
  return { say, people: P, ...result, check: { n, before, after, wrong } };

  function join(C, data, P, all) {
    const out = { ...data, signs: data.signs.map((s) => ({ ...s, x: (s.x || []).slice() })) }, log = { more: [], added: [], waiting: [], corrected: [], votes: [] };
    const agree = (x, list) => list.some((y) => y.who !== x.who && apart(x.q, y.q) < AGREE), centre = (list) => list.map((x) => [x, list.reduce((s, y) => s + (y.who === x.who ? 0 : apart(x.q, y.q)), 0)]).sort((a, b) => a[1] - b[1])[0][0];
    const extra = (s, list) => { // the examples that people trust most first, and only those that bring something new
      const have = [s, ...s.x].filter((e) => e.f).map((e) => C.Recognizer.unpack(e.f, e.u, e.n)); let k = 0;
      for (const x of list.slice().sort((a, b) => (b.w || 0) - (a.w || 0))) { if (s.x.length >= MOST) break; if (have.some((h) => apart(h, x.q) < NEW)) continue; s.x.push({ u: x.u, n: x.n, f: x.f }); have.push(x.q); k++; } return k;
    };
    for (const s of out.signs) {
      const v = P.map((p) => p.votes[s.id]), yes = v.filter((x) => x === 1).length, no = v.filter((x) => x === -1).length; if (yes || no) log.votes.push({ sw: s.sw, yes, no });
      const list = all.filter((x) => x.id === s.id); if (!list.length) continue;
      const fixed = P.filter((p) => p.votes[s.id] === -1 && p.own.some((o) => o.id === s.id && o.fix)), good = list.filter((x) => fixed.some((p) => p.who === x.who)), same = good.filter((x) => agree(x, good));
      if (no >= 2 && no > yes && same.length) { // the film of the team is wrong for Deaf people: their movement takes its place
        const c = centre(same), o = P.find((p) => p.who === c.who).own.find((o) => o.id === s.id); Object.assign(s, { u: c.u, n: c.n, f: c.f, m: o.m, a: o.a, x: [] }); extra(s, same); log.corrected.push(`${s.sw} (${no} people)`); continue;
      }
      const film = C.Recognizer.unpack(s.f, s.u, s.n), k = extra(s, list.filter((x) => apart(film, x.q) < AGREE || agree(x, list))); if (k) log.more.push(`${s.sw} +${k}`);
    }
    const known = new Set(out.signs.map((s) => s.id));
    for (const id of new Set(P.flatMap((p) => p.own.map((o) => o.id)))) {
      if (known.has(id)) continue; const list = all.filter((x) => x.id === id), same = list.filter((x) => agree(x, list)), sw = P.flatMap((p) => p.own).find((o) => o.id === id).sw;
      const from = same.filter((x) => P.find((p) => p.who === x.who).own.some((o) => o.id === id)); if (!from.length) { log.waiting.push(`${sw} (${new Set(list.map((x) => x.who)).size === 1 ? 'only one person' : 'two people make it differently'})`); continue; }
      const c = centre(from), o = P.find((p) => p.who === c.who).own.find((o) => o.id === id), s = { id, sw, g: 'mapya', w: [sw.toLowerCase()], u: c.u, n: c.n, f: c.f, m: o.m, a: o.a, x: [] }; extra(s, same); out.signs.push(s); log.added.push(sw);
    }
    for (const s of out.signs) if (!s.x.length) delete s.x;
    return { data: out, log };
  }
}
module.exports = merge;

if (require.main === module) {
  const root = path.join(__dirname, '..'), args = process.argv.slice(2), names = args.filter((a) => !a.startsWith('--')), C = require(path.join(root, 'core.js')), file = path.join(root, 'signs.json');
  if (!names.length) { console.log('Use: node tools/merge.cjs files/*.txt [--write]'); process.exit(1); }
  const data = JSON.parse(fs.readFileSync(file, 'utf8')), r = merge(C, data, names.map((n) => ({ name: path.basename(n), text: fs.readFileSync(n, 'utf8') }))), pc = (a, b) => (b ? Math.round(a / b * 100) + '%' : '-');
  r.say.forEach((x) => console.log('! ' + x)); console.log(`People: ${r.people.length}, movements they taught: ${r.people.reduce((s, p) => s + p.ex.length, 0)}`);
  const line = (name, list) => console.log(`${name}: ${list.length ? list.join(', ') : 'none'}`);
  line('More examples', r.log.more); line('New words', r.log.added); line('New words that wait for a second person', r.log.waiting); line('Corrected signs', r.log.corrected);
  line('Checked by Deaf teachers', r.log.votes.map((v) => `${v.sw} ${v.yes} yes ${v.no} no`));
  console.log(`Test, each person with what the OTHERS taught: right before ${pc(r.check.before, r.check.n)}, after ${pc(r.check.after, r.check.n)} of ${r.check.n} movements (mostly difficult ones, because easy ones are not kept)`);
  if (r.check.wrong.length) console.log('Now taken for another sign: ' + r.check.wrong.join(', '));
  const worse = r.check.after < r.check.before || r.check.wrong.length > 0;
  if (!args.includes('--write')) console.log('\nNothing was changed. Add --write to write signs.json.');
  else if (r.people.length < 2) console.log('\nNOT written: files from at least two people are needed.');
  else if (worse) { console.log('\nNOT written: the test is worse than before. Look at the lines above.'); process.exit(1); }
  else { fs.copyFileSync(file, path.join(root, 'signs.before.json')); fs.writeFileSync(file, JSON.stringify(r.data)); console.log('\nsigns.json is written, the old one is signs.before.json. Now run node tests/run.cjs, raise VERSION in sw.js, and let a sign language teacher look at the new signs in Kamusi.'); }
}
