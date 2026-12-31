/* Another person makes the same sign a little differently: faster or slower, hands higher or lower, turned hands, other arm length. (Simulated, not a real person.) */
const C=require('../core.js'),fs=require('fs'),data=JSON.parse(fs.readFileSync(__dirname+'/../signs.json'));
let wrong=0,seed=11;const U=()=>{seed=(seed*16807)%2147483647;return seed/2147483647},r=(a,b)=>a+(b-a)*U();
const mid=P=>[(P[11][0]+P[12][0])/2,(P[11][1]+P[12][1])/2,Math.hypot(P[11][0]-P[12][0],P[11][1]-P[12][1])];
function vary(F,fps,lv,left){const k=r(1-.3*lv,1+.4*lv),amp=r(1-.15*lv,1+.15*lv),sws=r(1-.08*lv,1+.08*lv),h={L:[r(-.14,.14)*lv,r(-.14,.14)*lv,r(-.32,.32)*lv,r(-.35,.35)*lv],R:[r(-.14,.14)*lv,r(-.14,.14)*lv,r(-.32,.32)*lv,r(-.35,.35)*lv]};
 return F.map(([P,L,R],i)=>{const m=mid(P),c=[m[0],m[1]+.55*m[2]];const mv=(H,s)=>{if(!H)return null;const[dx,dy,a,b]=h[s],w=H[0],nw=[c[0]+(w[0]-c[0])*amp+dx*m[2],c[1]+(w[1]-c[1])*amp+dy*m[2],w[2]];return H.map(p=>{let x=p[0]-w[0],y=p[1]-w[1],z=p[2]-w[2];[x,y]=[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)];[x,z]=[x*Math.cos(b)-z*Math.sin(b),x*Math.sin(b)+z*Math.cos(b)];return[nw[0]+x,nw[1]+y,nw[2]+z]})};
  const Q=P.map(p=>p.slice());for(const j of[11,12])Q[j][0]=m[0]+(P[j][0]-m[0])*sws;let A=mv(L,'L'),B=mv(R,'R');if(A)Q[15]=A[0].slice();if(B)Q[16]=B[0].slice();
  if(left){const f=p=>[2*m[0]-p[0],p[1],p[2]];const S=[0,4,5,6,1,2,3,8,7,10,9,12,11,14,13,16,15,18,17,20,19,22,21,24,23,26,25,28,27,30,29,32,31];const q=Q.map(f);const N=S.map(j=>q[j]);[A,B]=[B&&B.map(f),A&&A.map(f)];return{t:i/fps/k,P:N,L:A,R:B}}
  return{t:i/fps/k,P:Q,L:A,R:B}})}
for(const [lv,left] of [[.5,0],[1,0],[1.6,0],[1,1]]){const R=new C.Recognizer(data);let n=0,ok=0,t3=0,sr=0,sw=0,ask=0;const wr={},ds=[];
 for(const kind of['blue','brick'])for(const v of JSON.parse(fs.readFileSync(__dirname+'/data/'+kind+'.json'))){const id=v.name.replace(/^S\d+_/,'').toLowerCase();for(let k=0;k<2;k++){const g=R.classify(vary(v.f,v.fps,lv,left)),o=g.best.id===id;n++;ok+=o;t3+=g.list.slice(0,3).some(x=>x.id===id);ds.push(g.list.find(x=>x.id===id).d);if(g.sure)o?sr++:(sw++,wr[id+'>'+g.best.id]=(wr[id+'>'+g.best.id]||0)+1);else ask++}}
 wrong+=sw+(ok/n<.97?1:0);ds.sort((a,b)=>a-b);console.log(`difference ${lv}${left?' left-handed':''}: right ${(ok/n*100).toFixed(0)}% top3 ${(t3/n*100).toFixed(0)}% | alone: right ${sr} wrong ${sw}, asks ${ask} of ${n} | distance half ${ds[n>>1].toFixed(2)} 90% ${ds[Math.floor(n*.9)].toFixed(2)} | ${Object.entries(wr).map(([a,b])=>a+' '+b).join(', ')}`)}
module.exports=wrong;
