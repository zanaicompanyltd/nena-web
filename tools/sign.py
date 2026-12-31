"""Sign features and matching (Python reference; the phone page has the same code in JavaScript)."""
import numpy as np
FPS=12.0
N_POSE=33
def fill(a):
    """linear interpolation over missing frames, column by column"""
    a=a.copy(); t=np.arange(len(a))
    for j in range(a.shape[1]):
        ok=np.isfinite(a[:,j])
        if ok.all(): continue
        a[:,j]=np.interp(t,t[ok],a[ok,j]) if ok.any() else 0
    return a
def resample(L,fps,to=FPS):
    n=len(L); T=(n-1)/fps; m=max(4,int(round(T*to))+1); src=np.linspace(0,n-1,m)
    i=np.floor(src).astype(int); j=np.minimum(i+1,n-1); f=(src-i)[:,None,None]
    A,B=L[i],L[j]; return np.where(np.isfinite(A)&np.isfinite(B),A*(1-f)+B*f,np.where(np.isfinite(A),A,B))
TIPS=[4,8,12,16,20]; MCP=[2,5,9,13,17]
def hand_feats(H):
    """H: T x 21 x 3 -> finger stretch (5), pinch distances (2), palm direction (3), pointing direction (3)"""
    w=H[:,0]; palm=np.linalg.norm(H[:,9]-w,axis=-1)+1e-6
    chain=[[1,2,3,4],[5,6,7,8],[9,10,11,12],[13,14,15,16],[17,18,19,20]]
    ext=[]
    for c in chain:
        seg=sum(np.linalg.norm(H[:,c[k+1]]-H[:,c[k]],axis=-1) for k in range(3))+1e-6
        ext.append(np.linalg.norm(H[:,c[3]]-H[:,c[0]],axis=-1)/seg)
    pin=[np.linalg.norm(H[:,4]-H[:,8],axis=-1)/palm,np.linalg.norm(H[:,8]-H[:,12],axis=-1)/palm]
    a=H[:,5]-w; b=H[:,17]-w; n=np.cross(a,b); n/=np.linalg.norm(n,axis=-1,keepdims=True)+1e-6
    d=H[:,9]-w; d=d/(np.linalg.norm(d,axis=-1,keepdims=True)+1e-6)
    return np.stack(ext,1),np.stack(pin,1),n,d
def features(L,fps):
    """L: T x 75 x 4 (x and y in units of picture height). Returns dict with arrays per hand."""
    L=resample(L,fps); T=len(L); P=fill(L[:,:33,:3].reshape(T,-1)).reshape(T,33,3)
    sh=(P[:,11]+P[:,12])/2; sw=np.percentile(np.linalg.norm(P[:,11,:2]-P[:,12,:2],axis=-1),80)+1e-6
    base=np.median(sh[:,:2],axis=0)
    face=(P[:,9,:2]+P[:,10,:2])/2            # mouth
    out={'sw':sw}
    for side,wr,off in(('L',15,33),('R',16,54)):
        H=L[:,off:off+21,:3]; seen=np.isfinite(H[:,0,0]); Hf=fill(H.reshape(T,-1)).reshape(T,21,3)
        w=np.where(seen[:,None],Hf[:,0,:2],P[:,wr,:2]); 
        if not seen.any(): Hf=np.repeat(P[:,wr][:,None],21,1)
        e,pin,n,d=hand_feats(Hf)
        tip=Hf[:,[8,12],:2].mean(1); tip=np.where(seen[:,None],tip,w)
        out[side]=dict(w=(w-sh[:,:2])/sw,tip=(tip-face)/sw,ext=e,pin=np.clip(pin,0,2.5),n=n,d=d,seen=seen.astype(float))
    return out
def active_span(F):
    """first and last moment in which a hand is working (raised or moving)"""
    T=len(F['L']['w']); act=np.zeros(T,bool)
    for s in 'LR':
        w=F[s]['w']; v=np.linalg.norm(np.gradient(w,axis=0),axis=1) if T>2 else np.zeros(T)
        act|=(w[:,1]<1.15)&((v>0.035)|(w[:,1]<0.85))
    i=np.where(act)[0]
    if len(i)<4: return 0,T
    return max(0,i[0]-1),min(T,i[-1]+2)
def cut(F,a,b): return {'sw':F['sw'],**{s:{k:v[a:b] for k,v in F[s].items()} for s in 'LR'}}
def usage(F,s):
    """how much this hand takes part: 0 = rests, 1 = signs"""
    w=F[s]['w']; travel=np.ptp(w[:,0])+np.ptp(w[:,1]); high=np.clip((1.25-np.percentile(w[:,1],20))/0.5,0,1)
    return float(np.clip(max(min(travel/0.8,1),0)*0.6+high*0.6,0,1))
W=dict(w=1.6,tip=1.0,ext=0.9,pin=0.35,n=0.45,d=0.6)
def framecost(A,B,s):
    c=0
    for k,wt in W.items():
        a,b=A[s][k],B[s][k]; d=((a[:,None]-b[None])**2).sum(-1); c=c+wt*(d if k in('w','tip') else d)
    return np.sqrt(c)
def mirror(F):
    G={'sw':F['sw']}
    for s,o in(('L','R'),('R','L')):
        X={k:v.copy() for k,v in F[o].items()}
        for k in('w','tip','d'): X[k][:,0]*=-1
        X['n'][:,1:]*=-1      # reflection of a cross product
        G[s]=X
    return G
def dtw(C,band=0.35):
    n,m=C.shape; D=np.full((n+1,m+1),np.inf); D[0,0]=0; K=np.zeros((n+1,m+1),int); r=max(int(band*max(n,m)),abs(n-m)+2)
    for i in range(1,n+1):
        jc=i*m/n
        for j in range(max(1,int(jc-r)),min(m,int(jc+r))+1):
            o=((D[i-1,j-1],K[i-1,j-1]),(D[i-1,j],K[i-1,j]),(D[i,j-1],K[i,j-1])); b=min(o)
            D[i,j]=b[0]+C[i-1,j-1]; K[i,j]=b[1]+1
    return D[n,m]/max(K[n,m],1)
def distance(Q,T,uT,uQ):
    num=0;den=0
    c=np.zeros((len(Q['L']['w']),len(T['L']['w'])))
    for s in 'LR':
        wt=0.12+0.88*uT[s]; c=c+wt*framecost(Q,T,s); den+=wt
    base=dtw(c/den)
    return base+0.35*sum(abs(uT[s]-uQ[s]) for s in 'LR')
def prepare(L,fps):
    F=features(L,fps); a,b=active_span(F); F=cut(F,a,b); return F,{s:usage(F,s) for s in 'LR'}
