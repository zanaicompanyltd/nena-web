/* A continuous stream: arms down, sign, arms down, next sign ... The app must find each beginning and end by itself. */
const C=require('../core.js'),fs=require('fs'),data=JSON.parse(fs.readFileSync(__dirname+'/../signs.json')); const rest=JSON.parse(fs.readFileSync(__dirname+'/data/rest.json'));
const mid=P=>[(P[11][0]+P[12][0])/2,(P[11][1]+P[12][1])/2,Math.hypot(P[11][0]-P[12][0],P[11][1]-P[12][1])];
function restLike(P){const a=mid(P),b=mid(rest.P),k=a[2]/b[2],f=p=>[(p[0]-b[0])*k+a[0],(p[1]-b[1])*k+a[1],p[2]*k];return{P:rest.P.map(f),L:rest.L.map(f),R:rest.R.map(f)}}
const mix=(a,b,f)=>a&&b?a.map((p,i)=>p.map((v,c)=>v*(1-f)+b[i][c]*f)):(f<.5?a||b:b||a);
let wrong=0,seed=5;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647-.5};
function run(kind,fps,noise){const R=new C.Recognizer(data),S=new C.Segmenter(),vids=JSON.parse(fs.readFileSync(__dirname+'/data/'+kind+'.json'));let t=0,right=0,top3=0,found=0,extra=0,sureRight=0,sureWrong=0,ask=0;const bad=[];
 for(const v of vids){const id=v.name.replace(/^S\d+_/,'').toLowerCase(),F=v.f.map(([P,L,Rr])=>({P,L,R:Rr})),r0=restLike(F[0].P),r1=restLike(F[F.length-1].P);
  const at=x=>{const i=Math.min(F.length-1,Math.floor(x)),j=Math.min(F.length-1,i+1),f=x-i;return{P:mix(F[i].P,F[j].P,f),L:mix(F[i].L,F[j].L,f),R:mix(F[i].R,F[j].R,f)}};
  const seq=[];const push=(p)=>seq.push(p);const D=(F.length-1)/v.fps;
  for(let k=0;k<.7*fps;k++)push(r0);for(let k=1;k<.3*fps;k++){const f=k/(.3*fps);push({P:mix(r0.P,F[0].P,f),L:mix(r0.L,F[0].L,f),R:mix(r0.R,F[0].R,f)})}
  for(let k=0;k<=D*fps;k++)push(at(k/fps*v.fps));for(let k=1;k<.3*fps;k++){const f=k/(.3*fps),e=F[F.length-1];push({P:mix(e.P,r1.P,f),L:mix(e.L,r1.L,f),R:mix(e.R,r1.R,f)})}for(let k=0;k<.8*fps;k++)push(r1);
  const got=[];const evs=[];for(const f of seq){t+=1/fps;const sw=mid(f.P)[2],n=a=>a&&a.map(p=>[p[0]+rnd()*noise*sw,p[1]+rnd()*noise*sw,p[2]+rnd()*noise*sw]);const ev=S.push({t,P:n(f.P),L:n(f.L),R:n(f.R)});if(ev)evs.push(ev.type+'@'+t.toFixed(1));if(ev&&ev.type==='end')got.push(R.classify(ev.frames))}
  if(got.length){found++;extra+=got.length-1;if(got.length>1&&process.argv[2])console.log('  split:',id,evs.join(' '),got.map(g=>g.best.id+' '+g.best.d.toFixed(2)).join(' | '));const g=got.reduce((a,b)=>b.frames>a.frames?b:a);const ok=g.best.id===id;right+=ok;top3+=g.list.slice(0,3).some(x=>x.id===id);if(g.sure)ok?sureRight++:sureWrong++;else ask++;if(!ok)bad.push(id+'>'+g.best.id+(g.sure?'!':''))}else bad.push(id+':none')}
 wrong+=sureWrong+(found<vids.length?1:0)+(extra>2?1:0);
 console.log(`${kind.padEnd(6)} ${String(fps).padStart(2)} pictures/s noise ${noise}: found ${found}/${vids.length}, extra ${extra}, right ${right}, in top 3 ${top3} | says it by itself ${sureRight} right ${sureWrong} wrong, asks ${ask} | ${bad.join(' ')}`)}
run('blue',10,0);run('blue',6,.02);run('brick',10,.02);run('brick',5,.04);
module.exports=wrong;
