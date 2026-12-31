/* The mouth: syllables from Swahili spelling, and the shapes a lip reader looks for. */
const vm = require('vm'), fs = require('fs'), path = require('path');
const root = {}; vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'avatar.js'), 'utf8'), { self: root });
const M = root.NenaMouth, data = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'signs.json')));
let bad = 0; const is = (name, ok, more) => { if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'BAD '} ${name}${more ? '  [' + more + ']' : ''}`); };
const syl = (w) => M.syllables(w).map((s) => s.join('')).join('-');
const want = { chakula: 'cha-ku-la', nataka: 'na-ta-ka', mtoto: 'm-to-to', mbaya: 'mba-ya', asante: 'a-sa-nte', mwalimu: 'mwa-li-mu', "ng'ombe": "ng'o-mbe", mke: 'm-ke' };
const wrong = Object.entries(want).filter(([w, s]) => syl(w) !== s).map(([w]) => `${w}: ${syl(w)}`);
is('words are split into Swahili syllables', !wrong.length, wrong.join(', '));
const shapes = (w) => { const p = M.plan(w); return Array.from({ length: 101 }, (_, i) => M.at(p, i / 100).shape); };
is('the lips close for m, b and p', ['baba', 'mama', 'papa'].every((w) => shapes(w).slice(5, 95).some((s) => s.c > .9)));
is('the lips stay open inside a word without them', shapes('kaka').slice(15, 85).every((s) => s.c < .5 && s.o > .1));
is('u and o are round, a and i are not', Math.max(...shapes('kuku').map((s) => s.r)) > .9 && Math.max(...shapes('moto').map((s) => s.r)) > .7 && Math.max(...shapes('kaka').map((s) => s.r)) === 0);
is('the teeth touch the lip for f and v', ['fupi', 'vipi'].every((w) => shapes(w).some((s) => s.b > .9)));
is('every sign has a word that the mouth can say', data.signs.every((s) => M.plan(s.sw.split(' / ')[0]).syl.length > 0));
is('a number or a sign mark alone gives no syllables', M.syllables('2 ?').length === 0);
process.exitCode = bad ? 1 : 0; module.exports = bad;
