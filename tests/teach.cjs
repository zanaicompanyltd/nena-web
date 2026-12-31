/* Does teaching help, and does the tool join the lessons of several teachers in the right way?
   Simulated Deaf teachers: real sign films, but each person has an own style (speed, size, turn of the hands), and this community makes 8 signs in a completely different way.
   The numbers show that the learning works. They do not say how good the app is with real people. */
const C=require('../core.js'),merge=require('../tools/merge.cjs'),fs=require('fs'),data=JSON.parse(fs.readFileSync(__dirname+'/../signs.json')),clips=JSON.parse(fs.readFileSync(__dirname+'/data/blue.json'));
let seed=77,fail=0;const U=()=>{seed=(seed*16807)%2147483647;return seed/2147483647},r=(a,b)=>a+(b-a)*U(),idOf=v=>v.name.replace(/^S\d+_/,'').toLowerCase(),pc=x=>(x*100).toFixed(0)+'%',is=(name,ok,x)=>{if(!ok)fail++;console.log((ok?'ok   ':'BAD  ')+name+(x!==undefined?'  ['+x+']':''))};
const mid=P=>[(P[11][0]+P[12][0])/2,(P[11][1]+P[12][1])/2,Math.hypot(P[11][0]-P[12][0],P[11][1]-P[12][1])];
const other={};for(let k=0;k<8;k++)other[idOf(clips[(k*7+3)%clips.length])]=(k*11+5)%clips.length;
function person(level){const hand=()=>[r(-.2,.2)*level,r(-.2,.2)*level,r(-.5,.5)*level,r(-.5,.5)*level];return{speed:r(1-.35*level,1+.5*level),amp:r(1-.2*level,1+.25*level),L:hand(),R:hand(),other}}
function perform(p,v,small=.35){const o=p.other[idOf(v)],src=o!==undefined?{f:clips[o].f.slice().reverse(),fps:clips[o].fps}:v,j=()=>r(-1,1)*small,k=p.speed*(1+.15*j()),amp=p.amp*(1+.12*j()),st={};for(const s of'LR')st[s]=p[s].map((x,i)=>x+j()*(i<2?.12:.3));
 return src.f.map(([P,L,R],i)=>{const m=mid(P),c=[m[0],m[1]+.55*m[2]],Q=P.map(x=>x.slice());const mv=(H,s,w)=>{if(!H)return null;const[dx,dy,a,b]=st[s],o=H[0],n=[c[0]+(o[0]-c[0])*amp+dx*m[2],c[1]+(o[1]-c[1])*amp+dy*m[2],o[2]];const N=H.map(q=>{let x=q[0]-o[0],y=q[1]-o[1],z=q[2]-o[2];[x,y]=[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)];[x,z]=[x*Math.cos(b)-z*Math.sin(b),x*Math.sin(b)+z*Math.cos(b)];return[n[0]+x,n[1]+y,n[2]+z]});Q[w]=N[0].slice();return N};return{t:i/src.fps/k,L:mv(L,'L',15),R:mv(R,'R',16),P:Q}})}
const right=(R,p)=>clips.filter(v=>R.classify(perform(p,v)).best.id===idOf(v)).length/clips.length;

/* 1. one teacher, one lesson for every sign; the phone keeps the examples as in app.js */
const newSign={name:'x',fps:clips[20].fps,f:clips[20].f.map((x,i,a)=>[x[0],a[a.length-1-i][1],a[a.length-1-i][2]])};
function lesson(p,n){const R=new C.Recognizer(data),mine=[];for(const v of clips){const d=R.learn(R.classify(perform(p,v)),idOf(v),idOf(v)+'@'+n+'.'+mine.length);if(d.out)mine.splice(mine.findIndex(m=>m.k===d.out),1);if(d.add)mine.push({id:idOf(v),k:d.add.key,u:d.add.u,n:d.add.n,f:d.add.f,w:d.add.w})}
 const three=[0,1,2].map(()=>perform(p,newSign)),own=[{id:'asante_sana',sw:'Asante sana',g:'mapya',w:['asante sana'],...C.figure(three[1])}];three.forEach((f,i)=>mine.push({id:'asante_sana',k:'n'+n+i,...C.Recognizer.pack(C.prepare(f)),w:.5}));return{R,file:{nena:2,who:'phone'+n,examples:mine,own,votes:{habari:1,nzuri:n<2?-1:1}}}}
const T=[person(1.3),person(1.3),person(1.3)],L=[];T.forEach((p,n)=>{const b=n<2?right(new C.Recognizer(data),p):0;L.push(lesson(p,n));if(n<2){const a=right(L[n].R,p);is(`teacher ${n+1}: better after one lesson for every sign`,a>b&&a>=.93,`${pc(b)} -> ${pc(a)}`)}});

/* 2. the tool joins three phones; two people say that "nzuri" is wrong and show another movement */
for(const n of[0,1]){const f=L[n].file,x=perform(T[n],{name:'S_nzuri',fps:clips[12].fps,f:clips[12].f.slice().reverse()});f.examples=f.examples.filter(e=>e.id!=='nzuri');f.examples.push({id:'nzuri',k:'z'+n,...C.Recognizer.pack(C.prepare(x)),w:1});f.own.push({id:'nzuri',sw:'Nzuri',g:'salamu',w:['nzuri'],fix:true,...C.figure(x)})}
const lonely={id:'peke',sw:'Peke',g:'mapya',w:['peke'],...C.figure(perform(T[2],clips[30]))};L[2].file.own.push(lonely);L[2].file.examples.push({id:'peke',k:'p',...C.Recognizer.pack(C.prepare(perform(T[2],clips[30]))),w:.5});
const files=L.map((l,n)=>({name:'t'+n+'.txt',text:JSON.stringify(l.file)})),before=JSON.stringify(data),res=merge(C,data,[...files,{name:'broken.txt',text:'{"nena":2,"examples":[{"id":"maji","n":5,"u":[1,1],"f":[1,2]}]}'},{name:'old.txt',text:JSON.stringify({...L[0].file,examples:L[0].file.examples.slice(0,3)})},{name:'photo.txt',text:'hello'}]);
is('files that are damaged, old or not from Nena are left out',res.say.length>=3&&res.people.filter(p=>p.ex.length).length===3,res.say.length+' notes');is('the signs of the team are not changed by looking',JSON.stringify(data)===before);
is('new word that people agree on is added',res.log.added.includes('Asante sana'));is('new word of one person alone waits',res.log.waiting.some(x=>/Peke/.test(x))&&!res.data.signs.some(s=>s.id==='peke'));is('a sign that two people correct is replaced',res.log.corrected.some(x=>/Nzuri/.test(x))&&res.data.signs.find(s=>s.id==='nzuri').f.join()!==data.signs.find(s=>s.id==='nzuri').f.join(),res.log.corrected.join());
is('more examples, but not more than six for a sign',res.log.more.length>5&&res.data.signs.every(s=>!s.x||s.x.length<=6),res.log.more.length+' signs');is('each teacher is better with what the others taught',res.check.after>res.check.before,`${pc(res.check.before/res.check.n)} -> ${pc(res.check.after/res.check.n)} of ${res.check.n} difficult movements`);
const one=merge(C,data,[files[2]]);is('one person alone changes only what the film of the team confirms',!one.log.added.length&&!one.log.corrected.length);
/* 3. a person whom the app has never seen */
const N=[person(1.3),person(1.3)],a=new C.Recognizer(data),b=new C.Recognizer(res.data);const x=N.map(p=>right(a,p)),y=N.map(p=>right(b,p)),av=l=>l.reduce((s,v)=>s+v,0)/l.length;is('new people profit from the lessons of others',av(y)>av(x),`${pc(av(x))} -> ${pc(av(y))}`);
/* 4. the phone reads the new file as before */
{C.learn(res.data.signs);const s=C.toSigns('Asante sana mama');is('the new word works in sentences',s[0].signs[0]==='asante_sana',s.map(i=>i.signs.join('+')).join(' '))}
module.exports=fail;
