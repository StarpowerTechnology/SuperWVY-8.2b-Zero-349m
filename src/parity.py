# an independent NumPy/SciPy-free forward pass: whole sequence at once, no cache, no pruning. Must agree with run.js token for token.
import numpy as np,json,struct,sys
b=open('model/superwvy.safetensors','rb').read();n=struct.unpack('<Q',b[:8])[0];H=json.loads(b[8:8+n]);C=json.loads(H['__metadata__']['config'])
def get(k):
    a,z=H[k]['data_offsets'];return np.frombuffer(b[8+n+a:8+n+z],{'U32':'<u4','F32':'<f4'}[H[k]['dtype']])
def M(k):
    i=get(k+'.index').reshape(-1,2).astype(np.int64);return i[:,0],i[:,1],get(k+'.value').astype(float),C['shapes'][k]
def mul(X,m):
    r,c,v,s=m;out=np.zeros((X.shape[0],s[1]))
    for t in range(X.shape[0]):out[t]=np.bincount(c,X[t,r]*v,s[1])
    return out
seq=json.load(open(sys.argv[1]));ids=np.array(seq['ids']);turn=np.array(seq['turn']);T=len(ids);d=C['d_model']
X=np.zeros((T,d));r,c,v,s=M('embed');pos={}
for t in range(T):
    k=r==ids[t];X[t]=np.bincount(c[k],v[k],d)
j=np.arange(T)
for l in range(4):
    add=np.zeros_like(X)
    for h,o in enumerate(C['heads'][l]):
        p=f'l{l}.h{h}.';Q=mul(X,M(p+'q'));K=mul(X,M(p+'k'));V=mul(X,M(p+'v'));A=Q@K.T+o['slope']*j[None,:]
        if o['turn']:
            g=turn[:,None]-turn[None,:];A=A+np.where(g==0,o['turn'][0],o['turn'][1]*g)
        L=j[:,None]-j[None,:];A[L<0]=-np.inf
        if o['rel'] is not None:A[L!=o['rel']]=-np.inf
        m=A.max(1,keepdims=True);ok=(m[:,0]>-5e5);W=np.zeros_like(A);W[ok]=np.exp(np.clip(A[ok]-m[ok],-745,0))*np.isfinite(A[ok]);W[ok]/=W[ok].sum(1,keepdims=True);add+=W@V
        if o['relv']:
            rr,cc,vv,ss=M(p+'relv');R=np.zeros(ss);R[rr,cc]=vv
            for t in range(T):
                q=min(t+1,ss[0]);w=np.zeros(ss[0]);w[:q]=W[t,t-np.arange(q)];add[t]+=w@R
    X+=add;Y=mul(X,M(f'l{l}.in'));a,_,v,_=M(f'l{l}.bias');B=np.zeros(Y.shape[1]);B[a]=v;X+=mul(np.maximum(Y+B,0),M(f'l{l}.out'))
Z=mul(X,M('unembed'));bad=0;w=0
for t,top in enumerate(seq['top']):
    if top is None:continue
    z=Z[t];z=np.exp(z-z.max());z/=z.sum()
    for i,p in top:w=max(w,abs(z[i]-p));bad+=abs(z[i]-p)>1e-4
print('tokens checked',sum(x is not None for x in seq['top']),'| probabilities that differ:',bad,'| biggest gap %.2e'%w)
