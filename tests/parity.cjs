/* The page (JavaScript) must give the same numbers as tools/sign.py (Python). */
const C=require('../core.js'),fs=require('fs'); const data=JSON.parse(fs.readFileSync(__dirname+'/../signs.json')),R=new C.Recognizer(data);
let worst=0,wu=0,ok=0; const cases=JSON.parse(fs.readFileSync(__dirname+'/data/python_answers.json'));
for(const c of cases){const q=C.prepare(c.frames); if(q.rows.length!==c.rows.length){console.log('length differs',c.name,q.rows.length,c.rows.length);continue}
 q.rows.forEach((r,i)=>r.forEach((v,k)=>{worst=Math.max(worst,Math.abs(v-c.rows[i][k]))})); wu=Math.max(wu,Math.abs(q.u[0]-c.u[0]),Math.abs(q.u[1]-c.u[1]));
 const r=R.classify(c.frames); const t=c.name.replace(/^(blue_)?S\d+_/,'').toLowerCase(); if(r.best.id===t)ok++; if(process.argv[2])console.log(c.name.padEnd(28),'js',r.best.id,r.best.d.toFixed(3),'gap',r.gap.toFixed(2),r.sure,'| python',c.best[0].join(' '))}
console.log(`largest difference between JavaScript and Python: ${worst.toFixed(5)} (features), ${wu.toFixed(5)} (hand use); right ${ok}/${cases.length}`);
module.exports=(worst>1e-4||wu>1e-4||ok!==cases.length)?1:0;
